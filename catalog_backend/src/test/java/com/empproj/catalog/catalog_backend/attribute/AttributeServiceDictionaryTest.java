package com.empproj.catalog.catalog_backend.attribute;

import com.empproj.catalog.catalog_backend.attribute.AttributeService.UpdateDictionaryValueRequest;
import com.empproj.catalog.catalog_backend.category.CategoryService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AttributeServiceDictionaryTest {

    @Mock
    private AttributeRepository attributeRepository;
    @Mock
    private CategoryService categoryService;
    @Mock
    private CategoryAttributeRepository categoryAttributeRepository;
    @Mock
    private DictionaryValueRepository dictionaryValueRepository;

    @Test
    void updateDictionaryValueUpdatesAndReturnsValue() {
        Attribute attribute = new Attribute("color", "Color", Attribute.DataType.DICTIONARY, false, false);
        setId(attribute, 10L);
        DictionaryValue dictionaryValue = new DictionaryValue(10L, "Red");
        setId(dictionaryValue, 20L);
        when(attributeRepository.findById(10L)).thenReturn(Optional.of(attribute));
        when(dictionaryValueRepository.findById(20L)).thenReturn(Optional.of(dictionaryValue));
        when(dictionaryValueRepository.findByAttributeIdAndValueIgnoreCase(10L, "Blue"))
                .thenReturn(Optional.empty());
        when(dictionaryValueRepository.saveAndFlush(dictionaryValue)).thenReturn(dictionaryValue);
        AttributeService service = new AttributeService(
                attributeRepository, categoryService, categoryAttributeRepository, dictionaryValueRepository
        );

        AttributeService.DictionaryValueResponse response =
                service.updateDictionaryValue(10L, 20L, new UpdateDictionaryValueRequest(" Blue "));

        assertEquals("Blue", dictionaryValue.getValue());
        assertEquals(20L, response.id());
        assertEquals(10L, response.attributeId());
        assertEquals("Blue", response.value());
        verify(dictionaryValueRepository).saveAndFlush(dictionaryValue);
    }

    @Test
    void updateDictionaryValueRejectsEmptyValue() {
        Attribute attribute = new Attribute("color", "Color", Attribute.DataType.DICTIONARY, false, false);
        setId(attribute, 10L);
        DictionaryValue dictionaryValue = new DictionaryValue(10L, "Red");
        setId(dictionaryValue, 20L);
        when(attributeRepository.findById(10L)).thenReturn(Optional.of(attribute));
        when(dictionaryValueRepository.findById(20L)).thenReturn(Optional.of(dictionaryValue));
        AttributeService service = new AttributeService(
                attributeRepository, categoryService, categoryAttributeRepository, dictionaryValueRepository
        );

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> service.updateDictionaryValue(10L, 20L, new UpdateDictionaryValueRequest(" "))
        );

        assertEquals("Dictionary value cannot be empty", error.getMessage());
    }

    private static void setId(Attribute attribute, Long id) {
        setField(Attribute.class, attribute, "id", id);
    }

    private static void setId(DictionaryValue dictionaryValue, Long id) {
        setField(DictionaryValue.class, dictionaryValue, "id", id);
    }

    private static void setField(Class<?> type, Object target, String fieldName, Long id) {
        try {
            Field field = type.getDeclaredField(fieldName);
            field.setAccessible(true);
            field.set(target, id);
        } catch (ReflectiveOperationException e) {
            throw new AssertionError(e);
        }
    }
}
