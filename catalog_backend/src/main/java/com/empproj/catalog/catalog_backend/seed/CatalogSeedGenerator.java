package com.empproj.catalog.catalog_backend.seed;

import java.io.IOException;
import java.io.StringReader;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import org.flywaydb.core.Flyway;
import org.postgresql.PGConnection;
import org.postgresql.copy.CopyManager;

public class CatalogSeedGenerator {

    private static final int TARGET_CATEGORIES = 500;
    private static final int MAX_CATEGORY_DEPTH = 6;
    private static final int TARGET_ATTRIBUTES = 300;
    private static final int TARGET_DICTIONARY_VALUES = 50_000;
    private static final int TARGET_PRODUCTS = 200_000;
    private static final int PRODUCT_COPY_BATCH_SIZE = 10_000;
    private static final int PAV_COPY_BATCH_SIZE = 50_000;
    private static final long SEED = 20261215L;

    private final int targetCategories;
    private final int targetAttributes;
    private final int targetDictionaryValues;
    private final int targetProducts;
    private final String seedKey;
    private final Random random = new Random(SEED);

    private CatalogSeedGenerator(boolean small) {
        targetCategories = scaledTarget(TARGET_CATEGORIES, small);
        targetAttributes = scaledTarget(TARGET_ATTRIBUTES, small);
        targetDictionaryValues = scaledTarget(TARGET_DICTIONARY_VALUES, small);
        targetProducts = scaledTarget(TARGET_PRODUCTS, small);
        seedKey = small ? "catalog_v1_5pct" : "catalog_v1_200k";
    }

    public static void main(String[] args) throws Exception {
        boolean small;
        if (args.length == 0) {
            small = false;
        } else if (args.length == 1 && "--small".equals(args[0])) {
            small = true;
        } else {
            throw new IllegalArgumentException("Usage: CatalogSeedGenerator [--small]");
        }

        String url = envOrDefault("DB_URL",
            envOrDefault("SPRING_DATASOURCE_URL", "jdbc:postgresql://localhost:5432/catalog"));
        String user = envOrDefault("DB_USER",
            envOrDefault("SPRING_DATASOURCE_USERNAME", "admin"));
        String password = envOrDefault("DB_PASSWORD",
            envOrDefault("SPRING_DATASOURCE_PASSWORD", "12345678"));

        long startNs = System.nanoTime();
        Flyway.configure()
            .dataSource(url, user, password)
            .locations("classpath:db/migration")
            .load()
            .migrate();
        try (Connection conn = DriverManager.getConnection(url, user, password)) {
            conn.setAutoCommit(false);
            new CatalogSeedGenerator(small).run(conn);
        }
        System.out.printf(Locale.ROOT, "Done in %.2f s%n",
            (System.nanoTime() - startNs) / 1_000_000_000.0);
    }

    public void run(Connection conn) throws Exception {
        ensureSeedMarkerTable(conn);
        if (isAlreadySeeded(conn)) {
            System.out.printf("Seed '%s' already applied. Skipping.%n", seedKey);
            conn.commit();
            return;
        }
        ensureCatalogTablesAreEmpty(conn);

        CopyManager copyManager = conn.unwrap(PGConnection.class).getCopyAPI();

        System.out.println("1/6 Seeding categories...");
        List<CategoryNode> categories = seedCategories(conn);

        System.out.println("2/6 Seeding attributes...");
        List<AttributeDef> attributes = seedAttributes(conn);

        System.out.println("3/6 Seeding category_attributes...");
        Map<Long, List<AttributeDef>> directCategoryAttrs =
            seedCategoryAttributes(conn, categories, attributes);
        Map<Long, List<AttributeDef>> effectiveCategoryAttrs =
            resolveInheritedAttributes(categories, directCategoryAttrs);

        System.out.println("4/6 Seeding dictionary_values via COPY...");
        Map<Long, List<Long>> dictIdsByAttribute =
            seedDictionaryValues(conn, copyManager, attributes);

        System.out.println("5/6 Seeding products via COPY...");
        List<ProductStub> products = seedProducts(conn, copyManager, categories);

        System.out.println("6/6 Seeding product_attribute_values via COPY...");
        seedProductAttributeValues(
            copyManager, products, effectiveCategoryAttrs, dictIdsByAttribute);

        markSeeded(conn);
        conn.commit();
    }

