package com.empproj.catalog.catalog_backend.product;

import com.empproj.catalog.catalog_backend.product.ProductService.CreateProductRequest;
import com.empproj.catalog.catalog_backend.product.ProductService.UpdateProductRequest;
import com.empproj.catalog.catalog_backend.web.GlobalExceptionHandler;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;
import org.springframework.data.domain.Pageable;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ProductControllerEdgeCaseTest {

    private ProductService productService;
    private MockMvc mockMvc;
    private LocalValidatorFactoryBean validator;

    @BeforeEach
    void setUp() {
        productService = mock(ProductService.class);
        validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();

        mockMvc = MockMvcBuilders.standaloneSetup(new ProductController(productService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .setValidator(validator)
                .build();
    }

    @Test
    void createBeanValidationReturns400WithFieldErrors() throws Exception {
        mockMvc.perform(post("/api/products")
                        .contentType("application/json")
                        .content("""
                                {
                                  "ean": " ",
                                  "name": "",
                                  "categoryId": null,
                                  "status": "DRAFT",
                                  "attributes": []
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.ean").exists())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.categoryId").exists());

        verifyNoInteractions(productService);
    }

    @Test
    void createOversizedFieldsReturn400WithFieldErrors() throws Exception {
        String over32Chars = "1".repeat(33);
        String over500Chars = "a".repeat(501);

        mockMvc.perform(post("/api/products")
                        .contentType("application/json")
                        .content("""
                                {
                                  "ean": "%s",
                                  "name": "%s",
                                  "categoryId": 1,
                                  "status": "DRAFT",
                                  "attributes": []
                                }
                                """.formatted(over32Chars, over500Chars)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.ean").value("ean must be at most 32 characters"))
                .andExpect(jsonPath("$.fieldErrors.name").value("name must be at most 500 characters"));

        verifyNoInteractions(productService);
    }

    @Test
    void createNestedAttributeMissingAttributeIdReturns400() throws Exception {
        mockMvc.perform(post("/api/products")
                        .contentType("application/json")
                        .content("""
                                {
                                  "ean": "5901234567890",
                                  "name": "Valid name",
                                  "categoryId": 1,
                                  "status": "DRAFT",
                                  "attributes": [
                                    { "attributeId": null, "valueText": "abc" }
                                  ]
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors['attributes[0].attributeId']")
                        .value("attributeId is required"));

        verifyNoInteractions(productService);
    }

    @Test
    void crossAttributeDictionaryValueReturns400() throws Exception {
        when(productService.create(any(CreateProductRequest.class)))
                .thenThrow(new IllegalArgumentException("Dictionary value does not belong to attribute"));

        mockMvc.perform(post("/api/products")
                        .contentType("application/json")
                        .content("""
                                {
                                  "ean": "dict-400",
                                  "name": "Cross attribute",
                                  "categoryId": 1,
                                  "status": "DRAFT",
                                  "attributes": [{"attributeId": 1, "dictionaryValueId": 99}]
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void staleProductVersionReturns409() throws Exception {
        when(productService.updateProduct(eq(10L), any(UpdateProductRequest.class)))
                .thenThrow(new OptimisticLockingFailureException(
                        "Product 10 was modified concurrently"
                ));

        mockMvc.perform(patch("/api/products/10")
                        .contentType("application/json")
                        .content("""
                                {
                                  "name": "Updated",
                                  "categoryId": null,
                                  "status": null,
                                  "version": 1
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void getProductUsesNormalizedPath() throws Exception {
        mockMvc.perform(get("/api/products/10"))
                .andExpect(status().isOk());

        verify(productService).getById(10L);
    }

    @Test
    void searchForwardsDictionaryAttributeAndValueFilters() throws Exception {
        mockMvc.perform(get("/api/products")
                        .param("attributeId", "12")
                        .param("dictionaryValueId", "34"))
                .andExpect(status().isOk());

        verify(productService).search(
                eq(null), eq(null), eq(null), eq(12L), eq(34L), any(Pageable.class)
        );
    }

    @Test
    void deleteProductReturns204() throws Exception {
        mockMvc.perform(delete("/api/products/10"))
                .andExpect(status().isNoContent());

        verify(productService).deleteProduct(10L);
    }
}