# Instrukcja uruchomienia aplikacji:
Uruchom `docker compose up` w katalogu głównym projektu 😇  
(Skrypt wypełniający bazę danych losowymi wartościami może trwać kilka minut)

# Architektura

## Schemat bazy danych
![Database representation](database-representation.jpeg)
### categories
Prócz nazwy zawiera pole kategorii nadrzędnej, oraz `path` i `full_path` dla szybszego poruszania się po drzewie (metody wykorzystujące `path` i `full_path` nie zostały zaimplementowane, ale wydajność pozostaje zadowalająca na dużym wolumenie danych)

### products
Prócz oczekiwanych pól zawiera również `version` pozwalające na obsługiwanie sytuacji, gdzie obiekt jest edytowany jednocześnie przez kilka osób w sposób optymistyczny.

### atributes
Zgodnie ze specfikacją zawiera pola `code` (unikatowe), nazwa oraz typ oraz flagi required oraz multi_valued

### dictionary_values
Zawiera klucz obcy właściwego atrybutu oraz ograniczenie (`attribute_id`, `value`)

### category_attributes
Tabela łącznikowa.

### product_attribute_values
Zawiera atrybuty wybranego produktu. Zawiera kolumny zarezerwowane dla wszystkich możliwych typów atrybutu. Dodatkowo dodana została flaga `is_orphaned` oznaczająca przypisane do produktu atrybuty które nie są już aktualne dla tego produktu.

## Technology stack:
### Baza danych:
- PostgreSQL, Flyway
### Backend:
- SpringBoot, Jakarta
### Frontend:
- React (typescript), Vite, headlessUI, tailwindcss, eslint
### Deployment:
- Docker, nginx


## Decyzje
- Sytuacje, gdy produkt jest jednocześnie edytowany przez kilka osób zostały potraktowane jako rzadkie i rozwiązan przez Optimistic locking approach, gdzie pierwszy edytor wygrywa a pozostali otrzymują informację o zmianie stanu obiektu po zatwierdzeniu. Inna przyjazna użytkownikowi alternatywa zakładająca informowanie go edycji przez inną osobę w trakcie edycji, została uznana za zbyt czasochłonną w implementacji.

- Flaga `is_orphaned` została dodana by ułatwić użytkownikowi identyfikację nieaktualnych atrybutów produktów, i w założeniu umożliwić szybką filtrację/usunięcie takich atrybtów. Alternatywne podejście zakładające automatyczne usunięcie takich obiektów zostało odrzucone ze względu na scenariusz w którym użytkownik jednym złym kliknięciem usuwa potencjalnie ogromną liczbę atrybutów.

# Limitacje
- **Masowa edycja atrybutów nie została zaimplementowana.** Ze względu na złożoność zadania i zbliżający się deadline, feature został pominięty.
- Pominięte zostały test jednostkowe UI ze względu na ograniczenia czasowe i zawodność AI w tej kwestii
- UX wymaga wielu popraw zanim byłby "production_ready"

### Znane błedy:
- Podczas przejścia do edycji atrybutów produktu, część z nich gubi wartość - odkryte godziny przed oddaniem projektu
- Wyszukiwarka `Dictionary value` w widoku produktów wyświetla podpowiedzi dopiero po wpisaniu pierwszego znaku.
- Podpowiedzi kategorii posortowane są alfabetycznie co nie powinno być problemem w przypadku real life data, ale może prowadzić do niepożądanych rezultatów w przypadku wygenerowanych automatycznie danych typu `Kategoria 1`, `Kategoria 123` 😅


### Kolejne kroki:
- Naprawa znanych błędów
- Implementacja frontendów testów przy użyciu biblioteki `jest`
- Masowa aktualizacja
- UI improvements

# Praca z AI
- AI zostało wykorzystane na każdym kroku projektu, od planowania po implementację poszczególnych featurów. Niewątpliwie usprawniło ono pracę w sposób trudny do przecenienia, pisanie takiego projektu od podstaw zajęłoby nieporównywalnie więcej czasu.
- Największe problemy AI przy pracy nad tym projektem to krótka pamięć i skłonność do brute forsowania problemów. Były one mitygowane przez krótkie, skoncentrowane PR, nadzorowanie zmian i trzymanie się wzorca: "(implement backend API), implement, stylize, refactor" (rozbite na kilka promptów).
- Biblioteki eslint oraz prettier-config były kluczowe dla utrzymywania porządku w frontendowej części kodu aplikacji.