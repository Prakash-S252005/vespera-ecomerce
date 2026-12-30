import type { Brand, Category, CuratedCollection, Product } from '../types';

const unsplash = (photoId: string) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=85`;

export const mockCategories: Category[] = [
  {
    categoryId: 1,
    categoryName: 'Electronics',
    description: 'Thoughtful everyday tech, from immersive audio to connected home essentials.',
    imageUrl: unsplash('photo-1511709268805-09b40a5c9b8a'),
  },
  {
    categoryId: 2,
    categoryName: 'Home Appliances',
    description: 'Reliable kitchen and home appliances designed to make daily rituals simpler.',
    imageUrl: unsplash('photo-1556911220-bff31c812dba'),
  },
  {
    categoryId: 3,
    categoryName: 'Gadgets & Wearables',
    description: 'Smart accessories and useful personal technology, made for life on the move.',
    imageUrl: unsplash('photo-1523275335684-37898b6baf30'),
  },
  {
    categoryId: 4,
    categoryName: 'Clothing & Apparel',
    description: 'Considered wardrobe staples in natural fabrics, lasting cuts, and versatile tones.',
    imageUrl: unsplash('photo-1521572163474-6864f9cf17ab'),
  },
  {
    categoryId: 5,
    categoryName: 'Footwear',
    description: 'Comfort-led sneakers and leather shoes for everyday movement and travel.',
    imageUrl: unsplash('photo-1542291026-7eec264c27ff'),
  },
  {
    categoryId: 6,
    categoryName: 'Home & Living',
    description: 'Soft furnishings and useful objects that bring warmth to considered interiors.',
    imageUrl: unsplash('photo-1494438639946-1ebd1d20bf85'),
  },
  {
    categoryId: 7,
    categoryName: 'Kitchen & Dining',
    description: 'Durable cookware and table pieces for effortless cooking and gathering.',
    imageUrl: unsplash('photo-1556912172-45b7abe8b7e1'),
  },
  {
    categoryId: 8,
    categoryName: 'Beauty & Personal Care',
    description: 'Gentle daily care and well-made grooming essentials for a quieter routine.',
    imageUrl: unsplash('photo-1608248543803-ba4f8c70ae0b'),
  },
  {
    categoryId: 9,
    categoryName: 'Furniture',
    description: 'Long-lasting furniture in honest materials, shaped for everyday living.',
    imageUrl: unsplash('photo-1503602642458-232111445657'),
  },
  {
    categoryId: 10,
    categoryName: 'Bags & Accessories',
    description: 'Practical carryalls, small leather goods, and travel pieces made to go further.',
    imageUrl: unsplash('photo-1553062407-98eeb64c6a62'),
  },
];

export const mockBrands: Brand[] = [
  { brandId: 1, brandName: 'Sony', logoUrl: unsplash('photo-1505740420928-5e560c06d30e') },
  { brandId: 2, brandName: 'Philips', logoUrl: unsplash('photo-1556911220-bff31c812dba') },
  { brandId: 3, brandName: 'boAt', logoUrl: unsplash('photo-1523275335684-37898b6baf30') },
  { brandId: 4, brandName: 'Levi’s', logoUrl: unsplash('photo-1521572163474-6864f9cf17ab') },
  { brandId: 5, brandName: 'Nike', logoUrl: unsplash('photo-1542291026-7eec264c27ff') },
  { brandId: 6, brandName: 'IKEA', logoUrl: unsplash('photo-1503602642458-232111445657') },
  { brandId: 7, brandName: 'Prestige', logoUrl: unsplash('photo-1556912172-45b7abe8b7e1') },
  { brandId: 8, brandName: 'Forest Essentials', logoUrl: unsplash('photo-1608248543803-ba4f8c70ae0b') },
  { brandId: 9, brandName: 'Godrej Interio', logoUrl: unsplash('photo-1494438639946-1ebd1d20bf85') },
  { brandId: 10, brandName: 'American Tourister', logoUrl: unsplash('photo-1553062407-98eeb64c6a62') },
];

// Compact seed tuple: [name, brand, basePrice, discountPercentage, quantity, imageUrl]
type SeedTuple = [string, string, number, number, number, string];

const CATEGORY_COPY: Record<number, { blurb: string; specs: [string, string, string] }> = {
  1: {
    blurb: 'Engineered for crisp clarity, dependable daily use, and effortless connectivity across your devices.',
    specs: ['Connectivity|Bluetooth / HDMI / USB-C', 'Warranty|1-year manufacturer warranty', 'Build|Precision acoustic & display tuning'],
  },
  2: {
    blurb: 'Designed to simplify everyday chores with quiet efficiency, durable internals, and intuitive controls.',
    specs: ['Voltage|220–240 V, 50 Hz', 'Energy|Low-power efficient motor', 'Warranty|2-year appliance warranty'],
  },
  3: {
    blurb: 'Compact personal technology crafted for commuting, focused work, and seamless on-the-move living.',
    specs: ['Compatibility|iOS, Android & USB-C laptops', 'Finish|Matte tactile housing', 'Warranty|1-year replacement support'],
  },
  4: {
    blurb: 'A considered wardrobe essential tailored in breathable, long-wearing fabrics with versatile proportions.',
    specs: ['Fit|Regular contemporary silhouette', 'Material|Breathable natural-blend weave', 'Care|Machine wash cold, line dry'],
  },
  5: {
    blurb: 'Built for all-day comfort with supportive cushioning, durable soles, and a clean everyday profile.',
    specs: ['Insole|Cushioned ergonomic footbed', 'Outsole|High-grip flexible rubber', 'Care|Wipe clean with damp cloth'],
  },
  6: {
    blurb: 'Brings quiet warmth and practical utility to living spaces through honest materials and timeless form.',
    specs: ['Style|Modern neutral palette', 'Material|Responsibly sourced finishes', 'Care|Dust lightly with soft cloth'],
  },
  7: {
    blurb: 'Thoughtful kitchenware shaped for reliable cooking performance, easy cleaning, and relaxed table service.',
    specs: ['Safety|Food-grade, BPA-free materials', 'Care|Easy-clean durable finish', 'Use|Everyday home cooking & dining'],
  },
  8: {
    blurb: 'Gentle, effective daily care formulated for a calm grooming ritual with refined textures and balance.',
    specs: ['Formula|Dermatologist-tested gentle care', 'Use|Suitable for daily routine', 'Packaging|Recyclable travel-friendly vessel'],
  },
  9: {
    blurb: 'Long-lasting furniture proportioned for modern homes, balancing clean architectural lines with everyday comfort.',
    specs: ['Structure|Reinforced durable frame', 'Finish|Protective low-sheen coat', 'Assembly|Includes hardware & clear guide'],
  },
  10: {
    blurb: 'Dependable carry essentials with smart organisation, reinforced stitching, and refined hardware for travel.',
    specs: ['Organisation|Multi-pocket interior layout', 'Hardware|Reinforced zips & carry straps', 'Care|Spot clean & air dry'],
  },
};

const SEEDS_BY_CATEGORY: Record<number, SeedTuple[]> = {
  // 1. Electronics (20)
  1: [
    ['Sony WH-CH720N Wireless Headphones', 'Sony', 9990, 20, 14, 'photo-1505740420928-5e560c06d30e'],
    ['JBL Flip 6 Portable Bluetooth Speaker', 'Sony', 11999, 15, 9, 'photo-1608043152269-423dbba4e7e1'],
    ['Samsung 55-inch Crystal 4K Smart TV', 'Sony', 64990, 10, 4, 'photo-1593359677879-a4bb92f829d1'],
    ['Sony WF-C510 True Wireless Earbuds', 'Sony', 4990, 18, 22, 'photo-1590658268037-6bf12165a8df'],
    ['LG 27-inch QHD IPS Studio Monitor', 'Sony', 24999, 12, 7, 'photo-1527443224154-c4a3942d3acf'],
    ['boAt Aavante Bar 2000 Soundbar', 'boAt', 8999, 30, 11, 'photo-1545454675-3531b543be5d'],
    ['Sony SRS-XB100 Compact Speaker', 'Sony', 4490, 15, 0, 'photo-1589003077984-894e133dabab'],
    ['Canon EOS R50 Mirrorless Camera', 'Sony', 62990, 8, 3, 'photo-1516035069371-29a1b244cc32'],
    ['Logitech MX Master Wireless Mouse', 'boAt', 8495, 10, 16, 'photo-1527864550417-7fd91fc51a46'],
    ['Keychron K2 Mechanical Keyboard', 'boAt', 7999, 15, 12, 'photo-1587829741301-dc798b83add3'],
    ['Sony Bravia 43-inch Full HD LED TV', 'Sony', 38990, 14, 6, 'photo-1593784991095-a205069470b6'],
    ['boAt Stone 352 Mini Bluetooth Speaker', 'boAt', 1699, 40, 28, 'photo-1545127398-14699f92334b'],
    ['Philips Audio Micro Hi-Fi System', 'Philips', 13499, 20, 5, 'photo-1546435770-a3e426bf472b'],
    ['Sony Dual-Band Wi-Fi 6 Router', 'Sony', 6499, 10, 18, 'photo-1606904825846-647eb07f5be2'],
    ['boAt Rockerz 450 On-Ear Headphones', 'boAt', 1499, 45, 30, 'photo-1484704849700-f032a568e944'],
    ['Philips 4-Way Surge Protector Strip', 'Philips', 899, 0, 25, 'photo-1583863788434-e58a36330cf0'],
    ['Sony 2.1 Channel Home Theatre System', 'Sony', 19990, 15, 8, 'photo-1558089687-f282ffcbc126'],
    ['Samsung T7 1TB Portable SSD', 'Sony', 9499, 12, 13, 'photo-1597872200969-2b65d56bd16b'],
    ['Philips Studio LED Ring Light Kit', 'Philips', 1899, 25, 19, 'photo-1511709268805-09b40a5c9b8a'],
    ['Bose-Grade USB Condenser Mic', 'Sony', 5499, 10, 2, 'photo-1590602847861-f357a9332bbc'],
  ],
  // 2. Home Appliances (20)
  2: [
    ['Philips Daily Collection Air Fryer', 'Philips', 8999, 25, 15, 'photo-1585515320310-259814833e62'],
    ['Prestige Iris 750W Mixer Grinder', 'Prestige', 4499, 10, 21, 'photo-1570222094114-d054a817e56b'],
    ['Eureka Forbes Robo Vac N Mop', 'Philips', 32999, 30, 5, 'photo-1581578731548-c64695cc6952'],
    ['Philips Drip Coffee Maker 1.2L', 'Philips', 3699, 15, 18, 'photo-1517668808822-9ebb02f2a0e6'],
    ['Prestige 1.5L Electric Kettle', 'Prestige', 1299, 20, 32, 'photo-1556911220-bff31c812dba'],
    ['LG 28L Convection Microwave Oven', 'Philips', 16490, 12, 7, 'photo-1585659722983-3a675dabf23d'],
    ['Philips Steam Iron 2400W', 'Philips', 2999, 18, 14, 'photo-1582735689369-4fe89db7114c'],
    ['Prestige Induction Cooktop 2000W', 'Prestige', 3499, 22, 19, 'photo-1556910103-1c02745aae4d'],
    ['Dyson-Class Cordless Stick Vacuum', 'Philips', 28990, 15, 4, 'photo-1558317374-067fb5f30001'],
    ['Philips Compact HEPA Air Purifier', 'Philips', 12999, 20, 9, 'photo-1626806787461-102c1bfaaea1'],
    ['Prestige 4-Slice Pop-Up Toaster', 'Prestige', 1999, 10, 16, 'photo-1584990347449-39e257023c84'],
    ['Bosch 7kg Front Load Washer', 'Philips', 34990, 10, 3, 'photo-1626806819282-2c1dc01a5e0c'],
    ['Philips Handheld Garment Steamer', 'Philips', 3999, 15, 12, 'photo-1582735689369-4fe89db7114c'],
    ['Prestige Wet Grinder 2L Table Top', 'Prestige', 5499, 12, 0, 'photo-1570222094114-d054a817e56b'],
    ['Godrej 265L Double Door Refrigerator', 'Godrej Interio', 29990, 8, 6, 'photo-1571175443880-49e1d25b2bc5'],
    ['Philips Tower Room Heater 2000W', 'Philips', 4999, 25, 10, 'photo-1581578731548-c64695cc6952'],
    ['Prestige Digital Rice Cooker 1.8L', 'Prestige', 2799, 15, 17, 'photo-1585515320310-259814833e62'],
    ['Philips Quiet Pedestal Fan', 'Philips', 3299, 10, 13, 'photo-1556911220-bff31c812dba'],
    ['Prestige 300W Hand Blender Set', 'Prestige', 1799, 30, 24, 'photo-1570222094114-d054a817e56b'],
    ['LG 1.5 Ton Inverter Split AC', 'Godrej Interio', 44990, 11, 2, 'photo-1626806787461-102c1bfaaea1'],
  ],
  // 3. Gadgets & Wearables (20)
  3: [
    ['boAt Wave Neo Smartwatch', 'boAt', 1999, 35, 25, 'photo-1523275335684-37898b6baf30'],
    ['Portronics MODESK Phone Stand', 'boAt', 699, 0, 40, 'photo-1512499617640-c74ae3a79d37'],
    ['Anker 7-in-1 USB-C Hub', 'Sony', 4999, 12, 14, 'photo-1625842268584-8f3296236761'],
    ['Apple-Style Titanium Smart Watch', 'Sony', 26990, 8, 6, 'photo-1546868871-7041f2a55e12'],
    ['boAt Storm Call 2 Smartwatch', 'boAt', 2499, 40, 19, 'photo-1508685096489-7aacd43bd3b1'],
    ['Anker 20000mAh Fast Power Bank', 'boAt', 3299, 15, 22, 'photo-1609091839311-d5365f9ff1c5'],
    ['Sony Magnetic Wireless Charger Pad', 'Sony', 2999, 10, 15, 'photo-1586816879360-004f5b0c51e3'],
    ['Garmin-Grade GPS Fitness Band', 'Sony', 11999, 15, 8, 'photo-1575311373937-040b8e1fd5b6'],
    ['boAt Lunar Peak AMOLED Watch', 'boAt', 3999, 35, 11, 'photo-1579586337278-3befd40fd17a'],
    ['Kindle-Size E-Ink Reading Tablet', 'Sony', 14999, 5, 4, 'photo-1544716278-ca5e3f4abd8c'],
    ['Bluetooth Key & Wallet Tracker', 'boAt', 1299, 15, 30, 'photo-1512499617640-c74ae3a79d37'],
    ['65W GaN Triple-Port Wall Charger', 'Philips', 2499, 20, 18, 'photo-1583863788434-e58a36330cf0'],
    ['boAt Airdopes Supreme Earbuds', 'boAt', 1799, 45, 27, 'photo-1590658268037-6bf12165a8df'],
    ['Aluminium Laptop Riser Stand', 'IKEA', 1899, 10, 16, 'photo-1527864550417-7fd91fc51a46'],
    ['Braided USB-C to C 100W Cable', 'boAt', 499, 0, 50, 'photo-1625842268584-8f3296236761'],
    ['Mini Portable Thermal Label Maker', 'Philips', 3499, 12, 0, 'photo-1523275335684-37898b6baf30'],
    ['Polarized Smart Audio Sunglasses', 'Sony', 15990, 20, 5, 'photo-1511499767150-a48a237f0083'],
    ['Foldable MagSafe Desk Stand', 'boAt', 1499, 15, 20, 'photo-1586816879360-004f5b0c51e3'],
    ['Digital Smart Alarm & Weather Clock', 'Philips', 2799, 10, 9, 'photo-1508685096489-7aacd43bd3b1'],
    ['Pro Camera Phone Gimbal Stabilizer', 'Sony', 10999, 18, 3, 'photo-1516035069371-29a1b244cc32'],
  ],
  // 4. Clothing & Apparel (20)
  4: [
    ['Levi’s Classic Cotton Crew Tee', 'Levi’s', 1299, 20, 34, 'photo-1521572163474-6864f9cf17ab'],
    ['Fabindia Linen Blend Shirt', 'Levi’s', 3499, 15, 18, 'photo-1598033129183-c4f50c736f10'],
    ['Woolmark Merino Overcoat', 'Levi’s', 28999, 0, 4, 'photo-1539109136881-3be0616acf4b'],
    ['Levi’s 511 Slim Fit Denim Jeans', 'Levi’s', 3999, 25, 22, 'photo-1542272604-787c3835535d'],
    ['Organic Supima Polo Shirt', 'Levi’s', 1899, 10, 26, 'photo-1586363104862-3a5e2ab60d99'],
    ['Heavyweight Fleece Pullover Hoodie', 'Nike', 3499, 20, 15, 'photo-1556821840-3a63f95609a7'],
    ['Tailored Cotton Chino Trousers', 'Levi’s', 2799, 15, 19, 'photo-1473966968600-fa801b869a1a'],
    ['Relaxed Oxford Button-Down Shirt', 'Levi’s', 2499, 10, 21, 'photo-1596755094514-f87e34085b2c'],
    ['Lightweight Quilted Bomber Jacket', 'Nike', 6999, 25, 9, 'photo-1551028719-00167b16eac5'],
    ['Merino Knit Crewneck Sweater', 'Levi’s', 4999, 15, 12, 'photo-1576566588028-4147f3842f27'],
    ['Breathable Linen Drawstring Pants', 'Levi’s', 2299, 0, 17, 'photo-1506629082955-511b1aa562c8'],
    ['Classic Indigo Trucker Denim Jacket', 'Levi’s', 5999, 20, 11, 'photo-1576995853123-5a10305d93c0'],
    ['Everyday Ribbed Tank Top 2-Pack', 'Levi’s', 899, 10, 40, 'photo-1503341504253-dff4815485f1'],
    ['Structured Wool Blend Blazer', 'Levi’s', 14999, 15, 5, 'photo-1591047139829-d91aecb6caea'],
    ['Soft Cotton Lounge Pajama Set', 'IKEA', 1999, 15, 24, 'photo-1521572163474-6864f9cf17ab'],
    ['Nike Dri-FIT Training Shorts', 'Nike', 1799, 20, 28, 'photo-1591195853828-11db59a44f6b'],
    ['Cashmere-Blend Winter Scarf Coat', 'Levi’s', 19999, 10, 0, 'photo-1539109136881-3be0616acf4b'],
    ['Minimal Oversized Poplin Shirt', 'Levi’s', 2999, 12, 14, 'photo-1598033129183-c4f50c736f10'],
    ['Washed Charcoal Graphic Tee', 'Nike', 1199, 30, 31, 'photo-1583743814966-8936f5b7be1a'],
    ['Water-Repellent Field Trench Coat', 'Levi’s', 12499, 18, 3, 'photo-1544022613-e87ca75a784a'],
  ],
  // 5. Footwear (20)
  5: [
    ['Nike Court Vision Low Sneakers', 'Nike', 5995, 20, 18, 'photo-1542291026-7eec264c27ff'],
    ['Metro Genuine Leather Loafers', 'Levi’s', 4999, 10, 14, 'photo-1614252235316-8c857d38b5f4'],
    ['Puma Velocity Nitro Running Shoes', 'Nike', 11999, 25, 9, 'photo-1460353581641-37baddab0fa2'],
    ['Nike Air Force 1 Classic White', 'Nike', 9695, 5, 11, 'photo-1549298916-b41d501d3772'],
    ['Minimal Suede Chelsea Boots', 'Levi’s', 7499, 15, 7, 'photo-1638247025967-b4e38f787b76'],
    ['Lightweight Knit Slip-On Runners', 'Nike', 3499, 30, 22, 'photo-1606107557195-0e29a4b5b4aa'],
    ['Hand-Stitched Derby Dress Shoes', 'Levi’s', 6499, 12, 8, 'photo-1533867617858-e7b97e060509'],
    ['Cushioned Recovery Pool Slides', 'Nike', 1499, 20, 35, 'photo-1603808033192-082d6919d3e1'],
    ['Trail Grip Waterproof Hiking Boots', 'Nike', 13999, 15, 5, 'photo-1520639888713-7851133b1ed0'],
    ['Classic Canvas Low-Top Sneakers', 'Levi’s', 1999, 15, 27, 'photo-1525966222134-fcfa99b8ae77'],
    ['Pebbled Leather Driving Moccasins', 'Levi’s', 4299, 20, 12, 'photo-1614252235316-8c857d38b5f4'],
    ['Nike Pegasus Daily Road Trainers', 'Nike', 10995, 18, 10, 'photo-1551107696-a4b0c5a0d9a2'],
    ['High-Top Retro Basketball Kicks', 'Nike', 8499, 25, 6, 'photo-1552346154-21d32810aba3'],
    ['Cork Footbed Leather Sandals', 'Levi’s', 2799, 10, 19, 'photo-1562273138-f46be4ebdf33'],
    ['Goodyear Welted Oxford Brogues', 'Levi’s', 16499, 10, 3, 'photo-1533867617858-e7b97e060509'],
    ['Everyday Memory Foam Walkers', 'Nike', 2499, 35, 24, 'photo-1595950653106-6c9ebd614d3a'],
    ['Soft Shearling Indoor House Slippers', 'IKEA', 999, 0, 30, 'photo-1603808033192-082d6919d3e1'],
    ['Carbon-Plate Marathon Racers', 'Nike', 19999, 12, 0, 'photo-1542291026-7eec264c27ff'],
    ['Matte Rubber Rain Ankle Boots', 'Levi’s', 3299, 20, 13, 'photo-1638247025967-b4e38f787b76'],
    ['Clean Leather Court Trainers', 'Nike', 6299, 15, 16, 'photo-1549298916-b41d501d3772'],
  ],
  // 6. Home & Living (20)
  6: [
    ['IKEA SVALLET LED Desk Lamp', 'IKEA', 999, 0, 29, 'photo-1507473885765-e6ed057f782c'],
    ['Organic Cotton Waffle Bath Towels', 'IKEA', 2499, 15, 20, 'photo-1620626011761-996317b8d101'],
    ['Solid Oak Lounge Chair', 'Godrej Interio', 42999, 10, 4, 'photo-1503602642458-232111445657'],
    ['Handwoven Jute Area Rug 5×8 ft', 'IKEA', 6499, 20, 11, 'photo-1600166898405-da9535204843'],
    ['Stoneware Fluted Table Vase', 'IKEA', 1499, 10, 24, 'photo-1578500494198-246f612d3b3d'],
    ['Belgian Linen Cushion Cover Set', 'IKEA', 1799, 15, 26, 'photo-1584100936595-c0654b55a2e2'],
    ['Minimal Arc Brass Floor Lamp', 'Philips', 8999, 15, 7, 'photo-1513506003901-1e6a229e2d15'],
    ['Hand-Poured Soy Cedar Candle', 'Forest Essentials', 899, 0, 38, 'photo-1603006905003-be475563bc59'],
    ['Chunky Knit Merino Throw Blanket', 'IKEA', 4499, 20, 13, 'photo-1584100936595-c0654b55a2e2'],
    ['Blackout Linen Window Curtains Pair', 'IKEA', 3299, 12, 16, 'photo-1513694203232-719a280e022f'],
    ['Solid Walnut Wall Mirror 60×90 cm', 'Godrej Interio', 11499, 10, 6, 'photo-1618220179428-22790b461013'],
    ['Woven Seagrass Storage Basket Set', 'IKEA', 1999, 15, 21, 'photo-1595515106969-1ce29566ff1c'],
    ['Ceramic Reed Oil Diffuser Set', 'Forest Essentials', 1599, 10, 18, 'photo-1608571423902-eed4a5ad8108'],
    ['400TC Organic Percale Sheet Set', 'IKEA', 5499, 25, 10, 'photo-1616627547584-bf28cee262db'],
    ['Oak Framed Botanical Print Trio', 'IKEA', 3999, 15, 14, 'photo-1513519245088-0e12902e5a38'],
    ['Hand-Knotted Wool Living Rug 6×9', 'Godrej Interio', 24999, 10, 3, 'photo-1600166898405-da9535204843'],
    ['Travertine Round Catchall Tray', 'IKEA', 2199, 0, 15, 'photo-1494438639946-1ebd1d20bf85'],
    ['Philips Hue Smart Ambient Strip', 'Philips', 5999, 18, 9, 'photo-1507473885765-e6ed057f782c'],
    ['Minimal Linen Laundry Hamper', 'IKEA', 1299, 20, 0, 'photo-1595515106969-1ce29566ff1c'],
    ['Sculptural Plaster Table Lamp', 'IKEA', 12999, 12, 5, 'photo-1513506003901-1e6a229e2d15'],
  ],
  // 7. Kitchen & Dining (20)
  7: [
    ['Borosilicate Ceramic Coffee Mug', 'Prestige', 599, 0, 42, 'photo-1514228742587-6b1558fcca3d'],
    ['Milton Steel Casserole Set of 3', 'Prestige', 2799, 18, 17, 'photo-1495521821757-a1efb6729352'],
    ['De’Longhi Dedica Espresso Machine', 'Philips', 24999, 12, 5, 'photo-1517668808822-9ebb02f2a0e6'],
    ['Cast Iron Pre-Seasoned Skillet 26cm', 'Prestige', 2499, 15, 19, 'photo-1584990347449-39e257023c84'],
    ['Matte Stoneware 16-Pc Dinner Set', 'IKEA', 5999, 20, 10, 'photo-1610701596007-11502861dcfa'],
    ['Japanese Damascus Chef Knife 8"', 'Prestige', 4499, 10, 12, 'photo-1593618998160-e34014e67546'],
    ['Borosilicate Glass Carafe & Glasses', 'IKEA', 1499, 10, 23, 'photo-1514228742587-6b1558fcca3d'],
    ['Solid Acacia Serving Chopping Board', 'IKEA', 1299, 15, 28, 'photo-1556912172-45b7abe8b7e1'],
    ['Prestige Hard Anodised Pressure Cooker', 'Prestige', 3199, 20, 15, 'photo-1584990347449-39e257023c84'],
    ['Hand-Blown Wine Glass Set of 4', 'IKEA', 2199, 12, 16, 'photo-1610701596007-11502861dcfa'],
    ['Pour-Over Glass Coffee Dripper Set', 'Prestige', 1699, 0, 22, 'photo-1517668808822-9ebb02f2a0e6'],
    ['Tri-Ply Stainless Steel Kadhai 28cm', 'Prestige', 3799, 22, 14, 'photo-1495521821757-a1efb6729352'],
    ['Airtight Glass Pantry Jars (6-Pc)', 'IKEA', 1899, 15, 25, 'photo-1556912172-45b7abe8b7e1'],
    ['Brushed Gold 24-Pc Cutlery Set', 'IKEA', 4999, 10, 8, 'photo-1610701596007-11502861dcfa'],
    ['Enamelled Dutch Oven 5.2L', 'Prestige', 8999, 15, 6, 'photo-1584990347449-39e257023c84'],
    ['Linen Table Runner & Napkins Set', 'IKEA', 2299, 18, 13, 'photo-1556912172-45b7abe8b7e1'],
    ['Conical Burr Manual Coffee Grinder', 'Philips', 3499, 10, 11, 'photo-1517668808822-9ebb02f2a0e6'],
    ['Prestige Non-Stick Cookware 4-Pc', 'Prestige', 5499, 25, 0, 'photo-1495521821757-a1efb6729352'],
    ['Insulated Steel Water Bottle 750ml', 'Prestige', 799, 0, 35, 'photo-1514228742587-6b1558fcca3d'],
    ['Pro Barista Dual-Boiler Espresso', 'Philips', 48999, 8, 2, 'photo-1517668808822-9ebb02f2a0e6'],
  ],
  // 8. Beauty & Personal Care (20)
  8: [
    ['Himalaya Purifying Neem Face Wash', 'Forest Essentials', 499, 10, 45, 'photo-1608248543803-ba4f8c70ae0b'],
    ['Forest Essentials Facial Cleanser', 'Forest Essentials', 1895, 0, 22, 'photo-1556229010-6c3f2c9ca5f8'],
    ['Philips Series 5000 Electric Shaver', 'Philips', 7999, 30, 11, 'photo-1621607512214-68297480165e'],
    ['Vitamin C Brightening Facial Serum', 'Forest Essentials', 1699, 15, 26, 'photo-1620916566398-39f1143ab7be'],
    ['Philips Ionic Hair Dryer 2100W', 'Philips', 2999, 20, 18, 'photo-1522338140262-f46f5913618a'],
    ['Rosewater Hydrating Facial Mist', 'Forest Essentials', 1195, 0, 30, 'photo-1598440947619-2c35fc9aa908'],
    ['Botanical Sandalwood Body Oil', 'Forest Essentials', 2495, 10, 15, 'photo-1608248543803-ba4f8c70ae0b'],
    ['Sonic Electric Toothbrush Pro', 'Philips', 5499, 25, 12, 'photo-1556229010-6c3f2c9ca5f8'],
    ['SPF 50 Mineral Matte Sunscreen', 'Forest Essentials', 899, 12, 34, 'photo-1620916566398-39f1143ab7be'],
    ['Ceramic Precision Beard Trimmer', 'Philips', 2199, 18, 21, 'photo-1621607512214-68297480165e'],
    ['Artisan Eau de Parfum 100ml', 'Forest Essentials', 11499, 10, 6, 'photo-1594035910387-fea47794261f'],
    ['Shea Butter Overnight Repair Cream', 'Forest Essentials', 1995, 15, 17, 'photo-1556229010-6c3f2c9ca5f8'],
    ['LED Light Therapy Facial Wand', 'Philips', 13999, 15, 4, 'photo-1620916566398-39f1143ab7be'],
    ['Cold-Pressed Argan Hair Elixir', 'Forest Essentials', 1495, 10, 24, 'photo-1608248543803-ba4f8c70ae0b'],
    ['Philips Multi-Groom 12-in-1 Kit', 'Philips', 3499, 22, 14, 'photo-1621607512214-68297480165e'],
    ['Exfoliating Clay Detox Face Mask', 'Forest Essentials', 1295, 15, 19, 'photo-1598440947619-2c35fc9aa908'],
    ['Gentle Botanical Hand Wash 300ml', 'Forest Essentials', 699, 0, 38, 'photo-1556229010-6c3f2c9ca5f8'],
    ['Salon Ceramic Hair Straightener', 'Philips', 4499, 20, 0, 'photo-1522338140262-f46f5913618a'],
    ['Silk Sleep Mask & Scrunchie Set', 'Forest Essentials', 1799, 10, 16, 'photo-1608248543803-ba4f8c70ae0b'],
    ['Luxury Hair Styling Air Wrap', 'Philips', 38999, 8, 3, 'photo-1522338140262-f46f5913618a'],
  ],
  // 9. Furniture (20)
  9: [
    ['IKEA LACK Side Table', 'IKEA', 1499, 0, 25, 'photo-1499933374294-4584851497cc'],
    ['Godrej Interio Urban Study Desk', 'Godrej Interio', 8999, 15, 11, 'photo-1497366754035-f200968a6e72'],
    ['Handcrafted Solid Oak Dining Table', 'Godrej Interio', 74999, 5, 3, 'photo-1600210492486-724fe5c67fb0'],
    ['Minimal Linen 3-Seater Sofa', 'Godrej Interio', 48999, 12, 4, 'photo-1555041469-a586c61ea9bc'],
    ['Ergonomic Mesh Office Chair', 'Godrej Interio', 11999, 20, 12, 'photo-1580480055273-228ff5388ef8'],
    ['Walnut Veneer Media Console', 'Godrej Interio', 18499, 15, 6, 'photo-1538688525198-9b88f6f53126'],
    ['IKEA Birch Floating Wall Shelf', 'IKEA', 1899, 10, 22, 'photo-1595515106969-1ce29566ff1c'],
    ['Bouclé Accent Armchair Cream', 'Godrej Interio', 22999, 10, 5, 'photo-1586023492125-27b2c045efd7'],
    ['Round Travertine Coffee Table', 'Godrej Interio', 16999, 12, 7, 'photo-1499933374294-4584851497cc'],
    ['Solid Pine 5-Tier Bookshelf', 'IKEA', 7499, 15, 13, 'photo-1594620302200-9a762244a156'],
    ['Queen Upholstered Platform Bed', 'Godrej Interio', 34999, 10, 4, 'photo-1505693416388-ac5ce068fe85'],
    ['Minimal Oak Bedside Nightstand', 'IKEA', 4499, 15, 15, 'photo-1499933374294-4584851497cc'],
    ['Stackable Bentwood Dining Stool', 'IKEA', 1999, 10, 24, 'photo-1503602642458-232111445657'],
    ['Scandinavian 6-Drawer Dresser', 'Godrej Interio', 26999, 8, 5, 'photo-1538688525198-9b88f6f53126'],
    ['Adjustable Height Standing Desk', 'Godrej Interio', 29999, 15, 6, 'photo-1497366754035-f200968a6e72'],
    ['Woven Cane Entryway Bench', 'IKEA', 8499, 12, 9, 'photo-1503602642458-232111445657'],
    ['Compact Folding Balcony Bistro Set', 'IKEA', 5999, 20, 0, 'photo-1600210492486-724fe5c67fb0'],
    ['Minimal Coat & Hat Rack Stand', 'IKEA', 1699, 0, 20, 'photo-1595515106969-1ce29566ff1c'],
    ['Velvet Storage Ottoman Bench', 'Godrej Interio', 9499, 18, 10, 'photo-1586023492125-27b2c045efd7'],
    ['Architectural 4-Door Wardrobe', 'Godrej Interio', 58999, 10, 2, 'photo-1505693416388-ac5ce068fe85'],
  ],
  // 10. Bags & Accessories (20)
  10: [
    ['Canvas Market Tote Bag', 'American Tourister', 799, 0, 36, 'photo-1590874103328-eac38a683ce7'],
    ['Hidesign Leather Bifold Wallet', 'American Tourister', 3495, 20, 18, 'photo-1627123424574-724758594e93'],
    ['American Tourister 68cm Spinner', 'American Tourister', 12999, 45, 9, 'photo-1565026057447-bc90a3dceb87'],
    ['Waterproof Commuter Laptop Backpack', 'American Tourister', 4299, 25, 20, 'photo-1553062407-98eeb64c6a62'],
    ['Full-Grain Leather Weekender Duffle', 'American Tourister', 14999, 15, 5, 'photo-1548036328-c9fa89d128fa'],
    ['Minimal Crossbody Sling Bag', 'American Tourister', 2199, 15, 24, 'photo-1548036328-c9fa89d128fa'],
    ['Cabin Hard-Shell Carry-On 55cm', 'American Tourister', 7999, 35, 11, 'photo-1565026057447-bc90a3dceb87'],
    ['Slim RFID Aluminium Card Holder', 'American Tourister', 1299, 10, 32, 'photo-1627123424574-724758594e93'],
    ['Structured Canvas Laptop Sleeve 14"', 'American Tourister', 1499, 12, 26, 'photo-1553062407-98eeb64c6a62'],
    ['Acetate Polarized Wayfarer Shades', 'Levi’s', 2999, 20, 19, 'photo-1511499767150-a48a237f0083'],
    ['Reversible Italian Leather Belt', 'Levi’s', 2499, 15, 21, 'photo-1627123424574-724758594e93'],
    ['Packable Nylon Daypack 20L', 'American Tourister', 1799, 20, 28, 'photo-1553062407-98eeb64c6a62'],
    ['Leather Passport & Boarding Folio', 'American Tourister', 2799, 10, 14, 'photo-1627123424574-724758594e93'],
    ['Structured Leather Work Tote', 'American Tourister', 10999, 15, 7, 'photo-1590874103328-eac38a683ce7'],
    ['Merino Knit Beanie & Scarf Set', 'Levi’s', 1999, 15, 17, 'photo-1576566588028-4147f3842f27'],
    ['Travel Toiletry Dopp Kit Canvas', 'American Tourister', 1599, 10, 23, 'photo-1548036328-c9fa89d128fa'],
    ['Auto-Open Windproof Umbrella', 'American Tourister', 999, 0, 30, 'photo-1590874103328-eac38a683ce7'],
    ['Aluminium Rimowa-Class Trunk 75cm', 'American Tourister', 34999, 10, 2, 'photo-1565026057447-bc90a3dceb87'],
    ['Braided Leather Keyring Loop', 'Levi’s', 599, 0, 0, 'photo-1627123424574-724758594e93'],
    ['Convertible Briefcase Messenger', 'American Tourister', 6499, 22, 10, 'photo-1553062407-98eeb64c6a62'],
  ],
};

function buildCatalog(): Product[] {
  const brandByName = new Map(mockBrands.map((b) => [b.brandName, b]));
  const products: Product[] = [];
  let seq = 0;

  for (const category of mockCategories) {
    const tuples = SEEDS_BY_CATEGORY[category.categoryId] ?? [];
    const copy = CATEGORY_COPY[category.categoryId];

    for (const [name, brandName, basePrice, discountPercentage, quantity, imageId] of tuples) {
      const brand = brandByName.get(brandName) ?? mockBrands[seq % mockBrands.length];
      const imageUrl = unsplash(imageId);
      const idBase = (seq + 1) * 4;
      const finalPrice = Math.round(basePrice * (1 - discountPercentage / 100));

      products.push({
        productId: 201 + seq,
        productName: name,
        description: `${name} by ${brand.brandName}. ${copy.blurb}`,
        basePrice,
        discountPercentage,
        finalPrice,
        quantity,
        imageUrl,
        productStatus: quantity > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
        categoryId: category.categoryId,
        categoryName: category.categoryName,
        brandId: brand.brandId,
        brandName: brand.brandName,
        averageRating: Number((4.0 + ((seq * 7) % 10) / 10).toFixed(1)),
        reviewCount: 12 + ((seq * 17) % 184),
        images: [{ imageId: idBase, imageUrl, isPrimary: true }],
        specifications: copy.specs.map((entry, specIndex) => {
          const [specKey, specValue] = entry.split('|');
          return { specId: idBase + specIndex + 1, specKey, specValue };
        }),
      });
      seq += 1;
    }
  }

  return products;
}

export const mockProducts: Product[] = buildCatalog();

export const curatedCollections: CuratedCollection[] = [
  {
    id: 'editors-picks',
    eyebrow: 'Curated / 01',
    title: "Editor's Picks",
    subtitle: 'Well-made essentials selected by our studio directors for everyday rituals.',
    imageUrl: mockCategories[0].imageUrl,
    ctaLabel: 'View Selection',
    filterCategory: 'Electronics',
  },
  {
    id: 'everyday-essentials',
    eyebrow: 'Curated / 02',
    title: 'Everyday Essentials',
    subtitle: 'Useful pieces for daily living, from considered homeware to personal care.',
    imageUrl: mockCategories[6].imageUrl,
    ctaLabel: 'Shop Essentials',
    filterCategory: 'Kitchen & Dining',
  },
  {
    id: 'best-of-month',
    eyebrow: 'Curated / 03',
    title: 'Best of the Month',
    subtitle: 'Discover the pieces customers return to, across the Vespera marketplace.',
    imageUrl: mockCategories[9].imageUrl,
    ctaLabel: 'Discover Pieces',
    filterCategory: 'Bags & Accessories',
  },
];
