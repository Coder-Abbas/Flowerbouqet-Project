import express from "express";
import {
    adminLogin, adminGetMe, adminLogout,
    adminGetAllUsers, adminSelectUser, adminCreateUser, adminUpdateUser, adminDeleteUser,
    adminAllProducts, adminSelectProduct, adminCreateProduct, adminUpdateProduct, adminDeleteProduct
} from "../controller/admin.controller.js";
import isAdmin from "../middlewares/admin.middleware.js";
import { productImageUpload } from "../middlewares/product-image.middleware.js";

const router = express.Router();

// Public route
router.post("/Login", adminLogin);

// Every route below this line needs an admin
router.use(isAdmin);

router.get("/getMe", adminGetMe);
router.delete("/Logout", adminLogout);

// Users
router.get("/users", adminGetAllUsers);
router.get("/users/:id", adminSelectUser);
router.post("/users", adminCreateUser);
router.patch("/users/:id", adminUpdateUser);
router.delete("/users/:id", adminDeleteUser);

// Products
router.get("/products", adminAllProducts);
router.get("/products/:id", adminSelectProduct);
router.post("/products", productImageUpload, adminCreateProduct);
router.patch("/products/:id", productImageUpload, adminUpdateProduct);
router.delete("/products/:id", adminDeleteProduct);

export default router;