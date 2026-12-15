import { useState } from 'react';

export function ProductSearchBar({
  onSearch,
}: {
  onSearch: (query: string) => Promise<void>;
}) {
  const [query, setQuery] = useState('');

  return (
    <form
      className="products-search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        void onSearch(query.trim());
      }}
    >
      <label className="products-search-label" htmlFor="products-search">
        Search products
      </label>
      <input
        id="products-search"
        className="products-search-input"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by name or EAN"
      />
      <button className="products-search-button" type="submit">
        Search
      </button>
    </form>
  );
}
