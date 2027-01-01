
import { useEffect, useState } from "react";
import axios from "axios";
import {
  RefreshCw,
  CheckCircle,
  XCircle,
  Package,
  Wallet,
  Truck,
  Clock,
  AlertTriangle,
} from "lucide-react";

import {
  showSuccess,
  showError,
} from "../../services/toastService";

const API_URL = import.meta.env.VITE_API_URL;

function AdminReturns() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  // INITIAL LOAD
  useEffect(() => {
    let cancelled = false;

    const loadReturns = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        const response = await axios.get(`${API_URL}/admin/returns`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!cancelled) {
          setOrders(response.data.orders || []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to fetch return requests:", error);

          showError(
            error.response?.data?.message ||
              "Failed to fetch return requests."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadReturns();

    return () => {
      cancelled = true;
    };
  }, []);

  // MANUAL REFRESH
  const fetchReturns = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("adminToken");

      const response = await axios.get(`${API_URL}/admin/returns`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Failed to refresh return requests:", error);

      showError(
        error.response?.data?.message ||
          "Failed to refresh return requests."
      );
    } finally {
      setLoading(false);
    }
  };

  // OPEN CONFIRMATION DIALOG
  const handleReturnAction = (orderId, action) => {
    const actionMessages = {
      approve: {
        title: "Approve Return Request",
        message: "Are you sure you want to approve this return request?",
        button: "Approve Return",
        color: "bg-green-600 hover:bg-green-700",
      },
      reject: {
        title: "Reject Return Request",
        message: "Are you sure you want to reject this return request?",
        button: "Reject Return",
        color: "bg-red-600 hover:bg-red-700",
      },
      collect: {
        title: "Confirm Product Collection",
        message:
          "Confirm that the returned product has been collected from the customer.",
        button: "Confirm Collection",
        color: "bg-blue-600 hover:bg-blue-700",
      },
      refund: {
        title: "Process Wallet Refund",
        message:
          "Are you sure you want to credit the refund amount to the customer's wallet?",
        button: "Credit Refund",
        color: "bg-green-600 hover:bg-green-700",
      },
    };

    setConfirmAction({
      orderId,
      action,
      ...actionMessages[action],
    });
  };

  // CONFIRM AND PROCESS RETURN ACTION
  const confirmReturnAction = async () => {
    if (!confirmAction) return;

    const { orderId, action } = confirmAction;

    try {
      setProcessingId(orderId);
      setConfirmAction(null);

      const token = localStorage.getItem("adminToken");

      const response = await axios.put(
        `${API_URL}/admin/returns/${orderId}/${action}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      showSuccess(
        response.data.message || "Return request updated successfully."
      );

      await fetchReturns();
    } catch (error) {
      console.error("Return action failed:", error);

      showError(
        error.response?.data?.message ||
          "Failed to update return request."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // STATUS STYLE
  const getStatusStyle = (status) => {
    switch (status) {
      case "Requested":
        return "bg-orange-500/10 text-orange-400 border-orange-500/30";

      case "Approved":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";

      case "Collected":
        return "bg-purple-500/10 text-purple-400 border-purple-500/30";

      case "Refunded":
        return "bg-green-500/10 text-green-400 border-green-500/30";

      case "Rejected":
        return "bg-red-500/10 text-red-400 border-red-500/30";

      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/30";
    }
  };

  // FORMAT CURRENCY
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const pendingCount = orders.filter(
    (order) => order.returnStatus === "Requested"
  ).length;

  const approvedCount = orders.filter(
    (order) => order.returnStatus === "Approved"
  ).length;

  const collectedCount = orders.filter(
    (order) => order.returnStatus === "Collected"
  ).length;

  return (
    <div className="min-h-screen bg-[#080B12] p-6 text-white">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Return Management
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Review returns, confirm product collection and process wallet refunds.
            </p>
          </div>

          <button
            onClick={fetchReturns}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* SUMMARY */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-orange-500/10 p-3 text-orange-400">
                <Clock size={25} />
              </div>

              <div>
                <p className="text-sm text-gray-400">
                  Pending Approval
                </p>
                <h2 className="text-2xl font-bold">
                  {pendingCount}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
                <Truck size={25} />
              </div>

              <div>
                <p className="text-sm text-gray-400">
                  Awaiting Collection
                </p>
                <h2 className="text-2xl font-bold">
                  {approvedCount}
                </h2>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-purple-500/10 p-3 text-purple-400">
                <Wallet size={25} />
              </div>

              <div>
                <p className="text-sm text-gray-400">
                  Awaiting Wallet Refund
                </p>
                <h2 className="text-2xl font-bold">
                  {collectedCount}
                </h2>
              </div>
            </div>
          </div>

        </div>

        {/* RETURN REQUESTS */}
        {loading ? (
          <div className="py-20 text-center text-gray-400">
            Loading return requests...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border border-gray-800 bg-[#111827] py-20 text-center">
            <Package
              size={45}
              className="mx-auto mb-4 text-gray-500"
            />

            <h2 className="text-xl font-semibold">
              No Pending Return Requests
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Customer return requests will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">

            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-xl border border-gray-800 bg-[#111827] p-5"
              >

                {/* ORDER AND CUSTOMER */}
                <div className="flex flex-wrap justify-between gap-5 border-b border-gray-800 pb-5">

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
                      Customer
                    </p>

                    <p className="font-semibold">
                      {order.user?.name || "Unknown"}
                    </p>

                    <p className="text-sm text-gray-400">
                      {order.user?.email || "No email"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">
                      Order Date
                    </p>

                    <p>
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">
                      Order Amount
                    </p>

                    <p className="font-bold text-green-400">
                      {formatCurrency(order.totalAmount)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">
                      Return Status
                    </p>

                    <span
                      className={`mt-1 inline-block rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        order.returnStatus
                      )}`}
                    >
                      {order.returnStatus}
                    </span>
                  </div>

                </div>

                {/* RETURN REASON */}
                <div className="py-5">
                  <p className="mb-2 text-sm font-semibold text-gray-300">
                    Customer Return Reason
                  </p>

                  <div className="rounded-lg border border-gray-800 bg-[#080B12] p-4 text-sm text-gray-300">
                    {order.returnReason || "No reason provided"}
                  </div>
                </div>

                {/* PRODUCTS */}
                <div className="space-y-3 border-b border-gray-800 pb-5">
                  <h3 className="text-sm font-semibold text-gray-300">
                    Returned Order Products
                  </h3>

                  {order.items?.map((item, index) => (
                    <div
                      key={item.product || index}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <span>{item.name}</span>

                      <span className="text-gray-400">
                        Qty: {item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                {/* REFUND DETAILS */}
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">

                  <div className="rounded-lg border border-gray-800 bg-[#080B12] p-4">
                    <p className="text-xs text-gray-400">
                      Approved Date
                    </p>

                    <p className="mt-2 text-sm">
                      {order.returnApprovedAt
                        ? new Date(order.returnApprovedAt).toLocaleDateString("en-IN")
                        : "Not approved"}
                    </p>
                  </div>

                  <div className="rounded-lg border border-gray-800 bg-[#080B12] p-4">
                    <p className="text-xs text-gray-400">
                      Collection Date
                    </p>

                    <p className="mt-2 text-sm">
                      {order.collectedAt
                        ? new Date(order.collectedAt).toLocaleDateString("en-IN")
                        : "Not collected"}
                    </p>
                  </div>

                  <div className="rounded-lg border border-gray-800 bg-[#080B12] p-4">
                    <p className="text-xs text-gray-400">
                      Refund Amount
                    </p>

                    <p className="mt-2 text-sm font-semibold text-green-400">
                      {formatCurrency(
                        order.refundAmount ||
                        order.returnAmount ||
                        order.totalAmount
                      )}
                    </p>
                  </div>

                </div>

                {/* ACTION BUTTONS */}
                <div className="mt-6 flex flex-wrap gap-3">

                  {order.returnStatus === "Requested" && (
                    <>
                      <button
                        onClick={() =>
                          handleReturnAction(order._id, "approve")
                        }
                        disabled={processingId === order._id}
                        className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2 text-sm font-medium hover:bg-green-700 disabled:opacity-50"
                      >
                        <CheckCircle size={16} />
                        Approve Return
                      </button>

                      <button
                        onClick={() =>
                          handleReturnAction(order._id, "reject")
                        }
                        disabled={processingId === order._id}
                        className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2 text-sm font-medium hover:bg-red-700 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject Return
                      </button>
                    </>
                  )}

                  {order.returnStatus === "Approved" && (
                    <button
                      onClick={() =>
                        handleReturnAction(order._id, "collect")
                      }
                      disabled={processingId === order._id}
                      className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                    >
                      <Package size={16} />
                      Mark Product as Collected
                    </button>
                  )}

                  {order.returnStatus === "Collected" && (
                    <button
                      onClick={() =>
                        handleReturnAction(order._id, "refund")
                      }
                      disabled={processingId === order._id}
                      className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2 text-sm font-medium hover:bg-green-700 disabled:opacity-50"
                    >
                      <Wallet size={16} />
                      Credit Wallet Refund
                    </button>
                  )}

                  {processingId === order._id && (
                    <span className="flex items-center gap-2 text-sm text-gray-400">
                      <RefreshCw size={15} className="animate-spin" />
                      Processing...
                    </span>
                  )}

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

      {/* CUSTOM CONFIRMATION DIALOG */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-gray-700 bg-[#111827] p-6 shadow-2xl">

            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-full bg-orange-500/10 p-3 text-orange-400">
                <AlertTriangle size={24} />
              </div>

              <h2 className="text-xl font-bold">
                {confirmAction.title}
              </h2>
            </div>

            <p className="mb-6 text-sm leading-6 text-gray-400">
              {confirmAction.message}
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmAction(null)}
                className="rounded-lg border border-gray-700 px-4 py-2 text-sm hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                onClick={confirmReturnAction}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${confirmAction.color}`}
              >
                {confirmAction.button}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminReturns;
