package com.empproj.catalog.catalog_backend.attribute;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CategoryAttributeRepository extends JpaRepository<Attribute, Long> {

    @Modifying
    @Query(value = """
            INSERT INTO category_attributes (category_id, attribute_id)
            VALUES (:categoryId, :attributeId)
            ON CONFLICT DO NOTHING
            """, nativeQuery = true)
    void assignAttributeToCategory(@Param("categoryId") Long categoryId, @Param("attributeId") Long attributeId);
}
