package com.ecommerce.project.Repositories;

import com.ecommerce.project.Model.Product;
import com.ecommerce.project.config.AppConst;
import com.google.cloud.firestore.Firestore;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

/**
 * The catalog is small (~60 docs) and read on every screen, so it is cached in memory for
 * a short time. This keeps us well inside the Firestore Spark plan's 50k reads/day.
 * Every write through this repository invalidates the cache.
 */
@Repository
public class ProductRepo extends FirestoreRepository<Product> {

    private static final long CACHE_TTL_MS = 60_000;

    private volatile List<Product> cache;
    private volatile long cachedAt;

    public ProductRepo(Firestore firestore) {
        super(firestore, AppConst.PRODUCTS, Product.class);
    }

    public List<Product> findAllCached() {
        List<Product> snapshot = cache;
        if (snapshot == null || System.currentTimeMillis() - cachedAt > CACHE_TTL_MS) {
            snapshot = findAll();
            cache = snapshot;
            cachedAt = System.currentTimeMillis();
        }
        return snapshot;
    }

    public void invalidateCache() {
        cache = null;
    }

    @Override
    public void save(String id, Product entity) {
        super.save(id, entity);
        invalidateCache();
    }

    @Override
    public void update(String id, Map<String, Object> fields) {
        super.update(id, fields);
        invalidateCache();
    }

    @Override
    public void delete(String id) {
        super.delete(id);
        invalidateCache();
    }
}
