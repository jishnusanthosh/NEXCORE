
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import {
  getCart,
  updateCart,
  removeFromCart,
} from "../services/cartService";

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

  const handleQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    try {
      await updateCart(productId, quantity);
      fetchCart();
    } catch (error) {
      console.log(error);
    }
  };

  const handleRemove = async (productId) => {
    try {
      await removeFromCart(productId);
      fetchCart();
    } catch (error) {
      console.log(error);
    }
  };

  const total = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  if (loading) {
    return <div className="p-10 text-center">Loading cart...</div>;
  }

  return (
    <div className="min-h-screen bg-[#080B12] px-4 py-10 text-white md:px-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>

        {cart.length === 0 ? (
          <div className="py-20 text-center">
            <ShoppingBag size={55} className="mx-auto mb-4 text-gray-500" />
            <h2 className="text-xl font-semibold">Your cart is empty</h2>
            <Link
              to="/products"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-6 py-3"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-3">
            <div className="space-y-4 md:col-span-2">
              {cart.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col gap-4 rounded-xl border border-gray-800 bg-[#111827] p-5 sm:flex-row sm:items-center"
                >
                  <img
                    src={`http://localhost:5000/uploads/${item.product.images[0]}`}
                    alt={item.product.name}
                    className="h-24 w-24 rounded-lg object-cover"
                  />

                  <div className="flex-1">
                    <h3 className="font-semibold">{item.product.name}</h3>
                    <p className="mt-1 text-gray-400">
                      ₹{item.product.price.toLocaleString("en-IN")}
                    </p>

                    <div className="mt-3 flex items-center gap-3">
                      <button
                        onClick={() =>
                          handleQuantity(
                            item.product._id,
                            item.quantity - 1
                          )
                        }
                        className="rounded bg-gray-800 p-2"
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={16} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          handleQuantity(
                            item.product._id,
                            item.quantity + 1
                          )
                        }
                        className="rounded bg-gray-800 p-2"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col">
                    <p className="font-semibold">
                      ₹{(item.product.price * item.quantity).toLocaleString("en-IN")}
                    </p>

                    <button
                      onClick={() => handleRemove(item.product._id)}
                      className="text-red-500 hover:text-red-400"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="h-fit rounded-xl border border-gray-800 bg-[#111827] p-6">
              <h2 className="mb-5 text-xl font-semibold">Order Summary</h2>

              <div className="flex justify-between text-gray-400">
                <span>Total Items</span>
                <span>
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              </div>

              <div className="mt-4 flex justify-between border-t border-gray-700 pt-4">
                <span className="font-semibold">Total</span>
                <span className="text-xl font-bold text-blue-400">
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>

              <button
                className="mt-6 w-full rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700"
                onClick={() => alert("Checkout coming soon")}
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
