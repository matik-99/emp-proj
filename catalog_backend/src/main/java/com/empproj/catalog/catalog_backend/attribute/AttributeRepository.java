package com.empproj.catalog.catalog_backend.attribute;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AttributeRepository extends JpaRepository<Attribute, Long> {
    Optional<Attribute> findByCodeIgnoreCase(String code);
}
