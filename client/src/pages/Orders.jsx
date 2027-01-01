
import { useEffect, useState } from "react";
import axios from "axios";
import {
  ShoppingBag,
  RefreshCw,
  RotateCcw,
  Tag,
  BadgeCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  showSuccess,
  showError,
  showWarning,
} from "../services/toastService";

const API_URL = import.meta.env.VITE_API_URL;
const SERVER_URL = API_URL.replace("/api/v1", "");

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeReturnOrder, setActiveReturnOrder] = useState(null);
  const [returnReason, setReturnReason] = useState("");
  const [submittingReturn, setSubmittingReturn] = useState(false);

  // FETCH ORDERS ON INITIAL PAGE LOAD
  useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get(`${API_URL}/orders/my-orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!cancelled) {
          setOrders(response.data.orders || []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to fetch orders:", error);

          showError(
            error.response?.data?.message || "Failed to load your orders."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  // REFRESH ORDERS
  const fetchOrders = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/orders/my-orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Failed to refresh orders:", error);

      showError(
        error.response?.data?.message || "Failed to refresh orders."
      );
    } finally {
      setLoading(false);
    }
  };

  // FORMAT PRICE
  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  // GET ORIGINAL PRICE
  const getOriginalPrice = (item) => {
    const originalPrice = Number(item.originalPrice || 0);

    return originalPrice > 0 ? originalPrice : Number(item.price || 0);
  };

  // GET ORIGINAL ORDER TOTAL
  const getOrderOriginalTotal = (order) =>
    order.items.reduce(
      (total, item) =>
        total + getOriginalPrice(item) * item.quantity,
      0
    );

  // GET TOTAL SAVINGS
  const getOrderSavings = (order) =>
    order.items.reduce(
      (total, item) =>
        total +
        Math.max(0, getOriginalPrice(item) - Number(item.price || 0)) *
          item.quantity,
      0
    );

  // SUBMIT RETURN REQUEST
  const handleReturnRequest = async (orderId) => {
    if (!returnReason.trim()) {
      showWarning("Please enter a return reason.");
      return;
    }

    try {
      setSubmittingReturn(true);

      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${API_URL}/orders/${orderId}/return`,
        {
          returnReason,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId ? response.data.order : order
        )
      );

      setActiveReturnOrder(null);
      setReturnReason("");

      showSuccess("Return request submitted successfully.");
    } catch (error) {
      console.error("Return request failed:", error);

      showError(
        error.response?.data?.message ||
          "Failed to submit return request."
      );
    } finally {
      setSubmittingReturn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B12] px-4 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* PAGE HEADER */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">My Orders</h1>

            <p className="mt-2 text-sm text-gray-400">
              Track and manage your purchases.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* LOADING AND ORDERS */}
        {loading ? (
          <div className="py-20 text-center text-gray-400">
            Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-gray-800 bg-[#111827] py-16 text-center">
            <ShoppingBag
              className="mx-auto mb-4 text-gray-500"
              size={45}
            />

            <h2 className="text-xl font-semibold">
              No orders yet
            </h2>

            <p className="mt-2 text-gray-400">
              Your purchases will appear here.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2 hover:bg-blue-700"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const originalTotal = getOrderOriginalTotal(order);
              const totalSavings = getOrderSavings(order);

              return (
                <div
                  key={order._id}
                  className="rounded-xl border border-gray-800 bg-[#111827] p-5"
                >

                  {/* ORDER HEADER */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
                    <div>
                      <p className="text-sm text-gray-400">
                        Order ID
                      </p>

                      <p className="font-semibold">
                        #{order._id.slice(-8).toUpperCase()}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-400">
                        Order Date
                      </p>

                      <p>
                        {new Date(order.createdAt).toLocaleDateString(
                          "en-IN"
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-400">
                        Order Status
                      </p>

                      <p className="font-semibold text-blue-400">
                        {order.orderStatus}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-400">
                        Payment
                      </p>

                      <p className="font-semibold">
                        {order.paymentStatus}
                      </p>
                    </div>
                  </div>

                  {/* ORDERED PRODUCTS */}
                  <div className="space-y-5 py-5">
                    {order.items.map((item, index) => {
                      const originalPrice = getOriginalPrice(item);
                      const sellingPrice = Number(item.price || 0);

                      const itemSavings =
                        Math.max(0, originalPrice - sellingPrice) *
                        item.quantity;

                      const hasDiscount = originalPrice > sellingPrice;

                      const imageUrl = item.image?.startsWith("http")
                        ? item.image
                        : `${SERVER_URL}${item.image || ""}`;

                      return (
                        <div
                          key={item.product || index}
                          className="flex flex-col gap-4 rounded-lg border border-gray-800 bg-[#080B12] p-4 sm:flex-row sm:items-center"
                        >
                          <img
                            src={imageUrl}
                            alt={item.name}
                            className="h-24 w-24 rounded-lg border border-gray-700 bg-gray-900 object-contain"
                          />

                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold">
                              {item.name}
                            </h3>

                            <p className="mt-1 text-sm text-gray-400">
                              Quantity: {item.quantity}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-3">
                              <span className="text-lg font-bold text-green-400">
                                ₹{formatPrice(sellingPrice)}
                              </span>

                              {hasDiscount && (
                                <>
                                  <span className="text-sm text-gray-500 line-through">
                                    ₹{formatPrice(originalPrice)}
                                  </span>

                                  <span className="flex items-center gap-1 rounded-md bg-green-500/10 px-2 py-1 text-xs font-semibold text-green-400">
                                    <Tag size={12} />

                                    {item.discountPercentage > 0
                                      ? `${item.discountPercentage}% OFF`
                                      : `${Math.round(
                                          ((originalPrice - sellingPrice) /
                                            originalPrice) *
                                            100
                                        )}% OFF`}
                                  </span>
                                </>
                              )}
                            </div>

                            {hasDiscount && (
                              <p className="mt-2 flex items-center gap-1 text-xs text-green-400">
                                <BadgeCheck size={14} />
                                You saved ₹{formatPrice(itemSavings)}
                              </p>
                            )}
                          </div>

                          <div className="sm:text-right">
                            <p className="text-xs text-gray-500">
                              Item Subtotal
                            </p>

                            <p className="mt-1 text-lg font-bold">
                              ₹
                              {formatPrice(
                                sellingPrice * item.quantity
                              )}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* ORDER PRICE SUMMARY */}
                  <div className="space-y-3 border-t border-gray-800 pt-5">
                    <div className="flex justify-between text-sm text-gray-400">
                      <span>Original Total</span>
                      <span>₹{formatPrice(originalTotal)}</span>
                    </div>

                    {totalSavings > 0 && (
                      <div className="flex justify-between text-sm text-green-400">
                        <span className="flex items-center gap-2">
                          <Tag size={14} />
                          Total Discount Savings
                        </span>

                        <span className="font-semibold">
                          -₹{formatPrice(totalSavings)}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between border-t border-gray-800 pt-3">
                      <span className="font-semibold">
                        Final Order Amount
                      </span>

                      <span className="text-xl font-bold text-green-400">
                        ₹{formatPrice(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  {/* RETURN MANAGEMENT */}
                  <div className="mt-5 border-t border-gray-800 pt-5">
                    {order.returnStatus === "Not Requested" &&
                      order.orderStatus === "Delivered" &&
                      order.paymentStatus === "Paid" && (
                        <>
                          {activeReturnOrder === order._id ? (
                            <div className="space-y-3">
                              <h3 className="font-semibold">
                                Request a Return
                              </h3>

                              <textarea
                                value={returnReason}
                                onChange={(e) =>
                                  setReturnReason(e.target.value)
                                }
                                placeholder="Explain why you want to return this order..."
                                rows={3}
                                className="w-full rounded-lg border border-gray-700 bg-[#080B12] p-3 text-sm text-white outline-none focus:border-blue-500"
                              />

                              <div className="flex flex-wrap gap-3">
                                <button
                                  onClick={() =>
                                    handleReturnRequest(order._id)
                                  }
                                  disabled={submittingReturn}
                                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {submittingReturn
                                    ? "Submitting..."
                                    : "Submit Request"}
                                </button>

                                <button
                                  onClick={() => {
                                    setActiveReturnOrder(null);
                                    setReturnReason("");
                                  }}
                                  disabled={submittingReturn}
                                  className="rounded-lg border border-gray-700 px-5 py-2 text-sm hover:bg-gray-800"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setActiveReturnOrder(order._id);
                                setReturnReason("");
                              }}
                              className="flex items-center gap-2 rounded-lg border border-orange-500 px-4 py-2 text-sm font-medium text-orange-400 hover:bg-orange-500/10"
                            >
                              <RotateCcw size={16} />
                              Request Return
                            </button>
                          )}
                        </>
                      )}

                    {order.returnStatus !== "Not Requested" && (
                      <div className="space-y-2">
                        <p className="text-sm text-gray-400">
                          Return Status
                        </p>

                        <p className="font-semibold text-orange-400">
                          {order.returnStatus}
                        </p>

                        {order.returnReason && (
                          <p className="text-sm text-gray-400">
                            Reason: {order.returnReason}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
