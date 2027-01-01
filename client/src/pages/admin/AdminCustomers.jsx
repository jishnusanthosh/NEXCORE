
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  Users,
  RefreshCw,
  Ban,
  Unlock,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  // FETCH CUSTOMERS
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("adminToken");

      const response = await axios.get(`${API_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCustomers(response.data.users || []);
    } catch (error) {
      console.error("Failed to fetch customers:", error);

      setError(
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

  // BLOCK OR UNBLOCK CUSTOMER
  const handleAccountStatus = async (customer) => {
    const isBlocked = customer.isBlocked === true;
    const action = isBlocked ? "unblock" : "block";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${customer.name}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(customer._id);
      setError("");
      setSuccess("");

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

      setSuccess(
        response.data.message ||
          `Customer ${action === "block" ? "blocked" : "unblocked"} successfully.`
      );

      await fetchCustomers();
    } catch (error) {
      console.error(`Failed to ${action} customer:`, error);

      setError(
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

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="mb-4 rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400">
            {success}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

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
                  const isProcessing =
                    actionLoading === customer._id;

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
                          onClick={() =>
                            handleAccountStatus(customer)
                          }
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
    </div>
  );
}

export default AdminCustomers;
