import mongoose from "mongoose";
import Cart from "../models/cart.models.js";
import Product from "../models/product.models.js";


export const addToCart = async (req, res) => {
    try {

        const { productId, quantity = 1 } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer"
            });
        }

        // Check product ID
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        // Find product in database
        const product = await Product.findById(productId);

        if (!product || !product.isActive) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Check stock
        if (product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: `Only ${product.stock} items available`
            });
        }

        // Find user's cart
        let cart = await Cart.findOne({
            user: req.user._id
        });

        // Create cart if it does not exist
        if (!cart) {
            cart = new Cart({
                user: req.user._id,
                items: []
            });
        }

        // Check whether product already exists in cart
        const existingItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {

            // Prevent quantity exceeding stock
            if (existingItem.quantity + quantity > product.stock) {
                return res.status(400).json({
                    success: false,
                    message: "Maximum available stock reached"
                });
            }

            existingItem.quantity += quantity;

        } else {

            // Add new product
            cart.items.push({
                product: productId,
                quantity
            });
        }

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Product added to cart successfully",
            cart
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Error adding product to cart",
            error: error.message
        });
    }
};



export const getCart = async (req, res) => {
    try {

        // Find cart and populate product details
        const cart = await Cart.findOne({
            user: req.user._id
        }).populate(
            "items.product",
            "name price oldPrice image stock isActive"
        );

        // If cart does not exist
        if (!cart) {
            return res.status(200).json({
                success: true,
                totalItems: 0,
                totalPrice: 0,
                items: []
            });
        }

        // Calculate total quantity and price
        let totalItems = 0;
        let totalPrice = 0;

        const validItems = cart.items.filter(
            item => item.product && item.product.isActive
        );

        const items = validItems.map(item => {

            const product = item.product;

            const subtotal = product.price * item.quantity;

            totalItems += item.quantity;
            totalPrice += subtotal;

            return {
                product,
                quantity: item.quantity,
                subtotal
            };
        });

        return res.status(200).json({
            success: true,
            totalItems,
            totalPrice,
            items
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Error fetching cart",
            error: error.message
        });
    }
};



export const updateCartQuantity = async (req, res) => {
    try {

        const { productId } = req.params;
        const { quantity } = req.body;

        // Validate product ID
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        // Validate quantity
        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer"
            });
        }

        // Find product
        const product = await Product.findById(productId);

        if (!product || !product.isActive) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        // Check stock
        if (quantity > product.stock) {
            return res.status(400).json({
                success: false,
                message: `Only ${product.stock} items available`
            });
        }

        // Find user's cart
        const cart = await Cart.findOne({
            user: req.user._id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        // Find product inside cart
        const item = cart.items.find(
            item => item.product.toString() === productId
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Product not found in cart"
            });
        }

        // Update quantity
        item.quantity = quantity;

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Cart quantity updated successfully"
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Error updating cart",
            error: error.message
        });
    }
};



export const removeFromCart = async (req, res) => {
    try {

        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const cart = await Cart.findOne({
            user: req.user._id
        });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        // Remove selected product
        cart.items = cart.items.filter(
            item => item.product.toString() !== productId
        );

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Product removed from cart"
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Error removing product",
            error: error.message
        });
    }
};


export const clearCart = async (req, res) => {
    try {

        const cart = await Cart.findOne({
            user: req.user._id
        });

        if (!cart) {
            return res.status(200).json({
                success: true,
                message: "Cart is already empty"
            });
        }

        cart.items = [];

        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully"
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Error clearing cart",
            error: error.message
        });
    }
};
