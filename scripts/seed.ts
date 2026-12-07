import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { loadEnvConfig } from "@next/env";
import { Product } from "../src/models/Product";
import { User } from "../src/models/User";

loadEnvConfig(process.cwd());

interface RawSeedProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  brand?: string;
  category: string;
  subCategory?: string;
  rating?: number;
  reviewCount?: number;
  stock?: number;
  images?: string[];
  badge?: string;
  variants?: {
    id: string;
    name: string;
    colorCode?: string;
    sku: string;
    inStock: boolean;
  }[];
  specs?: { label: string; value: string }[];
}

async function seed() {
  const mongodbUri = process.env.MONGODB_URI;
  if (!mongodbUri) {
    throw new Error("MONGODB_URI is missing in environment variables (.env.local).");
  }

  console.log("Connecting to MongoDB...");
  await mongoose.connect(mongodbUri, { bufferCommands: false });
  console.log("Connected to MongoDB:", mongoose.connection.name);

  const shouldReset = process.argv.includes("--reset");
  if (shouldReset) {
    console.log("--reset flag detected: clearing existing products...");
    await Product.deleteMany({});
  }

  // 1. Seed Products from server/data/product.json
  const dataPath = path.join(process.cwd(), "server", "data", "product.json");
  if (!fs.existsSync(dataPath)) {
    throw new Error(`Product seed dataset not found at ${dataPath}`);
  }

  const rawContent = fs.readFileSync(dataPath, "utf-8");
  const rawProducts: RawSeedProduct[] = JSON.parse(rawContent);
  console.log(`Loaded ${rawProducts.length} products from product.json`);

  const batchSize = 500;
  let insertedCount = 0;

  for (let i = 0; i < rawProducts.length; i += batchSize) {
    const chunk = rawProducts.slice(i, i + batchSize);
    const ops = chunk.map((item) => ({
      updateOne: {
        filter: { id: String(item.id) },
        update: {
          $setOnInsert: {
            id: String(item.id),
            name: item.name,
            description: item.description,
            price: Number(item.price),
            originalPrice: item.originalPrice ? Number(item.originalPrice) : undefined,
            brand: item.brand || "Nova Studio",
            category: (item.category || "electronics").toLowerCase(),
            subCategory: (item.subCategory || "general").toLowerCase(),
            images: item.images?.length ? item.images : ["/images/products/headphones-1.jpg"],
            badge: item.badge,
            variants: item.variants || [],
            specs: item.specs || [],
            stock: typeof item.stock === "number" ? item.stock : 15,
            rating: typeof item.rating === "number" ? item.rating : 4.5,
            numReviews: typeof item.reviewCount === "number" ? item.reviewCount : 0,
            isActive: true,
          },
        },
        upsert: true,
      },
    }));

    const result = await Product.bulkWrite(ops, { ordered: false });
    insertedCount += result.upsertedCount;
  }

  console.log(`Products seeded: ${insertedCount} newly inserted (${rawProducts.length} total processed).`);

  // 2. Seed Admin User
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@novamarket.dev").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@1234";
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await User.updateOne(
    { email: adminEmail },
    {
      $setOnInsert: {
        name: "Store Administrator",
        email: adminEmail,
        password: adminHash,
        role: "ADMIN",
        wishlist: [],
      },
    },
    { upsert: true }
  );
  console.log(`Admin account ready: ${adminEmail}`);

  // 3. Seed Demo Customer User
  const demoEmail = "customer@novamarket.dev";
  const demoHash = await bcrypt.hash("Customer@1234", 12);
  await User.updateOne(
    { email: demoEmail },
    {
      $setOnInsert: {
        name: "Alex Mercer",
        email: demoEmail,
        password: demoHash,
        role: "USER",
        wishlist: [],
      },
    },
    { upsert: true }
  );
  console.log(`Demo customer account ready: ${demoEmail}`);

  // 4. Sync indexes
  await Promise.all([Product.syncIndexes(), User.syncIndexes()]);
  console.log("Database indexes synced.");

  await mongoose.disconnect();
  console.log("Seed completed successfully.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
