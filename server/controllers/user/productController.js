
import mongoose from "mongoose";

import Product from "../../models/Products.js";
import Category from "../../models/Category.js";

// CHECK AND CALCULATE PRODUCT DISCOUNT
const formatProduct = (product) => {
  const productData = product.toObject();
  const now = new Date();

  const banner = productData.discountBanner;

  let endDate = productData.discountEndDate
    ? new Date(productData.discountEndDate)
    : null;

  if (endDate) {
    endDate.setHours(23, 59, 59, 999);
  }

  const isDiscountActive =
    banner &&
    banner.isActive &&
    banner.promotionType !== "none" &&
    productData.discountPercentage > 0 &&
    productData.discountStartDate &&
    endDate &&
    now >= new Date(productData.discountStartDate) &&
    now <= endDate;

  const discountPercentage = isDiscountActive
    ? productData.discountPercentage
    : 0;

  const discountedPrice = isDiscountActive
    ? Math.round(
        productData.price -
          (productData.price * discountPercentage) / 100
      )
    : productData.price;

  return {
    ...productData,
    isDiscountActive: Boolean(isDiscountActive),
    discountPercentage,
    discountedPrice,
  };
};

// GET /api/v1/products/categories
// GET ALL PUBLIC CATEGORIES
export const getPublicCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .select("name")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("GET PUBLIC CATEGORIES ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories.",
    });
  }
};

// GET /api/v1/products
// GET ALL ACTIVE PRODUCTS
export const getProducts = async (req, res) => {
  try {
    const { category } = req.query;

    const filter = {
      isActive: true,
    };

    if (category) {
      filter.category = category;
    }

    const products = await Product.find(filter)
      .populate("discountBanner", "isActive promotionType")
      .sort({ createdAt: -1 });

    const formattedProducts = products.map(formatProduct);

    return res.status(200).json({
      success: true,
      count: formattedProducts.length,
      products: formattedProducts,
    });
  } catch (error) {
    console.error("GET PRODUCTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

// GET /api/v1/products/featured
// GET FEATURED PRODUCTS
export const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
      isFeatured: true,
    })
      .populate("discountBanner", "isActive promotionType")
      .sort({ createdAt: -1 });

    const formattedProducts = products.map(formatProduct);

    return res.status(200).json({
      success: true,
      count: formattedProducts.length,
      products: formattedProducts,
    });
  } catch (error) {
    console.error("GET FEATURED PRODUCTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch featured products",
    });
  }
};

// GET /api/v1/products/:id
// GET SINGLE PRODUCT
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findOne({
      _id: id,
      isActive: true,
    }).populate("discountBanner", "isActive promotionType");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product: formatProduct(product),
    });
  } catch (error) {
    console.error("GET PRODUCT BY ID ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};
