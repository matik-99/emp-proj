package com.empproj.catalog.catalog_backend.attribute;

import com.empproj.catalog.catalog_backend.attribute.AttributeService.AttributeResponse;
import com.empproj.catalog.catalog_backend.attribute.AttributeService.CreateAttributeRequest;
import com.empproj.catalog.catalog_backend.attribute.AttributeService.DictionaryValueResponse;
import com.empproj.catalog.catalog_backend.attribute.AttributeService.CreateDictionaryValueRequest;
import com.empproj.catalog.catalog_backend.attribute.AttributeService.UpdateAttributeRequest;
import com.empproj.catalog.catalog_backend.attribute.AttributeService.UpdateDictionaryValueRequest;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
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
@RequestMapping("/api")
public class AttributeController {

    private final AttributeService attributeService;

    public AttributeController(AttributeService attributeService) {
        this.attributeService = attributeService;
    }

    @GetMapping("/attributes")
    public List<AttributeResponse> listAttributes() {
        return attributeService.findAll();
    }

    @PostMapping("/attributes")
    @ResponseStatus(HttpStatus.CREATED)
    public AttributeResponse createAttribute(@RequestBody CreateAttributeRequest request) {
        return attributeService.createAttribute(request);
    }

    @PostMapping("/categories/{categoryId}/attributes/{attributeId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void assignAttributeToCategory(@PathVariable Long categoryId, @PathVariable Long attributeId) {
        attributeService.assignAttributeToCategory(categoryId, attributeId);
    }

    @PostMapping("/attributes/{attributeId}/dictionary")
    @ResponseStatus(HttpStatus.CREATED)
    public DictionaryValueResponse addDictionaryValue(
            @PathVariable Long attributeId,
            @RequestBody CreateDictionaryValueRequest request) {

        return attributeService.createDictionaryValue(attributeId, request);
    }

    @GetMapping("/categories/{categoryId}/attributes")
    public List<AttributeResponse> getCategoryAttributes(@PathVariable Long categoryId) {
        return attributeService.getEffectiveAttributesForCategory(categoryId);
    }

    @GetMapping("/attributes/{attributeId}/dictionary")
    public Page<DictionaryValueResponse> searchDictionary(@PathVariable Long attributeId,
                                                          @RequestParam(required = false) String query,
                                                          @PageableDefault(size = 25) Pageable pageable) {
        return attributeService.searchDictionaryValue(attributeId, query, pageable);
    }

    @PutMapping("/attributes/{attributeId}/dictionary/{dictionaryValueId}")
    public DictionaryValueResponse updateDictionaryValue(
            @PathVariable Long attributeId,
            @PathVariable Long dictionaryValueId,
            @RequestBody UpdateDictionaryValueRequest request) {
        return attributeService.updateDictionaryValue(attributeId, dictionaryValueId, request);
    }

    @DeleteMapping("/attributes/{attributeId}/dictionary/{dictionaryValueId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDictionaryValue(
            @PathVariable Long attributeId,
            @PathVariable Long dictionaryValueId) {
        attributeService.deleteDictionaryValue(attributeId, dictionaryValueId);
    }

    @DeleteMapping("/attributes/{attributeId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAttribute(@PathVariable Long attributeId) {
        attributeService.deleteAttribute(attributeId);
    }

    @PatchMapping("/attributes/{attributeId}")
    public AttributeResponse updateAttribute(
            @PathVariable Long attributeId,
            @Valid @RequestBody UpdateAttributeRequest request) {
        return attributeService.updateAttribute(attributeId, request);
    }
}
