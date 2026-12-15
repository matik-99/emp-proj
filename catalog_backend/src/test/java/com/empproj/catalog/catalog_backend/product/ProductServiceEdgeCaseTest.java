package com.empproj.catalog.catalog_backend.product;

import com.empproj.catalog.catalog_backend.attribute.Attribute;
import com.empproj.catalog.catalog_backend.attribute.Attribute.DataType;
import com.empproj.catalog.catalog_backend.attribute.AttributeService;
import com.empproj.catalog.catalog_backend.attribute.DictionaryValue;
import com.empproj.catalog.catalog_backend.attribute.DictionaryValueRepository;
import com.empproj.catalog.catalog_backend.category.Category;
import com.empproj.catalog.catalog_backend.category.CategoryService;
import com.empproj.catalog.catalog_backend.product.Product.ProductStatus;
import com.empproj.catalog.catalog_backend.product.ProductService.AttributeValueInput;
import com.empproj.catalog.catalog_backend.product.ProductService.CreateProductRequest;
import com.empproj.catalog.catalog_backend.product.ProductService.UpdateProductRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

@ExtendWith(MockitoExtension.class)
class ProductServiceEdgeCaseTest {

    @Mock
    private CategoryService categoryService;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private ProductAttributeValueRepository valueRepository;
    @Mock
    private AttributeService attributeService;
    @Mock
    private DictionaryValueRepository dictionaryValueRepository;

    @InjectMocks
    private ProductService productService;

    @Test
    void dictionarySearchRequiresBothFilterIds() {
        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> productService.search(null, null, null, 10L, null, PageRequest.of(0, 25))
        );

