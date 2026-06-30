package com.district4.commerce.component;

import com.district4.commerce.repository.ProductRepository;
import com.district4.commerce.service.PrintifySyncService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class ProductSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(ProductSeeder.class);

    private final ProductRepository productRepository;
    private final PrintifySyncService printifySyncService;

    public ProductSeeder(ProductRepository productRepository, PrintifySyncService printifySyncService) {
        this.productRepository = productRepository;
        this.printifySyncService = printifySyncService;
    }

    @Override
    public void run(ApplicationArguments args) {
        long count = productRepository.count();
        if (count > 0) {
            log.info("ProductSeeder: {} product(s) already in database — skipping initial sync", count);
            return;
        }

        log.info("ProductSeeder: database is empty — triggering initial Printify catalog sync");
        try {
            int synced = printifySyncService.syncProducts();
            log.info("ProductSeeder: seeded {} products from Printify", synced);
        } catch (Exception e) {
            log.error("ProductSeeder: initial sync failed — catalog will be empty until POST /api/products/sync is called: {}",
                    e.getMessage(), e);
        }
    }
}
