
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    // Customer
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Ordered Products
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        image: String,
        price: {
          type: Number,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
      },
    ],

    // Delivery Address
    shippingAddress: {
      name: String,
      phone: String,
      street: String,
      city: String,
      state: String,
      pincode: String,
      addressType: String,
    },

    // Order Amount
    totalAmount: {
      type: Number,
      required: true,
    },

    // Payment Details
    paymentMethod: {
      type: String,
      enum: ["Stripe"],
      default: "Stripe",
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
    },

    stripeSessionId: {
      type: String,
      default: "",
    },

    stripePaymentIntentId: {
      type: String,
      default: "",
    },

    // Order Status
    orderStatus: {
      type: String,
      enum: [
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled",
      ],
      default: "Processing",
    },

    // Return Details
    returnStatus: {
      type: String,
      enum: [
        "Not Requested",
        "Requested",
        "Approved",
        "Rejected",
        "Refunded",
      ],
      default: "Not Requested",
    },

    returnReason: {
      type: String,
      default: "",
    },

    // Refund Details
    refundAmount: {
      type: Number,
      default: 0,
    },

    stripeRefundId: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Order =
  mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;
