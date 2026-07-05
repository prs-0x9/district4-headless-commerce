package com.district4.commerce.component;

import com.district4.commerce.model.Product;
import com.district4.commerce.model.Variant;
import com.district4.commerce.repository.ProductRepository;
import com.district4.commerce.service.PrintifySyncService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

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
        if (count == 0) {
            log.info("ProductSeeder: database is empty — triggering initial Printify catalog sync");
            try {
                int synced = printifySyncService.syncProducts();
                log.info("ProductSeeder: seeded {} product(s) from Printify", synced);
            } catch (Exception e) {
                log.error("ProductSeeder: Printify sync failed — catalog will rely on concept products: {}",
                        e.getMessage(), e);
            }
        } else {
            log.info("ProductSeeder: {} product(s) already in database — skipping Printify sync", count);
        }

        // Concept products are always injected regardless of Printify sync result.
        // They serve as editorial anchor pieces for the current drop.
        ensureConceptProducts();
    }

    @Transactional
    void ensureConceptProducts() {
        ensureSpirePhoneCase();
        ensureSpireBlanket();
        ensureStudioDeskMat();
        ensureOnyxMagSafeWallet();
    }

    private void ensureSpirePhoneCase() {
        String id = "d4-case-spire-001";
        if (productRepository.existsById(id)) {
            log.debug("ProductSeeder: concept product '{}' already exists — skipping", id);
            return;
        }

        Product p = new Product(
                id,
                "Spire Tough Case // Concept 01",
                "Premium dual-layer tough case. Micro-text lower-margin layout on matte-finish shell.",
                4500,
                "https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=600"
        );
        p.setCollectionTag("Tough Case");
        p.setTrendTheme("THE SPIRE INCIDENT");

        addVariant(p, "d4-case-spire-001-ip16pm-mb", "iPhone 16 Pro Max", "Matte Black",  "D4-SP01-IP16PM-MB");
        addVariant(p, "d4-case-spire-001-ip16pm-af", "iPhone 16 Pro Max", "Arctic Frost", "D4-SP01-IP16PM-AF");
        addVariant(p, "d4-case-spire-001-ip16p-mb",  "iPhone 16 Pro",     "Matte Black",  "D4-SP01-IP16P-MB");
        addVariant(p, "d4-case-spire-001-ip16p-af",  "iPhone 16 Pro",     "Arctic Frost", "D4-SP01-IP16P-AF");
        addVariant(p, "d4-case-spire-001-ip15p-mb",  "iPhone 15 Pro",     "Matte Black",  "D4-SP01-IP15P-MB");
        addVariant(p, "d4-case-spire-001-ip15p-af",  "iPhone 15 Pro",     "Arctic Frost", "D4-SP01-IP15P-AF");
        addVariant(p, "d4-case-spire-001-ip15-mb",   "iPhone 15",         "Matte Black",  "D4-SP01-IP15-MB");
        addVariant(p, "d4-case-spire-001-ip15-af",   "iPhone 15",         "Arctic Frost", "D4-SP01-IP15-AF");
        addVariant(p, "d4-case-spire-001-s25u-mb",   "Samsung S25 Ultra", "Matte Black",  "D4-SP01-S25U-MB");
        addVariant(p, "d4-case-spire-001-s25u-af",   "Samsung S25 Ultra", "Arctic Frost", "D4-SP01-S25U-AF");

        productRepository.save(p);
        log.info("ProductSeeder: created concept product '{}' ({} variants)", id, p.getVariants().size());
    }

    private void ensureSpireBlanket() {
        String id = "d4-blanket-spire-001";
        if (productRepository.existsById(id)) {
            log.debug("ProductSeeder: concept product '{}' already exists — skipping", id);
            return;
        }

        Product p = new Product(
                id,
                "Spire Premium Tactical Blanket",
                "100% premium heavyweight woven textile. Geometric monochrome design. Limited run.",
                12000,
                "https://images.unsplash.com/photo-1608248597481-496100c8c836?q=80&w=600"
        );
        p.setCollectionTag("Heavyweight");
        p.setTrendTheme("THE SPIRE INCIDENT");

        // size = dimensions; color = null (single monochrome colourway)
        addVariant(p, "d4-blanket-spire-001-50x60",  "50×60 in",  null, "D4-BLNK-SP01-50X60");
        addVariant(p, "d4-blanket-spire-001-60x80",  "60×80 in",  null, "D4-BLNK-SP01-60X80");
        addVariant(p, "d4-blanket-spire-001-80x100", "80×100 in", null, "D4-BLNK-SP01-80X100");

        productRepository.save(p);
        log.info("ProductSeeder: created concept product '{}' ({} variants)", id, p.getVariants().size());
    }

    private void ensureStudioDeskMat() {
        String id = "d4-deskmat-studio-001";
        if (productRepository.existsById(id)) {
            log.debug("ProductSeeder: concept product '{}' already exists — skipping", id);
            return;
        }

        Product p = new Product(
                id,
                "Studio Desk Mat // Extended Minimalist",
                "Extended XXL desk mat in premium microfibre. Minimal monochrome surface. Non-slip rubber base.",
                3800,
                "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=600"
        );
        p.setCollectionTag("Desk Setup");

        addVariant(p, "d4-deskmat-studio-001-sm", "Small 60×30cm",  null, "D4-DM-STD01-SM");
        addVariant(p, "d4-deskmat-studio-001-lg", "Large 90×40cm",  null, "D4-DM-STD01-LG");
        addVariant(p, "d4-deskmat-studio-001-xl", "XL 120×60cm",    null, "D4-DM-STD01-XL");

        productRepository.save(p);
        log.info("ProductSeeder: created concept product '{}' ({} variants)", id, p.getVariants().size());
    }

    private void ensureOnyxMagSafeWallet() {
        String id = "d4-wallet-onyx-001";
        if (productRepository.existsById(id)) {
            log.debug("ProductSeeder: concept product '{}' already exists — skipping", id);
            return;
        }

        Product p = new Product(
                id,
                "Onyx MagSafe Slim Wallet",
                "Ultra-slim MagSafe card wallet. Vegan leather exterior. Holds 3 cards. Strong N52 magnet array.",
                5500,
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600"
        );
        p.setCollectionTag("MagSafe");

        addVariant(p, "d4-wallet-onyx-001-blk", null, "Onyx Black",    "D4-WLT-ONX01-BLK");
        addVariant(p, "d4-wallet-onyx-001-tan", null, "Sandstone Tan",  "D4-WLT-ONX01-TAN");
        addVariant(p, "d4-wallet-onyx-001-nvy", null, "Navy Slate",     "D4-WLT-ONX01-NVY");

        productRepository.save(p);
        log.info("ProductSeeder: created concept product '{}' ({} variants)", id, p.getVariants().size());
    }

    private void addVariant(Product product, String id, String size, String color, String sku) {
        Variant v = new Variant(id, product, size, color, sku);
        product.getVariants().add(v);
    }
}
