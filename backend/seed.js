const mongoose = require("mongoose");
require("dotenv").config();
const ProductModel = require("./models/ProductModel");

const products = [
  {
    title: "Men's Running Shoes",
    category: "Footwear",
    description:
      "Lightweight shoes for everyday runs and walks. The breathable upper and flexible sole provide all-day comfort.",
    brand: "Nike",
    price: 8990,
    rating: 4.7,
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    ],
    quantity: 25,
    sizes: ["40", "41", "42", "43", "44"],
  },
  {
    title: "Men's Walking Shoes",
    category: "Footwear",
    description:
      "Lightweight running shoes with a breathable mesh upper, cushioned midsole, and durable rubber outsole.",
    brand: "Carhartt",
    price: 7990,
    rating: 4.5,
    images: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    ],
    quantity: 22,
    sizes: ["40", "41", "42", "43", "44"],
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  for (const product of products) {
    await ProductModel.updateOne(
      { title: product.title },
      { $setOnInsert: product },
      { upsert: true }
    );
  }

  const count = await ProductModel.countDocuments();
  console.log(`Seed finished. Products in database: ${count}`);
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
