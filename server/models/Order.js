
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
        image: {
          type: String,
          default: "",
        },
        price: {
          type: Number,
          required: true,
        },
        originalPrice: {
          type: Number,
          default: 0,
        },
        discountPercentage: {
          type: Number,
          default: 0,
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

    // Wallet and Stripe Payment Details
    paymentMethod: {
      type: String,
      enum: ["Stripe", "Wallet", "Wallet + Stripe"],
      default: "Stripe",
    },

    walletAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    stripeAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    walletDeducted: {
      type: Boolean,
      default: false,
    },

    walletRefunded: {
      type: Boolean,
      default: false,
    },

    walletDeductedAt: {
      type: Date,
      default: null,
    },

    walletRefundedAt: {
      type: Date,
      default: null,
    },

    // Stock Tracking
    stockDeducted: {
      type: Boolean,
      default: false,
    },

    stockRestored: {
      type: Boolean,
      default: false,
    },

    stockDeductedAt: {
      type: Date,
      default: null,
    },

    stockRestoredAt: {
      type: Date,
      default: null,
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
        "Pending",
        "Processing",
        "Packed",
        "Dispatched",
        "Shipped",
        "Delivered",
        "Cancelled",
      ],
      default: "Pending",
    },

    // Return Details
    returnStatus: {
      type: String,
      enum: [
        "Not Requested",
        "Requested",
        "Approved",
        "Rejected",
        "Collected",
        "Refunded",
      ],
      default: "Not Requested",
    },

    returnReason: {
      type: String,
      default: "",
    },

    returnAmount: {
      type: Number,
      default: 0,
    },

    returnApprovedAt: {
      type: Date,
      default: null,
    },

    collectedAt: {
      type: Date,
      default: null,
    },

    refundedAt: {
      type: Date,
      default: null,
    },

    // Refund Details
    refundAmount: {
      type: Number,
      default: 0,
    },

    refundMethod: {
      type: String,
      enum: ["Wallet"],
      default: "Wallet",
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
  mongoose.models.Order ||
  mongoose.model("Order", orderSchema);

export default Order;
