const fs = require("fs");
const path = require("path");

const flagship = [
  {
    id: "prod-1",
    name: "Studio Horizon Over-Ear Headphones",
    description: "Crafted with custom 40mm beryllium drivers, active hybrid noise cancellation, and breathable lambskin memory foam earcups for exceptional acoustic clarity.",
    price: 299,
    originalPrice: 349,
    formattedPrice: "$299.00",
    brand: "Nova Acoustics",
    category: "electronics",
    subCategory: "earphone",
    rating: 4.9,
    reviewCount: 184,
    stock: 18,
    images: ["/images/products/headphones-1.jpg"],
    badge: "Best Seller",
    variants: [
      { id: "var-1-black", name: "Matte Space Black", colorCode: "#18181b", sku: "NZ-HP-01-BLK", inStock: true },
      { id: "var-1-silver", name: "Titanium Silver", colorCode: "#71717a", sku: "NZ-HP-01-SLV", inStock: true },
    ],
    specs: [
      { label: "Driver Size", value: "40mm Beryllium Neodymium" },
      { label: "Battery Life", value: "55 Hours Continuous Play" },
      { label: "Connectivity", value: "Bluetooth 5.3 + Lossless USB-C" },
    ],
  },
  {
    id: "prod-2",
    name: "Chronos Titanium Automatic Watch",
    description: "Sculpted from aerospace Grade 5 titanium with an anti-reflective sapphire crystal dome and an automatic 42-hour power reserve movement.",
    price: 380,
    originalPrice: 440,
    formattedPrice: "$380.00",
    brand: "Chronos Atelier",
    category: "electronics",
    subCategory: "smartwatch",
    rating: 4.8,
    reviewCount: 92,
    stock: 7,
    images: ["/images/products/watch-1.jpg"],
    badge: "Limited Edition",
    variants: [
      { id: "var-2-titanium", name: "Raw Brushed Titanium", colorCode: "#71717a", sku: "CH-AT-02-RAW", inStock: true },
      { id: "var-2-carbon", name: "DLC Carbon Black", colorCode: "#09090b", sku: "CH-AT-02-DLC", inStock: true },
    ],
    specs: [
      { label: "Case Material", value: "Grade 5 Titanium" },
      { label: "Water Resistance", value: "10 ATM (100 meters)" },
    ],
  },
  {
    id: "prod-3",
    name: "Solstice Brass Cylindrical Desk Lamp",
    description: "A monolithic solid brass cylinder and hand-blown opal glass diffuser engineered to mimic natural circadian daylight cycles.",
    price: 175,
    originalPrice: 210,
    formattedPrice: "$175.00",
    brand: "Solstice Studio",
    category: "living",
    subCategory: "lighting",
    rating: 5.0,
    reviewCount: 148,
    stock: 24,
    images: ["/images/products/lamp-1.jpg"],
    badge: "Popular",
    variants: [
      { id: "var-3-brass", name: "Warm Brushed Brass", colorCode: "#d97706", sku: "SO-LP-03-BRS", inStock: true },
      { id: "var-3-black", name: "Anodized Black", colorCode: "#18181b", sku: "SO-LP-03-BLK", inStock: true },
    ],
    specs: [
      { label: "Material", value: "Solid Spun Brass & Opal Glass" },
      { label: "Color Temp", value: "2200K – 4000K Adaptive" },
    ],
  },
  {
    id: "prod-4",
    name: "Forma Ergonomic Wireless Mouse",
    description: "Ultralight 68g ergonomic shell featuring an 8K optical sensor, knurled aluminum scroll wheel, and silent mechanical tactile switches.",
    price: 119,
    originalPrice: 139,
    formattedPrice: "$119.00",
    brand: "Forma Ergonomics",
    category: "workspace",
    subCategory: "mice",
    rating: 4.9,
    reviewCount: 216,
    stock: 32,
    images: ["/images/products/mouse-1.jpg"],
    badge: "Staff Pick",
    variants: [
      { id: "var-4-graphite", name: "Stealth Graphite", colorCode: "#18181b", sku: "FR-MS-04-GRP", inStock: true },
      { id: "var-4-white", name: "Ceramic White", colorCode: "#f4f4f5", sku: "FR-MS-04-WHT", inStock: true },
    ],
    specs: [
      { label: "Sensor", value: "PixArt Focus 8K Optical" },
      { label: "Battery Life", value: "90 Hours USB-C Fast Charge" },
    ],
  },
];

