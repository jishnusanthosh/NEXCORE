
import mongoose from "mongoose";
import Order from "../../models/Order.js";
import Cart from "../../models/Cart.js";
import User from "../../models/User.js";
import Product from "../../models/Products.js";
import stripe from "../../config/stripe.js";

// Calculate the actual selling price of a product
const getProductSellingPrice = (product) => {
  const now = new Date();
  const banner = product.discountBanner;

  if (
    !banner ||
    !banner.isActive ||
    banner.promotionType === "none" ||
    !product.discountPercentage ||
    !product.discountStartDate ||
    !product.discountEndDate
  ) {
    return {
      price: product.price,
      discountPercentage: 0,
    };
  }

  const startDate = new Date(product.discountStartDate);
  const endDate = new Date(product.discountEndDate);

  endDate.setUTCHours(23, 59, 59, 999);

  const isDiscountActive = now >= startDate && now <= endDate;

  if (!isDiscountActive) {
    return {
      price: product.price,
      discountPercentage: 0,
    };
  }

  const discountedPrice = Math.round(
    product.price -
      (product.price * product.discountPercentage) / 100
  );

  return {
    price: discountedPrice,
    discountPercentage: product.discountPercentage,
  };
};

// Restore stock and wallet when Stripe payment fails or expires
const restoreWalletForFailedOrder = async (orderId) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);

      if (
        !order ||
        order.paymentStatus === "Paid" ||
        order.paymentStatus === "Failed"
      ) {
        return;
      }

      // Restore Product Stock
      if (order.stockDeducted && !order.stockRestored) {
        const stockMap = new Map();

        for (const item of order.items) {
          const productId = item.product.toString();

          stockMap.set(
            productId,
            (stockMap.get(productId) || 0) + item.quantity
          );
        }

        for (const [productId, quantity] of stockMap) {
          const result = await Product.updateOne(
            { _id: productId },
            { $inc: { stock: quantity } },
            { session }
          );

          if (result.matchedCount !== 1) {
            throw new Error(
              `Product ${productId} not found while restoring stock`
            );
          }
        }

        order.stockRestored = true;
        order.stockRestoredAt = new Date();
      }

      // Restore Wallet Balance
      if (
        order.walletAmount > 0 &&
        order.walletDeducted &&
        !order.walletRefunded
      ) {
        const user = await User.findById(order.user).session(session);

        if (!user) {
          throw new Error("Customer not found while restoring wallet");
        }

        user.walletBalance =
          (user.walletBalance || 0) + order.walletAmount;

        user.walletTransactions.push({
          type: "Credit",
          amount: order.walletAmount,
          description: `Wallet payment restored for failed order ${order._id}`,
          order: order._id,
        });

        await user.save({ session });

        order.walletRefunded = true;
        order.walletRefundedAt = new Date();
      }

      order.paymentStatus = "Failed";

      await order.save({ session });
    });
  } finally {
    await session.endSession();
  }
};

// Mark order as paid after verified Stripe payment
const completeStripeOrder = async (stripeSession) => {
  const orderId = stripeSession.metadata?.orderId;

  if (!orderId) {
    throw new Error("Order ID missing from Stripe Checkout Session");
  }

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);

      if (!order) {
        throw new Error("Order not found for Stripe payment");
      }

      // Confirm that this Checkout Session belongs to this order
      if (order.stripeSessionId !== stripeSession.id) {
        throw new Error("Stripe Checkout Session does not match order");
      }

      // Prevent duplicate payment processing
      if (order.paymentStatus === "Paid") {
        return;
      }

      if (order.paymentStatus === "Failed") {
        throw new Error("This order has already failed");
      }

      // Verify payment amount and currency
      const expectedAmount = Math.round(order.stripeAmount * 100);

      if (
        stripeSession.amount_total !== expectedAmount ||
        stripeSession.currency !== "inr"
      ) {
        throw new Error("Stripe payment amount or currency mismatch");
      }

      if (stripeSession.payment_status !== "paid") {
        return;
      }

      order.paymentStatus = "Paid";
      order.stripePaymentIntentId =
        typeof stripeSession.payment_intent === "string"
          ? stripeSession.payment_intent
          : stripeSession.payment_intent?.id || null;

      await order.save({ session });

      // Clear the customer's cart only after verified payment
      await Cart.findOneAndDelete(
        { user: order.user },
        { session }
      );

      console.log("Payment completed. Order updated:", order._id);
    });
  } finally {
    await session.endSession();
  }
};

