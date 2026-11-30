package com.ecommerce.project.config;

import com.ecommerce.project.Payload.SeedResponce;
import com.ecommerce.project.Repositories.ProductRepo;
import com.ecommerce.project.Service.SeedService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** On a brand-new Firestore (no products yet) loads the 60-product catalog once at startup. */
@Component
public class CatalogSeeder implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(CatalogSeeder.class);

    @Value("${app.seed-on-startup:false}")
    private boolean seedOnStartup;

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private SeedService seedService;

    @Override
    public void run(ApplicationArguments args) {
        if (!seedOnStartup) {
            return;
        }
        try {
            if (productRepo.collection().limit(1).get().get().isEmpty()) {
                SeedResponce r = seedService.seedCatalog(false);
                logger.info("Seeded catalog: {} categories, {} products", r.getCategories(), r.getProductsWritten());
            } else {
                logger.info("Catalog already present - skipping seed");
            }
        } catch (Exception e) {
            logger.error("Catalog seed on startup failed", e);
        }
    }
}
