
import mongoose from "mongoose";
import { unlink } from "fs/promises";
import path from "path";
import Product from "../../models/Products.js";

// GET ALL PRODUCTS
// GET /api/v1/admin/products
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("GET ALL PRODUCTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ADD PRODUCT
// POST /api/v1/admin/products
export const addProduct = async (req, res) => {
  try {
    const {
      name,
      brand,
      category,
      description,
      price,
      stock,
      specifications,
      compatibility,
      isFeatured,
      isActive,
    } = req.body;

    if (
      !name ||
      !brand ||
      !category ||
      !description ||
      price === undefined ||
      price === "" ||
      stock === undefined ||
      stock === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required product fields",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one product image",
      });
    }

    // Parse compatibility information
    let compatibilityData = {};

    if (compatibility) {
      try {
        compatibilityData =
          typeof compatibility === "string"
            ? JSON.parse(compatibility)
            : compatibility;
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid product compatibility information",
        });
      }
    }

    const images = req.files.map(
      (file) => `/uploads/products/${file.filename}`
    );

    const product = await Product.create({
      name,
      brand,
      category,
      description,
      price: Number(price),
      images,
      stock: Number(stock),
      specifications,
      compatibility: compatibilityData,
      isFeatured: isFeatured === "true",
      isActive: isActive === "true",
    });

    return res.status(201).json({
      success: true,
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("ADD PRODUCT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add product",
    });
  }
};

// UPDATE PRODUCT
// PUT /api/v1/admin/products/:id
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const allowedFields = [
      "name",
      "brand",
      "category",
      "description",
      "price",
      "stock",
      "specifications",
      "isFeatured",
      "isActive",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (req.body.price !== undefined) {
      updateData.price = Number(req.body.price);
    }

    if (req.body.stock !== undefined) {
      updateData.stock = Number(req.body.stock);
    }

    if (req.body.isFeatured !== undefined) {
      updateData.isFeatured =
        req.body.isFeatured === "true" ||
        req.body.isFeatured === true;
    }

    if (req.body.isActive !== undefined) {
      updateData.isActive =
        req.body.isActive === "true" ||
        req.body.isActive === true;
    }

    if (req.body.specifications !== undefined) {
      try {
        updateData.specifications =
          typeof req.body.specifications === "string"
            ? JSON.parse(req.body.specifications)
            : req.body.specifications;
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid product specifications",
        });
      }
    }

    // Update compatibility information
    if (req.body.compatibility !== undefined) {
      try {
        updateData.compatibility =
          typeof req.body.compatibility === "string"
            ? JSON.parse(req.body.compatibility)
            : req.body.compatibility;
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid product compatibility information",
        });
      }
    }

    // Replace existing images only when new images are uploaded
    if (req.files && req.files.length > 0) {
      updateData.images = req.files.map(
        (file) => `/uploads/products/${file.filename}`
      );
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No product fields provided for update",
      });
    }

    const oldImages = [...product.images];

    product.set(updateData);
    await product.save();

    // Delete replaced local images after successful update
    if (updateData.images) {
      const oldLocalImages = oldImages.filter((image) =>
        image.startsWith("/uploads/products/")
      );

      await Promise.all(
        oldLocalImages.map(async (image) => {
          try {
            await unlink(
              path.join(
                process.cwd(),
                "uploads",
                "products",
                path.basename(image)
              )
            );
          } catch {
            // Ignore files that are already missing
          }
        })
      );
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("UPDATE PRODUCT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

// DELETE PRODUCT
// DELETE /api/v1/admin/products/:id
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("DELETE PRODUCT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};
