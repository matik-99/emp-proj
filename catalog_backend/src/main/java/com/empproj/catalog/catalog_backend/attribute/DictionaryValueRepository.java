package com.empproj.catalog.catalog_backend.attribute;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;


public interface DictionaryValueRepository extends JpaRepository<DictionaryValue, Long> {

    Optional<DictionaryValue> findByAttributeIdAndValueIgnoreCase(Long attributeId, String value);
}
