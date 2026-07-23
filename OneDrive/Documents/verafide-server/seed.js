// One-time script to populate the database with the same sample products
// your frontend already has hardcoded. Run with: node seed.js
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");

const products = [
  {
    name: "Aeropress Coffee Maker",
    slug: "aeropress-coffee-maker",
    category: "Kitchen",
    price: 39.99,
    imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80",
  },
  {
    name: "Sony WH-1000XM6",
    slug: "sony-wh-1000xm6",
    category: "Audio",
    price: 379.0,
    imageUrl: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&q=80",
  },
  {
    name: "Ergo Mesh Office Chair",
    slug: "ergo-mesh-office-chair",
    category: "Furniture",
    price: 249.0,
    imageUrl: "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600&q=80",
  },
  {
    name: "Nomad Leather Wallet",
    slug: "nomad-leather-wallet",
    category: "Accessories",
    price: 59.0,
    imageUrl: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80",
  },
];

async function seed() {
  await connectDB();

  await Product.deleteMany({}); // clear out any previous test data first
  const created = await Product.insertMany(products);

  console.log(`Seeded ${created.length} products:`);
  created.forEach((p) => console.log(`  - ${p.name} (id: ${p._id})`));

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