// Create Order and Apply Wallet + Stripe Payment
export const createOrder = async (req, res) => {
  let order;
  let stripeAmount = 0;

  const dbSession = await mongoose.startSession();

  try {
    const { addressId } = req.body;

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: "Please select a delivery address",
      });
    }

    // Create order, reserve stock and deduct wallet in one transaction
    await dbSession.withTransaction(async () => {
      // Get Customer Cart
      const cart = await Cart.findOne({
        user: req.user.userId,
      })
        .session(dbSession)
        .populate({
          path: "items.product",
          populate: {
            path: "discountBanner",
            select: "isActive promotionType",
          },
        });

      if (!cart || cart.items.length === 0) {
        throw new Error("Your cart is empty");
      }

      // Get User Details
      const user = await User.findById(req.user.userId).session(
        dbSession
      );

      if (!user) {
        throw new Error("User not found");
      }

      // Get Selected Address
      const address = user.addresses.id(addressId);

      if (!address) {
        throw new Error("Delivery address not found");
      }

      // Prepare Order Items
      const orderItems = cart.items.map((item) => {
        const product = item.product;

        if (
          !product ||
          !product.isActive ||
          product.stock < item.quantity ||
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0
        ) {
          throw new Error(
            "A product is unavailable or out of stock"
          );
        }

        const discount = getProductSellingPrice(product);

        return {
          product: product._id,
          name: product.name,
          image: product.images?.[0] || "",
          price: discount.price,
          originalPrice: product.price,
          discountPercentage: discount.discountPercentage,
          quantity: item.quantity,
        };
      });

      // Calculate Total Using Discounted Prices
      const totalAmount = Math.round(
        orderItems.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        ) * 100
      ) / 100;

      // Calculate Wallet and Stripe Amounts
      const availableBalance = Math.max(
        0,
        Number(user.walletBalance || 0)
      );

      const walletAmount =
        Math.round(
          Math.min(availableBalance, totalAmount) * 100
        ) / 100;

      stripeAmount =
        Math.round((totalAmount - walletAmount) * 100) / 100;

      let paymentMethod = "Stripe";

      if (walletAmount > 0 && stripeAmount > 0) {
        paymentMethod = "Wallet + Stripe";
      } else if (walletAmount > 0 && stripeAmount === 0) {
        paymentMethod = "Wallet";
      }

      // Group quantities if the same product appears more than once
      const stockMap = new Map();

      for (const item of orderItems) {
        const productId = item.product.toString();

        stockMap.set(
          productId,
          (stockMap.get(productId) || 0) + item.quantity
        );
      }

      // Deduct Product Stock Atomically
      for (const [productId, quantity] of stockMap) {
        const updatedProduct = await Product.updateOne(
          {
            _id: productId,
            isActive: true,
            stock: { $gte: quantity },
          },
          {
            $inc: {
              stock: -quantity,
            },
          },
          {
            session: dbSession,
          }
        );

        if (updatedProduct.matchedCount !== 1) {
          throw new Error(
            "A product is unavailable or out of stock"
          );
        }
      }

      // Create Order
      const createdOrders = await Order.create(
        [
          {
            user: req.user.userId,
            items: orderItems,
            shippingAddress: {
              name: address.name,
              phone: address.phone,
              street: address.street,
              city: address.city,
              state: address.state,
              pincode: address.pincode,
              addressType: address.addressType,
            },
            totalAmount,
            walletAmount,
            stripeAmount,
            walletDeducted: walletAmount > 0,
            walletDeductedAt:
              walletAmount > 0 ? new Date() : null,
            stockDeducted: true,
            stockDeductedAt: new Date(),
            stockRestored: false,
            paymentMethod,
            paymentStatus:
              stripeAmount === 0 ? "Paid" : "Pending",
            orderStatus: "Pending",
          },
        ],
        { session: dbSession }
      );

      order = createdOrders[0];

      // Deduct Wallet Balance
      if (walletAmount > 0) {
        const updatedUser = await User.findOneAndUpdate(
          {
            _id: user._id,
            walletBalance: { $gte: walletAmount },
          },
          {
            $inc: {
              walletBalance: -walletAmount,
            },
            $push: {
              walletTransactions: {
                type: "Debit",
                amount: walletAmount,
                description: `Wallet payment for order ${order._id}`,
                order: order._id,
              },
            },
          },
          {
            new: true,
            session: dbSession,
          }
        );

        if (!updatedUser) {
          throw new Error(
            "Insufficient wallet balance. Please try again."
          );
        }
      }

      // Full Wallet Payment: No Stripe Required
      if (stripeAmount === 0) {
        await Cart.findOneAndDelete(
          { user: req.user.userId },
          { session: dbSession }
        );
      }
    });

    // Full Wallet Payment Response
    if (stripeAmount === 0) {
      return res.status(200).json({
        success: true,
        message: "Order placed successfully using your wallet",
        order,
      });
    }

    // Get Customer Details for Stripe
    const user = await User.findById(req.user.userId);

    // Create Stripe Customer
    const stripeCustomer = await stripe.customers.create({
      name: order.shippingAddress.name,
      email: user.email,
      phone: order.shippingAddress.phone,
      address: {
        line1: order.shippingAddress.street,
        city: order.shippingAddress.city,
        state: order.shippingAddress.state,
        postal_code: order.shippingAddress.pincode,
        country: "IN",
      },
    });

    // Create Stripe Checkout Session
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: stripeCustomer.id,
      mode: "payment",
      billing_address_collection: "required",

      customer_update: {
        address: "auto",
        name: "auto",
      },

      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `NEXCORE Order ${order._id}`,
              description: "Remaining amount after wallet payment",
            },
            unit_amount: Math.round(stripeAmount * 100),
          },
          quantity: 1,
        },
      ],

      metadata: {
        orderId: order._id.toString(),
      },

      // Also attach order ID to PaymentIntent metadata
      payment_intent_data: {
        metadata: {
          orderId: order._id.toString(),
        },
      },

      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,

      success_url: `${process.env.CLIENT_URL}/orders?payment=success&session_id={CHECKOUT_SESSION_ID}`,

      cancel_url: `${process.env.CLIENT_URL}/checkout?payment=cancelled`,
    });

    // Save Stripe Session ID
    order.stripeSessionId = checkoutSession.id;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Continue to Stripe payment",
      checkoutUrl: checkoutSession.url,
    });
  } catch (error) {
    console.error("Checkout Error:", error);

    // Restore wallet and stock if Stripe Checkout could not be created
    if (order && stripeAmount > 0) {
      try {
        await restoreWalletForFailedOrder(order._id);
      } catch (restoreError) {
        console.error(
          "Order restoration error:",
          restoreError
        );
      }
    }

    const clientErrors = [
      "Your cart is empty",
      "User not found",
      "Delivery address not found",
      "A product is unavailable or out of stock",
      "Insufficient wallet balance. Please try again.",
    ];

    const statusCode = clientErrors.includes(error.message)
      ? 400
      : 500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to create order",
    });
  } finally {
    if (dbSession.inTransaction()) {
      await dbSession.abortTransaction();
    }

    await dbSession.endSession();
  }
};

