
import { useEffect, useState } from "react";
import axios from "axios";

import {
  Package,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Tag,
} from "lucide-react";

import {
  showSuccess,
  showError,
} from "../../services/toastService";

const API_URL = import.meta.env.VITE_API_URL;

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Packed",
  "Dispatched",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);

  // Fetch orders for refresh button
  const fetchOrders = async (showLoading = false, showToast = false) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      const token = localStorage.getItem("adminToken");

      const response = await axios.get(`${API_URL}/admin/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(response.data.orders || []);

      if (showToast) {
        showSuccess("Orders refreshed successfully.");
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);

      if (showToast || showLoading) {
        showError(
          error.response?.data?.message || "Failed to load orders."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Initial orders loading
  useEffect(() => {
    let isMounted = true;

    const loadInitialOrders = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        const response = await axios.get(`${API_URL}/admin/orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (isMounted) {
          setOrders(response.data.orders || []);
        }
      } catch (error) {
        console.error("Failed to load orders:", error);

        if (isMounted) {
          showError(
            error.response?.data?.message || "Failed to load orders."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadInitialOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  // Update order status
  const updateOrderStatus = async (orderId, orderStatus) => {
    try {
      setUpdatingId(orderId);

      const token = localStorage.getItem("adminToken");

      await axios.put(
        `${API_URL}/admin/orders/${orderId}/status`,
        { orderStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId ? { ...order, orderStatus } : order
        )
      );

      showSuccess("Order status updated successfully.");
    } catch (error) {
      console.error("Failed to update order:", error);

      showError(
        error.response?.data?.message || "Failed to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Status colors
  const getStatusColor = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-green-500/10 text-green-400";

      case "Dispatched":
      case "Shipped":
        return "bg-blue-500/10 text-blue-400";

      case "Packed":
        return "bg-purple-500/10 text-purple-400";

      case "Cancelled":
        return "bg-red-500/10 text-red-400";

      default:
        return "bg-yellow-500/10 text-yellow-400";
    }
  };

  // Calculate original order amount
  const getOrderOriginalTotal = (order) => {
    return order.items.reduce(
      (sum, item) =>
        sum + (item.originalPrice ?? item.price) * item.quantity,
      0
    );
  };

  // Calculate order savings
  const getOrderSavings = (order) => {
    return order.items.reduce(
      (sum, item) =>
        sum + ((item.originalPrice ?? item.price) - item.price) * item.quantity,
      0
    );
  };

  // Expand or collapse order details
  const toggleOrderDetails = (orderId) => {
    setExpandedOrder((previous) =>
      previous === orderId ? null : orderId
    );
  };

  return (
    <div className="space-y-6 text-white">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Order Management</h1>

          <p className="mt-1 text-sm text-gray-400">
            View and update customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOrders(true, true)}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Orders Container */}
      <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
        <div className="mb-5 flex items-center gap-3">
          <Package className="text-blue-400" size={24} />

          <div>
            <p className="text-sm text-gray-400">Total Orders</p>
            <h2 className="text-xl font-bold">{orders.length}</h2>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-400">
            Loading orders...
          </p>
        ) : orders.length === 0 ? (
          <p className="py-10 text-center text-gray-400">
            No orders found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-700 text-gray-400">
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Order Status</th>
                  <th className="p-3">Update Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => {
                  const originalTotal = getOrderOriginalTotal(order);
                  const savings = getOrderSavings(order);
                  const isExpanded = expandedOrder === order._id;

                  return (
                    <tr key={order._id} className="border-b border-gray-800">
                      <td colSpan="7" className="p-0">
                        <div className="grid min-w-[1000px] grid-cols-7 items-center hover:bg-gray-800/40">
                          <div className="p-3 font-medium">
                            #{order._id.slice(-8).toUpperCase()}

                            <button
                              type="button"
                              onClick={() => toggleOrderDetails(order._id)}
                              className="ml-2 inline-flex items-center text-blue-400"
                              title="View order details"
                            >
                              {isExpanded ? (
                                <ChevronUp size={16} />
                              ) : (
                                <ChevronDown size={16} />
                              )}
                            </button>
                          </div>

                          <div className="p-3">
                            <p>{order.user?.name || "Customer"}</p>
                            <p className="text-xs text-gray-500">
                              {order.user?.email || "No email"}
                            </p>
                          </div>

                          <div className="p-3 text-gray-400">
                            {new Date(order.createdAt).toLocaleDateString("en-IN")}
                          </div>

                          <div className="p-3">
                            <p className="font-semibold">
                              ₹{order.totalAmount?.toLocaleString("en-IN")}
                            </p>

                            {savings > 0 && (
                              <p className="mt-1 text-xs text-green-400">
                                Saved ₹{savings.toLocaleString("en-IN")}
                              </p>
                            )}
                          </div>

                          <div className="p-3">{order.paymentStatus}</div>

                          <div className="p-3">
                            <span
                              className={`rounded-full px-3 py-1 text-xs ${getStatusColor(
                                order.orderStatus
                              )}`}
                            >
                              {order.orderStatus}
                            </span>
                          </div>

                          <div className="p-3">
                            <select
                              value={order.orderStatus}
                              disabled={
                                updatingId === order._id ||
                                order.orderStatus === "Delivered" ||
                                order.orderStatus === "Cancelled"
                              }
                              onChange={(e) =>
                                updateOrderStatus(order._id, e.target.value)
                              }
                              className="rounded-lg border border-gray-700 bg-[#080B12] px-3 py-2 text-white outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {ORDER_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Expanded Order Details */}
                        {isExpanded && (
                          <div className="border-t border-gray-700 bg-[#080B12] p-5">
                            <h3 className="mb-4 font-semibold">
                              Ordered Products
                            </h3>

                            <div className="space-y-3">
                              {order.items.map((item, index) => {
                                const originalPrice =
                                  item.originalPrice ?? item.price;

                                const itemSavings =
                                  (originalPrice - item.price) * item.quantity;

                                return (
                                  <div
                                    key={`${order._id}-${index}`}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-800 bg-[#111827] p-4"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <p className="font-medium">
                                        {item.name}
                                      </p>

                                      <p className="mt-1 text-xs text-gray-400">
                                        Quantity: {item.quantity}
                                      </p>

                                      {item.discountPercentage > 0 && (
                                        <span className="mt-2 inline-flex items-center gap-1 rounded bg-green-500/10 px-2 py-1 text-xs text-green-400">
                                          <Tag size={12} />
                                          {item.discountPercentage}% OFF
                                        </span>
                                      )}
                                    </div>

                                    <div className="text-right">
                                      <p className="font-semibold text-green-400">
                                        ₹{item.price.toLocaleString("en-IN")}
                                      </p>

                                      {originalPrice > item.price && (
                                        <p className="text-xs text-gray-500 line-through">
                                          ₹{originalPrice.toLocaleString("en-IN")}
                                        </p>
                                      )}

                                      <p className="mt-1 text-xs text-gray-400">
                                        Subtotal: ₹{(
                                          item.price * item.quantity
                                        ).toLocaleString("en-IN")}
                                      </p>

                                      {itemSavings > 0 && (
                                        <p className="text-xs text-green-400">
                                          Saved: ₹{itemSavings.toLocaleString("en-IN")}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Order Price Summary */}
                            <div className="ml-auto mt-5 max-w-sm space-y-3 border-t border-gray-700 pt-4">
                              <div className="flex justify-between text-sm text-gray-400">
                                <span>Original Amount</span>
                                <span>
                                  ₹{originalTotal.toLocaleString("en-IN")}
                                </span>
                              </div>

                              {savings > 0 && (
                                <div className="flex justify-between text-sm text-green-400">
                                  <span>Total Discount</span>
                                  <span>
                                    - ₹{savings.toLocaleString("en-IN")}
                                  </span>
                                </div>
                              )}

                              <div className="flex justify-between font-semibold">
                                <span>Final Amount</span>
                                <span className="text-blue-400">
                                  ₹{order.totalAmount?.toLocaleString("en-IN")}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;
