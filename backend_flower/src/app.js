import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/products.routes.js';
import cartRoutes from './routes/cart.routes.js';
const app = express();
const frontendDirectory = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '../../Frontend'
);

import cors from "cors";

app.use(cors({
    origin: true,  // Allow all origins during development
    credentials: true,
}));



app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

app.use(express.static(frontendDirectory));



app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/cart", cartRoutes);

app.get("/health", (req, res) =>{
    res.status(200).json({ message: "Server is healthy" });
});

app.get("/product/:title", (req, res) => {
    res.sendFile(path.join(frontendDirectory, "product-details.html"));
});

export default app;