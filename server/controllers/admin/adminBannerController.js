
import mongoose from "mongoose";
import { unlink } from "fs/promises";
import path from "path";

import Banner from "../../models/Banner.js";
import Product from "../../models/Products.js";

// REMOVE AN UPLOADED IMAGE WHEN VALIDATION FAILS
const removeUploadedImage = async (req) => {
  if (req.file?.path) {
    try {
      await unlink(req.file.path);
    } catch (error) {
      console.error("UPLOADED IMAGE CLEANUP ERROR:", error.message);
    }
  }
};

// SEND VALIDATION ERROR
const validationError = async (req, res, message, status = 400) => {
  await removeUploadedImage(req);

  return res.status(status).json({
    success: false,
    message,
  });
};

// CONVERT SELECTED PRODUCTS
const getSelectedProducts = (products) => {
  if (products === undefined || products === null || products === "") {
    return [];
  }

  if (Array.isArray(products)) {
    return products;
  }

  try {
    const parsedProducts = JSON.parse(products);
    return Array.isArray(parsedProducts) ? parsedProducts : null;
  } catch {
    return null;
  }
};

// VALIDATE REQUIRED TEXT FIELDS
const validateTextFields = ({
  title,
  highlight,
  description,
  buttonText,
  buttonLink,
}) => {
  if (!title || !String(title).trim()) {
    return "Banner title is required";
  }

  if (String(title).trim().length < 3 || String(title).trim().length > 80) {
    return "Banner title must be between 3 and 80 characters";
  }

  if (!highlight || !String(highlight).trim()) {
    return "Banner highlight is required";
  }

  if (
    String(highlight).trim().length < 2 ||
    String(highlight).trim().length > 50
  ) {
    return "Banner highlight must be between 2 and 50 characters";
  }

  if (!description || !String(description).trim()) {
    return "Banner description is required";
  }

  if (
    String(description).trim().length < 10 ||
    String(description).trim().length > 300
  ) {
    return "Banner description must be between 10 and 300 characters";
  }

  if (!buttonText || !String(buttonText).trim()) {
    return "Button text is required";
  }

  if (
    String(buttonText).trim().length < 2 ||
    String(buttonText).trim().length > 30
  ) {
    return "Button text must be between 2 and 30 characters";
  }

  if (!buttonLink || !String(buttonLink).trim()) {
    return "Button link is required";
  }

  const link = String(buttonLink).trim();

  try {
    if (link.startsWith("/")) {
      if (link.startsWith("//") || link.includes("\\")) {
        return "Please provide a valid button link";
      }
    } else {
      const parsedUrl = new URL(link);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return "Button link must use HTTP or HTTPS";
      }
    }
  } catch {
    return "Please provide a valid button link";
  }

  return null;
};

// VALIDATE DISPLAY ORDER
const validateOrder = (order) => {
  if (order === undefined || order === null || order === "") {
    return 0;
  }

  const value = Number(order);

  if (!Number.isInteger(value) || value < 0) {
    return null;
  }

  return value;
};

// VALIDATE DISCOUNT PERCENTAGE
const validatePercentage = (percentage) => {
  const value = Number(percentage);

  if (
    percentage === undefined ||
    percentage === null ||
    percentage === ""
  ) {
    return 0;
  }

  if (!Number.isFinite(value) || value < 0 || value > 100) {
    return null;
  }

  return value;
};

// VALIDATE PROMOTION DATES
const validatePromotionDates = (startDateValue, endDateValue) => {
  if (!startDateValue || !endDateValue) {
    return "Please provide promotion start and end dates";
  }

  const startDate = new Date(startDateValue);
  const endDate = new Date(endDateValue);

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime())
  ) {
    return "Please provide valid promotion dates";
  }

  if (endDate <= startDate) {
    return "Promotion end date must be after the start date";
  }

  return null;
};

