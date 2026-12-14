package com.empproj.catalog.catalog_backend.category;

import org.junit.jupiter.api.Test;

import java.lang.reflect.Field;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class CategoryServiceDeleteTest {

    @Test
    void deleteCategoryDeletesFoundCategory() {
        CategoryRepository repository = mock(CategoryRepository.class);
        Category category = new Category(null, "Electronics", "/", "Electronics");
        setId(category, 10L);
        when(repository.findById(10L)).thenReturn(Optional.of(category));
        CategoryService service = new CategoryService(repository);

        service.deleteCategory(10L);

        verify(repository).delete(category);
    }

    @Test
    void deleteMissingCategoryDoesNotCallRepositoryDelete() {
        CategoryRepository repository = mock(CategoryRepository.class);
        when(repository.findById(11L)).thenReturn(Optional.empty());
        CategoryService service = new CategoryService(repository);

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> service.deleteCategory(11L)
        );

        assertEquals("Category not found: 11", error.getMessage());
        verify(repository, never()).delete(any(Category.class));
    }

    private static void setId(Category category, Long id) {
        try {
            Field field = Category.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(category, id);
        } catch (ReflectiveOperationException e) {
            throw new AssertionError(e);
        }
    }
}
