const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    productTitle: { 
        type: String, 
        required: true,
        trim: true
    },
    description: { 
        type: String,
        required: true
    },
    pricePerDay: { 
        type: Number, 
        required: true 
    },
    category: {
        // type: mongoose.Schema.Types.ObjectId,
        type: String,
        // ref: "Category",
        required: true
    },
    productImages: [{
        type: String,
        required: true,
    }],
    location: { 
        type: String, 
        required: true 
    },
    isAvailable: {
    type: Boolean,
    default: true
    },
    rentalRules: { 
        type: [String], 
        default: [
            "Use responsibly and avoid damage.",
            "Return on the due date.",
            "Do not lend the item to others.",
            "Late returns may incur extra charges.",
            "Damages will be charged from the security deposit."
    ]
    },
    rating: { 
        type: Number, 
        default: 0,
        min: 0,
        max: 5 
    }
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);
