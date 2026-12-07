const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Load 6,000+ product dataset
const dataPath = path.join(__dirname, "data", "product.json");
function loadProducts() {
  try {
    const fileData = fs.readFileSync(dataPath, "utf-8");
    return JSON.parse(fileData);
  } catch (error) {
    console.error("Error reading product.json:", error);
    return products;
  }
}

try {
  products = loadProducts();
  console.log(`Loaded ${products.length} products from ${dataPath}`);
} catch (error) {
  console.error("Initial load error:", error);
}

/**
 * 1. Product listing endpoint (Requirement 1)
 * GET /products?category=electronics&subCategory=earphone&page=1&limit=12
 */
app.get("/products", (req, res) => {
  const currentProducts = loadProducts();
  let filtered = [...currentProducts];

  const { category, subCategory, search } = req.query;

  // Filter by category
  if (category && typeof category === "string") {
    filtered = filtered.filter(
      (p) => p.category && p.category.toLowerCase() === category.toLowerCase()
    );
  }

  // Filter by subCategory
  if (subCategory && typeof subCategory === "string") {
    filtered = filtered.filter(
      (p) => p.subCategory && p.subCategory.toLowerCase() === subCategory.toLowerCase()
    );
  }

  // Optional search filter
  if (search && typeof search === "string") {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q))
    );
  }

  // Pagination support
  const total = filtered.length;
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(req.query.limit) || 12));
  const totalPages = Math.ceil(total / limit) || 1;
  const startIndex = (page - 1) * limit;

  const paginatedProducts = filtered.slice(startIndex, startIndex + limit);

  return res.json({
    products: paginatedProducts,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

/**
 * 2. Product detail endpoint (Requirement 1)
 * GET /products/:id
 */
app.get("/products/:id", (req, res) => {
  const { id } = req.params;
  const currentProducts = loadProducts();
  const product = currentProducts.find((p) => String(p.id) === String(id));

  if (!product) {
    return res.status(404).json({
      error: "Product not found",
      id: id,
      message: `The product with ID '${id}' does not exist in our catalog.`,
    });
  }

  return res.json(product);
});

app.listen(PORT, () => {
  console.log(`Express API Server running on http://localhost:${PORT}`);
});
