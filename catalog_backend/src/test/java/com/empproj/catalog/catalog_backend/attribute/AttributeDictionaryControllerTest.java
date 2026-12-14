package com.empproj.catalog.catalog_backend.attribute;

import com.empproj.catalog.catalog_backend.attribute.AttributeService.UpdateDictionaryValueRequest;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AttributeDictionaryControllerTest {

    @Test
    void updateDictionaryValuePassesIdsAndRequest() throws Exception {
        AttributeService service = mock(AttributeService.class);
        MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new AttributeController(service)).build();

        mockMvc.perform(put("/api/attributes/10/dictionary/20")
                        .contentType("application/json")
                        .content("{\"value\":\"Blue\"}"))
                .andExpect(status().isOk());

        verify(service).updateDictionaryValue(
                eq(10L),
                eq(20L),
                argThat((UpdateDictionaryValueRequest request) -> "Blue".equals(request.value()))
        );
    }
}
