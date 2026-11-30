package com.ecommerce.project.Service;

import com.ecommerce.project.Payload.SeedResponce;

public interface SeedService {

    /** Loads seed/catalog.json (categories + 50+ products) into Firestore. */
    SeedResponce seedCatalog(boolean overwrite);
}
