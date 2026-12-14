package com.empproj.catalog.catalog_backend.attribute;

import com.empproj.catalog.catalog_backend.attribute.Attribute.DataType;
import com.empproj.catalog.catalog_backend.category.Category;
import com.empproj.catalog.catalog_backend.category.CategoryService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class AttributeService {

    private final DictionaryValueRepository dictionaryValueRepository;
    private final AttributeRepository attributeRepository;
    private final CategoryService categoryService;
    private final CategoryAttributeRepository categoryAttributeRepository;

    public record AttributeResponse(
            Long id,
            String code,
            String name,
            DataType dataType,
            Boolean required,
            Boolean multiValued
    ) {
        static AttributeResponse from(Attribute attribute) {
            return new AttributeResponse(
                    attribute.getId(),
                    attribute.getCode(),
                    attribute.getName(),
                    attribute.getDataType(),
                    attribute.isRequired(),
                    attribute.isMultiValued());
        }
    }

    public record DictionaryValueResponse(
            Long id,
            Long attributeId,
            String value
    ) {
        static DictionaryValueResponse from(DictionaryValue dictionaryValue) {
            return new DictionaryValueResponse(
                    dictionaryValue.getId(),
                    dictionaryValue.getAttributeId(),
                    dictionaryValue.getValue()
            );
        }
    }

    public record CreateAttributeRequest(
            String code,
            String name,
            DataType dataType,
            boolean required,
            boolean multiValued
    ) {}

    public record CreateDictionaryValueRequest(String value) {}

    public record UpdateDictionaryValueRequest(String value) {}

    public AttributeService(AttributeRepository attributeRepository, CategoryService categoryService, CategoryAttributeRepository categoryAttributeRepository, DictionaryValueRepository dictionaryValueRepository) {
        this.attributeRepository = attributeRepository;
        this.categoryService = categoryService;
        this.categoryAttributeRepository = categoryAttributeRepository;
        this.dictionaryValueRepository = dictionaryValueRepository;
    }

    public List<AttributeResponse> findAll() {
        return attributeRepository.findAll().stream().map(AttributeResponse::from).toList();
    }

    public Attribute getByIdOrThrow(Long id) {
        return attributeRepository.findById(id).orElseThrow(
                () -> new IllegalArgumentException("Attribute not found: " + id));
    }

    @Transactional
    public AttributeResponse createAttribute(CreateAttributeRequest request) {
        Attribute attribute = new Attribute(
                request.code().trim(),
                request.name().trim(),
                request.dataType(),
                request.required(),
                request.multiValued()
        );
        Attribute saved = attributeRepository.save(attribute);
        return AttributeResponse.from(saved);
    }

    @Transactional
    public void assignAttributeToCategory(Long categoryId, Long attributeId) {
        categoryService.getByIdOrThrow(categoryId);
        getByIdOrThrow(attributeId);
        categoryAttributeRepository.assignAttributeToCategory(categoryId, attributeId);
    }

    @Transactional
    public DictionaryValueResponse createDictionaryValue(Long attributeId, CreateDictionaryValueRequest request) {
        Attribute attribute = getByIdOrThrow(attributeId);
        if (attribute.getDataType() != DataType.DICTIONARY) {
            throw new IllegalArgumentException("Attribute is not DICTIONARY attribute");
        }

        String rawValue = request.value();
        String value = rawValue == null ? "" : rawValue.trim();
        if (value.isEmpty()) {
            throw new IllegalArgumentException("Dictionary value cannot be empty");
        }

        return dictionaryValueRepository.findByAttributeIdAndValueIgnoreCase(attributeId, value)
                .map(DictionaryValueResponse::from)
                .orElseGet(() -> {
                    try {
                        DictionaryValue saved = dictionaryValueRepository.saveAndFlush(
                                new DictionaryValue(attributeId, value)
                        );
                        return DictionaryValueResponse.from(saved);
                    } catch (DataIntegrityViolationException e) {
                        // Another request inserted the same value concurrently
                        return dictionaryValueRepository.findByAttributeIdAndValueIgnoreCase(attributeId, value)
                                .map(DictionaryValueResponse::from)
                                .orElseThrow(() -> e);
                    }
                });

    }

    @Transactional
    public void deleteAttribute(Long attributeId) {
        Attribute attribute = getByIdOrThrow(attributeId);
        attributeRepository.delete(attribute);
    }

    @Transactional
    public DictionaryValueResponse updateDictionaryValue(
            Long attributeId,
            Long dictionaryValueId,
            UpdateDictionaryValueRequest request) {
        Attribute attribute = getByIdOrThrow(attributeId);
        if (attribute.getDataType() != DataType.DICTIONARY) {
            throw new IllegalArgumentException("Attribute is not DICTIONARY attribute");
        }

        DictionaryValue dictionaryValue = dictionaryValueRepository.findById(dictionaryValueId)
                .orElseThrow(() -> new IllegalArgumentException("Dictionary value not found: " + dictionaryValueId));
        if (!attributeId.equals(dictionaryValue.getAttributeId())) {
            throw new IllegalArgumentException(
                    "Dictionary value " + dictionaryValueId + " does not belong to attribute " + attributeId);
        }

        String rawValue = request.value();
        String value = rawValue == null ? "" : rawValue.trim();
        if (value.isEmpty()) {
            throw new IllegalArgumentException("Dictionary value cannot be empty");
        }

        dictionaryValueRepository.findByAttributeIdAndValueIgnoreCase(attributeId, value)
                .ifPresent(existing -> {
                    if (!existing.getId().equals(dictionaryValueId)) {
                        throw new IllegalArgumentException("Dictionary value already exists: " + value);
                    }
                });

        dictionaryValue.setValue(value);
        return DictionaryValueResponse.from(dictionaryValueRepository.saveAndFlush(dictionaryValue));
    }

    @Transactional
    public void deleteDictionaryValue(Long attributeId, Long dictionaryValueId) {
        Attribute attribute = getByIdOrThrow(attributeId);
        if (attribute.getDataType() != DataType.DICTIONARY) {
            throw new IllegalArgumentException("Attribute is not DICTIONARY attribute");
        }

        DictionaryValue dictionaryValue = dictionaryValueRepository.findById(dictionaryValueId)
                .orElseThrow(() -> new IllegalArgumentException("Dictionary value not found: " + dictionaryValueId));
        if (!attributeId.equals(dictionaryValue.getAttributeId())) {
            throw new IllegalArgumentException(
                    "Dictionary value " + dictionaryValueId + " does not belong to attribute " + attributeId);
        }

        dictionaryValueRepository.delete(dictionaryValue);
    }

    public List<Attribute> resolveEffectiveAttributesForCategory(Category category) {
        List<Long> ancestorIds = category.getAncestorIds();
        if (ancestorIds.isEmpty()) {
            return List.of();
        }
        return categoryAttributeRepository.findEffectiveAttributesForCategoryIds(ancestorIds);
    }

    public List<AttributeResponse> getEffectiveAttributesForCategory(Long categoryId) {
        Category category = categoryService.getByIdOrThrow(categoryId);
        return resolveEffectiveAttributesForCategory(category).stream().map(AttributeService.AttributeResponse::from).toList();
    }

    public Page<DictionaryValueResponse> searchDictionaryValue(Long attributeId, String query, Pageable pageable) {
        Attribute attribute = getByIdOrThrow(attributeId);
        if (attribute.getDataType() != DataType.DICTIONARY) {
            throw new IllegalArgumentException("Attribute is not DICTIONARY attribute");
        }

        String normalizedQuery = query != null ? query.trim() : "";
        return dictionaryValueRepository.searchByAttributeAndPrefix(attributeId, normalizedQuery, pageable)
                .map(DictionaryValueResponse::from);
    }
}
