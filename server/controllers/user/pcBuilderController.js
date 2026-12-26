
import Product from "../../models/Products.js";
import { checkPCCompatibility } from "../../services/pcBuilderService.js";

// GET PC BUILDER COMPONENTS
// GET /api/v1/pc-builder/products?category=CPU
export const getPCBuilderProducts = async (req, res) => {
  try {
    const { category } = req.query;

    const allowedCategories = [
      "CPU",
      "GPU",
      "Motherboard",
      "RAM",
      "Storage",
      "Power Supply",
      "Cabinet",
      "Cooler",
    ];

    if (!category || !allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid component category",
      });
    }

    const products = await Product.find({
      category,
      isActive: true,
      stock: { $gt: 0 },
    }).select(
      "name brand category price images stock specifications compatibility discountPercentage discountStartDate discountEndDate discountBanner"
    ).populate({
      path: "discountBanner",
      select: "isActive promotionType eventName",
    });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("GET PC BUILDER PRODUCTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CHECK PC BUILD COMPATIBILITY
// POST /api/v1/pc-builder/check-compatibility
export const checkCompatibility = async (req, res) => {
  try {
    const { productIds } = req.body;

    if (!Array.isArray(productIds) || productIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select PC components",
      });
    }

    if (productIds.some((id) => !Product.db.base.isValidObjectId(id))) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const uniqueProductIds = [...new Set(productIds)];

    if (uniqueProductIds.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate components are not allowed",
      });
    }

    const result = await checkPCCompatibility(uniqueProductIds);

    if (result.products.length !== uniqueProductIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more selected products are unavailable",
      });
    }

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("PC COMPATIBILITY CHECK ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
