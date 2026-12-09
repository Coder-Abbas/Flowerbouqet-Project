import express from 'express';
import morgan from 'morgan';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/products.routes.js';
import cartRoutes from './routes/cart.routes.js';
const app = express();

import cors from "cors";

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        
        const allowedOrigins = [
            "http://127.0.0.1:5500",      // VS Code Live Server
            "http://localhost:5500",       // VS Code Live Server
            "http://127.0.0.1:3000",       // Same port as backend
            "http://localhost:3000",       // Same port as backend
            "http://127.0.0.1:8000",       // Alternative dev server
            "http://localhost:8000",       // Alternative dev server
        ];
        
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true,
}));



app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));




app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/cart", cartRoutes);

app.get("/health", (req, res) =>{
    res.status(200).json({ message: "Server is healthy" });
});

export default app;