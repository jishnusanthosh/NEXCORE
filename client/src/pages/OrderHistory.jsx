
import { useEffect, useState } from "react";
import { getMyOrders } from "../services/orderService";
import { Package, CalendarDays, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const result = await getMyOrders();
        setOrders(result.orders || []);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    if (status === "Paid" || status === "Delivered") {
      return "bg-green-500/10 text-green-400";
    }

    if (status === "Failed" || status === "Cancelled") {
      return "bg-red-500/10 text-red-400";
    }

    return "bg-yellow-500/10 text-yellow-400";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080B12] p-10 text-center text-white">
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080B12] px-4 py-10 text-white md:px-10">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8">
          <h1 className="text-3xl font-bold">My Orders</h1>
          <p className="mt-2 text-gray-400">
            Track and manage your NEXCORE purchases.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-xl border border-gray-800 bg-[#111827] p-10 text-center">
            <ShoppingBag size={50} className="mx-auto mb-4 text-gray-500" />

            <h2 className="text-xl font-semibold">
              No Orders Yet
            </h2>

            <p className="mt-2 text-gray-400">
              You haven't placed any orders yet.
            </p>

            <Link
              to="/"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-xl border border-gray-800 bg-[#111827] p-5"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-700 pb-4">
                  <div>
                    <p className="text-sm text-gray-400">
                      Order ID
                    </p>

                    <p className="font-semibold">
                      #{order._id.slice(-8).toUpperCase()}
                    </p>
                  </div>

                  <div>
                    <p className="flex items-center gap-2 text-sm text-gray-400">
                      <CalendarDays size={15} />
                      Order Date
                    </p>

                    <p className="text-sm">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">
                      Payment
                    </p>

                    <span
                      className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                        order.paymentStatus
                      )}`}
                    >
                      {order.paymentStatus}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">
                      Order Status
                    </p>

                    <span
                      className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                </div>

                {/* Order Products */}
                <div className="space-y-4 py-5">
                  {order.items.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center gap-4"
                    >
                      <img
                        src={`http://localhost:5000/uploads/${item.image}`}
                        alt={item.name}
                        className="h-16 w-16 rounded-lg bg-[#080B12] object-contain"
                      />

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-medium">
                          {item.name}
                        </h3>

                        <p className="text-sm text-gray-400">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="font-semibold">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Order Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-700 pt-4">
                  <div>
                    <p className="text-sm text-gray-400">
                      Total Amount
                    </p>

                    <p className="text-xl font-bold text-blue-400">
                      ₹{order.totalAmount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Package size={18} />
                    {order.items.length} Product(s)
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
