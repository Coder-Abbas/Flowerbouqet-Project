import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/products.routes.js';
import cartRoutes from './routes/cart.routes.js';
import adminRoutes from './routes/admin.routes.js';
import isAdmin from './middlewares/admin.middleware.js';
import { PRODUCT_UPLOAD_DIRECTORY } from './middlewares/product-image.middleware.js';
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

// API routes - must be before admin middleware for proper routing
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/admin", adminRoutes);

// Admin middleware
app.use("/Admin", (req, res, next) => {
    const page = req.path.toLowerCase();
    if (page === "/login.html") return next();
    if (page !== "/" && !page.endsWith(".html")) return next();

    res.set("Cache-Control", "no-store");
    return isAdmin(req, res, next);
});

app.use(express.static(frontendDirectory));
app.use('/uploads', express.static(path.dirname(PRODUCT_UPLOAD_DIRECTORY)));



app.get("/health", (req, res) =>{
    res.status(200).json({ message: "Server is healthy" });
});

app.get("/product/:title", (req, res) => {
    res.sendFile(path.join(frontendDirectory, "product-details.html"));
});

export default app;