// Get My Orders
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("GET ORDERS ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Stripe Webhook
export const stripeWebhook = async (req, res) => {
  try {
    const signature = req.headers["stripe-signature"];

    if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
      return res.status(400).json({
        success: false,
        message: "Stripe webhook configuration is missing",
      });
    }

    // Verify Stripe webhook signature
    const event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    // Successful Checkout Session payment
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const stripeSession = event.data.object;

      if (stripeSession.payment_status === "paid") {
        await completeStripeOrder(stripeSession);
      }
    }

    // Checkout Session expired or asynchronous payment failed
    if (
      event.type === "checkout.session.expired" ||
      event.type === "checkout.session.async_payment_failed"
    ) {
      const stripeSession = event.data.object;
      const orderId = stripeSession.metadata?.orderId;

      if (orderId) {
        await restoreWalletForFailedOrder(orderId);

        console.log("Failed or expired checkout restored:", orderId);
      }
    }

    // PaymentIntent payment failed
    if (event.type === "payment_intent.payment_failed") {
      const paymentIntent = event.data.object;
      const orderId = paymentIntent.metadata?.orderId;

      if (orderId) {
        await restoreWalletForFailedOrder(orderId);

        console.log("Failed PaymentIntent restored:", orderId);
      }
    }

    return res.status(200).json({
      received: true,
    });
  } catch (error) {
    console.error("Stripe Webhook Error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Webhook processing failed",
    });
  }
};

// Request Return
export const requestReturn = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { returnReason } = req.body;

    if (!returnReason || !returnReason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a return reason",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user.userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.orderStatus !== "Delivered") {
      return res.status(400).json({
        success: false,
        message: "Only delivered orders can be returned",
      });
    }

    if (order.paymentStatus !== "Paid") {
      return res.status(400).json({
        success: false,
        message: "Only paid orders can be returned",
      });
    }

    if (order.returnStatus !== "Not Requested") {
      return res.status(400).json({
        success: false,
        message: "A return request already exists",
      });
    }

    order.returnReason = returnReason.trim();
    order.returnStatus = "Requested";

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Return request submitted successfully",
      order,
    });
  } catch (error) {
    console.error("REQUEST RETURN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit return request",
    });
  }
};
