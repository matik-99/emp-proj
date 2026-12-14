package com.empproj.catalog.catalog_backend;

import com.empproj.catalog.catalog_backend.attribute.AttributeController;
import com.empproj.catalog.catalog_backend.attribute.AttributeService;
import com.empproj.catalog.catalog_backend.category.CategoryController;
import com.empproj.catalog.catalog_backend.category.CategoryService;
import com.empproj.catalog.catalog_backend.product.ProductController;
import com.empproj.catalog.catalog_backend.product.ProductService;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class DeleteControllerTest {

    @Test
    void deleteAttributeReturns204() throws Exception {
        AttributeService service = mock(AttributeService.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new AttributeController(service)).build();

        mockMvc.perform(delete("/api/attributes/10"))
                .andExpect(status().isNoContent());

        verify(service).deleteAttribute(10L);
    }

    @Test
    void deleteDictionaryValueReturns204() throws Exception {
        AttributeService service = mock(AttributeService.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new AttributeController(service)).build();

        mockMvc.perform(delete("/api/attributes/10/dictionary/20"))
                .andExpect(status().isNoContent());

        verify(service).deleteDictionaryValue(10L, 20L);
    }

    @Test
    void deleteCategoryReturns204() throws Exception {
        CategoryService service = mock(CategoryService.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new CategoryController(service)).build();

        mockMvc.perform(delete("/api/categories/10"))
                .andExpect(status().isNoContent());

        verify(service).deleteCategory(10L);
    }

    @Test
    void deleteProductReturns204() throws Exception {
        ProductService service = mock(ProductService.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new ProductController(service)).build();

        mockMvc.perform(delete("/api/products/10"))
                .andExpect(status().isNoContent());

        verify(service).deleteProduct(10L);
    }
}
