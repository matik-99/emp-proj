package com.empproj.catalog.catalog_backend.category;


import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.util.Arrays;
import java.util.List;

@Entity
@Table(name = "categories")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private Category parent;

    @Column(nullable = false, length = 255)
    private  String name;

    @Column(nullable = false, length = 1024)
    private String path;

    @Column(name = "full_path", nullable = false, length = 2048)
    private String fullPath;

    protected Category() {}

    public Category(Category parent, String name, String path, String fullPath) {
        this.parent = parent;
        this.name = name;
        this.path = path;
        this.fullPath = fullPath;
    }

    public List<Long> getAncestorIds() {
        return Arrays.stream(path.split("/"))
                .filter(segment -> !segment.isBlank())
                .map(Long::valueOf)
                .toList();
    }

    public Long getId() {
        return id;
    }

    public Category getParent() {
        return parent;
    }

    public void setParent(Category parent) {
        this.parent = parent;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPath() {
        return path;
    }

    public void setPath(String path) {
        this.path = path;
    }

    public String getFullPath() {
        return fullPath;
    }

    public void setFullPath(String fullPath) {
        this.fullPath = fullPath;
    }
}
