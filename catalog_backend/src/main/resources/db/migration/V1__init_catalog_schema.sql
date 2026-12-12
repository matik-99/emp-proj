-- 1. Categories (tree up to any depth, materialized path for fast subtree queries)
CREATE TABLE categories (
                            id          BIGSERIAL PRIMARY KEY,
                            parent_id   BIGINT REFERENCES categories(id) ON DELETE RESTRICT,
                            name        VARCHAR(255) NOT NULL,
                            path        VARCHAR(1024) NOT NULL, -- e.g. '/1/12/45/'
                            full_path   VARCHAR(2048) NOT NULL  -- e.g. 'Książki > Literatura > Kryminał'
);

CREATE INDEX idx_categories_parent_id ON categories(parent_id);
CREATE INDEX idx_categories_path_prefix ON categories(path varchar_pattern_ops);

-- 2. Attribute definitions
CREATE TABLE attributes (
                            id           BIGSERIAL PRIMARY KEY,
                            code         VARCHAR(100) NOT NULL UNIQUE,
                            name         VARCHAR(255) NOT NULL,
                            data_type    VARCHAR(32)  NOT NULL CHECK (data_type IN ('TEXT', 'NUMBER', 'BOOLEAN', 'DICTIONARY')),
                            required     BOOLEAN      NOT NULL DEFAULT FALSE,
                            multi_valued BOOLEAN      NOT NULL DEFAULT FALSE
);

-- 3. Attributes assigned to categories (inherited by all descendant categories)
CREATE TABLE category_attributes (
                                     category_id  BIGINT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
                                     attribute_id BIGINT NOT NULL REFERENCES attributes(id) ON DELETE CASCADE,
                                     PRIMARY KEY (category_id, attribute_id)
);

CREATE INDEX idx_category_attributes_attribute_id ON category_attributes(attribute_id);

-- 4. Dictionary values (scoped per attribute, unique per attribute)
CREATE TABLE dictionary_values (
                                   id           BIGSERIAL PRIMARY KEY,
                                   attribute_id BIGINT       NOT NULL REFERENCES attributes(id) ON DELETE CASCADE,
                                   value        VARCHAR(255) NOT NULL,
                                   CONSTRAINT uq_dictionary_attribute_value UNIQUE (attribute_id, value)
);

CREATE INDEX idx_dictionary_values_attr_value ON dictionary_values(attribute_id, value varchar_pattern_ops);

-- 5. Products
CREATE TABLE products (
                          id          BIGSERIAL PRIMARY KEY,
                          ean         VARCHAR(32)  NOT NULL UNIQUE,
                          name        VARCHAR(500) NOT NULL,
                          category_id BIGINT       NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
                          status      VARCHAR(16)  NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'ACTIVE')),
                          version     BIGINT       NOT NULL DEFAULT 0, -- JPA @Version for optimistic locking
                          updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_updated_at ON products(updated_at DESC);
CREATE INDEX idx_products_name ON products(name);

-- 6. Product attribute values (supports multi-valued attributes + orphaned flag)
CREATE TABLE product_attribute_values (
                                          id                  BIGSERIAL PRIMARY KEY,
                                          product_id          BIGINT  NOT NULL REFERENCES products(id) ON DELETE CASCADE,
                                          attribute_id        BIGINT  NOT NULL REFERENCES attributes(id) ON DELETE CASCADE,
                                          value_text          TEXT,
                                          value_number        NUMERIC(19, 4),
                                          value_boolean       BOOLEAN,
                                          dictionary_value_id BIGINT  REFERENCES dictionary_values(id) ON DELETE RESTRICT,
                                          is_orphaned         BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_pav_product_id ON product_attribute_values(product_id);
CREATE INDEX idx_pav_attribute_dict ON product_attribute_values(attribute_id, dictionary_value_id);