    private void ensureSeedMarkerTable(Connection conn) throws SQLException {
        try (Statement st = conn.createStatement()) {
            st.execute("""
                CREATE TABLE IF NOT EXISTS seed_history (
                    seed_key VARCHAR(100) PRIMARY KEY,
                    seeded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
                """);
        }
    }

    private boolean isAlreadySeeded(Connection conn) throws SQLException {
        try (PreparedStatement ps =
                 conn.prepareStatement("SELECT 1 FROM seed_history WHERE seed_key = ?")) {
            ps.setString(1, seedKey);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    private void ensureCatalogTablesAreEmpty(Connection conn) throws SQLException {
        String[] tables = {
            "categories", "attributes", "category_attributes", "dictionary_values",
            "products", "product_attribute_values"
        };
        try (Statement st = conn.createStatement()) {
            for (String table : tables) {
                try (ResultSet rs = st.executeQuery("SELECT EXISTS (SELECT 1 FROM " + table + ")")) {
                    rs.next();
                    if (rs.getBoolean(1)) {
                        throw new IllegalStateException(
                            "Cannot seed non-empty table '" + table
                                + "'. Use an empty database or clear the catalog tables first.");
                    }
                }
            }
        }
    }

    private void markSeeded(Connection conn) throws SQLException {
        try (PreparedStatement ps =
                 conn.prepareStatement("INSERT INTO seed_history (seed_key) VALUES (?)")) {
            ps.setString(1, seedKey);
            ps.executeUpdate();
        }
    }

    private List<CategoryNode> seedCategories(Connection conn) throws SQLException {
        List<CategoryNode> all = new ArrayList<>(targetCategories);
        String sql = """
            INSERT INTO categories (parent_id, name, path, full_path)
            VALUES (?, ?, ?, ?)
            RETURNING id
            """;

        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            for (int i = 1; i <= targetCategories; i++) {
                CategoryNode parent = null;
                int depth = 1;
                List<CategoryNode> eligibleParents = new ArrayList<>();
                for (CategoryNode category : all) {
                    if (category.depth < MAX_CATEGORY_DEPTH) {
                        eligibleParents.add(category);
                    }
                }
                if (!eligibleParents.isEmpty() && random.nextDouble() < 0.90) {
                    parent = eligibleParents.get(random.nextInt(eligibleParents.size()));
                    depth = parent.depth + 1;
                }

                String name = "Kategoria " + i;
                ps.setObject(1, parent == null ? null : parent.id);
                ps.setString(2, name);
                ps.setString(3, "/");
                ps.setString(4, name);

                long id;
                try (ResultSet rs = ps.executeQuery()) {
                    rs.next();
                    id = rs.getLong(1);
                }

                String path = parent == null ? "/" + id + "/" : parent.path + id + "/";
                String fullPath = parent == null ? name : parent.fullPath + " > " + name;
                try (PreparedStatement update =
                         conn.prepareStatement("UPDATE categories SET path = ?, full_path = ? WHERE id = ?")) {
                    update.setString(1, path);
                    update.setString(2, fullPath);
                    update.setLong(3, id);
                    update.executeUpdate();
                }
                all.add(new CategoryNode(id, name, path, fullPath, depth));
            }
        }
        return all;
    }

    private List<AttributeDef> seedAttributes(Connection conn) throws SQLException {
        String[] types = {"TEXT", "NUMBER", "BOOLEAN", "DICTIONARY"};
        double[] weights = {0.30, 0.25, 0.10, 0.35};
        List<AttributeDef> attributes = new ArrayList<>(targetAttributes);
        String sql = """
            INSERT INTO attributes (code, name, data_type, required, multi_valued)
            VALUES (?, ?, ?, ?, ?)
            RETURNING id
            """;

        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            for (int i = 1; i <= targetAttributes; i++) {
                String dataType = weightedPick(types, weights);
                String code = String.format(Locale.ROOT, "attr_%03d_%s",
                    i, dataType.toLowerCase(Locale.ROOT));
                boolean required = random.nextDouble() < 0.18;
                boolean multiValued = switch (dataType) {
                    case "DICTIONARY" -> random.nextDouble() < 0.25;
                    case "TEXT" -> random.nextDouble() < 0.10;
                    default -> false;
                };
                ps.setString(1, code);
                ps.setString(2, "Atrybut " + i + " [" + dataType + "]");
                ps.setString(3, dataType);
                ps.setBoolean(4, required);
                ps.setBoolean(5, multiValued);
                try (ResultSet rs = ps.executeQuery()) {
                    rs.next();
                    attributes.add(new AttributeDef(rs.getLong(1), dataType, required, multiValued));
                }
            }
        }
        return attributes;
    }

