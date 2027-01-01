
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  Users,
  RefreshCw,
  Ban,
  Unlock,
  X,
} from "lucide-react";

import {
  showSuccess,
  showError,
} from "../../services/toastService";

const API_URL = import.meta.env.VITE_API_URL;

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [confirmCustomer, setConfirmCustomer] = useState(null);

  // FETCH CUSTOMERS
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("adminToken");

      const response = await axios.get(`${API_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCustomers(response.data.users || []);
    } catch (error) {
      console.error("Failed to fetch customers:", error);

      showError(
        error.response?.data?.message || "Failed to load customers."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // INITIAL FETCH
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchCustomers]);

  // OPEN CONFIRMATION DIALOG
  const handleAccountStatus = (customer) => {
    setConfirmCustomer(customer);
  };

  // BLOCK OR UNBLOCK CUSTOMER
  const confirmAccountStatus = async () => {
    if (!confirmCustomer) return;

    const customer = confirmCustomer;
    const isBlocked = customer.isBlocked === true;
    const action = isBlocked ? "unblock" : "block";

    try {
      setActionLoading(customer._id);
      setConfirmCustomer(null);

      const token = localStorage.getItem("adminToken");

      const response = await axios.patch(
        `${API_URL}/admin/users/${customer._id}/${action}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      showSuccess(
        response.data.message ||
          `Customer ${action === "block" ? "blocked" : "unblocked"} successfully.`
      );

      await fetchCustomers();
    } catch (error) {
      console.error(`Failed to ${action} customer:`, error);

      showError(
        error.response?.data?.message ||
          `Failed to ${action} customer. Please try again.`
      );
    } finally {
      setActionLoading("");
    }
  };

  return (
    <div className="space-y-6 text-white">
      {/* PAGE HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Customer Management
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            View and manage registered customers.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchCustomers}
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

      {/* CUSTOMER SUMMARY */}
      <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
        <div className="mb-5 flex items-center gap-3">
          <Users size={25} className="text-blue-400" />

          <div>
            <p className="text-sm text-gray-400">
              Total Customers
            </p>

            <h2 className="text-xl font-bold">
              {customers.length}
            </h2>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <p className="py-10 text-center text-gray-400">
            Loading customers...
          </p>
        ) : customers.length === 0 ? (
          <p className="py-10 text-center text-gray-400">
            No customers found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-700 text-gray-400">
                  <th className="p-3">Customer</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Joined Date</th>
                  <th className="p-3">Account Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => {
                  const isBlocked = customer.isBlocked === true;
                  const isProcessing = actionLoading === customer._id;

                  return (
                    <tr
                      key={customer._id}
                      className="border-b border-gray-800 hover:bg-gray-800/30"
                    >
                      <td className="p-3 font-medium">
                        {customer.name || "Customer"}
                      </td>

                      <td className="p-3 text-gray-300">
                        {customer.email}
                      </td>

                      <td className="p-3 text-gray-400">
                        {new Date(
                          customer.createdAt
                        ).toLocaleDateString("en-IN")}
                      </td>

                      <td className="p-3">
                        {isBlocked ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400">
                            <Ban size={13} />
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">
                            Active
                          </span>
                        )}
                      </td>

                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleAccountStatus(customer)}
                          disabled={isProcessing}
                          className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                            isBlocked
                              ? "bg-green-600/15 text-green-400 hover:bg-green-600/25"
                              : "bg-red-600/15 text-red-400 hover:bg-red-600/25"
                          }`}
                        >
                          {isProcessing ? (
                            <RefreshCw
                              size={14}
                              className="animate-spin"
                            />
                          ) : isBlocked ? (
                            <Unlock size={14} />
                          ) : (
                            <Ban size={14} />
                          )}

                          {isProcessing
                            ? "Processing..."
                            : isBlocked
                              ? "Unblock"
                              : "Block"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CONFIRMATION DIALOG */}
      {confirmCustomer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-xl border border-gray-700 bg-[#111827] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                Confirm Account Action
              </h2>

              <button
                type="button"
                onClick={() => setConfirmCustomer(null)}
                className="text-gray-400 hover:text-white"
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm leading-6 text-gray-300">
              Are you sure you want to{" "}
              <span
                className={
                  confirmCustomer.isBlocked
                    ? "font-semibold text-green-400"
                    : "font-semibold text-red-400"
                }
              >
                {confirmCustomer.isBlocked ? "unblock" : "block"}
              </span>{" "}
              <span className="font-semibold text-white">
                {confirmCustomer.name}
              </span>
              ?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmCustomer(null)}
                className="rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmAccountStatus}
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${
                  confirmCustomer.isBlocked
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {confirmCustomer.isBlocked ? "Unblock Account" : "Block Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCustomers;
