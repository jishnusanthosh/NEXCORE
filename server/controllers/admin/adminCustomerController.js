
import mongoose from "mongoose";
import User from "../../models/User.js";

// GET ALL CUSTOMERS
// GET /api/v1/admin/customers
export const getAllCustomers = async (req, res) => {
  try {
    const users = await User.find()
      .select("name email role isBlocked createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalCustomers: users.length,
      users,
    });
  } catch (error) {
    console.error("GET ALL CUSTOMERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
    });
  }
};

// BLOCK CUSTOMER
// PATCH /api/v1/admin/customers/:id/block
export const blockUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const user = await User.findOneAndUpdate(
      { _id: id, role: "user" },
      { $set: { isBlocked: true } },
      { new: true, runValidators: true }
    ).select("name email isBlocked");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer blocked successfully.",
      user,
    });
  } catch (error) {
    console.error("BLOCK CUSTOMER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to block customer.",
    });
  }
};

// UNBLOCK CUSTOMER
// PATCH /api/v1/admin/customers/:id/unblock
export const unblockUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const user = await User.findOneAndUpdate(
      { _id: id, role: "user" },
      { $set: { isBlocked: false } },
      { new: true, runValidators: true }
    ).select("name email isBlocked");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer unblocked successfully.",
      user,
    });
  } catch (error) {
    console.error("UNBLOCK CUSTOMER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to unblock customer.",
    });
  }
};
