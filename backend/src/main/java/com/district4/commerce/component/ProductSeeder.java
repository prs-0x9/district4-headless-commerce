package com.district4.commerce.component;

import com.district4.commerce.model.Product;
import com.district4.commerce.model.Variant;
import com.district4.commerce.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds the seasonal retail grid. Old static-category inventory is wiped on boot and
 * replaced with the current print-on-demand mockup catalog, grouped by collectionType:
 * BACK_TO_SCHOOL, VIRAL_TRENDS, CORE_ESSENTIALS.
 */
@Component
public class ProductSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(ProductSeeder.class);

    public static final String BACK_TO_SCHOOL = "BACK_TO_SCHOOL";
    public static final String VIRAL_TRENDS = "VIRAL_TRENDS";
    public static final String CORE_ESSENTIALS = "CORE_ESSENTIALS";

    private final ProductRepository productRepository;

    public ProductSeeder(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        long stale = productRepository.count();
        if (stale > 0) {
            productRepository.deleteAll();
            log.info("ProductSeeder: wiped {} legacy product(s) from previous catalog model", stale);
        }

        seedBackToSchool();
        seedViralTrends();
        seedCoreEssentials();

        log.info("ProductSeeder: seasonal catalog ready — {} product(s) live", productRepository.count());
    }

    private void seedBackToSchool() {
        Product notebook = product(
                "d4-bts-notebook-001",
                "Minimalist Matte Notebook // Dot Grid",
                "A5 lay-flat notebook with a soft-touch matte cover. 160 pages of 120gsm dot-grid paper. Zero branding on the front — just the grid.",
                1800,
                "https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=600",
                BACK_TO_SCHOOL, "Paper Goods"
        );
        addVariant(notebook, "d4-bts-notebook-001-gr", "A5", "Graphite",     "D4-BTS-NB01-GR");
        addVariant(notebook, "d4-bts-notebook-001-bn", "A5", "Bone",         "D4-BTS-NB01-BN");
        save(notebook);

        Product bottle = product(
                "d4-bts-bottle-001",
                "Insulated Water Bottle // 24hr Cold",
                "Double-wall vacuum insulated stainless steel. Keeps cold 24 hours, hot 12. Powder-coat matte finish, leak-proof lid.",
                3200,
                "https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=600",
                BACK_TO_SCHOOL, "Hydration"
        );
        addVariant(bottle, "d4-bts-bottle-001-17-mb", "17 oz", "Matte Black", "D4-BTS-WB01-17-MB");
        addVariant(bottle, "d4-bts-bottle-001-17-st", "17 oz", "Steel",       "D4-BTS-WB01-17-ST");
        addVariant(bottle, "d4-bts-bottle-001-25-mb", "25 oz", "Matte Black", "D4-BTS-WB01-25-MB");
        save(bottle);

        Product sleeve = product(
                "d4-bts-sleeve-001",
                "Premium Laptop Sleeve // Felt & Vegan Leather",
                "Snug-fit sleeve in pressed felt with vegan leather accents. Magnetic closure, interior micro-fleece lining, exterior document pocket.",
                4200,
                "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=600",
                BACK_TO_SCHOOL, "Carry"
        );
        addVariant(sleeve, "d4-bts-sleeve-001-13", "13–14 in", null, "D4-BTS-LS01-13");
        addVariant(sleeve, "d4-bts-sleeve-001-15", "15–16 in", null, "D4-BTS-LS01-15");
        save(sleeve);

        Product backpack = product(
                "d4-bts-backpack-001",
                "Sleek Backpack // All-Day Commuter",
                "Water-resistant 20L commuter pack. Padded 16-inch laptop compartment, hidden back pocket, luggage pass-through strap.",
                6800,
                "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600",
                BACK_TO_SCHOOL, "Carry"
        );
        addVariant(backpack, "d4-bts-backpack-001-blk", null, "Onyx Black",  "D4-BTS-BP01-BLK");
        addVariant(backpack, "d4-bts-backpack-001-gry", null, "Cement Grey", "D4-BTS-BP01-GRY");
        save(backpack);
    }

    private void seedViralTrends() {
        Product sticker = product(
                "d4-vt-sticker-001",
                "Empire State Climbers // Heavyweight Die-Cut Sticker",
                "The moment, immortalised. Thick heavyweight vinyl die-cut with a matte laminate — waterproof, dishwasher-safe, fade-resistant for 3+ years.",
                600,
                "https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=600",
                VIRAL_TRENDS, "Sticker Drop"
        );
        addVariant(sticker, "d4-vt-sticker-001-3in", "3 in", null, "D4-VT-STK01-3");
        addVariant(sticker, "d4-vt-sticker-001-5in", "5 in", null, "D4-VT-STK01-5");
        save(sticker);

        Product deskMat = product(
                "d4-vt-deskmat-001",
                "Minimalist Desk Mat // Extended",
                "Extended premium microfibre desk mat. Minimal monochrome surface, anti-fray stitched edge, non-slip rubber base.",
                3800,
                "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=600",
                VIRAL_TRENDS, "Desk Setup"
        );
        addVariant(deskMat, "d4-vt-deskmat-001-lg", "Large 90×40cm", null, "D4-VT-DM01-LG");
        addVariant(deskMat, "d4-vt-deskmat-001-xl", "XL 120×60cm",   null, "D4-VT-DM01-XL");
        save(deskMat);

        Product phoneCase = product(
                "d4-vt-case-001",
                "Premium Phone Case // Dual-Layer Matte",
                "Precision-fit dual-layer tough case with a soft-touch matte shell. Raised bezel screen protection, wireless-charging compatible.",
                4500,
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600",
                VIRAL_TRENDS, "Tough Case"
        );
        addVariant(phoneCase, "d4-vt-case-001-ip16pm", "iPhone 16 Pro Max", "Matte Black", "D4-VT-PC01-IP16PM");
        addVariant(phoneCase, "d4-vt-case-001-ip16p",  "iPhone 16 Pro",     "Matte Black", "D4-VT-PC01-IP16P");
        addVariant(phoneCase, "d4-vt-case-001-s25u",   "Samsung S25 Ultra", "Matte Black", "D4-VT-PC01-S25U");
        save(phoneCase);
    }

    private void seedCoreEssentials() {
        Product mug = product(
                "d4-ce-mug-001",
                "Daily Ceramic Mug // Matte Glaze",
                "Everyday ceramic mug with a satin matte exterior glaze and glossy interior. Microwave and dishwasher safe.",
                2200,
                "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?q=80&w=600",
                CORE_ESSENTIALS, "Drinkware"
        );
        addVariant(mug, "d4-ce-mug-001-11", "11 oz", null, "D4-CE-MG01-11");
        addVariant(mug, "d4-ce-mug-001-15", "15 oz", null, "D4-CE-MG01-15");
        save(mug);

        Product organizer = product(
                "d4-ce-organizer-001",
                "Tech Organizer // Cable & Carry",
                "Zip-around tech pouch with elastic cable loops, mesh accessory pockets, and a padded slot for a power bank. Water-resistant shell.",
                3600,
                "https://images.unsplash.com/photo-1608248597481-496100c8c836?q=80&w=600",
                CORE_ESSENTIALS, "Organization"
        );
        addVariant(organizer, "d4-ce-organizer-001-blk", null, "Onyx Black",  "D4-CE-TO01-BLK");
        addVariant(organizer, "d4-ce-organizer-001-gry", null, "Cement Grey", "D4-CE-TO01-GRY");
        save(organizer);

        Product keychain = product(
                "d4-ce-keychain-001",
                "Durable Keychain // Milled Alloy",
                "CNC-milled alloy keychain with a heavy-duty split ring and quick-release clasp. Micro-engraved District4 mark.",
                1200,
                "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=600",
                CORE_ESSENTIALS, "Everyday Carry"
        );
        addVariant(keychain, "d4-ce-keychain-001-blk", null, "Anodized Black", "D4-CE-KC01-BLK");
        addVariant(keychain, "d4-ce-keychain-001-slv", null, "Raw Silver",     "D4-CE-KC01-SLV");
        save(keychain);
    }

    private Product product(String id, String title, String description, int priceCents,
                            String imageUrl, String collectionType, String collectionTag) {
        Product p = new Product(id, title, description, priceCents, imageUrl);
        p.setCollectionType(collectionType);
        p.setCollectionTag(collectionTag);
        p.setActive(true);
        return p;
    }

    private void addVariant(Product product, String id, String size, String color, String sku) {
        Variant v = new Variant(id, product, size, color, sku);
        product.getVariants().add(v);
    }

    private void save(Product p) {
        productRepository.save(p);
        log.info("ProductSeeder: seeded '{}' [{}] ({} variants)", p.getId(), p.getCollectionType(), p.getVariants().size());
    }
}
