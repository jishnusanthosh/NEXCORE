
import User from "../../models/User.js";

// GET CUSTOMER WALLET
export const getMyWallet = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select(
      "walletBalance walletTransactions"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const transactions = [...user.walletTransactions].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    return res.status(200).json({
      success: true,
      walletBalance: user.walletBalance || 0,
      transactions,
    });
  } catch (error) {
    console.error("Get wallet error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch wallet details",
    });
  }
};
