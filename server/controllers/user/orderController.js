
import Order from "../../models/Order.js";
import Cart from "../../models/Cart.js";
import User from "../../models/User.js";
import stripe from "../../config/stripe.js";

// Create Order and Stripe Checkout Session
export const createOrder = async (req, res) => {
  let order;

  try {
    const { addressId } = req.body;

    // Get Customer Cart
    const cart = await Cart.findOne({
      user: req.user.userId,
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }

    // Get User Details
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Get Selected Address
    const address = user.addresses.id(addressId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Delivery address not found",
      });
    }

    // Prepare Order Items
    const orderItems = cart.items.map((item) => {
      const product = item.product;

      if (
        !product ||
        !product.isActive ||
        product.stock < item.quantity
      ) {
        throw new Error("Product is unavailable or out of stock");
      }

      return {
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        quantity: item.quantity,
      };
    });

    // Calculate Total
    const totalAmount = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    // Create Pending Order
    order = await Order.create({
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
      paymentMethod: "Stripe",
      paymentStatus: "Pending",
     orderStatus: "Pending",
    });

    // Create Stripe Customer Using Saved Address
    const stripeCustomer = await stripe.customers.create({
      name: address.name,
      email: user.email,
      phone: address.phone,
      address: {
        line1: address.street,
        city: address.city,
        state: address.state,
        postal_code: address.pincode,
        country: "IN",
      },
    });

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomer.id,

      mode: "payment",

      allowed_payment_method_types: ["card"],

      billing_address_collection: "required",

      customer_update: {
        address: "auto",
        name: "auto",
      },

      line_items: orderItems.map((item) => ({
        price_data: {
          currency: "inr",
          product_data: {
            name: item.name,
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      })),

      metadata: {
        orderId: order._id.toString(),
      },

      success_url: `${process.env.CLIENT_URL}/orders?payment=success&session_id={CHECKOUT_SESSION_ID}`,

      cancel_url: `${process.env.CLIENT_URL}/checkout?payment=cancelled`,
    });

    // Save Stripe Session ID
    order.stripeSessionId = session.id;
    await order.save();

    res.status(200).json({
      success: true,
      checkoutUrl: session.url,
    });
  } catch (error) {
    console.error("Checkout Error:", error.message);

    // Delete Pending Order If Checkout Creation Fails
    if (order) {
      await Order.findByIdAndDelete(order._id);
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



// Get My Orders
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user.userId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};





export const stripeWebhook = async (req, res) => {
  try {
    const signature = req.headers["stripe-signature"];

    // Verify Stripe webhook signature
    const event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );

    // Check successful payment
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      if (session.payment_status === "paid") {
        const order = await Order.findById(session.metadata.orderId);

        if (order && order.paymentStatus !== "Paid") {
          order.paymentStatus = "Paid";
          order.stripePaymentIntentId = session.payment_intent;

          await order.save();

          // Clear user's cart after successful payment
          await Cart.findOneAndDelete({
            user: order.user,
          });

          console.log("Payment completed. Order updated:", order._id);
        }
      }
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error("Stripe Webhook Error:", error.message);

    res.status(400).json({
      success: false,
      message: "Webhook signature verification failed",
    });
  }
};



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
      user: req.user._id,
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
