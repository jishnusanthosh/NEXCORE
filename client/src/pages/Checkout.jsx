
import { useEffect, useState } from "react";
import { Tag, Wallet, CreditCard, RefreshCw } from "lucide-react";
import { getCart } from "../services/cartService";
import {
  getAddresses,
  addAddress,
  deleteAddress,
} from "../services/addressService";
import { createOrder } from "../services/orderService";
import { getMyWallet } from "../services/profileService";
import {
  showSuccess,
  showError,
  showWarning,
} from "../services/toastService";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

const INITIAL_ADDRESS = {
  name: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  pincode: "",
  addressType: "Home",
};

const inputClass =
  "w-full rounded-lg border border-gray-700 bg-[#080B12] p-3 text-white outline-none transition focus:border-blue-500";

const Checkout = () => {
  const [cart, setCart] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [walletBalance, setWalletBalance] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [address, setAddress] = useState(INITIAL_ADDRESS);
  const [districts, setDistricts] = useState([]);
  const [districtLoading, setDistrictLoading] = useState(false);

  const [deleteAddressId, setDeleteAddressId] = useState(null);
  const [deletingAddress, setDeletingAddress] = useState(false);

  const SERVER_URL = import.meta.env.VITE_API_URL.replace(
    /\/api\/v1\/?$/,
    ""
  );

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

        try {
          const walletResult = await getMyWallet();
          setWalletBalance(walletResult.walletBalance || 0);
        } catch (walletError) {
          console.error("Wallet fetch error:", walletError);
          setWalletBalance(0);
        }
      } catch (error) {
        showError(
          error.response?.data?.message || "Unable to load checkout details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Load cities when the user selects a state.
  const fetchDistricts = async (state) => {
    setDistricts([]);
    setAddress((previous) => ({
      ...previous,
      city: "",
    }));

    if (!state) return;

    try {
      setDistrictLoading(true);

      const response = await fetch(
        "https://countriesnow.space/api/v0.1/countries/state/cities",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            country: "India",
            state,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load districts.");
      }

      const data = await response.json();

      if (data.error || !Array.isArray(data.data)) {
        throw new Error("District information is unavailable.");
      }

      setDistricts(
        [...new Set(data.data)].sort((a, b) => a.localeCompare(b))
      );
    } catch (error) {
      console.error("District loading error:", error);
      showError("Unable to load districts. Please try again.");
    } finally {
      setDistrictLoading(false);
    }
  };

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

  const total = cart.reduce(
    (sum, item) =>
      sum + getSellingPrice(item.product) * item.quantity,
    0
  );

  const originalTotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const totalSavings = originalTotal - total;

  const walletApplied = Math.min(walletBalance, total);
  const remainingAmount = Math.max(0, total - walletApplied);

  const formatPrice = (amount) =>
    `₹${amount.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "state") {
      setAddress((previous) => ({
        ...previous,
        state: value,
        city: "",
      }));

      fetchDistricts(value);
      return;
    }

    if (name === "phone") {
      setAddress((previous) => ({
        ...previous,
        phone: value.replace(/\D/g, "").slice(0, 10),
      }));
      return;
    }

    if (name === "pincode") {
      setAddress((previous) => ({
        ...previous,
        pincode: value.replace(/\D/g, "").slice(0, 6),
      }));
      return;
    }

    setAddress((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Validate PIN using India Post API.
  const validatePincode = async () => {
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${address.pincode}`
    );

    if (!response.ok) {
      throw new Error("Unable to verify PIN code.");
    }

    const data = await response.json();

    if (
      !Array.isArray(data) ||
      data[0]?.Status !== "Success" ||
      !data[0]?.PostOffice?.length
    ) {
      throw new Error("Please enter a valid Indian PIN code.");
    }

    const postOffices = data[0].PostOffice;

    const matchingLocation = postOffices.some((office) => {
      const sameState =
        office.State?.trim().toLowerCase() ===
        address.state.trim().toLowerCase();

      const sameDistrict =
        office.District?.trim().toLowerCase() ===
        address.city.trim().toLowerCase();

      return sameState && sameDistrict;
    });

    if (!matchingLocation) {
      throw new Error(
        "PIN code does not match the selected district and state."
      );
    }

    return true;
  };

  const validateAddress = () => {
    if (!address.name.trim() || address.name.trim().length < 3) {
      showWarning("Name must contain at least 3 characters.");
      return false;
    }

    if (!/^[6-9]\d{9}$/.test(address.phone)) {
      showWarning("Enter a valid 10-digit Indian mobile number.");
      return false;
    }

    if (!address.street.trim() || address.street.trim().length < 10) {
      showWarning("Address must contain at least 10 characters.");
      return false;
    }

    if (!address.state) {
      showWarning("Please select a state.");
      return false;
    }

    if (!address.city) {
      showWarning("Please select a district or city.");
      return false;
    }

    if (!/^\d{6}$/.test(address.pincode)) {
      showWarning("PIN code must contain exactly 6 digits.");
      return false;
    }

    return true;
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();

    if (!validateAddress()) return;

    try {
      setSavingAddress(true);

      await validatePincode();

      const result = await addAddress(address);

      setAddresses(result.addresses);

      const newAddress =
        result.addresses[result.addresses.length - 1];

      setSelectedAddress(newAddress._id);
      setShowForm(false);
      setAddress(INITIAL_ADDRESS);
      setDistricts([]);

      showSuccess("Address saved successfully.");
    } catch (error) {
      showError(
        error.response?.data?.message ||
          error.message ||
          "Failed to save address."
      );
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async () => {
    if (!deleteAddressId) return;

    try {
      setDeletingAddress(true);

      const result = await deleteAddress(deleteAddressId);

      setAddresses(result.addresses);

      if (selectedAddress === deleteAddressId) {
        setSelectedAddress(result.addresses[0]?._id || "");
      }

      if (result.addresses.length === 0) {
        setShowForm(true);
      }

      setDeleteAddressId(null);
      showSuccess("Address deleted successfully.");
    } catch (error) {
      showError(
        error.response?.data?.message || "Failed to delete address."
      );
    } finally {
      setDeletingAddress(false);
    }
  };

  const handleCheckout = async () => {
    if (!selectedAddress) {
      showWarning("Please select a delivery address.");
      return;
    }

    try {
      setPaymentLoading(true);

      const result = await createOrder(selectedAddress);

      if (result.success && result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
      } else if (result.success && result.order) {
        window.location.href = "/orders";
      } else {
        showError(result.message || "Unable to start payment.");
      }
    } catch (error) {
      showError(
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
                        onClick={() => setDeleteAddressId(item._id)}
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
                onClick={() => {
                  setAddress(INITIAL_ADDRESS);
                  setDistricts([]);
                  setShowForm(true);
                }}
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
                  placeholder="Full Name (minimum 3 characters)"
                  value={address.name}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  className={inputClass}
                />

                <input
                  type="tel"
                  name="phone"
                  placeholder="10-digit Indian Mobile Number"
                  value={address.phone}
                  onChange={handleChange}
                  maxLength={10}
                  inputMode="numeric"
                  required
                  className={inputClass}
                />

                <textarea
                  name="street"
                  placeholder="House Name / Street Address (minimum 10 characters)"
                  value={address.street}
                  onChange={handleChange}
                  minLength={10}
                  maxLength={300}
                  required
                  rows={3}
                  className={inputClass}
                />

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    State / Union Territory
                  </label>

                  <select
                    name="state"
                    value={address.state}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select State</option>

                    {INDIAN_STATES.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    District / City
                  </label>

                  <select
                    name="city"
                    value={address.city}
                    onChange={handleChange}
                    disabled={!address.state || districtLoading}
                    required
                    className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    <option value="">
                      {!address.state
                        ? "Select state first"
                        : districtLoading
                          ? "Loading districts..."
                          : "Select District / City"}
                    </option>

                    {districts.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>

                  {districtLoading && (
                    <p className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                      <RefreshCw size={13} className="animate-spin" />
                      Loading available districts...
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    PIN Code
                  </label>

                  <input
                    type="text"
                    name="pincode"
                    placeholder="6-digit PIN Code"
                    value={address.pincode}
                    onChange={handleChange}
                    maxLength={6}
                    inputMode="numeric"
                    required
                    className={inputClass}
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    Your PIN code will be checked against the selected
                    district and state.
                  </p>
                </div>

                <select
                  name="addressType"
                  value={address.addressType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="Home">Home</option>
                  <option value="Office">Office</option>
                  <option value="Other">Other</option>
                </select>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={savingAddress || districtLoading}
                    className="flex-1 rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {savingAddress ? "Validating and Saving..." : "Save Address"}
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

      {/* Delete Address Confirmation */}
      {deleteAddressId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-sm rounded-xl border border-gray-700 bg-[#111827] p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-white">
              Delete Address?
            </h3>

            <p className="mt-3 text-sm text-gray-400">
              Are you sure you want to delete this saved address? This action
              cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteAddressId(null)}
                disabled={deletingAddress}
                className="flex-1 rounded-lg bg-gray-700 py-3 font-medium text-white hover:bg-gray-600"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteAddress}
                disabled={deletingAddress}
                className="flex-1 rounded-lg bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deletingAddress ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
