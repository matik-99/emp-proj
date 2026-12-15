package com.empproj.catalog.catalog_backend.product;

import com.empproj.catalog.catalog_backend.product.Product.ProductStatus;
import com.empproj.catalog.catalog_backend.product.ProductService.ProductResponse;
import com.empproj.catalog.catalog_backend.product.ProductService.CreateProductRequest;
import com.empproj.catalog.catalog_backend.product.ProductService.UpdateProductRequest;
import com.empproj.catalog.catalog_backend.product.ProductService.AttributeValueInput;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping("/{productId}")
    public ProductResponse getProduct(@PathVariable("productId") Long productId) {
        return productService.getById(productId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse createProduct(@Valid @RequestBody CreateProductRequest request) {
        return productService.create(request);
    }

    @GetMapping
    public Page<ProductResponse> searchProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) ProductStatus status,
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Long attributeId,
            @RequestParam(required = false) Long dictionaryValueId,
            @PageableDefault(size = 25, sort = "updatedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return productService.search(categoryId, status, query, attributeId, dictionaryValueId, pageable);
    }

    @PatchMapping("/{productId}")
    public ProductResponse updateProduct(@PathVariable Long productId,
                                         @RequestBody UpdateProductRequest request) {
        return productService.updateProduct(productId, request);
    }

    @PutMapping("/{productId}/atributes")
    public ProductResponse updateProductAttributes(
            @PathVariable Long productId,
            @RequestBody List<@Valid AttributeValueInput> attributes) {
        return productService.replaceAttributeValues(productId, attributes);
    }

    @DeleteMapping("/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProduct(@PathVariable Long productId) {
        productService.deleteProduct(productId);
    }
}
