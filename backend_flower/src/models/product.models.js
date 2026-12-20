import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({

     name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    oldPrice: {
        type: Number,
        default: null
    },

    discountPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },

    image: {
        type: String,
        default: null,
        required: true
    },

    category: {
        type: String,
        default: null,
        required: true
    },

    tags: [{
        type: String,
        trim: true,
        lowercase: true
    }],

    isBestSeller: {
        type: Boolean,
        default: false
    },

    isActive: {
        type: Boolean,
        default: true
    },

    salePrice: {
        type: Number,
        default: null
    },

    stock: {
        type: Number,
        default: 0
    }

},
{
    timestamps: true
})

const Products = mongoose.model("Products", ProductSchema);
export default Products;