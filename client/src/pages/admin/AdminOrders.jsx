
import { useEffect, useState } from "react";
import axios from "axios";
import { Package, RefreshCw } from "lucide-react";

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

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      const response = await axios.get(`${API_URL}/admin/orders`, {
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

      alert("Order status updated successfully");
    } catch (error) {
      console.error("Failed to update order:", error);

      alert(
        error.response?.data?.message || "Failed to update order status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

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

  return (
    <div className="space-y-6 text-white">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Order Management</h1>
          <p className="mt-1 text-sm text-gray-400">
            View and update customer orders.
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
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-gray-800 hover:bg-gray-800/40"
                  >
                    <td className="p-3 font-medium">
                      #{order._id.slice(-8).toUpperCase()}
                    </td>

                    <td className="p-3">
                      <p>{order.user?.name || "Customer"}</p>
                      <p className="text-xs text-gray-500">
                        {order.user?.email || "No email"}
                      </p>
                    </td>

                    <td className="p-3 text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </td>

                    <td className="p-3 font-semibold">
                      ₹{order.totalAmount?.toLocaleString("en-IN")}
                    </td>

                    <td className="p-3">{order.paymentStatus}</td>

                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${getStatusColor(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="p-3">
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;
