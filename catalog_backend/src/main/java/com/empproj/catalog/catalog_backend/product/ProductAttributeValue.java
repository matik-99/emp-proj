package com.empproj.catalog.catalog_backend.product;

import com.empproj.catalog.catalog_backend.attribute.Attribute;
import com.empproj.catalog.catalog_backend.attribute.DictionaryValue;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "product_attribute_values")
public class ProductAttributeValue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attribute_id", nullable = false)
    private Attribute attribute;

    @Column(name = "value_text", columnDefinition = "TEXT")
    private String valueText;

    @Column(name = "value_number")
    private BigDecimal valueNumber;

    @Column(name = "value_boolean")
    private Boolean valueBoolean;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dictionary_value_id")
    private DictionaryValue dictionaryValue;

    @Column(name = "is_orphaned",  nullable = false)
    private Boolean isOrphaned = false;

    protected ProductAttributeValue() {}

    public ProductAttributeValue(Long productId, Attribute attribute, String valueText, BigDecimal valueNumber, Boolean valueBoolean, DictionaryValue dictionaryValue) {
        this.productId = productId;
        this.attribute = attribute;
        this.valueText = valueText;
        this.valueNumber = valueNumber;
        this.valueBoolean = valueBoolean;
        this.dictionaryValue = dictionaryValue;
        this.isOrphaned = false;
    }

    public Long getId() {
        return id;
    }

    public Long getProductId() {
        return productId;
    }

    public Attribute getAttribute() {
        return attribute;
    }

    public String getValueText() {
        return valueText;
    }

    public BigDecimal getValueNumber() {
        return valueNumber;
    }

    public Boolean getValueBoolean() {
        return valueBoolean;
    }

    public DictionaryValue getDictionaryValue() {
        return dictionaryValue;
    }

    public Boolean isOrphaned() {
        return isOrphaned;
    }
}
