import User from "../../models/User.js";

// GET ALL CUSTOMERS
export const getAllCustomers = async (req, res) => {
  try {
    const users = await User.find()
      .select("name email createdAt")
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