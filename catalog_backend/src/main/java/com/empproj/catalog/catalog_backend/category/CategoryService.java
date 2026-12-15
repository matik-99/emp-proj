package com.empproj.catalog.catalog_backend.category;

import jakarta.validation.constraints.Size;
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

    public record UpdateParentRequest(
            @Size(max = 255, message = "name must be at most 255 characters")
            String name,
            Long parentId
    ) {
    }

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

    @Transactional
    public CategoryResponse updateParent(Long categoryId, UpdateParentRequest request) {
        Category category = getByIdOrThrow(categoryId);
        if (request.name() != null) {
            String name = request.name().trim();
            if (name.isEmpty()) {
                throw new IllegalArgumentException("Category name cannot be blank");
            }
            category.setName(name);
        }

        if (request.parentId() != null) {
            Category newParent = getByIdOrThrow(request.parentId());
            if (newParent.getId().equals(categoryId)) {
                throw new IllegalArgumentException(
                        "A category cannot be moved beneath itself or one of its descendants");
            }

            if (newParent.getAncestorIds().contains(categoryId)
                    || isDescendantOf(categoryId, newParent)) {
                throw new IllegalArgumentException(
                        "A category cannot be moved beneath itself or one of its descendants");
            }

            category.setParent(newParent);
        }

        updateCategoryPaths(category);

        List<Category> categories = categoryRepository.findAllByOrderByNameAsc();
        updateDescendantPaths(category, categories);

        Category saved = categoryRepository.save(category);
        categoryRepository.flush();
        return CategoryResponse.from(saved);
    }

    private void updateDescendantPaths(Category ancestor, List<Category> categories) {
        for (Category candidate : categories) {
            if (candidate != ancestor
                    && candidate.getParent() != null
                    && candidate.getParent().getId().equals(ancestor.getId())) {
                updateCategoryPaths(candidate);
                updateDescendantPaths(candidate, categories);
            }
        }
    }

    private void updateCategoryPaths(Category category) {
        Category parent = category.getParent();
        category.setPath((parent == null ? "/" : parent.getPath()) + category.getId() + "/");
        category.setFullPath((parent == null ? "" : parent.getFullPath() + " > ") + category.getName());
    }

    private boolean isDescendantOf(Long candidateId, Category ancestor) {
        if (candidateId.equals(ancestor.getId())) {
            return true;
        }

        Category parent = ancestor.getParent();
        while (parent != null) {
            if (parent.getId().equals(candidateId)) {
                return true;
            }
            parent = parent.getParent();
        }
        return ancestor.getAncestorIds().contains(candidateId);
    }
}
