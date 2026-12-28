
import mongoose from "mongoose";
import Order from "../../models/Order.js";
import User from "../../models/User.js";

// GET ALL ORDERS
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    console.error("GET ALL ORDERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

// GET SINGLE ORDER
export const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(orderId)
      .populate("user", "name email");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("GET ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order details",
    });
  }
};

// UPDATE ORDER STATUS
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { orderStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const allowedStatuses = [
      "Pending",
      "Processing",
      "Packed",
      "Dispatched",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (
      order.orderStatus === "Cancelled" ||
      order.orderStatus === "Delivered"
    ) {
      return res.status(400).json({
        success: false,
        message: "This order status cannot be updated",
      });
    }

    if (orderStatus === "Cancelled" && order.paymentStatus === "Paid") {
      return res.status(400).json({
        success: false,
        message: "Paid orders require a refund before cancellation",
      });
    }

    order.orderStatus = orderStatus;

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    console.error("UPDATE ORDER STATUS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update order status",
    });
  }
};

// GET ALL RETURN REQUESTS
export const getAllReturnRequests = async (req, res) => {
  try {
    const orders = await Order.find({
      returnStatus: {
        $in: ["Requested", "Approved", "Collected"],
      },
    })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalRequests: orders.length,
      orders,
    });
  } catch (error) {
    console.error("GET RETURN REQUESTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch return requests",
    });
  }
};

// APPROVE RETURN REQUEST
export const approveReturnRequest = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.returnStatus !== "Requested") {
      return res.status(400).json({
        success: false,
        message: "No pending return request found",
      });
    }

    if (order.paymentStatus !== "Paid") {
      return res.status(400).json({
        success: false,
        message: "Only paid orders can be returned",
      });
    }

    order.returnStatus = "Approved";
    order.returnAmount = order.totalAmount;
    order.returnApprovedAt = new Date();
    order.refundMethod = "Wallet";

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Return request approved successfully. Waiting for product collection.",
      order,
    });
  } catch (error) {
    console.error("APPROVE RETURN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to approve return request",
    });
  }
};

// REJECT RETURN REQUEST
export const rejectReturnRequest = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.returnStatus !== "Requested") {
      return res.status(400).json({
        success: false,
        message: "No pending return request found",
      });
    }

    order.returnStatus = "Rejected";

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Return request rejected successfully",
      order,
    });
  } catch (error) {
    console.error("REJECT RETURN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reject return request",
    });
  }
};

// CONFIRM PRODUCT COLLECTION
export const confirmReturnCollection = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      returnStatus: "Approved",
    });

    if (!order) {
      return res.status(400).json({
        success: false,
        message: "Return must be approved before confirming collection",
      });
    }

    order.returnStatus = "Collected";
    order.collectedAt = new Date();

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Returned product collection confirmed. Ready for wallet refund.",
      order,
    });
  } catch (error) {
    console.error("CONFIRM RETURN COLLECTION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to confirm product collection",
    });
  }
};

// CREDIT REFUND TO CUSTOMER WALLET
export const creditReturnRefund = async (req, res) => {
  const { orderId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID",
    });
  }

  let session;

  try {
    session = await mongoose.startSession();

    let refundedAmount = 0;
    let refundedOrder = null;

    await session.withTransaction(async () => {
      // Only collected returns can receive a refund
      const order = await Order.findOne({
        _id: orderId,
        returnStatus: "Collected",
      }).session(session);

      if (!order) {
        throw new Error("RETURN_NOT_COLLECTED");
      }

      if (order.paymentStatus !== "Paid") {
        throw new Error("ORDER_NOT_PAID");
      }

      const amount = Number(order.returnAmount);

      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("INVALID_REFUND_AMOUNT");
      }

      const user = await User.findById(order.user).session(session);

      if (!user) {
        throw new Error("CUSTOMER_NOT_FOUND");
      }

      // Add refund to wallet
      user.walletBalance = Number(user.walletBalance || 0) + amount;

      user.walletTransactions.push({
        type: "Credit",
        amount,
        description: `Return refund for order #${order._id}`,
        order: order._id,
      });

      await user.save({ session });

      // Update return status after wallet credit
      order.returnStatus = "Refunded";
      order.refundAmount = amount;
      order.refundedAt = new Date();
      order.refundMethod = "Wallet";

      await order.save({ session });

      refundedAmount = amount;
      refundedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: "Refund successfully credited to customer wallet",
      refundedAmount,
      order: refundedOrder,
    });
  } catch (error) {
    console.error("CREDIT RETURN REFUND ERROR:", error);

    const errors = {
      RETURN_NOT_COLLECTED: {
        status: 400,
        message: "Product must be collected before issuing a refund",
      },
      ORDER_NOT_PAID: {
        status: 400,
        message: "Only paid orders can receive a wallet refund",
      },
      INVALID_REFUND_AMOUNT: {
        status: 400,
        message: "Invalid refund amount",
      },
      CUSTOMER_NOT_FOUND: {
        status: 404,
        message: "Customer not found",
      },
    };

    const knownError = errors[error.message];

    return res.status(knownError?.status || 500).json({
      success: false,
      message: knownError?.message || "Failed to credit wallet refund",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};
