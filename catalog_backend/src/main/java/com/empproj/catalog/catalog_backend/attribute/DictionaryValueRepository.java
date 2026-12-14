package com.empproj.catalog.catalog_backend.attribute;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;


public interface DictionaryValueRepository extends JpaRepository<DictionaryValue, Long> {

    @Query("""
            SELECT dv FROM DictionaryValue dv
            WHERE dv.attributeId = :attributeId
              AND (:q IS NULL OR :q = '' OR LOWER(dv.value) LIKE LOWER(CONCAT(:q, '%')))
            ORDER BY dv.value ASC
            """)
    Page<DictionaryValue> searchByAttributeAndPrefix(
            @Param("attributeId") Long attributeId,
            @Param("q") String query,
            Pageable pageable
    );

    Optional<DictionaryValue> findByAttributeIdAndValueIgnoreCase(Long attributeId, String value);
}
