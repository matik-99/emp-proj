package com.empproj.catalog.catalog_backend.category;

import com.empproj.catalog.catalog_backend.web.GlobalExceptionHandler;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.http.ResponseEntity;

import java.lang.reflect.Method;
import java.util.Optional;
import org.junit.jupiter.api.Assumptions;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class CategoryCycleTest {

    @Test
    void selfOrDescendantParentIsRejectedWithoutMutatingPaths() throws Exception {
        CategoryRepository repository = mock(CategoryRepository.class);
        CategoryService service = new CategoryService(repository);

        Category grandparent = category(1L, null, "Grandparent", "/", "Grandparent");
        Category child = category(2L, grandparent, "Child", "/1/", "Grandparent > Child");
        Category descendant = category(3L, child, "Descendant", "/1/2/", "Grandparent > Child > Descendant");

        when(repository.findById(2L)).thenReturn(Optional.of(child));
        when(repository.findById(3L)).thenReturn(Optional.of(descendant));

        Method updateParent = findUpdateParentMethod();
        Assumptions.assumeTrue(updateParent != null, "Category parent-update API is not implemented");

        Object selfRequest = newUpdateRequestType(updateParent, 2L);
        String originalPath = child.getPath();
        String originalFullPath = child.getFullPath();

        IllegalArgumentException error = assertThrows(
                IllegalArgumentException.class,
                () -> invoke(updateParent, service, 2L, selfRequest)
        );

        assertEquals("A category cannot be moved beneath itself or one of its descendants", error.getMessage());
        assertEquals(originalPath, child.getPath());
        assertEquals(originalFullPath, child.getFullPath());
        verify(repository, never()).saveAndFlush(any());
        verify(repository, never()).save(any());

        GlobalExceptionHandler handler = new GlobalExceptionHandler();
        MockHttpServletRequest httpRequest = new MockHttpServletRequest();
        httpRequest.setRequestURI("/api/categories/2");
        ResponseEntity<com.empproj.catalog.catalog_backend.web.ApiError> response =
                handler.handleBadRequest(error, httpRequest);
        assertEquals(400, response.getStatusCode().value());

        Object descendantRequest = newUpdateRequestType(updateParent, 3L);
        IllegalArgumentException descendantError = assertThrows(
                IllegalArgumentException.class,
                () -> invoke(updateParent, service, 2L, descendantRequest)
        );

        assertEquals("A category cannot be moved beneath itself or one of its descendants", descendantError.getMessage());
        assertEquals(originalPath, child.getPath());
        assertEquals(originalFullPath, child.getFullPath());
    }

    private static Method findUpdateParentMethod() {
        for (Method method : CategoryService.class.getMethods()) {
            if (method.getName().equals("updateParent")) {
                return method;
            }
        }
        return null;
    }

    private static Object newUpdateRequestType(Method updateParent, Long parentId) throws Exception {
        Class<?> requestType = updateParent.getParameterTypes()[1];
        return requestType.getConstructor(Long.class).newInstance(parentId);
    }

    private static void invoke(Method method, Object target, Long categoryId, Object request) {
        try {
            method.invoke(target, categoryId, request);
        } catch (java.lang.reflect.InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException runtimeException) {
                throw runtimeException;
            }
            throw new AssertionError(e.getCause());
        } catch (ReflectiveOperationException e) {
            throw new AssertionError(e);
        }
    }

    private static Category category(Long id, Category parent, String name, String path, String fullPath) {
        Category category = new Category(parent, name, path, fullPath);
        setId(category, id);
        return category;
    }

    private static void setId(Category category, Long id) {
        try {
            java.lang.reflect.Field field = Category.class.getDeclaredField("id");
            field.setAccessible(true);
            field.set(category, id);
        } catch (ReflectiveOperationException e) {
            throw new AssertionError(e);
        }
    }
}
