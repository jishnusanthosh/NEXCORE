
import { useEffect, useState } from "react";
import axios from "axios";
import { CreditCard, RefreshCw } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function AdminPayments() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const loadPayments = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        const response = await axios.get(`${API_URL}/admin/orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!ignore) {
          setOrders(response.data.orders || []);
        }
      } catch (error) {
        if (!ignore) {
          console.error("Failed to fetch payments:", error);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadPayments();

    return () => {
      ignore = true;
    };
  }, []);

  const fetchPayments = async () => {
    setLoading(true);

    try {
      const token = localStorage.getItem("adminToken");

      const response = await axios.get(`${API_URL}/admin/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Failed to fetch payments:", error);
    } finally {
      setLoading(false);
    }
  };

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "Paid"
  );

  const totalRevenue = paidOrders.reduce(
    (total, order) => total + order.totalAmount,
    0
  );

  return (
    <div className="space-y-6 text-white">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Payment Management</h1>
          <p className="mt-1 text-sm text-gray-400">
            Monitor customer payments and transactions.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPayments}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
          <CreditCard className="mb-3 text-blue-400" size={25} />
          <p className="text-sm text-gray-400">Total Transactions</p>
          <h2 className="mt-1 text-2xl font-bold">{orders.length}</h2>
        </div>

        <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
          <CreditCard className="mb-3 text-green-400" size={25} />
          <p className="text-sm text-gray-400">Total Paid Revenue</p>
          <h2 className="mt-1 text-2xl font-bold">
            ₹{totalRevenue.toLocaleString("en-IN")}
          </h2>
        </div>
      </div>

      <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
        <h2 className="mb-5 text-lg font-semibold">Payment Transactions</h2>

        {loading ? (
          <p className="py-10 text-center text-gray-400">
            Loading payments...
          </p>
        ) : orders.length === 0 ? (
          <p className="py-10 text-center text-gray-400">
            No payment records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-700 text-gray-400">
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Payment Method</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Payment Status</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="border-b border-gray-800">
                    <td className="p-3">
                      #{order._id.slice(-8).toUpperCase()}
                    </td>
                    <td className="p-3">
                      {order.user?.name || "Customer"}
                    </td>
                    <td className="p-3">{order.paymentMethod}</td>
                    <td className="p-3 font-semibold">
                      ₹{order.totalAmount?.toLocaleString("en-IN")}
                    </td>
                    <td className="p-3">{order.paymentStatus}</td>
                    <td className="p-3 text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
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

export default AdminPayments;