        assertTrue(error.getMessage().contains("must be provided together"));
        verifyNoInteractions(categoryService, productRepository, valueRepository, attributeService,
                dictionaryValueRepository);
    }

    @Test
    void dictionarySearchRejectsNonDictionaryAttributes() {
        when(attributeService.getByIdOrThrow(10L))
                .thenReturn(attribute(10L, "title", DataType.TEXT, false, false));

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> productService.search(null, null, null, 10L, 20L, PageRequest.of(0, 25))
        );

        assertTrue(error.getMessage().contains("not DICTIONARY"));
        verifyNoInteractions(categoryService, productRepository, valueRepository, dictionaryValueRepository);
    }

    @Test
    void dictionarySearchPassesTheSelectedPairToRepository() {
        when(attributeService.getByIdOrThrow(10L))
                .thenReturn(attribute(10L, "kind", DataType.DICTIONARY, false, false));
        when(dictionaryValueRepository.findById(20L))
                .thenReturn(java.util.Optional.of(new DictionaryValue(10L, "Standard")));
        when(productRepository.searchProducts(null, null, "", 10L, 20L, PageRequest.of(0, 25)))
                .thenReturn(new PageImpl<>(List.of()));

        productService.search(null, null, null, 10L, 20L, PageRequest.of(0, 25));

        verify(productRepository).searchProducts(null, null, "", 10L, 20L, PageRequest.of(0, 25));
    }

    @Test
    void activeProductInDeepInheritanceUsesAllEffectiveAttributes() {
        Category grandparent = category(1L, null, "Grandparent", "/");
        Category parent = category(2L, grandparent, "Parent", "/1/");
        Category child = category(3L, parent, "Child", "/1/2/");

        Attribute grandparentText = attribute(10L, "grand_title", DataType.TEXT, true, false);
        Attribute parentDictionary = attribute(11L, "parent_kind", DataType.DICTIONARY, false, false);
        Attribute childNumber = attribute(12L, "child_count", DataType.NUMBER, false, true);

        when(categoryService.getByIdOrThrow(3L)).thenReturn(child);
        when(attributeService.resolveEffectiveAttributesForCategory(child))
                .thenReturn(List.of(grandparentText, parentDictionary, childNumber));
        when(productRepository.existsByEan("deep-001")).thenReturn(false);
        when(productRepository.saveAndFlush(any(Product.class))).thenAnswer(invocation -> {
            Product product = invocation.getArgument(0);
            setId(product, 100L);
            return product;
        });
        when(dictionaryValueRepository.findById(50L))
                .thenReturn(java.util.Optional.of(new DictionaryValue(11L, "Standard")));
        when(valueRepository.saveAll(any())).thenAnswer(invocation -> invocation.getArgument(0));

        CreateProductRequest request = new CreateProductRequest(
                "deep-001",
                "Deep product",
                3L,
                ProductStatus.ACTIVE,
                List.of(
                        new AttributeValueInput(10L, "Required grandparent value", null, null, null),
                        new AttributeValueInput(11L, null, null, null, 50L),
                        new AttributeValueInput(12L, null, new BigDecimal("1"), null, null),
                        new AttributeValueInput(12L, null, new BigDecimal("2"), null, null)
                )
        );

        ProductService.ProductResponse response = productService.create(request);

        assertEquals(3L, response.categoryId());
        assertEquals(ProductStatus.ACTIVE, response.status());
        assertEquals(4, response.attributes().size());
        assertEquals("Standard", response.attributes().get(1).dictionaryValue());
    }

    @Test
    void activeProductStillRequiresGrandparentAttribute() {
        Category grandparent = category(1L, null, "Grandparent", "/");
        Category child = category(3L, grandparent, "Child", "/1/");
        Attribute requiredGrandparent = attribute(10L, "grand_title", DataType.TEXT, true, false);

        when(categoryService.getByIdOrThrow(3L)).thenReturn(child);
        when(attributeService.resolveEffectiveAttributesForCategory(child))
                .thenReturn(List.of(requiredGrandparent));

        CreateProductRequest request = new CreateProductRequest(
                "deep-002", "Missing grandparent", 3L, ProductStatus.ACTIVE, List.of()
        );

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> productService.create(request)
        );
        assertTrue(error.getMessage().contains("Missing required attribute"));
    }

    @Test
    void categoryMoveMarksAttributeOrphanedAndMoveBackResetsIt() {
        Category categoryA = category(20L, null, "Category A", "/");
        Category categoryB = category(21L, null, "Category B", "/");
        Attribute categoryAAttribute = attribute(30L, "category_a_only", DataType.TEXT, false, false);
        Product product = new Product("move-001", "Moved product", categoryA, ProductStatus.DRAFT);
        setId(product, 200L);

        ProductAttributeValue value = new ProductAttributeValue(
                200L, categoryAAttribute, "A value", null, null, null
        );

        when(productRepository.findById(200L)).thenReturn(java.util.Optional.of(product));
        when(categoryService.getByIdOrThrow(21L)).thenReturn(categoryB);
        when(attributeService.resolveEffectiveAttributesForCategory(categoryB)).thenReturn(List.of());
        doAnswer(invocation -> {
            setBooleanField(value, "isOrphaned", true);
            return null;
        }).when(valueRepository).markAllOrphanedByProductId(200L);
        when(valueRepository.findAllByProductId(200L)).thenReturn(List.of(value));

        ProductService.ProductResponse moved = productService.updateProduct(
                200L, new UpdateProductRequest(null, 21L, null, null)
        );

        assertTrue(moved.attributes().getFirst().orphaned());

        when(categoryService.getByIdOrThrow(20L)).thenReturn(categoryA);
        when(attributeService.resolveEffectiveAttributesForCategory(categoryA))
                .thenReturn(List.of(categoryAAttribute));
        doAnswer(invocation -> {
            setBooleanField(value, "isOrphaned", false);
            return null;
        }).when(valueRepository).updateOrphanedFlags(eq(200L), eq(List.of(30L)));

        ProductService.ProductResponse movedBack = productService.updateProduct(
                200L, new UpdateProductRequest(null, 20L, null, null)
        );

        assertFalse(movedBack.attributes().getFirst().orphaned());
    }

    @Test
    void activeValidationRequiresNewCategoryAttribute() {
        Category categoryA = category(20L, null, "Category A", "/");
        Category categoryB = category(21L, null, "Category B", "/");
        Attribute newlyRequired = attribute(31L, "b_required", DataType.TEXT, true, false);
        Product product = new Product("move-002", "Activate later", categoryA, ProductStatus.DRAFT);
        setId(product, 201L);

        when(productRepository.findById(201L)).thenReturn(java.util.Optional.of(product));
        when(categoryService.getByIdOrThrow(21L)).thenReturn(categoryB);
        when(attributeService.resolveEffectiveAttributesForCategory(categoryB))
                .thenReturn(List.of(newlyRequired));
        when(valueRepository.findAllByProductId(201L)).thenReturn(List.of());

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> productService.updateProduct(
                        201L,
                        new UpdateProductRequest(null, 21L, ProductStatus.ACTIVE, null)
                )
        );

        assertTrue(error.getMessage().contains("b_required"));
    }

    @Test
    void movingActiveProductToCategoryWithMissingRequiredAttributeDraftsIt() {
        Category categoryA = category(20L, null, "Category A", "/");
        Category categoryB = category(21L, null, "Category B", "/");
        Attribute newlyRequired = attribute(31L, "b_required", DataType.TEXT, true, false);
        Product product = new Product("move-active-001", "Active product", categoryA, ProductStatus.ACTIVE);
        setId(product, 206L);

        when(productRepository.findById(206L)).thenReturn(java.util.Optional.of(product));
        when(categoryService.getByIdOrThrow(21L)).thenReturn(categoryB);
        when(attributeService.resolveEffectiveAttributesForCategory(categoryB)).thenReturn(List.of(newlyRequired));
        when(valueRepository.findAllByProductId(206L)).thenReturn(List.of());
        when(productRepository.saveAndFlush(any(Product.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ProductService.ProductResponse response = productService.updateProduct(
                206L, new UpdateProductRequest(null, 21L, null, null)
        );

        assertEquals(ProductStatus.DRAFT, response.status());
        assertEquals(21L, response.categoryId());
    }

    @Test
    void replacingActiveProductValuesWithoutRequiredAttributeDraftsIt() {
        Category category = category(40L, null, "Required category", "/");
        Attribute required = attribute(42L, "required_text", DataType.TEXT, true, false);
        Product product = new Product("replace-active-001", "Active product", category, ProductStatus.ACTIVE);
        setId(product, 207L);

        when(productRepository.findById(207L)).thenReturn(java.util.Optional.of(product));
        when(attributeService.resolveEffectiveAttributesForCategory(category)).thenReturn(List.of(required));
        when(valueRepository.saveAllAndFlush(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(productRepository.saveAndFlush(any(Product.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ProductService.ProductResponse response = productService.replaceAttributeValues(207L, List.of());

        assertEquals(ProductStatus.DRAFT, response.status());
    }

    @Test
    void replacingActiveProductValuesWithRequiredAttributeKeepsItActive() {
        Category category = category(40L, null, "Required category", "/");
        Attribute required = attribute(42L, "required_text", DataType.TEXT, true, false);
        Product product = new Product("replace-active-002", "Active product", category, ProductStatus.ACTIVE);
        setId(product, 208L);

        when(productRepository.findById(208L)).thenReturn(java.util.Optional.of(product));
        when(attributeService.resolveEffectiveAttributesForCategory(category)).thenReturn(List.of(required));
        when(valueRepository.saveAllAndFlush(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(productRepository.saveAndFlush(any(Product.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        ProductService.ProductResponse response = productService.replaceAttributeValues(
                208L,
                List.of(new AttributeValueInput(42L, "Filled", null, null, null))
        );

        assertEquals(ProductStatus.ACTIVE, response.status());
    }

    @Test
    void dictionaryValueFromAnotherAttributeIsRejected() {
        Category category = category(40L, null, "Dictionary category", "/");
        Attribute submittedAttribute = attribute(40L, "color", DataType.DICTIONARY, false, false);
        DictionaryValue otherAttributeValue = new DictionaryValue(41L, "Red");

        when(categoryService.getByIdOrThrow(40L)).thenReturn(category);
        when(attributeService.resolveEffectiveAttributesForCategory(category))
                .thenReturn(List.of(submittedAttribute));
        when(dictionaryValueRepository.findById(99L))
                .thenReturn(java.util.Optional.of(otherAttributeValue));

        CreateProductRequest request = new CreateProductRequest(
                "dict-001",
                "Wrong dictionary",
                40L,
                ProductStatus.DRAFT,
                List.of(new AttributeValueInput(40L, null, null, null, 99L))
        );

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> productService.create(request)
        );

        assertTrue(error.getMessage().contains("does not belong"));
    }

    @Test
    void singleValuedAttributeRejectsDuplicateValues() {
        Category category = category(40L, null, "Single category", "/");
        Attribute singleText = attribute(42L, "single_text", DataType.TEXT, false, false);

        when(categoryService.getByIdOrThrow(40L)).thenReturn(category);
        when(attributeService.resolveEffectiveAttributesForCategory(category))
                .thenReturn(List.of(singleText));

        CreateProductRequest request = new CreateProductRequest(
                "single-001",
                "Duplicate single value",
                40L,
                ProductStatus.DRAFT,
                List.of(
                        new AttributeValueInput(42L, "First", null, null, null),
                        new AttributeValueInput(42L, "Second", null, null, null)
                )
        );

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> productService.create(request)
        );

        assertTrue(error.getMessage().contains("single-valued"));
    }

    @Test
    void orphanedRequiredAttributeDoesNotAllowActiveValidation() {
        Category categoryB = category(21L, null, "Category B", "/");
        Attribute attr = attribute(31L, "b_required", DataType.TEXT, true, false);
        Product product = new Product("orphan-001", "Orphaned required", categoryB, ProductStatus.DRAFT);
        setId(product, 202L);

        ProductAttributeValue orphanedValue = new ProductAttributeValue(
                202L, attr, "Old value", null, null, null
        );
        setBooleanField(orphanedValue, "isOrphaned", true);

        when(productRepository.findById(202L)).thenReturn(java.util.Optional.of(product));
        when(valueRepository.findAllByProductId(202L)).thenReturn(List.of(orphanedValue));
        when(attributeService.resolveEffectiveAttributesForCategory(categoryB))
                .thenReturn(List.of(attr));

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> productService.updateProduct(
                        202L,
                        new UpdateProductRequest(null, null, ProductStatus.ACTIVE, null)
                )
        );

        assertTrue(error.getMessage().contains("b_required"));
    }

    @Test
    void staleProductVersionThrowsOptimisticLockConflict() {
        Category category = category(40L, null, "Optimistic category", "/");
        Product product = new Product("lock-001", "Original name", category, ProductStatus.DRAFT);
        setId(product, 203L);
        product.setVersion(7L);

        when(productRepository.findById(203L)).thenReturn(java.util.Optional.of(product));

        OptimisticLockingFailureException error = assertThrows(
                OptimisticLockingFailureException.class,
                () -> productService.updateProduct(
                        203L,
                        new UpdateProductRequest("Changed name", null, null, 6L)
                )
        );

        assertTrue(error.getMessage().contains("expected version"));
    }

    @Test
    void deleteProductRemovesAttributeValuesBeforeProduct() {
        Category category = category(40L, null, "Delete category", "/");
        Product product = new Product("delete-001", "Delete product", category, ProductStatus.DRAFT);
        setId(product, 204L);

        when(productRepository.findById(204L)).thenReturn(java.util.Optional.of(product));

        productService.deleteProduct(204L);

        verify(valueRepository).deleteAllByProductId(204L);
        verify(productRepository).delete(product);
    }

    @Test
    void deleteMissingProductDoesNotDeleteAttributeValuesOrProduct() {
        when(productRepository.findById(205L)).thenReturn(java.util.Optional.empty());

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> productService.deleteProduct(205L)
        );

        assertEquals("Product not found: 205", error.getMessage());
        verify(valueRepository, never()).deleteAllByProductId(any(Long.class));
        verify(productRepository, never()).delete(any(Product.class));
    }

    private static Category category(Long id, Category parent, String name, String path) {
        Category category = new Category(parent, name, path, name);
        setId(category, id);
        return category;
    }

    private static Attribute attribute(Long id, String code, DataType type, boolean required, boolean multiValued) {
        Attribute attribute = new Attribute(code, code, type, required, multiValued);
        setId(attribute, id);
        return attribute;
    }

    private static void setId(Object target, Long id) {
        setField(target, "id", id);
    }

    private static void setBooleanField(Object target, String fieldName, Boolean value) {
        setField(target, fieldName, value);
    }

    private static void setField(Object target, String fieldName, Object value) {
        try {
            Field field = target.getClass().getDeclaredField(fieldName);
            field.setAccessible(true);
            field.set(target, value);
        } catch (ReflectiveOperationException e) {
            throw new AssertionError(e);
        }
    }
}
