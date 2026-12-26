
import mongoose from "mongoose";
import Order from "../../models/Order.js";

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

    if (order.orderStatus === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled orders cannot be updated",
      });
    }

    if (order.orderStatus === "Delivered") {
      return res.status(400).json({
        success: false,
        message: "Delivered orders cannot be updated",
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
      returnStatus: "Requested",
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

    order.returnStatus = "Approved";

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Return request approved successfully",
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
