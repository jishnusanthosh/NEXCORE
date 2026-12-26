
import Cart from "../../models/Cart.js";
import Product from "../../models/Products.js";

// Calculate the actual selling price
const getProductPrice = (product) => {
  const now = new Date();
  const banner = product.discountBanner;

  let isDiscountActive = false;

  if (
    banner &&
    banner.isActive &&
    banner.promotionType !== "none" &&
    product.discountPercentage > 0 &&
    product.discountStartDate &&
    product.discountEndDate
  ) {
    const startDate = new Date(product.discountStartDate);
    const endDate = new Date(product.discountEndDate);

    // Include the complete ending date
    endDate.setUTCHours(23, 59, 59, 999);

    isDiscountActive = now >= startDate && now <= endDate;
  }

  const discountPercentage = isDiscountActive
    ? product.discountPercentage
    : 0;

  const discountedPrice = isDiscountActive
    ? Math.round(
        product.price - (product.price * discountPercentage) / 100
      )
    : product.price;

  return {
    ...product.toObject(),
    isDiscountActive,
    discountPercentage,
    discountedPrice,
  };
};

// Get populated cart with discount information
const getCartWithPrices = async (userId) => {
  const cart = await Cart.findOne({
    user: userId,
  }).populate({
    path: "items.product",
    populate: {
      path: "discountBanner",
      select: "isActive promotionType",
    },
  });

  if (!cart) {
    return null;
  }

  const cartData = cart.toObject();

  cartData.items = cartData.items.map((item) => ({
    ...item,
    product: item.product ? getProductPrice(item.product) : null,
  }));

  return cartData;
};

// Get Cart
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({
      user: req.user.userId,
    });

    if (!cart) {
      await Cart.create({
        user: req.user.userId,
        items: [],
      });
    }

    const updatedCart = await getCartWithPrices(req.user.userId);

    res.status(200).json({
      success: true,
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add to Cart
export const addToCart = async (req, res) => {
  try {
    const { productId } = req.body;

    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    let cart = await Cart.findOne({
      user: req.user.userId,
    });

    if (!cart) {
      cart = await Cart.create({
        user: req.user.userId,
        items: [],
      });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.items.push({
        product: productId,
        quantity: 1,
      });
    }

    await cart.save();

    const updatedCart = await getCartWithPrices(req.user.userId);

    res.status(200).json({
      success: true,
      message: "Product added to cart",
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Cart Quantity
export const updateCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    const cart = await Cart.findOne({
      user: req.user.userId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const item = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    item.quantity = quantity;

    await cart.save();

    const updatedCart = await getCartWithPrices(req.user.userId);

    res.status(200).json({
      success: true,
      message: "Cart updated",
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Remove from Cart
export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({
      user: req.user.userId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    await cart.save();

    const updatedCart = await getCartWithPrices(req.user.userId);

    res.status(200).json({
      success: true,
      message: "Product removed from cart",
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Clear Cart
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user.userId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    cart.items = [];

    await cart.save();

    const updatedCart = await getCartWithPrices(req.user.userId);

    res.status(200).json({
      success: true,
      message: "Cart cleared",
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
