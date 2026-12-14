package com.empproj.catalog.catalog_backend.attribute;

import com.empproj.catalog.catalog_backend.category.CategoryService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AttributeServiceDeleteTest {

    @Mock
    private AttributeRepository attributeRepository;
    @Mock
    private CategoryService categoryService;
    @Mock
    private CategoryAttributeRepository categoryAttributeRepository;
    @Mock
    private DictionaryValueRepository dictionaryValueRepository;

    @Test
    void assignAttributeToCategoryUsesCategoryIdThenAttributeId() {
        when(categoryService.getByIdOrThrow(20L)).thenReturn(
                new com.empproj.catalog.catalog_backend.category.Category(null, "Electronics", "/", "Electronics")
        );
        Attribute attribute = new Attribute("color", "Color", Attribute.DataType.DICTIONARY, false, false);
        setId(attribute, 10L);
        when(attributeRepository.findById(10L)).thenReturn(Optional.of(attribute));
        AttributeService service = new AttributeService(
                attributeRepository, categoryService, categoryAttributeRepository, dictionaryValueRepository
        );

        service.assignAttributeToCategory(20L, 10L);

        verify(categoryAttributeRepository).assignAttributeToCategory(20L, 10L);
    }

    @Test
    void deleteAttributeDeletesFoundAttribute() {
        Attribute attribute = new Attribute("color", "Color", Attribute.DataType.DICTIONARY, false, false);
        setId(attribute, 10L);
        when(attributeRepository.findById(10L)).thenReturn(Optional.of(attribute));
        AttributeService service = new AttributeService(
                attributeRepository, categoryService, categoryAttributeRepository, dictionaryValueRepository
        );

        service.deleteAttribute(10L);

        verify(attributeRepository).delete(attribute);
    }

    @Test
    void deleteMissingAttributeDoesNotCallRepositoryDelete() {
        when(attributeRepository.findById(11L)).thenReturn(Optional.empty());
        AttributeService service = new AttributeService(
                attributeRepository, categoryService, categoryAttributeRepository, dictionaryValueRepository
        );

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> service.deleteAttribute(11L)
        );

        assertEquals("Attribute not found: 11", error.getMessage());
        verify(attributeRepository, never()).delete(any(Attribute.class));
    }

    @Test
    void deleteDictionaryValueDeletesMatchingValue() {
        Attribute attribute = new Attribute("color", "Color", Attribute.DataType.DICTIONARY, false, false);
        setId(attribute, 10L);
        DictionaryValue dictionaryValue = new DictionaryValue(10L, "Red");
        setDictionaryValueId(dictionaryValue, 20L);
        when(attributeRepository.findById(10L)).thenReturn(Optional.of(attribute));
        when(dictionaryValueRepository.findById(20L)).thenReturn(Optional.of(dictionaryValue));
        AttributeService service = new AttributeService(
                attributeRepository, categoryService, categoryAttributeRepository, dictionaryValueRepository
        );

        service.deleteDictionaryValue(10L, 20L);

        verify(dictionaryValueRepository).delete(dictionaryValue);
    }

    @Test
    void deleteDictionaryValueRejectsCrossAttributeValue() {
        Attribute attribute = new Attribute("color", "Color", Attribute.DataType.DICTIONARY, false, false);
        setId(attribute, 10L);
        DictionaryValue dictionaryValue = new DictionaryValue(11L, "Red");
        setDictionaryValueId(dictionaryValue, 20L);
        when(attributeRepository.findById(10L)).thenReturn(Optional.of(attribute));
        when(dictionaryValueRepository.findById(20L)).thenReturn(Optional.of(dictionaryValue));
        AttributeService service = new AttributeService(
                attributeRepository, categoryService, categoryAttributeRepository, dictionaryValueRepository
        );

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> service.deleteDictionaryValue(10L, 20L)
        );

        assertEquals("Dictionary value 20 does not belong to attribute 10", error.getMessage());
        verify(dictionaryValueRepository, never()).delete(any(DictionaryValue.class));
    }

    private static void setId(Attribute attribute, Long id) {
        try {
            Field field = Attribute.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(attribute, id);
        } catch (ReflectiveOperationException e) {
            throw new AssertionError(e);
        }
    }

    private static void setDictionaryValueId(DictionaryValue dictionaryValue, Long id) {
        try {
            Field field = DictionaryValue.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(dictionaryValue, id);
        } catch (ReflectiveOperationException e) {
            throw new AssertionError(e);
        }
    }
}
