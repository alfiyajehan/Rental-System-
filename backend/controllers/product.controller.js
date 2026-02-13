const Product = require("../models/product.model");
const User = require("../models/user.model");

exports.createProduct = async (req, res) => {
    try {
        console.log("Request user", req.user);
        let owner = req.user._id;
        const {
            productTitle,
            description,
            pricePerDay,
            category = "other",
            location,
            productImages, // This will be array of URLs
            status = "available"
        } = req.body;

        // Basic validation
        if (!productTitle || !description || !pricePerDay || !location || !productImages) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields"
            });
        }

        // Ensure productImages is an array
        const imageArray = Array.isArray(productImages) ? productImages : [productImages];


        const product = await Product.create({
            owner,
            productTitle, // Match the model field name
            description,
            pricePerDay: Number(pricePerDay),
            category,
            productImages: imageArray,
            location,
            availability: [{
                startDate: new Date(),
                endDate: new Date(Date.now() + 30*24*60*60*1000) // 30 days from now as default
            }],
            status
        });
        await User.findByIdAndUpdate(product.owner, 
            { $push: { products: product._id } }
        );

        return res.status(201).json({
            success: true,
            message: "Product has been successfully listed for rent.",
            data: product
        });
    } 
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "We encountered an error while creating the product. Please try again later.",
            // error: error.message
        });
    }
};

exports.getProducts = async (req, res) => {
    try {
        const { 
            category, 
            minPrice, 
            maxPrice, 
            location,
            rating, 
            available 
        } = req.query;

        let filter = {};

        if (category) filter.category = category;
        if (location) filter.location = { $regex: location, $options: "i" };
        if (available) {filter.status = "available"}
        if (minPrice || maxPrice) {
            filter.pricePerDay = {};
            if (minPrice) filter.pricePerDay.$gte = Number(minPrice);
            if (maxPrice) filter.pricePerDay.$lte = Number(maxPrice);
        }
        if (rating) filter.averageRating = { $gte: Number(rating) };

        const products = await Product.find(filter)
            .populate(                {
                path: "category",
                select: "name"
                })
            .populate({
                path: "owner",
                select: "fullname",
            });

        if (!products || products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No products found matching the criteria."
            });
        }

        return res.status(200).json({
            success: true,
            productsdata: products,
            message: "Products retrieved successfully."
        });
    } 
    catch (error) {
        console.error("Error fetching products:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error.",
            error: error.message
        });
    }
};


exports.getSingleProduct = async (req, res) => {
    try {
        const { id } = req.query;
        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required"
            });
        }
        const item = await Product.findById(id)
            .populate({
                path: "owner",
                select: "fullname username email",
                populate: {
                    path: "profile",
                    select: "rating profilePic"
                }
            })
            .populate({
                path: "category",
                select: "name"
            });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Product not found with the provided ID."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product details retrieved successfully.",
            data:item
        });
    } 
    catch (error) {
        console.error("Error fetching product:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error. Please try again later.",
            error: error.message
        });
    }
};


exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "No product found with the given ID."
            });
        }
        
        Object.keys(req.body).forEach((key) => {
            product[key] = req.body[key];
        });

        await product.save();

        return res.status(200).json({
            success: true,
            message: "Product updated successfully.",
            data: product
        });
    } 
    catch (error) {
        console.error("Error updating product:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while updating product.",
            error: error.message
        });
    }
};


exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "No product found with the given ID."
            });
        }
        await User.findByIdAndUpdate(product.owner, 
            {$pull: { products: product._id }}
        );
        await Product.findByIdAndDelete(id)

        //Remove product images from Cloudinary
        /*
        if (product.productImages && product.productImages.length > 0) {
            for (let img of product.productImages) {
                const publicId = img.split("/").pop().split(".")[0]; // extract ID from URL
                await cloudinary.uploader.destroy(publicId);
            }
        }
        */

        return res.status(200).json({
            success: true,
            message: "Product has been successfully deleted along with references.",
            data: {
                id: product._id,
                name: product.productName
            }
        });

    } 
    catch (error) {
        console.error("Error deleting product:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error while deleting product.",
            error: error.message
        });
    }
};