const User = require("../models/user.model");
const Product = require("../models/product.model");

module.exports.getUserProducts = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(404).json({
        success: false,
        message: "User ID not found."
      });
    }

    const user = await User.findById(userId)
      .populate({
        path: "products",
        populate: [
          { 
            path: "owner", 
            select: "fullname email" 
          },
          { 
            path: "category", 
            select: "name" 
          }
        ]
      })

    if (!user.products || user.products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No products found for this user."
      });
    }

    return res.status(200).json({
      success: true,
      message: "User products retrieved successfully.",
      data: user.products
    });

  } 
  catch (error) {
    console.error("Error fetching user products:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
};


module.exports.createRental = async (req, res) => {
  try {
    const { productId, startDate, endDate, deliveryMethod } = req.body;

    const renterId = req.user;

    if (!productId || !startDate || !endDate || !deliveryMethod) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if(endDate < startDate) {
      return res.status(404).json({
        success: false,
        message: "Invalid date range"
      });
    }
    
    const product = await Product.findById(productId);

    const days = (endDate - startDate) + 1;
    const totalCost = days * product.pricePerDay;
    
    if(!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    if(!product.isAvailable) {
      return res.status(400).json({
        message: "Product is currently not available for rent"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product is avaiable, proceed with rental",
      totalCost: totalCost
    });
    
  } catch (error) {
    console.error("Create Rental Error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
}