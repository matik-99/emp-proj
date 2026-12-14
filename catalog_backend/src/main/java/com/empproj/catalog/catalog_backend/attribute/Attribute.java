package com.empproj.catalog.catalog_backend.attribute;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "attributes")
public class Attribute {

    public enum DataType {
        TEXT,
        NUMBER,
        BOOLEAN,
        DICTIONARY,
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String code;

    @Column(nullable = false, length = 255)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "data_type", nullable = false, length = 32)
    private DataType dataType;

    @Column(nullable = false)
    private Boolean required;

    @Column(name = "multi_valued", nullable = false)
    private Boolean multiValued;

    protected Attribute() {}

    public Attribute(String code,
                     String name,
                     DataType dataType,
                     Boolean required,
                     Boolean multiValued) {
        this.code = code;
        this.name = name;
        this.dataType = dataType;
        this.required = required;
        this.multiValued = multiValued;
    }

    public Long getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public DataType getDataType() {
        return dataType;
    }

    public void setDataType(DataType dataType) {
        this.dataType = dataType;
    }

    public Boolean isRequired() {
        return required;
    }

    public void setRequired(Boolean required) {
        this.required = required;
    }

    public Boolean isMultiValued() {
        return multiValued;
    }

    public void setMultiValued(Boolean multiValued) {
        this.multiValued = multiValued;
    }
}