    private Map<Long, List<AttributeDef>> seedCategoryAttributes(
        Connection conn, List<CategoryNode> categories, List<AttributeDef> attributes
    ) throws SQLException {
        Map<Long, List<AttributeDef>> result = new HashMap<>();
        String sql = """
            INSERT INTO category_attributes (category_id, attribute_id)
            VALUES (?, ?)
            """;
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            for (CategoryNode category : categories) {
                int count = 4 + random.nextInt(9);
                List<AttributeDef> shuffled = new ArrayList<>(attributes);
                Collections.shuffle(shuffled, random);
                List<AttributeDef> assigned = new ArrayList<>(count);
                for (int i = 0; i < count; i++) {
                    AttributeDef attribute = shuffled.get(i);
                    assigned.add(attribute);
                    ps.setLong(1, category.id);
                    ps.setLong(2, attribute.id);
                    ps.addBatch();
                }
                result.put(category.id, assigned);
            }
            ps.executeBatch();
        }
        return result;
    }

    private Map<Long, List<AttributeDef>> resolveInheritedAttributes(
        List<CategoryNode> categories, Map<Long, List<AttributeDef>> directByCategory
    ) {
        Map<Long, List<AttributeDef>> resolved = new HashMap<>(categories.size());
        for (CategoryNode category : categories) {
            Set<Long> seen = new LinkedHashSet<>();
            List<AttributeDef> combined = new ArrayList<>();
            for (String token : category.path.split("/")) {
                if (token.isEmpty()) {
                    continue;
                }
                long ancestorId = Long.parseLong(token);
                for (AttributeDef attribute : directByCategory.getOrDefault(ancestorId, List.of())) {
                    if (seen.add(attribute.id)) {
                        combined.add(attribute);
                    }
                }
            }
            resolved.put(category.id, combined);
        }
        return resolved;
    }

    private Map<Long, List<Long>> seedDictionaryValues(
        Connection conn, CopyManager copyManager, List<AttributeDef> attributes
    ) throws SQLException, IOException {
        List<AttributeDef> dictionaryAttributes = attributes.stream()
            .filter(attribute -> "DICTIONARY".equals(attribute.dataType))
            .toList();
        if (dictionaryAttributes.isEmpty()) {
            throw new IllegalStateException("No DICTIONARY attributes generated");
        }

        int baseCount = targetDictionaryValues / dictionaryAttributes.size();
        int remainder = targetDictionaryValues % dictionaryAttributes.size();
        StringBuilder csv = new StringBuilder(targetDictionaryValues * 32);
        for (int i = 0; i < dictionaryAttributes.size(); i++) {
            AttributeDef attribute = dictionaryAttributes.get(i);
            int count = baseCount + (i < remainder ? 1 : 0);
            for (int value = 1; value <= count; value++) {
                csv.append(attribute.id).append(',')
                    .append("Wartosc_").append(attribute.id).append('_').append(value).append('\n');
            }
        }
        copyManager.copyIn(
            "COPY dictionary_values (attribute_id, value) FROM STDIN WITH (FORMAT CSV)",
            new StringReader(csv.toString()));

        Map<Long, List<Long>> idsByAttribute = new LinkedHashMap<>();
        for (AttributeDef attribute : dictionaryAttributes) {
            idsByAttribute.put(attribute.id, new ArrayList<>());
        }
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT id, attribute_id FROM dictionary_values ORDER BY id")) {
            while (rs.next()) {
                List<Long> ids = idsByAttribute.get(rs.getLong(2));
                if (ids != null) {
                    ids.add(rs.getLong(1));
                }
            }
        }
        return idsByAttribute;
    }

    private List<ProductStub> seedProducts(
        Connection conn, CopyManager copyManager, List<CategoryNode> categories
    ) throws SQLException, IOException {
        List<CategoryNode> deepCategories = categories.stream()
            .filter(category -> category.depth >= 3)
            .toList();
        if (deepCategories.isEmpty()) {
            deepCategories = categories;
        }

        Instant now = Instant.now();
        StringBuilder csv = new StringBuilder(PRODUCT_COPY_BATCH_SIZE * 80);
        for (int i = 1; i <= targetProducts; i++) {
            CategoryNode category = random.nextDouble() < 0.80
                ? deepCategories.get(random.nextInt(deepCategories.size()))
                : categories.get(random.nextInt(categories.size()));
            String status = random.nextDouble() < 0.75 ? "ACTIVE" : "DRAFT";
            Instant updatedAt = now.minus(random.nextInt(60 * 24 * 30), ChronoUnit.MINUTES);
            csv.append(formatEan13(590000000000L + i)).append(',')
                .append(csvEscape("Produkt " + i + " - " + category.name)).append(',')
                .append(category.id).append(',').append(status).append(",0,")
                .append(Timestamp.from(updatedAt)).append('\n');

            if (i % PRODUCT_COPY_BATCH_SIZE == 0) {
                copyProducts(copyManager, csv);
            }
        }
        if (!csv.isEmpty()) {
            copyProducts(copyManager, csv);
        }

        List<ProductStub> products = new ArrayList<>(targetProducts);
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT id, category_id, status FROM products ORDER BY id")) {
            while (rs.next()) {
                products.add(new ProductStub(rs.getLong(1), rs.getLong(2), rs.getString(3)));
            }
        }
        return products;
    }

    private void copyProducts(CopyManager copyManager, StringBuilder csv)
        throws SQLException, IOException {
        copyManager.copyIn("""
            COPY products (ean, name, category_id, status, version, updated_at)
            FROM STDIN WITH (FORMAT CSV)
            """, new StringReader(csv.toString()));
        csv.setLength(0);
    }

    private void seedProductAttributeValues(
        CopyManager copyManager,
        List<ProductStub> products,
        Map<Long, List<AttributeDef>> effectiveCategoryAttrs,
        Map<Long, List<Long>> dictIdsByAttribute
    ) throws SQLException, IOException {
        // Generated attributes are assigned to each product's category; keep the schema default.
        String copySql = """
            COPY product_attribute_values (
                product_id, attribute_id, value_text, value_number,
                value_boolean, dictionary_value_id
            ) FROM STDIN WITH (FORMAT CSV, NULL '\\N')
            """;
        StringBuilder batch = new StringBuilder(PAV_COPY_BATCH_SIZE * 48);
        int rowsInBatch = 0;
        for (ProductStub product : products) {
            List<AttributeDef> available = effectiveCategoryAttrs.get(product.categoryId);
            if (available == null) {
                throw new IllegalStateException(
                    "No assigned attributes found for category " + product.categoryId);
            }
            boolean active = "ACTIVE".equals(product.status);
            int targetRows = active ? 16 + random.nextInt(9) : 5 + random.nextInt(20);
            List<AttributeDef> shuffled = new ArrayList<>(available);
            Collections.shuffle(shuffled, random);
            int requiredCount = (int) available.stream().filter(attribute -> attribute.required).count();
            // Put required attributes first and reserve one row for each, so only DRAFT products can miss them.
            shuffled.sort(Comparator.comparing((AttributeDef attribute) -> !attribute.required));
            if (active) {
                targetRows = Math.max(targetRows, requiredCount);
            }
            int emitted = 0;
            for (AttributeDef attribute : shuffled) {
                if (emitted >= targetRows) {
                    break;
                }
                if (attribute.required && !active && random.nextDouble() < 0.35) {
                    continue;
                }
                int repeats = attribute.multiValued && !attribute.required && random.nextDouble() < 0.35
                    ? 2 + random.nextInt(2) : 1;
                for (int repeat = 0; repeat < repeats && emitted < targetRows; repeat++) {
                    appendPavRow(batch, product.id, attribute, dictIdsByAttribute);
                    emitted++;
                    rowsInBatch++;
                    if (rowsInBatch >= PAV_COPY_BATCH_SIZE) {
                        copyManager.copyIn(copySql, new StringReader(batch.toString()));
                        batch.setLength(0);
                        rowsInBatch = 0;
                    }
                }
            }
        }
        if (rowsInBatch > 0) {
            copyManager.copyIn(copySql, new StringReader(batch.toString()));
        }
    }

    private void appendPavRow(
        StringBuilder csv, long productId, AttributeDef attribute,
        Map<Long, List<Long>> dictIdsByAttribute
    ) {
        String text = "\\N";
        String number = "\\N";
        String bool = "\\N";
        String dictionaryId = "\\N";
        switch (attribute.dataType) {
            case "TEXT" -> text = csvEscape("Tekst_" + attribute.id + "_" + random.nextInt(10_000));
            case "NUMBER" -> number = BigDecimal.valueOf(random.nextDouble() * 5000.0)
                .setScale(4, RoundingMode.HALF_UP).toPlainString();
            case "BOOLEAN" -> bool = random.nextBoolean() ? "t" : "f";
            case "DICTIONARY" -> {
                List<Long> ids = dictIdsByAttribute.get(attribute.id);
                if (ids != null && !ids.isEmpty()) {
                    int index = (int) (Math.pow(random.nextDouble(), 1.6) * ids.size());
                    dictionaryId = Long.toString(ids.get(Math.min(index, ids.size() - 1)));
                }
            }
            default -> throw new IllegalStateException(
                "Unsupported data_type: " + attribute.dataType);
        }
        csv.append(productId).append(',').append(attribute.id).append(',')
            .append(text).append(',').append(number).append(',').append(bool).append(',')
            .append(dictionaryId).append('\n');
    }

    private static String formatEan13(long first12Digits) {
        String base = String.format(Locale.ROOT, "%012d", first12Digits % 1_000_000_000_000L);
        int sum = 0;
        for (int i = 0; i < 12; i++) {
            int digit = base.charAt(i) - '0';
            sum += i % 2 == 0 ? digit : digit * 3;
        }
        return base + (10 - sum % 10) % 10;
    }

    private static String csvEscape(String value) {
        if (value.indexOf(',') < 0 && value.indexOf('"') < 0
            && value.indexOf('\n') < 0 && value.indexOf('\r') < 0) {
            return value;
        }
        return '"' + value.replace("\"", "\"\"") + '"';
    }

    private String weightedPick(String[] items, double[] weights) {
        double choice = random.nextDouble();
        double cumulative = 0.0;
        for (int i = 0; i < items.length; i++) {
            cumulative += weights[i];
            if (choice <= cumulative) {
                return items[i];
            }
        }
        return items[items.length - 1];
    }

    private static String envOrDefault(String key, String fallback) {
        String value = System.getenv(key);
        return value == null || value.isBlank() ? fallback : value;
    }

    private static int scaledTarget(int fullTarget, boolean small) {
        return small ? fullTarget / 20 : fullTarget;
    }

    private record CategoryNode(long id, String name, String path, String fullPath, int depth) {}

    private record AttributeDef(long id, String dataType, boolean required, boolean multiValued) {}

    private record ProductStub(long id, long categoryId, String status) {}
}