const categoriesMap = {
  electronics: [
    { subCategory: "earphone", brands: ["Nova Acoustics", "Sony", "Bose", "Sennheiser", "Audio-Technica"], prefixes: ["Pro Wireless Earphone", "Studio In-Ear Monitor", "Active ANC Earbud", "True Wireless Earphone", "Sport Bass Earphone"] },
    { subCategory: "mobile", brands: ["Nova Tech", "Apple", "Google", "Samsung", "OnePlus"], prefixes: ["Pro 5G Smartphone", "Ultra Mobile Phone", "Compact Flagship Phone", "Mini Pocket Phone"] },
    { subCategory: "laptop", brands: ["Nova Silicon", "Dell", "Lenovo", "Asus", "Apple"], prefixes: ["Titan UltraBook", "Creative Studio Laptop", "Slim Carbon Notebook", "Developer Pro Laptop"] },
    { subCategory: "smartwatch", brands: ["Chronos Atelier", "Garmin", "Apple", "Samsung"], prefixes: ["Titanium GPS Watch", "Aero Sports Watch", "Chrono Smartwatch", "Pulse Fitness Band"] },
  ],
  living: [
    { subCategory: "lighting", brands: ["Solstice Studio", "Flos", "Muuto", "Hay"], prefixes: ["Minimalist Desk Lamp", "Ambient Floor Light", "Architectural Pendant", "Sculptural Sconce"] },
    { subCategory: "furniture", brands: ["Herman Miller", "Vitra", "Knoll"], prefixes: ["Ergonomic Task Stool", "Solid Walnut Side Table", "Lounge Armchair"] },
  ],
  workspace: [
    { subCategory: "mice", brands: ["Forma Ergonomics", "Logitech", "Razer"], prefixes: ["Precision Wireless Mouse", "Vertical Ergonomic Mouse", "Ultralight Gaming Mouse"] },
    { subCategory: "keyboards", brands: ["Keychron", "Dygma", "Drop"], prefixes: ["Custom Mechanical Keyboard", "Low Profile Wireless Board", "Ergonomic Split Keyboard"] },
  ],
};

const allProducts = [...flagship];
let currentId = 5;
const targetCount = 6100;

const catKeys = Object.keys(categoriesMap);

while (allProducts.length < targetCount) {
  const cat = catKeys[currentId % catKeys.length];
  const subs = categoriesMap[cat];
  const subObj = subs[currentId % subs.length];
  const brand = subObj.brands[currentId % subObj.brands.length];
  const prefix = subObj.prefixes[currentId % subObj.prefixes.length];

  const price = Math.round(40 + (currentId * 17) % 650);
  const originalPrice = Math.round(price * 1.2);
  const rating = Number((4.0 + ((currentId * 3) % 11) / 10).toFixed(1));
  const reviewCount = (currentId * 7) % 350 + 12;
  const stock = (currentId * 5) % 45 + 3;

  allProducts.push({
    id: `prod-${currentId}`,
    name: `${brand} ${prefix} Gen-${(currentId % 5) + 1}`,
    description: `Engineered by ${brand} for superior everyday utility in the ${cat} department. Designed with certified materials and tested for longevity.`,
    price: price,
    originalPrice: originalPrice,
    formattedPrice: `$${price}.00`,
    brand: brand,
    category: cat,
    subCategory: subObj.subCategory,
    rating: rating,
    reviewCount: reviewCount,
    stock: stock,
    images: [`/images/products/${subObj.subCategory}-${(currentId % 4) + 1}.jpg`],
    badge: currentId % 7 === 0 ? "Staff Pick" : currentId % 5 === 0 ? "Trending" : undefined,
    variants: [
      { id: `var-${currentId}-std`, name: "Standard Edition", colorCode: "#18181b", sku: `SKU-${currentId}-STD`, inStock: true },
      { id: `var-${currentId}-alt`, name: "Signature Silver", colorCode: "#71717a", sku: `SKU-${currentId}-ALT`, inStock: stock > 5 },
    ],
    specs: [
      { label: "Category", value: `${cat} / ${subObj.subCategory}` },
      { label: "Manufacturer", value: brand },
      { label: "Release Series", value: `Series ${(currentId % 9) + 1}` },
      { label: "Warranty", value: "2-Year Direct Guarantee" },
    ],
  });

  currentId++;
}

const outputPath = path.join(__dirname, "data", "product.json");
fs.writeFileSync(outputPath, JSON.stringify(allProducts, null, 2), "utf-8");
console.log(`Generated ${allProducts.length} products to ${outputPath}`);