// VALIDATE SELECTED PRODUCTS
const validateSelectedProducts = async (selectedProducts, bannerId = null) => {
  if (!Array.isArray(selectedProducts)) {
    return {
      error: "Invalid selected products",
    };
  }

  if (selectedProducts.length === 0) {
    return {
      error: "Please select at least one product for this promotion",
    };
  }

  if (
    selectedProducts.some(
      (id) => !mongoose.Types.ObjectId.isValid(id)
    )
  ) {
    return {
      error: "One or more selected product IDs are invalid",
    };
  }

  const uniqueProducts = [...new Set(selectedProducts.map(String))];

  if (uniqueProducts.length !== selectedProducts.length) {
    return {
      error: "Duplicate products are not allowed",
    };
  }

  const productCount = await Product.countDocuments({
    _id: { $in: uniqueProducts },
  });

  if (productCount !== uniqueProducts.length) {
    return {
      error: "One or more selected products were not found",
    };
  }

  const query = {
    _id: { $in: uniqueProducts },
    discountBanner: { $ne: null },
  };

  if (bannerId) {
    query.discountBanner = { $ne: bannerId };
  }

  const conflicts = await Product.find(query).select("name");

  if (conflicts.length > 0) {
    return {
      error: `These products already belong to another promotion: ${conflicts
        .map((product) => product.name)
        .join(", ")}`,
      status: 409,
    };
  }

  return {
    error: null,
  };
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

    // REQUIRED TEXT VALIDATION
    const textError = validateTextFields({
      title,
      highlight,
      description,
      buttonText,
      buttonLink,
    });

    if (textError) {
      return validationError(req, res, textError);
    }

    // IMAGE VALIDATION
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a banner image",
      });
    }

    // DISPLAY ORDER VALIDATION
    const bannerOrder = validateOrder(order);

    if (bannerOrder === null) {
      return validationError(
        req,
        res,
        "Display order must be a non-negative whole number"
      );
    }

    // PROMOTION TYPE VALIDATION
    const newPromotionType = promotionType || "none";

    if (!["none", "event", "product"].includes(newPromotionType)) {
      return validationError(req, res, "Invalid promotion type");
    }

    // DISCOUNT VALIDATION
    const percentage = validatePercentage(discountPercentage);

    if (percentage === null) {
      return validationError(
        req,
        res,
        "Discount must be a valid number between 0 and 100"
      );
    }

    if (newPromotionType === "none" && percentage > 0) {
      return validationError(
        req,
        res,
        "Select a promotion type before adding a discount"
      );
    }

    if (newPromotionType === "event" && !String(eventName || "").trim()) {
      return validationError(
        req,
        res,
        "Event name is required for event promotions"
      );
    }

    if (
      newPromotionType === "event" &&
      (String(eventName).trim().length < 2 ||
        String(eventName).trim().length > 60)
    ) {
      return validationError(
        req,
        res,
        "Event name must be between 2 and 60 characters"
      );
    }

    if (newPromotionType === "none" && selectedProducts === null) {
      return validationError(req, res, "Invalid selected products");
    }

    if (newPromotionType !== "none" && percentage > 0) {
      // PROMOTION DATE VALIDATION
      const dateError = validatePromotionDates(
        discountStartDate,
        discountEndDate
      );

      if (dateError) {
        return validationError(req, res, dateError);
      }

      // PRODUCT VALIDATION
      const productValidation = await validateSelectedProducts(
        selectedProducts
      );

      if (productValidation.error) {
        return validationError(
          req,
          res,
          productValidation.error,
          productValidation.status || 400
        );
      }
    }

    const banner = await Banner.create({
      title: String(title).trim(),
      highlight: String(highlight).trim(),
      description: String(description).trim(),
      buttonText: String(buttonText).trim(),
      buttonLink: String(buttonLink).trim(),
      image: `/uploads/banners/${req.file.filename}`,
      order: bannerOrder,
      promotionType: newPromotionType,
      eventName: String(eventName || "").trim(),
      discountPercentage: percentage,
      selectedProducts: selectedProducts || [],
      discountStartDate:
        newPromotionType !== "none" && percentage > 0
          ? discountStartDate
          : null,
      discountEndDate:
        newPromotionType !== "none" && percentage > 0
          ? discountEndDate
          : null,
    });

    await applyProductDiscount(banner);

    return res.status(201).json({
      success: true,
      message: "Banner created successfully",
      banner,
    });
  } catch (error) {
    await removeUploadedImage(req);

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
      return validationError(req, res, "Invalid banner ID");
    }

    const banner = await Banner.findById(id);

    if (!banner) {
      return validationError(req, res, "Banner not found", 404);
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

    const updatedValues = {
      title: title !== undefined ? title : banner.title,
      highlight: highlight !== undefined ? highlight : banner.highlight,
      description:
        description !== undefined ? description : banner.description,
      buttonText:
        buttonText !== undefined ? buttonText : banner.buttonText,
      buttonLink:
        buttonLink !== undefined ? buttonLink : banner.buttonLink,
    };

    const textError = validateTextFields(updatedValues);

    if (textError) {
      return validationError(req, res, textError);
    }

    // DISPLAY ORDER VALIDATION
    const bannerOrder =
      order !== undefined ? validateOrder(order) : banner.order;

    if (bannerOrder === null) {
      return validationError(
        req,
        res,
        "Display order must be a non-negative whole number"
      );
    }

    // ACTIVE STATUS VALIDATION
    let updatedIsActive = banner.isActive;

    if (isActive !== undefined) {
      if (isActive === true || isActive === "true") {
        updatedIsActive = true;
      } else if (isActive === false || isActive === "false") {
        updatedIsActive = false;
      } else {
        return validationError(req, res, "Invalid banner status");
      }
    }

    // PROMOTION TYPE VALIDATION
    const newPromotionType =
      promotionType !== undefined ? promotionType : banner.promotionType;

    if (!["none", "event", "product"].includes(newPromotionType)) {
      return validationError(req, res, "Invalid promotion type");
    }

    // DISCOUNT VALIDATION
    const percentage =
      discountPercentage !== undefined
        ? validatePercentage(discountPercentage)
        : banner.discountPercentage;

    if (percentage === null) {
      return validationError(
        req,
        res,
        "Discount must be a valid number between 0 and 100"
      );
    }

    if (newPromotionType === "none" && percentage > 0) {
      return validationError(
        req,
        res,
        "Select a promotion type before adding a discount"
      );
    }

    const updatedEventName =
      eventName !== undefined ? String(eventName).trim() : banner.eventName;

    if (newPromotionType === "event") {
      if (!updatedEventName) {
        return validationError(
          req,
          res,
          "Event name is required for event promotions"
        );
      }

      if (
        updatedEventName.length < 2 ||
        updatedEventName.length > 60
      ) {
        return validationError(
          req,
          res,
          "Event name must be between 2 and 60 characters"
        );
      }
    }

    // SELECTED PRODUCT VALIDATION
    let selectedProducts;

    if (req.body.selectedProducts !== undefined) {
      selectedProducts = getSelectedProducts(req.body.selectedProducts);

      if (selectedProducts === null) {
        return validationError(req, res, "Invalid selected products");
      }
    } else {
      selectedProducts = banner.selectedProducts.map((product) =>
        product.toString()
      );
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
      const dateError = validatePromotionDates(
        startDateValue,
        endDateValue
      );

      if (dateError) {
        return validationError(req, res, dateError);
      }

      const productValidation = await validateSelectedProducts(
        selectedProducts,
        banner._id
      );

      if (productValidation.error) {
        return validationError(
          req,
          res,
          productValidation.error,
          productValidation.status || 400
        );
      }
    }

    let oldImagePath = null;

    banner.title = String(updatedValues.title).trim();
    banner.highlight = String(updatedValues.highlight).trim();
    banner.description = String(updatedValues.description).trim();
    banner.buttonText = String(updatedValues.buttonText).trim();
    banner.buttonLink = String(updatedValues.buttonLink).trim();
    banner.order = bannerOrder;
    banner.isActive = updatedIsActive;
    banner.promotionType = newPromotionType;
    banner.discountPercentage = percentage;
    banner.selectedProducts =
      newPromotionType === "none" ? [] : selectedProducts;
    banner.eventName = updatedEventName;

    banner.discountStartDate =
      newPromotionType !== "none" && percentage > 0
        ? startDateValue
        : null;

    banner.discountEndDate =
      newPromotionType !== "none" && percentage > 0
        ? endDateValue
        : null;

    if (req.file) {
      oldImagePath = banner.image;
      banner.image = `/uploads/banners/${req.file.filename}`;
    }

    await banner.save();

    // REMOVE OLD PRODUCT DISCOUNTS AND APPLY UPDATED DISCOUNTS
    await removeProductDiscount(banner._id);
    await applyProductDiscount(banner);

    // DELETE OLD IMAGE AFTER SUCCESSFUL UPDATE
    if (oldImagePath?.startsWith("/uploads/banners/")) {
      const filename = path.basename(oldImagePath);

      try {
        await unlink(
          path.join(process.cwd(), "uploads", "banners", filename)
        );
      } catch (error) {
        console.error("OLD BANNER IMAGE DELETE ERROR:", error.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Banner updated successfully",
      banner,
    });
  } catch (error) {
    await removeUploadedImage(req);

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

    if (
      isActive &&
      banner.promotionType !== "none" &&
      banner.discountPercentage > 0
    ) {
      const productValidation = await validateSelectedProducts(
        banner.selectedProducts.map((product) => product.toString()),
        banner._id
      );

      if (productValidation.error) {
        return res.status(
          productValidation.status || 400
        ).json({
          success: false,
          message: productValidation.error,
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
        console.error("BANNER IMAGE DELETE ERROR:", error.message);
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
