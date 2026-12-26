
import { useEffect, useState } from "react";
import axios from "axios";
import { Users, RefreshCw } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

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
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  return (
    <div className="space-y-6 text-white">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Customer Management</h1>
          <p className="mt-1 text-sm text-gray-400">
            View and manage registered customers.
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="rounded-xl border border-gray-800 bg-[#111827] p-5">
        <div className="mb-5 flex items-center gap-3">
          <Users size={25} className="text-blue-400" />
          <div>
            <p className="text-sm text-gray-400">Total Customers</p>
            <h2 className="text-xl font-bold">{customers.length}</h2>
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-gray-400">
            Loading customers...
          </p>
        ) : error ? (
          <p className="py-10 text-center text-red-400">{error}</p>
        ) : customers.length === 0 ? (
          <p className="py-10 text-center text-gray-400">
            No customers found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-700 text-gray-400">
                  <th className="p-3">Customer</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Joined Date</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer._id}
                    className="border-b border-gray-800"
                  >
                    <td className="p-3 font-medium">
                      {customer.name || "Customer"}
                    </td>
                    <td className="p-3 text-gray-300">
                      {customer.email}
                    </td>
                    <td className="p-3 text-gray-400">
                      {new Date(customer.createdAt).toLocaleDateString("en-IN")}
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

export default AdminCustomers;
