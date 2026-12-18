import express from "express";

import {
    addToCart,
    getCart,
    updateCartQuantity,
    removeFromCart,
    clearCart
} from "../controller/cart.controller.js";

import protect from "../middlewares/auth.middleware.js";

const router = express.Router();
router.use(protect);


router.get('/', getCart);
router.post('/add', addToCart);
router.patch('/update/:productId', updateCartQuantity);
router.delete('/remove/:productId', removeFromCart);
router.delete('/clear', clearCart);

export default router;
