
import { useEffect, useState } from "react";
import { Package, RefreshCw } from "lucide-react";

function AdminDashboard() {
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async (showLoading = false) => {
    try {
      if (showLoading) setLoading(true);

      setError("");

      const token = localStorage.getItem("adminToken");

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/admin/products`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch products");
      }

      setProductCount(data.products.length);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Dashboard
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Welcome to the NEXCORE Admin Panel.
          </p>
        </div>

        <button
          onClick={() => fetchProducts(true)}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111827] border border-[#263244] text-gray-300 hover:text-white"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-[#111827] border border-[#263244] rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-sm">Total Products</p>
            <Package className="text-blue-500" size={22} />
          </div>

          <h2 className="text-3xl font-bold text-white mt-4">
            {loading ? "..." : productCount}
          </h2>

          <p className="text-gray-500 text-xs mt-2">
            Products in your database
          </p>
        </div>
      </div>

      {error && (
        <p className="text-red-400 text-sm">{error}</p>
      )}
    </div>
  );
}

export default AdminDashboard;
