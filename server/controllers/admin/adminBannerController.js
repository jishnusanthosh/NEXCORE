
import mongoose from "mongoose";
import { unlink } from "fs/promises";
import path from "path";
import Banner from "../../models/Banner.js";
import Product from "../../models/Products.js";

// CONVERT SELECTED PRODUCTS
const getSelectedProducts = (products) => {
  if (!products) return [];

  if (Array.isArray(products)) {
    return products;
  }

  try {
    return JSON.parse(products);
  } catch {
    return [];
  }
};

// CHECK WHETHER PRODUCTS BELONG TO ANOTHER PROMOTION
const checkProductPromotionConflict = async (products, bannerId = null) => {
  const query = {
    _id: { $in: products },
    discountBanner: { $ne: null },
  };

  if (bannerId) {
    query.discountBanner = { $ne: bannerId };
  }

  const conflictingProducts = await Product.find(query).select("name");

  return conflictingProducts;
};

// APPLY DISCOUNT TO SELECTED PRODUCTS
const applyProductDiscount = async (banner) => {
  if (
    !banner.isActive ||
    banner.promotionType === "none" ||
    !banner.discountPercentage ||
    !banner.selectedProducts.length
  ) {
    return;
  }

  await Product.updateMany(
    { _id: { $in: banner.selectedProducts } },
    {
      $set: {
        discountPercentage: banner.discountPercentage,
        discountStartDate: banner.discountStartDate,
        discountEndDate: banner.discountEndDate,
        discountEvent: banner.eventName || "",
        discountBanner: banner._id,
      },
    }
  );
};

// REMOVE DISCOUNT FROM PRODUCTS BELONGING TO THIS BANNER
const removeProductDiscount = async (bannerId) => {
  await Product.updateMany(
    { discountBanner: bannerId },
    {
      $set: {
        discountPercentage: 0,
        discountStartDate: null,
        discountEndDate: null,
        discountEvent: "",
        discountBanner: null,
      },
    }
  );
};

// GET ALL BANNERS
export const getAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find()
      .populate("selectedProducts", "name price images")
      .sort({
        order: 1,
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: banners.length,
      banners,
    });
  } catch (error) {
    console.error("GET ALL BANNERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch banners",
    });
  }
};

// CREATE BANNER
export const createBanner = async (req, res) => {
  try {
    const {
      title,
      highlight,
      description,
      buttonText,
      buttonLink,
      order,
      promotionType,
      eventName,
      discountPercentage,
      discountStartDate,
      discountEndDate,
    } = req.body;

    const selectedProducts = getSelectedProducts(
      req.body.selectedProducts
    );

    if (
      !title ||
      !highlight ||
      !description ||
      !buttonText ||
      !buttonLink
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required banner details",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a banner image",
      });
    }

    const percentage = Number(discountPercentage) || 0;
    const newPromotionType = promotionType || "none";

    if (!["none", "event", "product"].includes(newPromotionType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid promotion type",
      });
    }

    if (percentage < 0 || percentage > 100) {
      return res.status(400).json({
        success: false,
        message: "Discount must be between 0 and 100",
      });
    }

    if (newPromotionType !== "none" && percentage > 0) {
      if (
        !selectedProducts.length ||
        !discountStartDate ||
        !discountEndDate
      ) {
        return res.status(400).json({
          success: false,
          message: "Select products and provide discount dates",
        });
      }

      if (
        selectedProducts.some(
          (id) => !mongoose.Types.ObjectId.isValid(id)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid selected product ID",
        });
      }

      const startDate = new Date(discountStartDate);
      const endDate = new Date(discountEndDate);

      if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime()) ||
        endDate <= startDate
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid promotion dates",
        });
      }

      const productCount = await Product.countDocuments({
        _id: { $in: selectedProducts },
      });

      if (productCount !== new Set(selectedProducts.map(String)).size) {
        return res.status(400).json({
          success: false,
          message: "One or more selected products were not found",
        });
      }

      const conflicts = await checkProductPromotionConflict(
        selectedProducts
      );

      if (conflicts.length > 0) {
        return res.status(409).json({
          success: false,
          message: `These products already belong to another promotion: ${conflicts.map((product) => product.name).join(", ")}`,
        });
      }
    }

    const banner = await Banner.create({
      title,
      highlight,
      description,
      buttonText,
      buttonLink,
      image: `/uploads/banners/${req.file.filename}`,
      order: Number(order) || 0,
      promotionType: newPromotionType,
      eventName: eventName || "",
      discountPercentage: percentage,
      selectedProducts,
      discountStartDate: discountStartDate || null,
      discountEndDate: discountEndDate || null,
    });

    await applyProductDiscount(banner);

    return res.status(201).json({
      success: true,
      message: "Banner created successfully",
      banner,
    });
  } catch (error) {
    console.error("CREATE BANNER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create banner",
    });
  }
};

