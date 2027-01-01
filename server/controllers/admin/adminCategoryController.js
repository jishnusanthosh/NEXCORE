
import mongoose from "mongoose";
import Category from "../../models/Category.js";
import Product from "../../models/Products.js";

// GET ALL CATEGORIES
export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const escapedName = category.name.replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        );

        const productCount = await Product.countDocuments({
          category: {
            $regex: `^${escapedName}$`,
            $options: "i",
          },
        });

        return {
          ...category.toObject(),
          productCount,
        };
      })
    );

    return res.status(200).json({
      success: true,
      categories: categoriesWithCount,
    });
  } catch (error) {
    console.error("Get categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

// ADD CATEGORY
export const addCategory = async (req, res) => {
  try {
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    if (name.length < 3 || name.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Category name must be between 3 and 20 characters",
      });
    }

    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const existingCategory = await Category.findOne({
      name: { $regex: `^${escapedName}$`, $options: "i" },
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Category already exists",
      });
    }

    const category = await Category.create({ name });

    return res.status(201).json({
      success: true,
      message: "Category added successfully",
      category: {
        ...category.toObject(),
        productCount: 0,
      },
    });
  } catch (error) {
    console.error("Add category error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category already exists",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add category",
    });
  }
};

// UPDATE CATEGORY
export const updateCategory = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;
    const name = req.body.name?.trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    if (name.length < 3 || name.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Category name must be between 3 and 20 characters",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const existingCategory = await Category.findOne({
      _id: { $ne: id },
      name: { $regex: `^${escapedName}$`, $options: "i" },
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Another category already uses this name",
      });
    }

    const oldName = category.name;

    await session.withTransaction(async () => {
      category.name = name;
      await category.save({ session });

      const escapedOldName = oldName.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      await Product.updateMany(
        {
          category: {
            $regex: `^${escapedOldName}$`,
            $options: "i",
          },
        },
        {
          $set: { category: name },
        },
        { session }
      );
    });

    return res.status(200).json({
      success: true,
      message: "Category and associated products updated successfully",
      category: {
        ...category.toObject(),
        productCount: await Product.countDocuments({ category: name }),
      },
    });
  } catch (error) {
    console.error("Update category error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category already exists",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update category",
    });
  } finally {
    await session.endSession();
  }
};

// DELETE CATEGORY AND ITS PRODUCTS
export const deleteCategory = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const escapedName = category.name.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const productFilter = {
      category: {
        $regex: `^${escapedName}$`,
        $options: "i",
      },
    };

    let deletedProductCount = 0;

    await session.withTransaction(async () => {
      const deleteResult = await Product.deleteMany(productFilter, {
        session,
      });

      deletedProductCount = deleteResult.deletedCount;

      await Category.findByIdAndDelete(id, { session });
    });

    return res.status(200).json({
      success: true,
      message: `Category and ${deletedProductCount} associated product(s) deleted successfully`,
      deletedProductCount,
    });
  } catch (error) {
    console.error("Delete category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete category and its products",
    });
  } finally {
    await session.endSession();
  }
};
