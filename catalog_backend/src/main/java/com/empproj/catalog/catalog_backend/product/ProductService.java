package com.empproj.catalog.catalog_backend.product;

import com.empproj.catalog.catalog_backend.attribute.Attribute;
import com.empproj.catalog.catalog_backend.attribute.Attribute.DataType;
import com.empproj.catalog.catalog_backend.attribute.AttributeService;
import com.empproj.catalog.catalog_backend.attribute.DictionaryValue;
import com.empproj.catalog.catalog_backend.attribute.DictionaryValueRepository;
import com.empproj.catalog.catalog_backend.category.Category;
import com.empproj.catalog.catalog_backend.category.CategoryService;
import com.empproj.catalog.catalog_backend.product.Product.ProductStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final CategoryService categoryService;
    private final ProductRepository productRepository;
    private final ProductAttributeValueRepository productAttributeValueRepository;
    private final AttributeService attributeService;
    private final DictionaryValueRepository dictionaryValueRepository;

    public ProductService(CategoryService categoryService, ProductRepository productRepository, ProductAttributeValueRepository productAttributeValueRepository, AttributeService attributeService, DictionaryValueRepository dictionaryValueRepository) {
        this.categoryService = categoryService;
        this.productRepository = productRepository;
        this.productAttributeValueRepository = productAttributeValueRepository;
        this.attributeService = attributeService;
        this.dictionaryValueRepository = dictionaryValueRepository;
    }

    public record ProductAttributeValueResponse(
            Long id,
            String attributeName,
            String valueText,
            BigDecimal valueNumber,
            Boolean valueBoolean,
            String dictionaryValue,
            Boolean orphaned
    ) {
        static ProductAttributeValueResponse from(ProductAttributeValue productAttributeValue) {
            return new ProductAttributeValueResponse(
                    productAttributeValue.getId(),
                    productAttributeValue.getAttribute().getName(),
                    productAttributeValue.getValueText(),
                    productAttributeValue.getValueNumber(),
                    productAttributeValue.getValueBoolean(),
                    productAttributeValue.getDictionaryValue() == null
                            ? null
                            : productAttributeValue.getDictionaryValue().getValue(),
                    productAttributeValue.isOrphaned()
            );
        }
    }

    public record ProductResponse(
            Long id,
            String ean,
            String name,
            Long categoryId,
            String categoryFullPath,
            ProductStatus status,
            Long version,
            Instant updatedAt,
            List<ProductAttributeValueResponse> attributes
    ) {
        static ProductResponse from(Product product, List<ProductAttributeValue> values) {
            return new ProductResponse(
                    product.getId(),
                    product.getEan(),
                    product.getName(),
                    product.getCategory().getId(),
                    product.getCategory().getFullPath(),
                    product.getStatus(),
                    product.getVersion(),
                    product.getUpdatedAt(),
                    values.stream().map(ProductAttributeValueResponse::from).toList()
            );
        }
    }

    public record AttributeValueInput(
            @NotNull(message = "attributeId is required")
            Long attributeId,
            String valueText,
            BigDecimal valueNumber,
            Boolean valueBoolean,
            Long dictionaryValueId
    ) {}

    public record CreateProductRequest(
            @NotBlank(message = "ean is required")
            @Size(max = 32, message = "ean must be at most 32 characters")
            String ean,
            @NotBlank(message = "name is required")
            @Size(max = 500, message = "name must be at most 500 characters")
            String name,
            @NotNull(message = "categoryId is required")
            Long categoryId,
            ProductStatus status,
            List<@Valid AttributeValueInput> attributes
    ) {}

    public record UpdateProductRequest(
            @Size(max = 500, message = "name must be at most 500 characters")
            String name,
            Long categoryId,
            ProductStatus status,
            Long version
    ) {}

    public Product getByIdOrThrow(Long productId) {
        return productRepository.findById(productId).orElseThrow(
                () -> new IllegalArgumentException("Product not found: " + productId)
        );
    }

    public ProductResponse getById(Long productId) {
        Product product = getByIdOrThrow(productId);
        return ProductResponse.from(product, productAttributeValueRepository.findAllByProductId(product.getId()));
    }

    private List<ProductAttributeValue> validateAndBuildAttributeValues(
            List<AttributeValueInput> inputs,
            Category category,
            Long productId,
            boolean enforceRequired) {
        List<Attribute> allowedAttributes = attributeService.resolveEffectiveAttributesForCategory(category);
        Map<Long, Attribute> allowedAttrsById = allowedAttributes
                .stream()
                .collect(Collectors.toMap(Attribute::getId, Function.identity()));

        Map<Long, Integer> countsByAttrId = inputs
                .stream()
                .collect(Collectors.toMap(AttributeValueInput::attributeId, i -> 1, Integer::sum));

        Set<Long> providedAttrIds = new HashSet<>(countsByAttrId.keySet());

        if (enforceRequired) {
            for (Attribute attr : allowedAttributes) {
                if (attr.isRequired() && !providedAttrIds.contains(attr.getId())) {
                    throw new IllegalArgumentException("Missing required attribute: " + attr.getCode());
                }
            }
        }

        List<ProductAttributeValue> built = new ArrayList<>(inputs.size());
        for (AttributeValueInput input : inputs) {
            Attribute attr = allowedAttrsById.get(input.attributeId());
            if (attr == null) {
                throw new IllegalArgumentException(
                        "Attribute " + input.attributeId() + " is not applicable to category " + category.getId()
                );
            }
            if (!attr.isMultiValued() && countsByAttrId.getOrDefault(attr.getId(), 0) > 1) {
                throw new IllegalArgumentException("Attribute is single-valued: " + attr.getCode());
            }
            built.add(validateSingleInput(productId, attr, input));
        }
        return built;
    }

    private ProductAttributeValue validateSingleInput(Long productId, Attribute attr, AttributeValueInput input) {
        DataType type = attr.getDataType();
        return switch (type) {
            case TEXT -> {
                if (input.valueText() == null || input.valueText().trim().isEmpty()) {
                    throw new IllegalArgumentException("Text value required for attribute: " + attr.getCode());
                }
                yield new ProductAttributeValue(productId, attr, input.valueText().trim(), null, null, null);
            }
            case NUMBER -> {
                if (input.valueNumber() == null) {
                    throw new IllegalArgumentException("Number value required for attribute: " + attr.getCode());
                }
                yield new ProductAttributeValue(productId, attr, null, input.valueNumber(), null, null);
            }
            case BOOLEAN -> {
                if (input.valueBoolean() == null) {
                    throw new IllegalArgumentException("Boolean value required for attribute: " + attr.getCode());
                }
                yield new ProductAttributeValue(productId, attr, null, null, input.valueBoolean(), null);
            }
            case DICTIONARY -> {
                if (input.dictionaryValueId() == null) {
                    throw new IllegalArgumentException("Dictionary value ID required for attribute: " + attr.getCode());
                }
                DictionaryValue dictionaryValue = dictionaryValueRepository.findById(input.dictionaryValueId())
                        .filter(dv -> dv.getAttributeId().equals(attr.getId()))
                        .orElseThrow(() -> new IllegalArgumentException(
                                "Dictionary value " + input.dictionaryValueId() + " does not belong to attribute " + attr.getCode()
                        ));
                yield new ProductAttributeValue(productId, attr, null, null, null, dictionaryValue);
            }
        };
    }

    @Transactional
    public ProductResponse create(CreateProductRequest request) {
        String ean = request.ean() == null ? "" : request.ean().trim();
        if (ean.isEmpty()) {
            throw new IllegalArgumentException("EAN cannot be blank");
        }
        if (ean.length() > 32) {
            throw new IllegalArgumentException("EAN exceeds max length 32");
        }
        if (productRepository.existsByEan(ean)) {
            throw new IllegalArgumentException("Product already exists with EAN: " + ean);
        }

        String name = request.name() == null ? "" : request.name().trim();
        if (name.isEmpty()) {
            throw new IllegalArgumentException("Product name cannot be blank");
        }

        Category category = categoryService.getByIdOrThrow(request.categoryId());
        ProductStatus status = request.status() != null ? request.status() : ProductStatus.DRAFT;
        List<AttributeValueInput> inputs = request.attributes() != null ? request.attributes() : List.of();

        List<ProductAttributeValue> resolvedAttributeValues = validateAndBuildAttributeValues(inputs,
                category,
                null,
                status == ProductStatus.ACTIVE
        );

        Product savedProduct = productRepository.saveAndFlush(new Product(ean, name, category, status));

        List<ProductAttributeValue> attributeValuesToSave = resolvedAttributeValues
                .stream().map(
                value -> new ProductAttributeValue(
                        savedProduct.getId(),
                        value.getAttribute(),
                        value.getValueText(),
                        value.getValueNumber(),
                        value.getValueBoolean(),
                        value.getDictionaryValue()
                )
        ).toList();

        List<ProductAttributeValue> savedAttributeValues = productAttributeValueRepository.saveAll(attributeValuesToSave);
        return ProductResponse.from(savedProduct, savedAttributeValues);
    }

    public Page<ProductResponse> search(Long categoryId,
                                        ProductStatus status,
                                        String query,
                                        Long attributeId,
                                        Long dictionaryValueId,
                                        Pageable pageable) {
        if ((attributeId == null) != (dictionaryValueId == null)) {
            throw new IllegalArgumentException("attributeId and dictionaryValueId must be provided together");
        }
        if (attributeId != null) {
            Attribute attribute = attributeService.getByIdOrThrow(attributeId);
            if (attribute.getDataType() != DataType.DICTIONARY) {
                throw new IllegalArgumentException("Attribute is not DICTIONARY attribute");
            }
            DictionaryValue dictionaryValue = dictionaryValueRepository.findById(dictionaryValueId)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Dictionary value not found: " + dictionaryValueId
                    ));
            if (!dictionaryValue.getAttributeId().equals(attributeId)) {
                throw new IllegalArgumentException("Dictionary value does not belong to attribute");
            }
        }
        String pathPrefix = null;
        if (categoryId != null) {
            Category category = categoryService.getByIdOrThrow(categoryId);
            pathPrefix = category.getPath() + "%";
        }
        String normalizedQuery = query != null ? query.trim() : "";
        Page<Product> page = productRepository.searchProducts(
                pathPrefix, status, normalizedQuery, attributeId, dictionaryValueId, pageable
        );
        List<Long> productIds = page.getContent().stream().map(Product::getId).toList();

        Map<Long, List<ProductAttributeValue>> valuesByProductId = productIds.isEmpty() ? Collections.emptyMap()
                : productAttributeValueRepository.findAllByProductIdIn(productIds)
                .stream()
                .collect(Collectors.groupingBy(ProductAttributeValue::getProductId));

        return page.map(product -> ProductResponse.from(
                product,
                valuesByProductId.getOrDefault(product.getId(), List.of())));
    }

    @Transactional
    public ProductResponse updateProduct(Long productId, UpdateProductRequest request) {
        Product product = getByIdOrThrow(productId);

        if (request.version() != null && !request.version().equals(product.getVersion())) {
            throw new OptimisticLockingFailureException(
                    "Product " + productId + " was modified concurrently (expected version "
                            + request.version() + ", actual " + product.getVersion() + ")"
            );
        }

        if (request.name() != null) {
            String trimmedName = request.name().trim();
            if (trimmedName.isEmpty()) {
                throw new IllegalArgumentException("Product name cannot be blank");
            }
            product.setName(trimmedName);
        }

        boolean categoryChanged = false;
        if (request.categoryId() != null && !request.categoryId().equals(product.getCategory().getId())) {
            Category newCategory = categoryService.getByIdOrThrow(request.categoryId());
            product.setCategory(newCategory);
            categoryChanged = true;
        }

        if (categoryChanged) {
            List<Long> allowedIds = attributeService.resolveEffectiveAttributesForCategory(product.getCategory())
                    .stream()
                    .map(Attribute::getId)
                    .toList();
            if (allowedIds.isEmpty()) {
                productAttributeValueRepository.markAllOrphanedByProductId(product.getId());
            } else {
                productAttributeValueRepository.updateOrphanedFlags(product.getId(), allowedIds);
            }
        }

        ProductStatus status = request.status() != null ? request.status() : product.getStatus();
        List<ProductAttributeValue> currentValues = productAttributeValueRepository.findAllByProductId(product.getId());

        if (request.status() == ProductStatus.ACTIVE) {
            validateRequiredAttributesPresent(product.getCategory(), currentValues);
        } else if (status == ProductStatus.ACTIVE
                && !findMissingRequiredAttributes(product.getCategory(), currentValues).isEmpty()) {
            status = ProductStatus.DRAFT;
        }

        product.setStatus(status);
        product.touch();
        productRepository.saveAndFlush(product);

        return ProductResponse.from(product, currentValues);
    }

    private void validateRequiredAttributesPresent(Category category, List<ProductAttributeValue> existingValues) {
        List<Attribute> missingAttributes = findMissingRequiredAttributes(category, existingValues);
        if (!missingAttributes.isEmpty()) {
            throw new IllegalArgumentException(
                    "Cannot activate product; missing required attribute: " + missingAttributes.getFirst().getCode()
            );
        }
    }

    private List<Attribute> findMissingRequiredAttributes(
            Category category,
            List<ProductAttributeValue> existingValues) {
        List<Attribute> effectiveAttributes = attributeService.resolveEffectiveAttributesForCategory(category);
        Set<Long> activeAttrIds = existingValues.stream()
                .filter(v -> !v.isOrphaned())
                .map(ProductAttributeValue::getAttribute)
                .map(Attribute::getId)
                .collect(Collectors.toSet());

        return effectiveAttributes.stream()
                .filter(Attribute::isRequired)
                .filter(attr -> !activeAttrIds.contains(attr.getId()))
                .toList();
    }

    @Transactional
    public ProductResponse replaceAttributeValues(Long productId, List<AttributeValueInput> inputValues) {
        Product product = getByIdOrThrow(productId);
        List<AttributeValueInput> resolvedInputs = inputValues != null ? inputValues : List.of();

        List<ProductAttributeValue> attributeValues = validateAndBuildAttributeValues(
                resolvedInputs,
                product.getCategory(),
                product.getId(),
                false
        );

        productAttributeValueRepository.deleteAllByProductId(product.getId());
        List<ProductAttributeValue> savedAttributeValues =
                productAttributeValueRepository.saveAllAndFlush(attributeValues);

        if (product.getStatus() == ProductStatus.ACTIVE
                && !findMissingRequiredAttributes(product.getCategory(), savedAttributeValues).isEmpty()) {
            product.setStatus(ProductStatus.DRAFT);
        }

        product.touch();
        Product savedProduct = productRepository.saveAndFlush(product);
        return ProductResponse.from(savedProduct, savedAttributeValues);
    }

    @Transactional
    public void deleteProduct(Long productId) {
        Product product = getByIdOrThrow(productId);
        productAttributeValueRepository.deleteAllByProductId(product.getId());
        productRepository.delete(product);
    }
}
