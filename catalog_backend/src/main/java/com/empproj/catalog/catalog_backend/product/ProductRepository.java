package com.empproj.catalog.catalog_backend.product;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long> {

    boolean existsByEan(String ean);

    @Query(
            value = """
                    SELECT p FROM Product p
                    JOIN FETCH p.category c
                    WHERE (:pathPrefix IS NULL OR c.path LIKE :pathPrefix)
                      AND (:status IS NULL OR p.status = :status)
                      AND (:attributeId IS NULL OR EXISTS (
                           SELECT pav.id FROM ProductAttributeValue pav
                           WHERE pav.productId = p.id
                             AND pav.attribute.id = :attributeId
                             AND pav.dictionaryValue.id = :dictionaryValueId
                      ))
                      AND (:q IS NULL OR :q = ''
                           OR LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%'))
                           OR p.ean LIKE CONCAT('%', :q, '%'))
                    """,
            countQuery = """
                    SELECT COUNT(p) FROM Product p
                    JOIN p.category c
                    WHERE (:pathPrefix IS NULL OR c.path LIKE :pathPrefix)
                      AND (:status IS NULL OR p.status = :status)
                      AND (:attributeId IS NULL OR EXISTS (
                           SELECT pav.id FROM ProductAttributeValue pav
                           WHERE pav.productId = p.id
                             AND pav.attribute.id = :attributeId
                             AND pav.dictionaryValue.id = :dictionaryValueId
                      ))
                      AND (:q IS NULL OR :q = ''
                           OR LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%'))
                           OR p.ean LIKE CONCAT('%', :q, '%'))
                    """
    )
    Page<Product> searchProducts(
            @Param("pathPrefix") String pathPrefix,
            @Param("status") Product.ProductStatus status,
            @Param("q") String query,
            @Param("attributeId") Long attributeId,
            @Param("dictionaryValueId") Long dictionaryValueId,
            Pageable pageable
    );
}
