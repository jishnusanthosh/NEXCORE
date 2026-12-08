
import { useCallback, useEffect, useState } from "react";
import {
  Package,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import ImageUploader from "../../components/admin/ImageUploader";

const API_URL = import.meta.env.VITE_API_URL;

const categories = [
  "CPU",
  "GPU",
  "Motherboard",
  "RAM",
  "Storage",
  "Power Supply",
  "Cabinet",
  "Cooler",
  "Monitor",
  "Keyboard",
  "Mouse",
  "Headset",
  "Console",
  "Controller",
  "Speaker",
  "Streaming Gear",
    "Gaming Laptop",
];

const initialForm = {
  name: "",
  brand: "",
  category: "CPU",
  description: "",
  price: "",
  images: [],
  stock: "",
  isFeatured: false,
  isActive: true,
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const adminToken = localStorage.getItem("adminToken");

  const getImageUrl = (image) => {
    if (!image) return "";

    const serverUrl = API_URL.replace(/\/api\/v1\/?$/, "");

    return image.startsWith("http")
      ? image
      : `${serverUrl}${image}`;
  };

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/admin/products`, {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch products");
      }

      setProducts(data.products || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (form.images.length === 0) {
      setMessage("Please upload at least one product image");
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("brand", form.brand);
      formData.append("category", form.category);
      formData.append("description", form.description);
      formData.append("price", form.price);
      formData.append("stock", form.stock);
      formData.append("isFeatured", form.isFeatured);
      formData.append("isActive", form.isActive);

      form.images.forEach((image) => {
        formData.append("images", image);
      });

      const response = await fetch(`${API_URL}/admin/products`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add product");
      }

      setMessage("Product added successfully");
      setForm(initialForm);
      setShowForm(false);
      fetchProducts();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/admin/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete product");
      }

      setProducts((prev) => prev.filter((product) => product._id !== id));
      setMessage("Product deleted successfully");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="space-y-6 text-[#E5E7EB]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Product Management</h1>
          <p className="mt-1 text-sm text-gray-400">
            Manage your store products and inventory.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={fetchProducts}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-[#263244] px-4 py-2 hover:bg-[#111827] disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => {
              setForm(initialForm);
              setMessage("");
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-lg border border-[#263244] bg-[#111827] px-4 py-3 text-sm">
          <span>{message}</span>
          <button type="button" onClick={() => setMessage("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {showForm && (
        <div className="rounded-xl border border-[#263244] bg-[#111827] p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Add New Product</h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Product Name
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Brand
                </label>
                <input
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Enter brand"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Category
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 outline-none focus:border-blue-500"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Price (₹)
                </label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  min="0"
                  required
                  className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Enter price"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Stock
                </label>
                <input
                  type="number"
                  name="stock"
                  value={form.stock}
                  onChange={handleChange}
                  min="0"
                  required
                  className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Enter stock quantity"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                rows={4}
                className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 outline-none focus:border-blue-500"
                placeholder="Enter product description"
              />
            </div>

            <ImageUploader
              images={form.images}
              setImages={(updater) =>
                setForm((prev) => ({
                  ...prev,
                  images:
                    typeof updater === "function"
                      ? updater(prev.images)
                      : updater,
                }))
              }
            />

            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm text-gray-300">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={form.isFeatured}
                  onChange={handleChange}
                  className="accent-blue-500"
                />
                Featured Product
              </label>

              <label className="flex items-center gap-2 text-sm text-gray-300">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                  className="accent-blue-500"
                />
                Active Product
              </label>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-[#263244] px-5 py-2 hover:bg-[#080B12]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2 font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Product"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#263244] bg-[#111827]">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="border-b border-[#263244] text-gray-400">
            <tr>
              <th className="px-5 py-4">Product</th>
              <th className="px-5 py-4">Category</th>
              <th className="px-5 py-4">Price</th>
              <th className="px-5 py-4">Stock</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#263244]">
            {loading && products.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-10 text-center text-gray-400">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-10 text-center text-gray-400">
                  <Package className="mx-auto mb-2" size={28} />
                  No products found
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product._id} className="hover:bg-[#080B12]/60">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {product.images?.[0] ? (
                        <img
                          src={getImageUrl(product.images[0])}
                          alt={product.name}
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#080B12]">
                          <Package size={20} className="text-gray-500" />
                        </div>
                      )}

                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-xs text-gray-400">
                          {product.brand}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-gray-300">
                    {product.category}
                  </td>

                  <td className="px-5 py-4">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4">{product.stock}</td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        product.isActive
                          ? "bg-green-500/10 text-green-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {product.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(product._id)}
                      className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                      title="Delete product"
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminProducts;
