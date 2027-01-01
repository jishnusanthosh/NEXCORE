
import mongoose from "mongoose";
import { unlink } from "fs/promises";
import path from "path";

import Product from "../../models/Products.js";
import Category from "../../models/Category.js";

const categories = [
  "CPU",
  "GPU",
  "Motherboard",
  "RAM",
  "Storage",
  "Power Supply",
  "Cabinet",
  "Cooler",
  "Monitor",
  "Keyboard",
  "Mouse",
  "Headset",
  "Console",
  "Controller",
  "Speaker",
  "Streaming Gear",
  "Gaming Laptop",
];

// VALIDATE PRODUCT FIELDS
const validateProduct = async (data, isUpdate = false) => {
  const errors = [];

  if (!isUpdate || data.name !== undefined) {
    const name = String(data.name || "").trim();

    if (name.length < 5 || name.length > 100) {
      errors.push(
        "Product name must contain between 5 and 100 characters."
      );
    } else {
      data.name = name;
    }
  }

  if (!isUpdate || data.brand !== undefined) {
    const brand = String(data.brand || "").trim();

    if (brand.length < 2 || brand.length > 50) {
      errors.push(
        "Brand must contain between 2 and 50 characters."
      );
    } else {
      data.brand = brand;
    }
  }

  if (!isUpdate || data.category !== undefined) {
    const categoryName = String(data.category || "").trim();

    if (!categories.includes(categoryName)) {
      const categoryExists = await Category.findOne({
        name: categoryName,
      });

      if (!categoryExists) {
        errors.push("Please select a valid product category.");
      } else {
        data.category = categoryExists.name;
      }
    } else {
      data.category = categoryName;
    }
  }

  if (!isUpdate || data.description !== undefined) {
    const description = String(data.description || "").trim();

    if (
      description.length < 10 ||
      description.length > 1000
    ) {
      errors.push(
        "Description must contain between 10 and 1000 characters."
      );
    } else {
      data.description = description;
    }
  }

  if (!isUpdate || data.price !== undefined) {
    const price = Number(data.price);

    if (
      data.price === "" ||
      data.price === null ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      errors.push("Product price must be greater than 0.");
    } else {
      data.price = price;
    }
  }

  if (!isUpdate || data.stock !== undefined) {
    const stock = Number(data.stock);

    if (
      data.stock === "" ||
      data.stock === null ||
      !Number.isInteger(stock) ||
      stock < 1
    ) {
      errors.push(
        "Stock must be a whole number greater than 0."
      );
    } else {
      data.stock = stock;
    }
  }

  return errors;
};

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

    const productData = {
      name,
      brand,
      category,
      description,
      price,
      stock,
    };

    const validationErrors = await validateProduct(productData);

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: validationErrors[0],
        errors: validationErrors,
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one product image.",
      });
    }

    if (req.files.length > 5) {
      return res.status(400).json({
        success: false,
        message: "You can upload a maximum of 5 product images.",
      });
    }

    let compatibilityData = {};

    if (compatibility) {
      try {
        compatibilityData =
          typeof compatibility === "string"
            ? JSON.parse(compatibility)
            : compatibility;

        if (
          !compatibilityData ||
          typeof compatibilityData !== "object" ||
          Array.isArray(compatibilityData)
        ) {
          throw new Error("Invalid compatibility format");
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid product compatibility information.",
        });
      }
    }

    let specificationsData = {};

    if (specifications) {
      try {
        specificationsData =
          typeof specifications === "string"
            ? JSON.parse(specifications)
            : specifications;

        if (
          !specificationsData ||
          typeof specificationsData !== "object" ||
          Array.isArray(specificationsData)
        ) {
          throw new Error("Invalid specifications format");
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid product specifications.",
        });
      }
    }

    const images = req.files.map(
      (file) => `/uploads/products/${file.filename}`
    );

    const product = await Product.create({
      ...productData,
      images,
      specifications: specificationsData,
      compatibility: compatibilityData,
      isFeatured:
        isFeatured === "true" || isFeatured === true,
      isActive:
        isActive === "true" || isActive === true,
    });

    return res.status(201).json({
      success: true,
      message: "Product added successfully.",
      product,
    });
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("ADD PRODUCT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add product.",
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
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const allowedFields = [
      "name",
      "brand",
      "category",
      "description",
      "price",
      "stock",
      "isFeatured",
      "isActive",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    // VALIDATE PROVIDED PRODUCT FIELDS
    const validationErrors = await validateProduct(
      updateData,
      true
    );

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: validationErrors[0],
        errors: validationErrors,
      });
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

    // UPDATE SPECIFICATIONS
    if (req.body.specifications !== undefined) {
      try {
        updateData.specifications =
          typeof req.body.specifications === "string"
            ? JSON.parse(req.body.specifications)
            : req.body.specifications;

        if (
          !updateData.specifications ||
          typeof updateData.specifications !== "object" ||
          Array.isArray(updateData.specifications)
        ) {
          throw new Error("Invalid specifications format");
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid product specifications.",
        });
      }
    }

    // UPDATE COMPATIBILITY
    if (req.body.compatibility !== undefined) {
      try {
        updateData.compatibility =
          typeof req.body.compatibility === "string"
            ? JSON.parse(req.body.compatibility)
            : req.body.compatibility;

        if (
          !updateData.compatibility ||
          typeof updateData.compatibility !== "object" ||
          Array.isArray(updateData.compatibility)
        ) {
          throw new Error("Invalid compatibility format");
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid product compatibility information.",
        });
      }
    }

    // REPLACE EXISTING IMAGES ONLY WHEN NEW IMAGES ARE UPLOADED
    if (req.files && req.files.length > 0) {
      if (req.files.length > 5) {
        return res.status(400).json({
          success: false,
          message: "You can upload a maximum of 5 product images.",
        });
      }

      updateData.images = req.files.map(
        (file) => `/uploads/products/${file.filename}`
      );
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No product fields provided for update.",
      });
    }

    const oldImages = [...product.images];

    product.set(updateData);
    await product.save();

    // DELETE REPLACED LOCAL IMAGES AFTER SUCCESSFUL UPDATE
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
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("UPDATE PRODUCT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product.",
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
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE PRODUCT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product.",
    });
  }
};
