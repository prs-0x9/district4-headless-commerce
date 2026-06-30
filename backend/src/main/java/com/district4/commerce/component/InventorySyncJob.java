package com.district4.commerce.component;

import com.district4.commerce.service.PrintifySyncService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Periodic inventory sync that pulls all product variants from Printify every 6 hours
 * and updates the local PostgreSQL database. This keeps the {@code variants.available}
 * column current without relying on live API calls during high-traffic browsing.
 *
 * <p>Schedule: fires at 00:00, 06:00, 12:00, and 18:00 server time.
 */
@Component
public class InventorySyncJob {

    private static final Logger log = LoggerFactory.getLogger(InventorySyncJob.class);

    private final PrintifySyncService printifySyncService;

    public InventorySyncJob(PrintifySyncService printifySyncService) {
        this.printifySyncService = printifySyncService;
    }

    @Scheduled(cron = "0 0 */6 * * *")
    public void syncInventory() {
        log.info("InventorySyncJob: scheduled inventory sync starting");
        try {
            int synced = printifySyncService.syncProducts();
            log.info("InventorySyncJob: sync complete — {} product(s) updated in database", synced);
        } catch (Exception e) {
            log.error("InventorySyncJob: sync failed — variants may be stale: {}", e.getMessage(), e);
        }
    }
}
