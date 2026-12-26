
import { useEffect, useState } from "react";
import { Tag } from "lucide-react";
import { getCart } from "../services/cartService";
import {
  getAddresses,
  addAddress,
  deleteAddress,
} from "../services/addressService";
import { createOrder } from "../services/orderService";

const Checkout = () => {
  const [cart, setCart] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const SERVER_URL = import.meta.env.VITE_API_URL.replace(
    /\/api\/v1\/?$/,
    ""
  );

  const [address, setAddress] = useState({
    name: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    addressType: "Home",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const cartResult = await getCart();
        const addressResult = await getAddresses();

        setCart(cartResult.cart.items || []);
        setAddresses(addressResult.addresses || []);

        if (addressResult.addresses?.length > 0) {
          setSelectedAddress(addressResult.addresses[0]._id);
        } else {
          setShowForm(true);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getSellingPrice = (product) => {
    return product.isDiscountActive
      ? product.discountedPrice
      : product.price;
  };

  const getImageURL = (image) => {
    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `${SERVER_URL}${image.startsWith("/") ? "" : "/uploads/"}${image}`;
  };

  // Calculate checkout totals using discounted prices
  const total = cart.reduce(
    (sum, item) =>
      sum + getSellingPrice(item.product) * item.quantity,
    0
  );

  const originalTotal = cart.reduce(
    (sum, item) =>
      sum + item.product.price * item.quantity,
    0
  );

  const totalSavings = originalTotal - total;

  const handleChange = (e) => {
    setAddress({
      ...address,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();

    try {
      const result = await addAddress(address);

      setAddresses(result.addresses);

      const newAddress =
        result.addresses[result.addresses.length - 1];

      setSelectedAddress(newAddress._id);
      setShowForm(false);

      setAddress({
        name: "",
        phone: "",
        street: "",
        city: "",
        state: "",
        pincode: "",
        addressType: "Home",
      });

      alert("Address saved successfully");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save address");
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const result = await deleteAddress(addressId);

      setAddresses(result.addresses);

      if (selectedAddress === addressId) {
        setSelectedAddress(result.addresses[0]?._id || "");
      }

      if (result.addresses.length === 0) {
        setShowForm(true);
      }
    } catch  {
      alert("Failed to delete address");
    }
  };

  const handleCheckout = async () => {
    if (!selectedAddress) {
      alert("Please select a delivery address");
      return;
    }

    try {
      setPaymentLoading(true);

      const result = await createOrder(selectedAddress);

      if (result.success && result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
      } else {
        alert(result.message || "Unable to start payment");
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to create order. Please try again."
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080B12] p-10 text-center text-white">
        Loading checkout...
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#080B12] p-10 text-center text-white">
        Your cart is empty.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080B12] px-4 py-10 text-white md:px-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-3xl font-bold">Checkout</h1>

        <div className="grid gap-8 md:grid-cols-3">
          {/* Delivery Address */}
          <div className="space-y-5 rounded-xl border border-gray-800 bg-[#111827] p-6 md:col-span-2">
            <h2 className="text-xl font-semibold">Delivery Address</h2>

            {/* Saved Addresses */}
            {addresses.map((item) => (
              <div
                key={item._id}
                className={`rounded-lg border p-4 ${
                  selectedAddress === item._id
                    ? "border-blue-500 bg-blue-500/5"
                    : "border-gray-700"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="deliveryAddress"
                    checked={selectedAddress === item._id}
                    onChange={() => {
                      setSelectedAddress(item._id);
                      setShowForm(false);
                    }}
                    className="mt-1 accent-blue-500"
                  />

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">
                        {item.addressType}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(item._id)}
                        className="text-sm text-red-400 hover:text-red-300"
                      >
                        Delete
                      </button>
                    </div>

                    <p className="mt-2 text-sm text-gray-300">
                      {item.name}
                    </p>

                    <p className="text-sm text-gray-400">
                      {item.street}, {item.city}, {item.state} - {item.pincode}
                    </p>

                    <p className="text-sm text-gray-400">
                      Phone: {item.phone}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {/* Add New Address Button */}
            {!showForm && (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="w-full rounded-lg border border-dashed border-blue-500 py-3 text-blue-400 hover:bg-blue-500/10"
              >
                + Add New Address
              </button>
            )}

            {/* New Address Form */}
            {showForm && (
              <form
                onSubmit={handleAddAddress}
                className="space-y-4 border-t border-gray-700 pt-5"
              >
                <h3 className="text-lg font-semibold">Add New Address</h3>

                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={address.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-700 bg-[#080B12] p-3 outline-none focus:border-blue-500"
                />

                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={address.phone}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-700 bg-[#080B12] p-3 outline-none focus:border-blue-500"
                />

                <input
                  type="text"
                  name="street"
                  placeholder="House Name / Street Address"
                  value={address.street}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-700 bg-[#080B12] p-3 outline-none focus:border-blue-500"
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={address.city}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-700 bg-[#080B12] p-3 outline-none focus:border-blue-500"
                  />

                  <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={address.state}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-700 bg-[#080B12] p-3 outline-none focus:border-blue-500"
                  />
                </div>

                <input
                  type="text"
                  name="pincode"
                  placeholder="PIN Code"
                  value={address.pincode}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-700 bg-[#080B12] p-3 outline-none focus:border-blue-500"
                />

                <select
                  name="addressType"
                  value={address.addressType}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-700 bg-[#080B12] p-3 outline-none focus:border-blue-500"
                >
                  <option value="Home">Home</option>
                  <option value="Office">Office</option>
                  <option value="Other">Other</option>
                </select>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700"
                  >
                    Save Address
                  </button>

                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="rounded-lg bg-gray-700 px-5 py-3"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* Payment Method */}
            {!showForm && (
              <div className="border-t border-gray-700 pt-5">
                <h2 className="mb-4 text-xl font-semibold">
                  Payment Method
                </h2>

                <div className="rounded-lg border border-blue-500 bg-blue-500/5 p-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      checked
                      readOnly
                      className="accent-blue-500"
                    />

                    <div>
                      <p className="font-semibold">Credit / Debit Card</p>
                      <p className="text-sm text-gray-400">
                        Secure payment powered by Stripe
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Continue to Payment */}
            {!showForm && (
              <button
                type="button"
                onClick={handleCheckout}
                disabled={!selectedAddress || paymentLoading}
                className="w-full rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {paymentLoading
                  ? "Redirecting to Payment..."
                  : "Continue to Payment"}
              </button>
            )}
          </div>

          {/* Order Summary */}
          <div className="h-fit rounded-xl border border-gray-800 bg-[#111827] p-6">
            <h2 className="mb-5 text-xl font-semibold">Order Summary</h2>

            <div className="space-y-4">
              {cart.map((item) => {
                const product = item.product;
                const sellingPrice = getSellingPrice(product);

                return (
                  <div key={item._id} className="flex items-center gap-3">
                    <img
                      src={getImageURL(product.images?.[0])}
                      alt={product.name}
                      className="h-14 w-14 rounded-lg bg-[#080B12] object-contain"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {product.name}
                      </p>

                      <p className="text-xs text-gray-400">
                        Qty: {item.quantity}
                      </p>

                      {product.isDiscountActive && (
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-green-400">
                            ₹{sellingPrice.toLocaleString("en-IN")}
                          </span>

                          <span className="text-xs text-gray-500 line-through">
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>

                          <span className="text-xs font-semibold text-red-400">
                            {product.discountPercentage}% OFF
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold">
                        ₹{(sellingPrice * item.quantity).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 space-y-3 border-t border-gray-700 pt-4">
              <div className="flex justify-between text-sm text-gray-400">
                <span>Original Price</span>
                <span>₹{originalTotal.toLocaleString("en-IN")}</span>
              </div>

              {totalSavings > 0 && (
                <div className="flex justify-between text-sm text-green-400">
                  <span className="flex items-center gap-1">
                    <Tag size={14} />
                    Discount Savings
                  </span>

                  <span>
                    - ₹{totalSavings.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              <div className="flex justify-between border-t border-gray-700 pt-4">
                <span className="font-semibold">Total</span>

                <span className="text-xl font-bold text-blue-400">
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs text-gray-500">
              Final payment amount is calculated securely by the server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
