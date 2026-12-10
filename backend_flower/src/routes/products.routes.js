import express from "express";
import {
    getAllProducts,
    SingleProduct,
    getProductBySlug,
    searchProducts,
    getHomeSections
} from "../controller/product.controller.js";


const router = express();

router.get("/Allproducts", getAllProducts);

router.get("/product/:id", SingleProduct);
router.get("/search", searchProducts);
router.get("/home-sections", getHomeSections);

export default router;