package com.empproj.catalog.catalog_backend.product;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface ProductAttributeValueRepository extends JpaRepository<ProductAttributeValue, Long> {
    List<ProductAttributeValue> findAllByProductId(Long productId);

    Collection<ProductAttributeValue> findAllByProductIdIn(Collection<Long> productIds);
}
