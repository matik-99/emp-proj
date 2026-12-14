package com.empproj.catalog.catalog_backend.category;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class CategoryService {

    public record CategoryResponse(Long id, Long parentId, String name, String path, String fullPath) {
        static CategoryResponse from(Category category) {
            return new CategoryResponse(
                    category.getId(),
                    category.getParent() != null ?  category.getParent().getId() : null,
                    category.getName(),
                    category.getPath(),
                    category.getFullPath()
            );
        }
    }

    public record CreateCategoryRequest(String name, Long parentId) {}

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryResponse> findAll() {
        return categoryRepository.findAllByOrderByNameAsc()
                .stream()
                .map(CategoryResponse::from)
                .toList();
    }

    public Category getByIdOrThrow(Long id) {
        return categoryRepository.findById(id).orElseThrow(
                () -> new IllegalArgumentException("Category not found: " + id));
    }

    @Transactional
    public CategoryResponse create(CreateCategoryRequest request) {
        Category parent = null;
        String parentPath = "/";
        String parentFullPath = "";

        if (request.parentId != null) {
            parent = getByIdOrThrow(request.parentId);
            parentPath = parent.getPath();
            parentFullPath = parent.getFullPath() + " > ";
        }

        Category category = new Category(
                parent,
                request.name,
                parentPath,
                parentFullPath + request.name.trim()
        );

        Category saved = categoryRepository.saveAndFlush(category);
        String resolvedPath = (parent == null ? "/" : parent.getPath()) + saved.getId() + "/";
        saved.setPath(resolvedPath);

        return CategoryResponse.from(saved);
    }

    @Transactional
    public void deleteCategory(Long categoryId) {
        Category category = getByIdOrThrow(categoryId);
        categoryRepository.delete(category);
    }
}
