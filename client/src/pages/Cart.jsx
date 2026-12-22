import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { getCart, updateCart, removeFromCart } from "../services/cartService";

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    try {
      const result = await getCart();
      setCart(result.cart.items || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);


  const SERVER_URL = import.meta.env.VITE_API_URL.replace(/\/api\/v1\/?$/, "");

const getImageURL = (image) => {
  if (!image) return "";

  return image.startsWith("http")
    ? image
    : `${SERVER_URL}${image.startsWith("/") ? "" : "/uploads/"}${image}`;
};







  const handleQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    try {
      await updateCart(productId, quantity);
      await fetchCart();
    } catch (error) {
      console.log(error);
    }
  };

  const handleRemove = async (productId) => {
    try {
      await removeFromCart(productId);
      await fetchCart();
    } catch (error) {
      console.log(error);
    }
  };

  const total = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080B12] p-10 text-center text-white">
        Loading cart...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080B12] px-4 py-10 text-white md:px-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>

        {cart.length === 0 ? (
          <div className="py-20 text-center">
            <ShoppingBag size={45} className="mx-auto mb-4 text-gray-500" />
            <h2 className="text-xl font-semibold">Your cart is empty</h2>

            <Link
              to="/catalogue"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-6 py-3"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {/* Cart Items */}
            <div className="space-y-3 md:col-span-2">
              {cart.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center gap-4 rounded-xl border border-gray-800 bg-[#111827] p-4"
                >
                  {/* Small Product Image */}
                  <img
                    src={getImageURL(item.product.images?.[0])}
                    alt={item.product.name}
                    onError={(e) => {
                      console.log("Image failed:", e.target.src);
                    }}
                    className="h-16 w-16 rounded-lg bg-[#080B12] object-contain"
                  />

                  {/* Product Details */}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold">
                      {item.product.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-400">
                      ₹{item.product.price.toLocaleString("en-IN")}
                    </p>

                    {/* Quantity */}
                    <div className="mt-2 flex items-center gap-3">
                      <button
                        onClick={() =>
                          handleQuantity(item.product._id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        className="rounded bg-gray-800 p-1.5 disabled:opacity-40"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="text-sm">{item.quantity}</span>

                      <button
                        onClick={() =>
                          handleQuantity(item.product._id, item.quantity + 1)
                        }
                        className="rounded bg-gray-800 p-1.5"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Subtotal and Remove */}
                  <div className="flex flex-col items-end gap-3">
                    <p className="text-sm font-semibold">
                      ₹
                      {(item.product.price * item.quantity).toLocaleString(
                        "en-IN",
                      )}
                    </p>

                    <button
                      onClick={() => handleRemove(item.product._id)}
                      className="text-red-500 hover:text-red-400"
                      title="Remove product"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="h-fit rounded-xl border border-gray-800 bg-[#111827] p-5">
              <h2 className="mb-5 text-lg font-semibold">Order Summary</h2>

              <div className="flex justify-between text-sm text-gray-400">
                <span>Total Items</span>
                <span>{totalItems}</span>
              </div>

              <div className="mt-4 flex justify-between border-t border-gray-700 pt-4">
                <span className="font-semibold">Total</span>

                <span className="text-xl font-bold text-blue-400">
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>

              <Link
  to="/checkout"
  className="mt-6 block w-full rounded-lg bg-blue-600 py-3 text-center text-sm font-semibold hover:bg-blue-700"
>
  Proceed to Checkout
</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
