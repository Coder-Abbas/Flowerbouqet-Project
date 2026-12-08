
import mongoose from "mongoose";
import dotenv from "dotenv";

import Product from "../models/product.models.js";
import products from "../seed/products.seed.json" with { type: "json" };

dotenv.config({ path: "./.env" });

const seedProducts = async () => {
    try {
        // 1. Check MongoDB connection string
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing from .env");
        }

        // 2. Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Database connected successfully!");

        // 3. Insert or update products
        for (const product of products) {
            await Product.findOneAndUpdate(
                { name: product.name },
                { $set: product },
                {
                    upsert: true,
                    new: true,
                    runValidators: true
                }
            );
        }

        console.log(`${products.length} products seeded successfully!`);

    } catch (error) {
        console.error("Seeding failed:", error.message);

    } finally {
        // 4. Close database connection
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }

        console.log("Database connection closed.");
    }
};

seedProducts();
