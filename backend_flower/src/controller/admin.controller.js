import bcrypt from "bcryptjs";
import User from "../models/User.models.js";
import Product from "../models/product.models.js";
import GenerateToken from "../utils/GenToken.js";
import { deleteProductImage, productImageUrl } from "../middlewares/product-image.middleware.js";

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
};

// Send the correct error message
const sendError = (res, error) => {
    console.log(error);

    if (error.name === "CastError") {
        return res.status(400).json({ success: false, message: "Invalid id or value" });
    }
    if (error.name === "ValidationError") {
        return res.status(400).json({ success: false, message: error.message });
    }
    if (error.code === 11000) {
        return res.status(409).json({ success: false, message: "Email already exists" });
    }
    return res.status(500).json({ success: false, message: "Something went wrong" });
};

// Take only the product fields we allow
const getProductData = (body = {}) => {
    const fields = ["name", "description", "price", "oldPrice", "discountPercentage", "image", "category", "tags", "isBestSeller", "isActive", "stock"];

    const data = {};

    for (const field of fields) {
        if (body[field] !== undefined) data[field] = body[field];
    }

    // form-data sends text: "red,rose" becomes ["red", "rose"]
    if (typeof data.tags === "string") data.tags = data.tags.split(",");

    return data;
};

const hasNegativeNumber = (data) => data.price < 0 || data.stock < 0;

// ================= AUTH =================

export const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required" });
        }

        const user = await User.findOne({ email }).select("+password");

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ success: false, message: "Invalid email or password" });
        }
        if (user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Access denied. Admin only." });
        }

        res.cookie("token", GenerateToken(user._id), { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

        res.status(200).json({
            success: true,
            data: { id: user._id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        sendError(res, error);
    }
};

export const adminGetMe = async (req, res) => {
    const { _id, name, email, role } = req.user;
    res.status(200).json({ success: true, data: { id: _id, name, email, role } });
};

export const adminLogout = async (req, res) => {
    res.clearCookie("token", cookieOptions);
    res.status(204).json({ success: true, message: "Logged out successfully" });
};

// ================= USERS =================

export const adminGetAllUsers = async (req, res) => {
    try {
        const users = await User.find({_id: { $ne: req.user._id }});
        res.status(200).json({ success: true, data: users });
    } catch (error) {
        sendError(res, error);
    }
};

export const adminSelectUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        res.status(200).json({ success: true, data: user });
    } catch (error) {
        sendError(res, error);
    }
};

export const adminCreateUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body || {};

        if (!name || !email || typeof password !== "string" || password.length < 6) {
            return res.status(400).json({ success: false, message: "Name, email and a password of 6+ characters are required" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashedPassword, role });

        res.status(201).json({
            success: true,
            data: { id: user._id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        sendError(res, error);
    }
};

export const adminUpdateUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body || {};

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        if (user._id.equals(req.user._id) && role && role !== "admin") {
            return res.status(400).json({ success: false, message: "You cannot change your own role" });
        }

        if (name) user.name = name;
        if (email) user.email = email;
        if (role) user.role = role;

        if (password) {
            if (typeof password !== "string" || password.length < 6) {
                return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
            }
            user.password = await bcrypt.hash(password, 10);
        }

        await user.save();

        res.status(200).json({
            success: true,
            data: { id: user._id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        sendError(res, error);
    }
};

export const adminDeleteUser = async (req, res) => {
    try {
        if (req.user._id.equals(req.params.id)) {
            return res.status(400).json({ success: false, message: "You cannot delete yourself" });
        }

        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        res.status(204).json({ success: true, message: "User deleted successfully", data: user }); ;
    } catch (error) {
        sendError(res, error);
    }
};

// ================= PRODUCTS =================

export const adminAllProducts = async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json({ success: true, data: products });
    } catch (error) {
        sendError(res, error);
    }
};

export const adminSelectProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });

        res.status(200).json({ success: true, data: product });
    } catch (error) {
        sendError(res, error);
    }
};

