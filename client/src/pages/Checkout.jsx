
import { useEffect, useState } from "react";
import { Tag, Wallet, CreditCard } from "lucide-react";
import { getCart } from "../services/cartService";
import {
  getAddresses,
  addAddress,
  deleteAddress,
} from "../services/addressService";
import { createOrder } from "../services/orderService";
import { getMyWallet } from "../services/profileService";

const Checkout = () => {
  const [cart, setCart] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [walletBalance, setWalletBalance] = useState(0);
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

        // Fetch customer wallet balance
        try {
          const walletResult = await getMyWallet();
          setWalletBalance(walletResult.walletBalance || 0);
        } catch (walletError) {
          console.error("Failed to fetch wallet:", walletError);
          setWalletBalance(0);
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

  // Calculate wallet and remaining payment amounts
  const walletApplied = Math.min(walletBalance, total);
  const remainingAmount = Math.max(0, total - walletApplied);

  const formatPrice = (amount) =>
    `₹${amount.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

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
    } catch {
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

      // Backend will calculate and apply the wallet amount securely.
      const result = await createOrder(selectedAddress);

      if (result.success && result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
      } else if (result.success && result.order) {
        // Full wallet payment: no Stripe redirect required.
        window.location.href = "/orders";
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
              <div className="space-y-4 border-t border-gray-700 pt-5">
                <h2 className="text-xl font-semibold">Payment Method</h2>

                {/* Wallet */}
                <div className="rounded-lg border border-green-500/50 bg-green-500/5 p-4">
                  <div className="flex items-center gap-3">
                    <Wallet className="text-green-400" size={24} />

                    <div className="flex-1">
                      <p className="font-semibold">NEXCORE Wallet</p>
                      <p className="text-sm text-gray-400">
                        Available balance: {formatPrice(walletBalance)}
                      </p>
                    </div>

                    <span className="font-semibold text-green-400">
                      − {formatPrice(walletApplied)}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-gray-400">
                    {walletApplied > 0
                      ? "Your available wallet balance will be applied automatically."
                      : "No wallet balance available for this order."}
                  </p>
                </div>

                {/* Remaining Stripe Payment */}
                {remainingAmount > 0 && (
                  <div className="rounded-lg border border-blue-500 bg-blue-500/5 p-4">
                    <div className="flex items-center gap-3">
                      <CreditCard className="text-blue-400" size={24} />

                      <div className="flex-1">
                        <p className="font-semibold">Credit / Debit Card</p>
                        <p className="text-sm text-gray-400">
                          Remaining amount through Stripe
                        </p>
                      </div>

                      <span className="font-semibold text-blue-400">
                        {formatPrice(remainingAmount)}
                      </span>
                    </div>
                  </div>
                )}

                {remainingAmount === 0 && walletApplied > 0 && (
                  <div className="rounded-lg border border-green-500 bg-green-500/5 p-4">
                    <p className="font-semibold text-green-400">
                      Your wallet covers the entire order!
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      No additional card payment is required.
                    </p>
                  </div>
                )}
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
                  ? "Processing Order..."
                  : remainingAmount === 0
                    ? "Place Order"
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
                            {formatPrice(sellingPrice)}
                          </span>

                          <span className="text-xs text-gray-500 line-through">
                            {formatPrice(product.price)}
                          </span>

                          <span className="text-xs font-semibold text-red-400">
                            {product.discountPercentage}% OFF
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold">
                        {formatPrice(sellingPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 space-y-3 border-t border-gray-700 pt-4">
              <div className="flex justify-between text-sm text-gray-400">
                <span>Original Price</span>
                <span>{formatPrice(originalTotal)}</span>
              </div>

              {totalSavings > 0 && (
                <div className="flex justify-between text-sm text-green-400">
                  <span className="flex items-center gap-1">
                    <Tag size={14} />
                    Discount Savings
                  </span>

                  <span>- {formatPrice(totalSavings)}</span>
                </div>
              )}

              <div className="flex justify-between border-t border-gray-700 pt-4">
                <span className="font-semibold">Order Total</span>

                <span className="text-xl font-bold text-blue-400">
                  {formatPrice(total)}
                </span>
              </div>

              {walletApplied > 0 && (
                <div className="flex justify-between text-sm text-green-400">
                  <span>Wallet Applied</span>
                  <span>- {formatPrice(walletApplied)}</span>
                </div>
              )}

              <div className="flex justify-between border-t border-gray-700 pt-4">
                <span className="font-semibold">Amount to Pay</span>

                <span className="text-xl font-bold text-white">
                  {formatPrice(remainingAmount)}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs text-gray-500">
              Final payment and wallet deduction are calculated securely by
              the server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
