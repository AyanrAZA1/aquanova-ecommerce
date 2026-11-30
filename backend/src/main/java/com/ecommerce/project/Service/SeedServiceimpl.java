package com.ecommerce.project.Service;

import com.ecommerce.project.Model.Category;
import com.ecommerce.project.Model.Product;
import com.ecommerce.project.Payload.SeedResponce;
import com.ecommerce.project.Repositories.CategoryRepo;
import com.ecommerce.project.Repositories.ProductRepo;
import com.google.cloud.Timestamp;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.WriteBatch;
import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.InputStreamReader;
import java.io.Reader;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.stream.Collectors;

import static com.ecommerce.project.utils.FirestoreUtils.await;

@Service
public class SeedServiceimpl implements SeedService {

    @Autowired
    private Firestore firestore;

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private CategoryRepo categoryRepo;

    private final Gson gson = new Gson();

    @Override
    public SeedResponce seedCatalog(boolean overwrite) {
        JsonObject catalog;
        try (Reader reader = new InputStreamReader(new ClassPathResource("seed/catalog.json").getInputStream(),
                StandardCharsets.UTF_8)) {
            catalog = JsonParser.parseReader(reader).getAsJsonObject();
        } catch (Exception e) {
            throw new IllegalStateException("Cannot read seed/catalog.json", e);
        }

        Set<String> existing = productRepo.findAll().stream().map(Product::getProductId).collect(Collectors.toSet());
        WriteBatch batch = firestore.batch();
        int ops = 0;

        JsonArray categories = catalog.getAsJsonArray("categories");
        for (int i = 0; i < categories.size(); i++) {
            JsonObject json = categories.get(i).getAsJsonObject();
            Category category = gson.fromJson(json, Category.class);
            String id = json.get("id").getAsString();
            category.setId(null);
            batch.set(categoryRepo.document(id), category);
            ops++;
        }

        int written = 0;
        int skipped = 0;
        JsonArray products = catalog.getAsJsonArray("products");
        for (int i = 0; i < products.size(); i++) {
            JsonObject json = products.get(i).getAsJsonObject();
            String id = json.get("productId").getAsString();
            if (existing.contains(id) && !overwrite) {
                skipped++;
                continue;
            }
            Product product = gson.fromJson(json, Product.class);
            product.setProductId(null);
            product.setActive(true);
            // stagger createdAt so "newest" sorting looks natural
            product.setCreatedAt(Timestamp.ofTimeSecondsAndNanos(Timestamp.now().getSeconds() - (long) i * 3600, 0));
            product.setUpdatedAt(Timestamp.now());
            batch.set(productRepo.document(id), product);
            written++;
            if (++ops >= 450) {
                await(batch.commit());
                batch = firestore.batch();
                ops = 0;
            }
        }
        if (ops > 0) {
            await(batch.commit());
        }
        productRepo.invalidateCache();
        return new SeedResponce(categories.size(), written, skipped);
    }
}
