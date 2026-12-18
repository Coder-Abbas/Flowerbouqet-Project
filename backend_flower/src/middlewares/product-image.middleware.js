import { randomUUID } from "node:crypto";
import { mkdirSync, promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";

export const PRODUCT_UPLOAD_DIRECTORY = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../uploads/products"
);

mkdirSync(PRODUCT_UPLOAD_DIRECTORY, { recursive: true });

const storage = multer.diskStorage({
    destination: PRODUCT_UPLOAD_DIRECTORY,
    filename: (req, file, callback) => {
        callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
    }
});

const uploadProductImage = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        if (!file.mimetype.startsWith("image/")) {
            return callback(new Error("Only image files are allowed"));
        }
        callback(null, true);
    }
}).single("image");

export const productImageUpload = (req, res, next) => {
    uploadProductImage(req, res, (error) => {
        if (!error) return next();
        if (error instanceof multer.MulterError) {
            const message = error.code === "LIMIT_UNEXPECTED_FILE"
                ? `Unexpected file field "${error.field}". Upload the product image using the "image" field.`
                : error.message;
            return res.status(400).json({ success: false, message });
        }
        if (error.message === "Only image files are allowed") {
            return res.status(400).json({ success: false, message: error.message });
        }
        next(error);
    });
};

export const productImageUrl = (filename) => `/uploads/products/${filename}`;

export const deleteProductImage = async (imageUrl) => {
    const prefix = "/uploads/products/";
    if (typeof imageUrl !== "string" || !imageUrl.startsWith(prefix)) return;

    const filename = imageUrl.slice(prefix.length);
    if (!filename || path.basename(filename) !== filename) {
        throw new Error("Invalid product image path");
    }

    try {
        await fs.unlink(path.join(PRODUCT_UPLOAD_DIRECTORY, filename));
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }
};
