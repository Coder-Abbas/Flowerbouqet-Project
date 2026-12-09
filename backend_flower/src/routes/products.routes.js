import express from "express";
import {
    getAllProducts,
    SingleProduct,
    getProductBySlug,
    searchProducts,
    getHomeSections
} from "../controller/product.controller.js";


const router = express.Router();

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Get all products
 *     tags: [Products]
 *     description: Retrieve a list of all products in the flower shop
 *     responses:
 *       200:
 *         description: List of products retrieved successfully
 *       500:
 *         description: Internal server error
 */
router.get("/Allproducts", getAllProducts);

/**
 * @swagger
 * /products/slug/{slug}:
 *   get:
 *     summary: Get a product by its title slug
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product details retrieved successfully
 *       404:
 *         description: Product not found
 */
router.get("/slug/:slug", getProductBySlug);
/**
 * @swagger
 * /product/{id}:
 *   get:
 *     summary: Get single product by ID
 *     tags: [Products]
 *     description: Retrieve details of a specific product
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Product ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product details retrieved successfully
 *       404:
 *         description: Product not found
 *       500:
 *         description: Internal server error
 */
router.get("/product/:id", SingleProduct);
/**
 * @swagger
 * /search:
 *   get:
 *     summary: Search products
 *     tags: [Products]
 *     description: Search for products by name or category
 *     parameters:
 *       - in: query
 *         name: q
 *         required: false
 *         description: Search query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Search results retrieved successfully
 *       500:
 *         description: Internal server error
 */
router.get("/search", searchProducts);
/**
 * @swagger
 * /home-sections:
 *   get:
 *     summary: Get home page sections
 *     tags: [Products]
 *     description: Retrieve home page carousel and featured sections
 *     responses:
 *       200:
 *         description: Home sections retrieved successfully
 *       500:
 *         description: Internal server error
 */
router.get("/home-sections", getHomeSections);




router.get("/Allproducts", getAllProducts);

router.get("/product/:id", SingleProduct);
router.get("/search", searchProducts);
router.get("/home-sections", getHomeSections);

export default router;