export const adminCreateProduct = async (req, res) => {
    try {
        const data = getProductData(req.body);
        const image = req.file ? productImageUrl(req.file.filename) : data.image;

        // Check required fields
        if (
            !data.name ||
            !data.description ||
            data.price === undefined ||
            !data.category ||
            typeof image !== "string" ||
            !image.trim()
        ) {
            if (req.file) {
                await deleteProductImage(productImageUrl(req.file.filename));
            }

            return res.status(400).json({
                success: false,
                message: "Image (file or URL), name, description, price and category are required"
            });
        }

        // Validate price and discount percentage
        const originalPrice = Number(data.price);
        const discountPercentage = data.discountPercentage !== undefined ? Number(data.discountPercentage) : 0;

        if (!Number.isFinite(originalPrice) || originalPrice < 0) {
            if (req.file) {
                await deleteProductImage(productImageUrl(req.file.filename));
            }
            return res.status(400).json({ success: false, message: "Please enter a valid product price." });
        }

        if (!Number.isFinite(discountPercentage) || discountPercentage < 0 || discountPercentage > 100) {
            if (req.file) {
                await deleteProductImage(productImageUrl(req.file.filename));
            }
            return res.status(400).json({ success: false, message: "Discount percentage must be between 0 and 100." });
        }

        // Check negative values
        if (hasNegativeNumber(data)) {
            if (req.file) {
                await deleteProductImage(productImageUrl(req.file.filename));
            }

            return res.status(400).json({
                success: false,
                message: "Price, oldPrice and stock cannot be negative"
            });
        }

        // Calculate discounted selling price from original price and discount percentage
        const discountedPrice = originalPrice - (originalPrice * discountPercentage / 100);
        const productOldPrice = discountPercentage > 0 ? originalPrice : null;
        const finalDiscountPercentage = discountPercentage > 0 ? discountPercentage : 0;

        // Create product object
        const product = new Product({
            name: data.name,
            description: data.description,
            price: discountedPrice,
            oldPrice: productOldPrice,
            discountPercentage: finalDiscountPercentage,
            category: data.category,
            stock: data.stock ?? 0,
            tags: data.tags ?? [],
            isBestSeller: data.isBestSeller ?? false,
            isActive: (data.stock ?? 0) > 0,
            image: image.trim()
        });

        // Save product in MongoDB
        try {
            await product.save();
        } catch (error) {
            await deleteProductImage(image);
            throw error;
        }

        return res.status(201).json({
            success: true,
            message: "Product created as a draft. Activate it to show it publicly.",
            data: product
        });

    } catch (error) {
        sendError(res, error);
    }
};

export const adminUpdateProduct = async (req, res) => {
    try {
        const data = getProductData(req.body);

        if (hasNegativeNumber(data)) {
            if (req.file) await deleteProductImage(productImageUrl(req.file.filename));
            return res.status(400).json({ success: false, message: "Price and stock cannot be negative" });
        }

        const product = await Product.findById(req.params.id);
        if (!product) {
            if (req.file) await deleteProductImage(productImageUrl(req.file.filename));
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        // Determine original price and discount for recalculation.
        // If the client does not send price/discountPercentage, fall back to the
        // product's existing values so unrelated updates do not change pricing.
        const originalPrice = data.price !== undefined ? Number(data.price) : Number(product.oldPrice ?? product.price);
        const discountPercentage = data.discountPercentage !== undefined ? Number(data.discountPercentage) : Number(product.discountPercentage ?? 0);

        if (!Number.isFinite(originalPrice) || originalPrice < 0) {
            if (req.file) await deleteProductImage(productImageUrl(req.file.filename));
            return res.status(400).json({ success: false, message: "Please enter a valid product price." });
        }

        if (!Number.isFinite(discountPercentage) || discountPercentage < 0 || discountPercentage > 100) {
            if (req.file) await deleteProductImage(productImageUrl(req.file.filename));
            return res.status(400).json({ success: false, message: "Discount percentage must be between 0 and 100." });
        }

        // Calculate discounted selling price
        const discountedPrice = originalPrice - (originalPrice * discountPercentage / 100);
        const productOldPrice = discountPercentage > 0 ? originalPrice : null;
        const finalDiscountPercentage = discountPercentage > 0 ? discountPercentage : 0;

        const oldImage = product.image;
        product.set({
            name: data.name,
            description: data.description,
            price: discountedPrice,
            oldPrice: productOldPrice,
            discountPercentage: finalDiscountPercentage,
            category: data.category,
            stock: data.stock ?? product.stock,
            tags: data.tags ?? product.tags,
            isBestSeller: data.isBestSeller ?? product.isBestSeller,
            isActive: (data.stock ?? product.stock) > 0,
            image: data.image !== undefined ? data.image : product.image
        });
        if (req.file) product.image = productImageUrl(req.file.filename);

        try {
            await product.save();
        } catch (error) {
            if (req.file) await deleteProductImage(productImageUrl(req.file.filename));
            throw error;
        }

        if (req.file) await deleteProductImage(oldImage);

        res.status(200).json({ success: true, data: product });
    } catch (error) {
        sendError(res, error);
    }
};

export const adminDeleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });

        await deleteProductImage(product.image);
        res.status(204).end();
    } catch (error) {
        sendError(res, error);
    }
};