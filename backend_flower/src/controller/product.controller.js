import Product from "../models/product.models.js";
import mongoose from "mongoose";



const getAllProducts = async (req, res) => {
    try {
 const {
            search,
            tags,
            category,
            minPrice,
            maxPrice,
            bestSeller,
            sort,
            page = 1,
            limit = 12
        } = req.query;

        // Main filter
        const filter = {
            isActive: true
        };

        // 1. Search by name or description
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        // 2. Filter by tags
        if (tags) {
            const tagList = tags
                .split(",")
                .map(tag => tag.trim().toLowerCase())
                .filter(Boolean);

            if (tagList.length) {
                filter.tags = { $in: tagList };
            }
        }

        // 3. Filter by category
        if (category) {

            if (!mongoose.Types.ObjectId.isValid(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID"
                });
            }

            filter.category = category;
        }

        // 4. Filter by minimum and maximum price
        if (minPrice !== undefined || maxPrice !== undefined) {

            const priceFilter = {};

            if (minPrice !== undefined) {
                const min = Number(minPrice);

                if (!Number.isFinite(min) || min < 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid minimum price"
                    });
                }

                priceFilter.$gte = min;
            }

            if (maxPrice !== undefined) {
                const max = Number(maxPrice);

                if (!Number.isFinite(max) || max < 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid maximum price"
                    });
                }

                priceFilter.$lte = max;
            }

            if (
                priceFilter.$gte !== undefined &&
                priceFilter.$lte !== undefined &&
                priceFilter.$gte > priceFilter.$lte
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Minimum price cannot exceed maximum price"
                });
            }

            filter.price = priceFilter;
        }

        // 5. Filter best sellers
        if (bestSeller !== undefined) {

            if (!["true", "false"].includes(bestSeller)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid bestSeller value"
                });
            }

            filter.isBestSeller = bestSeller === "true";
        }

        // 6. Pagination
        const currentPage = Math.max(1, Number(page));
        const perPage = Math.min(50, Math.max(1, Number(limit)));

        if (!Number.isInteger(currentPage) ||
            !Number.isInteger(perPage)) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination values"
            });
        }

        const skip = (currentPage - 1) * perPage;

        // 7. Sorting
        const sortOptions = {
            "price-low": { price: 1 },
            "price-high": { price: -1 },
            "newest": { createdAt: -1 },
            "oldest": { createdAt: 1 }
        };

        const sortQuery = sortOptions[sort] || { createdAt: -1 };

        // 8. Get total matching products
        const totalProducts = await Product.countDocuments(filter);

        // 9. Get products
        const products = await Product.find(filter)
            .populate("category", "name")
            .sort(sortQuery)
            .skip(skip)
            .limit(perPage);

        return res.status(200).json({
            success: true,
            total: totalProducts,
            currentPage,
            totalPages: Math.ceil(totalProducts / perPage),
            data: products
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};




const SingleProduct = async (req, res) => {
    try {

        // Get product ID from URL
        const { id } = req.params;

        // Validate MongoDB ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        // Find product
        const product = await Product.findOne({
            _id: id,
            isActive: true
        }).populate("category", "name");

        // Check if product exists
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product fetched successfully",
            data: product
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

const getProductBySlug = async (req, res) => {
    try {
        const slug = req.params.slug.toLocaleLowerCase();
        const products = await Product.find({ isActive: true });
        const product = products.find((item) =>
            item.name
                .normalize("NFKD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLocaleLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "") === slug
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: product
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



const searchProducts = async (req, res) => {
    try {
        // 1. Get search query
        const { q } = req.query;

        // 2. Validate search input
        if (!q || !q.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter something to search"
            });
        }

        // 3. Escape special regex characters
        const searchTerm = q.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        // 4. Search in name, description and tags
        const products = await Product.find({
            isActive: true,
            $or: [
                {
                    name: {
                        $regex: searchTerm,
                        $options: "i"
                    }
                },
                {
                    description: {
                        $regex: searchTerm, //pattern matching k leye use hota ha
                        $options: "i"  // it is used for case-insensitive matching ABC abc are same now
                    }
                },
                {
                    tags: {
                        $regex: searchTerm,
                        $options: "i"
                    }
                }
            ]
        })
        .select("name price oldPrice image tags")
        .limit(10);

        // 5. Return search results
        return res.status(200).json({
            success: true,
            total: products.length,
            data: products
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};




const getHomeSections = async (req, res) => {
    try {

        // Fetch all three sections simultaneously
        const [
            bestSelling,
            cakes,
            flowerBouquets
        ] = await Promise.all([

            // 1. Best Selling Products
            Product.find({
                isActive: true,
                isBestSeller: true
            }).limit(8),

            // 2. Cakes
            Product.find({
                isActive: true,
                category: {
                    $regex: "^Cakes$",
                    $options: "i"
                }
            }).limit(8),

            // 3. Flower Bouquets
            Product.find({
                isActive: true,
                category: {
                    $regex: "^Flower Bouquet$",
                    $options: "i"
                }
            }).limit(8)

        ]);

        return res.status(200).json({
            success: true,
            data: {
                bestSelling,
                cakes,
                flowerBouquets
            }
        });

    } catch (error) {

        console.error("Home Sections Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};




export {
getAllProducts,
SingleProduct,
getProductBySlug,
searchProducts,
getHomeSections
}
