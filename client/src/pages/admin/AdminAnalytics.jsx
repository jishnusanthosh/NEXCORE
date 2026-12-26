
import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart3,
  ShoppingBag,
  IndianRupee,
  CreditCard,
  Clock,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function AdminAnalytics() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        const response = await axios.get(`${API_URL}/admin/orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setOrders(response.data.orders || []);
      } catch (error) {
        console.error("Failed to fetch analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "Paid"
  );

  const pendingPayments = orders.filter(
    (order) => order.paymentStatus === "Pending"
  );

  const totalRevenue = paidOrders.reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0
  );

  const orderStatuses = [
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  return (
    <div className="space-y-6 text-white">
      <div>
        <h1 className="text-2xl font-bold">Sales Analytics</h1>
        <p className="mt-1 text-sm text-gray-400">
          Monitor your store's sales and order performance.
        </p>
      </div>

      {loading ? (
        <p className="py-10 text-center text-gray-400">
          Loading analytics...
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
              <ShoppingBag className="mb-3 text-blue-400" size={25} />
              <p className="text-sm text-gray-400">Total Orders</p>
              <h2 className="mt-1 text-2xl font-bold">
                {orders.length}
              </h2>
            </div>

            <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
              <IndianRupee className="mb-3 text-green-400" size={25} />
              <p className="text-sm text-gray-400">Total Revenue</p>
              <h2 className="mt-1 text-2xl font-bold">
                ₹{totalRevenue.toLocaleString("en-IN")}
              </h2>
            </div>

            <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
              <CreditCard className="mb-3 text-purple-400" size={25} />
              <p className="text-sm text-gray-400">Paid Orders</p>
              <h2 className="mt-1 text-2xl font-bold">
                {paidOrders.length}
              </h2>
            </div>

            <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
              <Clock className="mb-3 text-yellow-400" size={25} />
              <p className="text-sm text-gray-400">Pending Payments</p>
              <h2 className="mt-1 text-2xl font-bold">
                {pendingPayments.length}
              </h2>
            </div>
          </div>

          <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
            <div className="mb-5 flex items-center gap-3">
              <BarChart3 className="text-blue-400" size={24} />
              <h2 className="text-lg font-semibold">
                Order Status Overview
              </h2>
            </div>

            <div className="space-y-5">
              {orderStatuses.map((status) => {
                const count = orders.filter(
                  (order) => order.orderStatus === status
                ).length;

                const percentage =
                  orders.length > 0
                    ? (count / orders.length) * 100
                    : 0;

                return (
                  <div key={status}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-gray-300">{status}</span>
                      <span className="text-gray-400">{count}</span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-700">
                      <div
                        className="h-full rounded-full bg-blue-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminAnalytics;
