package com.project.ecommerce.config;

import com.project.ecommerce.entity.Brand;
import com.project.ecommerce.entity.Category;
import com.project.ecommerce.entity.Product;
import com.project.ecommerce.enums.ProductStatus;
import com.project.ecommerce.repository.BrandRepository;
import com.project.ecommerce.repository.CategoryRepository;
import com.project.ecommerce.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final String IMAGE_BASE_URL = "https://images.unsplash.com/";
    private static final String IMAGE_PARAMS = "?auto=format&fit=crop&w=900&q=80";

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;

    public DataSeeder(
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            ProductRepository productRepository
    ) {
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.productRepository = productRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Map<String, Product> existingProducts = productRepository.findAll().stream()
                .collect(Collectors.toMap(
                        product -> key(product.getProductName()),
                        Function.identity(),
                        (existing, ignored) -> existing,
                        HashMap::new
                ));
        Product garmentSteamer = existingProducts.get(key("Vespera Compact Garment Steamer"));
        Product airFryer = existingProducts.get(key("Philips 3000 Series Air Fryer"));
        if (garmentSteamer != null) {
            garmentSteamer.setImageUrl(imageUrl("photo-1732605556119-cefb5faaf313"));
            productRepository.save(garmentSteamer);
        }
        if (airFryer != null) {
            airFryer.setImageUrl(imageUrl("photo-1695089028114-ce28248f0ab9"));
            productRepository.save(airFryer);
        }

        if (productRepository.count() > 0 && brandRepository.count() > 0) {
            return;
        }

        Map<String, Category> categories = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(
                        category -> key(category.getCategoryName()),
                        Function.identity(),
                        (existing, ignored) -> existing,
                        HashMap::new
                ));
        ensureCategory(categories, "Electronics", "Everyday electronics and entertainment.", "photo-1498049794561-7780e7231661");
        ensureCategory(categories, "Home Appliances", "Reliable appliances for a comfortable home.", "photo-1556911220-e15b29be8c8f");
        ensureCategory(categories, "Gadgets & Wearables", "Smart devices and accessories for life on the go.", "photo-1523275335684-37898b6baf30");
        ensureCategory(categories, "Clothing & Apparel", "Thoughtfully designed clothing for every day.", "photo-1483985988355-763728e1935b");
        ensureCategory(categories, "Footwear", "Comfortable, versatile footwear for every occasion.", "photo-1542291026-7eec264c27ff");
        ensureCategory(categories, "Home & Living", "Considered pieces to make a house feel like home.", "photo-1616486338812-3dadae4b4ace");
        ensureCategory(categories, "Kitchen & Dining", "Useful essentials for cooking and sharing meals.", "photo-1556911220-bff31c812dba");
        ensureCategory(categories, "Beauty & Personal Care", "Daily care and beauty essentials.", "photo-1596462502278-27bfdc403348");
        ensureCategory(categories, "Furniture", "Functional furniture with timeless design.", "photo-1555041469-a586c61ea9bc");
        ensureCategory(categories, "Bags & Accessories", "Practical bags and finishing touches.", "photo-1548036328-c9fa89d128fa");

        Map<String, Brand> brands = brandRepository.findAll().stream()
                .collect(Collectors.toMap(
                        brand -> key(brand.getBrandName()),
                        Function.identity(),
                        (existing, ignored) -> existing,
                        HashMap::new
                ));
        ensureBrand(brands, "Vespera Studio");
        ensureBrand(brands, "Sony");
        ensureBrand(brands, "Dyson");
        ensureBrand(brands, "Philips");
        ensureBrand(brands, "Atelier Loom");
        ensureBrand(brands, "Bose");
        ensureBrand(brands, "Uniqlo");
        ensureBrand(brands, "Muji");
        ensureBrand(brands, "Samsung");
        ensureBrand(brands, "Nike");

        addProduct(existingProducts, categories, brands, "Electronics", "Sony", "Sony WH-CH720N Wireless Headphones",
                "Lightweight wireless noise-cancelling headphones with a balanced, detailed sound.", 8990, 15, 42,
                "photo-1505740420928-5e560c06d30e");
        addProduct(existingProducts, categories, brands, "Electronics", "Samsung", "Samsung Galaxy Tab A9",
                "A compact tablet with a vivid display and room-filling quad speakers.", 12999, 10, 28,
                "photo-1544244015-0df4b3ffc6b0");
        addProduct(existingProducts, categories, brands, "Electronics", "Vespera Studio", "Vespera Arc Bluetooth Speaker",
                "A portable speaker with warm, clear audio and an all-day battery.", 1799, 0, 65,
                "photo-1608043152269-423dbba4e7e1");

        addProduct(existingProducts, categories, brands, "Home Appliances", "Dyson", "Dyson V8 Slim Cordless Vacuum",
                "A lightweight cordless vacuum designed for quick and thorough home cleaning.", 32900, 12, 14,
                "photo-1558317374-067fb5f30001");
        addProduct(existingProducts, categories, brands, "Home Appliances", "Philips", "Philips 3000 Series Air Fryer",
                "Make crisp family favourites with rapid air circulation and simple controls.", 8999, 20, 33,
                "photo-1695089028114-ce28248f0ab9");
        addProduct(existingProducts, categories, brands, "Home Appliances", "Vespera Studio", "Vespera Compact Garment Steamer",
                "A quick-heating handheld steamer for refreshing clothes at home or away.", 1499, 10, 54,
                "photo-1732605556119-cefb5faaf313");

        addProduct(existingProducts, categories, brands, "Gadgets & Wearables", "Samsung", "Samsung Galaxy Watch6 40mm",
                "Track workouts, sleep and daily activity with a bright, comfortable smartwatch.", 22999, 15, 21,
                "photo-1523275335684-37898b6baf30");
        addProduct(existingProducts, categories, brands, "Gadgets & Wearables", "Sony", "Sony LinkBuds S",
                "Compact true wireless earbuds with adaptive noise cancellation and clear calls.", 14990, 18, 30,
                "photo-1606220945770-b5b6c2c55bf1");
        addProduct(existingProducts, categories, brands, "Gadgets & Wearables", "Vespera Studio", "Vespera Pulse Fitness Band",
                "A slim activity tracker with heart-rate monitoring and a bright colour display.", 1999, 0, 48,
                "photo-1575311373937-040b8e1fd5b6");

        addProduct(existingProducts, categories, brands, "Clothing & Apparel", "Uniqlo", "Uniqlo Premium Linen Shirt",
                "A breathable, relaxed-fit linen shirt made for warm days and easy layering.", 3990, 10, 40,
                "photo-1598033129183-c4f50c736f10");
        addProduct(existingProducts, categories, brands, "Clothing & Apparel", "Atelier Loom", "Atelier Loom Everyday Cotton Kurta",
                "A soft cotton kurta with a clean silhouette and subtle hand-finished details.", 1799, 0, 36,
                "photo-1583743814966-8936f37f4678");
        addProduct(existingProducts, categories, brands, "Clothing & Apparel", "Muji", "Muji Organic Cotton Overshirt",
                "An easy-to-wear organic cotton layer with practical pockets and a relaxed fit.", 5490, 20, 25,
                "photo-1529139574466-a303027c1d8b");

        addProduct(existingProducts, categories, brands, "Footwear", "Nike", "Nike Revolution 7 Running Shoes",
                "Lightweight daily trainers with a cushioned ride for road runs and errands.", 3695, 10, 44,
                "photo-1542291026-7eec264c27ff");
        addProduct(existingProducts, categories, brands, "Footwear", "Vespera Studio", "Vespera Leather Everyday Loafers",
                "Versatile genuine leather loafers with a cushioned footbed and flexible sole.", 4299, 15, 26,
                "photo-1533867617858-e7b97e060509");
        addProduct(existingProducts, categories, brands, "Footwear", "Nike", "Nike Air Max Excee",
                "A modern, comfortable sneaker inspired by a classic running silhouette.", 8995, 20, 18,
                "photo-1542291026-7eec264c27ff");

        addProduct(existingProducts, categories, brands, "Home & Living", "Muji", "Muji Aroma Diffuser",
                "A quiet ultrasonic diffuser that adds a gentle, calming scent to any room.", 7990, 10, 19,
                "photo-1608571423902-eed4a5ad8108");
        addProduct(existingProducts, categories, brands, "Home & Living", "Atelier Loom", "Atelier Loom Handwoven Cushion Cover",
                "A textured, handwoven cotton cover that brings warmth to a sofa or reading nook.", 1299, 0, 51,
                "photo-1584100936595-c0654b55a2e2");
        addProduct(existingProducts, categories, brands, "Home & Living", "Vespera Studio", "Vespera Ceramic Table Lamp",
                "A sculptural ceramic base and soft linen shade create a warm evening glow.", 11900, 25, 12,
                "photo-1507473885765-e6ed057f782c");

        addProduct(existingProducts, categories, brands, "Kitchen & Dining", "Philips", "Philips Daily Collection Mixer Grinder",
                "A dependable three-jar mixer grinder for everyday chopping, blending and grinding.", 4299, 12, 32,
                "photo-1556911220-bff31c812dba");
        addProduct(existingProducts, categories, brands, "Kitchen & Dining", "Muji", "Muji Stainless Steel Pour-Over Kettle",
                "A balanced gooseneck kettle for controlled pouring and consistently brewed coffee.", 2499, 0, 27,
                "photo-1495474472287-4d71bcdd2085");
        addProduct(existingProducts, categories, brands, "Kitchen & Dining", "Vespera Studio", "Vespera Stoneware Dinner Set",
                "A durable four-piece stoneware set with a tactile glaze for everyday dining.", 6499, 20, 16,
                "photo-1490645935967-10de6ba17061");

        addProduct(existingProducts, categories, brands, "Beauty & Personal Care", "Philips", "Philips OneBlade Face + Body",
                "A versatile rechargeable trimmer for comfortable grooming and precise edging.", 2499, 15, 39,
                "photo-1621607512214-68297480165e");
        addProduct(existingProducts, categories, brands, "Beauty & Personal Care", "Vespera Studio", "Vespera Botanical Skincare Set",
                "A gentle daily-care trio featuring a cleanser, hydrating serum and moisturiser.", 1899, 0, 47,
                "photo-1608248543803-ba4f8c70ae0b");
        addProduct(existingProducts, categories, brands, "Beauty & Personal Care", "Dyson", "Dyson Supersonic Hair Dryer",
                "A premium hair dryer engineered for fast drying with intelligent heat control.", 35900, 8, 9,
                "photo-1522335789203-aabd1fc54bc9");

        addProduct(existingProducts, categories, brands, "Furniture", "Muji", "Muji Oak Side Table",
                "A solid oak side table with a compact footprint and clean, timeless lines.", 18900, 10, 11,
                "photo-1499933374294-4584851497cc");
        addProduct(existingProducts, categories, brands, "Furniture", "Atelier Loom", "Atelier Loom Lounge Chair",
                "A supportive upholstered lounge chair with a solid wood frame and relaxed profile.", 42900, 15, 6,
                "photo-1567532329502-7f6f4aeb5c15");
        addProduct(existingProducts, categories, brands, "Furniture", "Vespera Studio", "Vespera Modular Bookshelf",
                "A versatile modular bookshelf with sturdy shelves for books, plants and keepsakes.", 15999, 5, 8,
                "photo-1594620302200-9a762244a156");

        addProduct(existingProducts, categories, brands, "Bags & Accessories", "Nike", "Nike Heritage Backpack",
                "A practical everyday backpack with a roomy main compartment and padded straps.", 2295, 10, 46,
                "photo-1553062407-98eeb64c6a62");
        addProduct(existingProducts, categories, brands, "Bags & Accessories", "Atelier Loom", "Atelier Loom Leather Crossbody Bag",
                "A compact crossbody in supple leather with an adjustable strap and secure closure.", 8499, 20, 17,
                "photo-1548036328-c9fa89d128fa");
        addProduct(existingProducts, categories, brands, "Bags & Accessories", "Vespera Studio", "Vespera Weekender Duffel",
                "A durable, thoughtfully organised weekender bag sized for short trips.", 12999, 0, 13,
                "photo-1553062407-98eeb64c6a62");

        productRepository.saveAll(existingProducts.values().stream()
                .filter(product -> product.getProductId() == null)
                .toList());
    }

    private void ensureCategory(Map<String, Category> categories, String name, String description, String imageId) {
        categories.computeIfAbsent(key(name), ignored -> categoryRepository.save(Category.builder()
                .categoryName(name)
                .description(description)
                .imageUrl(imageUrl(imageId))
                .build()));
    }

    private void ensureBrand(Map<String, Brand> brands, String name) {
        brands.computeIfAbsent(key(name), ignored -> brandRepository.save(Brand.builder()
                .brandName(name)
                .build()));
    }

    private void addProduct(
            Map<String, Product> products,
            Map<String, Category> categories,
            Map<String, Brand> brands,
            String categoryName,
            String brandName,
            String productName,
            String description,
            int price,
            int discount,
            int quantity,
            String imageId
    ) {
        products.computeIfAbsent(key(productName), ignored -> Product.builder()
                .productName(productName)
                .description(description)
                .basePrice(BigDecimal.valueOf(price))
                .discountPercentage(BigDecimal.valueOf(discount))
                .quantity(quantity)
                .imageUrl(imageUrl(imageId))
                .productStatus(quantity > 0 ? ProductStatus.IN_STOCK : ProductStatus.OUT_OF_STOCK)
                .category(categories.get(key(categoryName)))
                .brand(brands.get(key(brandName)))
                .build());
    }

    private static String imageUrl(String imageId) {
        return IMAGE_BASE_URL + imageId + IMAGE_PARAMS;
    }

    private static String key(String value) {
        return value.toLowerCase(Locale.ROOT);
    }
}
