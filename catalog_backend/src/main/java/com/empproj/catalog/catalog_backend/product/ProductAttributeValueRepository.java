package com.empproj.catalog.catalog_backend.product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface ProductAttributeValueRepository extends JpaRepository<ProductAttributeValue, Long> {
    List<ProductAttributeValue> findAllByProductId(Long productId);

    Collection<ProductAttributeValue> findAllByProductIdIn(Collection<Long> productIds);

    @Modifying(clearAutomatically = true)
    @Query("""
            UPDATE ProductAttributeValue pav
            SET pav.isOrphaned = CASE WHEN pav.attribute.id IN (:allowedAttributeIds) THEN false ELSE true END
            WHERE pav.productId = :productId
            """)
    void updateOrphanedFlags(
            @Param("productId") Long productId,
            @Param("allowedAttributeIds") Collection<Long> allowedAttributeIds
    );

    @Modifying(clearAutomatically = true)
    @Query("UPDATE ProductAttributeValue pav SET pav.isOrphaned = true WHERE pav.productId = :productId")
    void markAllOrphanedByProductId(@Param("productId") Long productId);

    void deleteAllByProductId(Long productId);
}