// UPDATE BANNER
export const updateBanner = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner ID",
      });
    }

    const banner = await Banner.findById(id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }

    const {
      title,
      highlight,
      description,
      buttonText,
      buttonLink,
      order,
      isActive,
      promotionType,
      eventName,
      discountPercentage,
      discountStartDate,
      discountEndDate,
    } = req.body;

    const selectedProducts =
      req.body.selectedProducts !== undefined
        ? getSelectedProducts(req.body.selectedProducts)
        : banner.selectedProducts.map((product) => product.toString());

    const percentage =
      discountPercentage !== undefined
        ? Number(discountPercentage) || 0
        : banner.discountPercentage;

    const newPromotionType = promotionType || banner.promotionType;

    if (!["none", "event", "product"].includes(newPromotionType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid promotion type",
      });
    }

    if (percentage < 0 || percentage > 100) {
      return res.status(400).json({
        success: false,
        message: "Discount must be between 0 and 100",
      });
    }

    const startDateValue =
      discountStartDate !== undefined
        ? discountStartDate
        : banner.discountStartDate;

    const endDateValue =
      discountEndDate !== undefined
        ? discountEndDate
        : banner.discountEndDate;

    if (newPromotionType !== "none" && percentage > 0) {
      if (
        !selectedProducts.length ||
        !startDateValue ||
        !endDateValue
      ) {
        return res.status(400).json({
          success: false,
          message: "Select products and provide discount dates",
        });
      }

      if (
        selectedProducts.some(
          (productId) => !mongoose.Types.ObjectId.isValid(productId)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid selected product ID",
        });
      }

      const startDate = new Date(startDateValue);
      const endDate = new Date(endDateValue);

      if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime()) ||
        endDate <= startDate
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid promotion dates",
        });
      }

      const productCount = await Product.countDocuments({
        _id: { $in: selectedProducts },
      });

      if (productCount !== new Set(selectedProducts.map(String)).size) {
        return res.status(400).json({
          success: false,
          message: "One or more selected products were not found",
        });
      }

      const conflicts = await checkProductPromotionConflict(
        selectedProducts,
        banner._id
      );

      if (conflicts.length > 0) {
        return res.status(409).json({
          success: false,
          message: `These products already belong to another promotion: ${conflicts.map((product) => product.name).join(", ")}`,
        });
      }
    }

    let oldImagePath = null;

    if (title !== undefined) banner.title = title;
    if (highlight !== undefined) banner.highlight = highlight;
    if (description !== undefined) banner.description = description;
    if (buttonText !== undefined) banner.buttonText = buttonText;
    if (buttonLink !== undefined) banner.buttonLink = buttonLink;

    if (order !== undefined) {
      banner.order = Number(order) || 0;
    }

    if (isActive !== undefined) {
      banner.isActive = isActive === "true" || isActive === true;
    }

    banner.promotionType = newPromotionType;
    banner.discountPercentage = percentage;
    banner.selectedProducts = selectedProducts;

    if (eventName !== undefined) {
      banner.eventName = eventName;
    }

    banner.discountStartDate = startDateValue || null;
    banner.discountEndDate = endDateValue || null;

    if (req.file) {
      oldImagePath = banner.image;
      banner.image = `/uploads/banners/${req.file.filename}`;
    }

    // Save the banner before changing product discounts
    await banner.save();

    // Remove previous discounts and apply updated promotion
    await removeProductDiscount(banner._id);
    await applyProductDiscount(banner);

    if (oldImagePath?.startsWith("/uploads/banners/")) {
      const filename = path.basename(oldImagePath);

      try {
        await unlink(
          path.join(process.cwd(), "uploads", "banners", filename)
        );
      } catch (error) {
        console.error("OLD BANNER IMAGE DELETE ERROR:", error);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Banner updated successfully",
      banner,
    });
  } catch (error) {
    console.error("UPDATE BANNER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update banner",
    });
  }
};

// UPDATE BANNER STATUS
export const updateBannerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid banner status",
      });
    }

    const banner = await Banner.findById(id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }

    if (isActive && banner.promotionType !== "none" && banner.discountPercentage > 0) {
      const conflicts = await checkProductPromotionConflict(
        banner.selectedProducts,
        banner._id
      );

      if (conflicts.length > 0) {
        return res.status(409).json({
          success: false,
          message: `These products already belong to another promotion: ${conflicts.map((product) => product.name).join(", ")}`,
        });
      }
    }

    banner.isActive = isActive;
    await banner.save();

    if (isActive) {
      await applyProductDiscount(banner);
    } else {
      await removeProductDiscount(banner._id);
    }

    return res.status(200).json({
      success: true,
      message: "Banner status updated successfully",
      banner,
    });
  } catch (error) {
    console.error("UPDATE BANNER STATUS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update banner status",
    });
  }
};

// DELETE BANNER
export const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid banner ID",
      });
    }

    const banner = await Banner.findById(id);

    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }

    await removeProductDiscount(banner._id);
    await Banner.findByIdAndDelete(id);

    if (banner.image?.startsWith("/uploads/banners/")) {
      const filename = path.basename(banner.image);

      try {
        await unlink(
          path.join(process.cwd(), "uploads", "banners", filename)
        );
      } catch (error) {
        console.error("BANNER IMAGE DELETE ERROR:", error);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (error) {
    console.error("DELETE BANNER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete banner",
    });
  }
};
