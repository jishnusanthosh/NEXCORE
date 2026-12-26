
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Package,
  ShoppingBag,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeReturnOrder, setActiveReturnOrder] = useState(null);
  const [returnReason, setReturnReason] = useState("");
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/orders/my-orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleReturnRequest = async (orderId) => {
    if (!returnReason.trim()) {
      alert("Please enter a return reason.");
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

      alert("Return request submitted successfully.");
    } catch (error) {
      console.error("Return request failed:", error);

      alert(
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Orders</h1>
            <p className="mt-2 text-sm text-gray-400">
              Track and manage your purchases.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="py-20 text-center text-gray-400">
            Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-gray-800 bg-[#111827] py-16 text-center">
            <ShoppingBag className="mx-auto mb-4 text-gray-500" size={45} />

            <h2 className="text-xl font-semibold">No orders yet</h2>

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
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-xl border border-gray-800 bg-[#111827] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-4">
                  <div>
                    <p className="text-sm text-gray-400">Order ID</p>
                    <p className="font-semibold">
                      #{order._id.slice(-8).toUpperCase()}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">Order Date</p>
                    <p>
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">Order Status</p>
                    <p className="font-semibold text-blue-400">
                      {order.orderStatus}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">Payment</p>
                    <p className="font-semibold">{order.paymentStatus}</p>
                  </div>
                </div>

                <div className="space-y-4 py-5">
                  {order.items.map((item, index) => (
                    <div
                      key={item.product || index}
                      className="flex items-center gap-4"
                    >
                      <img
                        src={
                          item.image?.startsWith("http")
                            ? item.image
                            : `${API_URL.replace("/api/v1", "")}${item.image}`
                        }
                        alt={item.name}
                        className="h-20 w-20 rounded-lg border border-gray-700 bg-gray-900 object-contain"
                      />

                      <div className="flex-1">
                        <h3 className="font-medium">{item.name}</h3>

                        <p className="mt-1 text-sm text-gray-400">
                          Quantity: {item.quantity}
                        </p>

                        <p className="mt-1 font-semibold">
                          ₹{item.price.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between border-t border-gray-800 pt-4">
                  <span className="text-gray-400">Total Amount</span>

                  <span className="text-lg font-bold">
                    ₹{order.totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>

                {/* Return Management */}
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
