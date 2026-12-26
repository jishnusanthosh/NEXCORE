
import { useCallback, useEffect, useState } from "react";
import {
  Package,
  Plus,
  RefreshCw,
  Trash2,
  X,
  Pencil,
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

const initialCompatibility = {
  socket: "",
  supportedSockets: "",
  ramType: "",
  supportedRamTypes: "",
  formFactor: "",
  supportedFormFactors: "",
  gpuLength: "",
  maxGpuLength: "",
  wattage: "",
  requiredWattage: "",
  coolerHeight: "",
  maxCoolerHeight: "",
};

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
  compatibility: { ...initialCompatibility },
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [existingImages, setExistingImages] = useState([]);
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

  // FETCH PRODUCTS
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
  const loadProducts = async () => {
    await fetchProducts();
  };

  loadProducts();
}, [fetchProducts]);

  // FORM INPUT CHANGE
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // COMPATIBILITY INPUT CHANGE
  const handleCompatibilityChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      compatibility: {
        ...prev.compatibility,
        [name]: value,
      },
    }));
  };

  // OPEN ADD FORM
  const handleAddProduct = () => {
    setForm({
      ...initialForm,
      compatibility: { ...initialCompatibility },
      images: [],
    });

    setExistingImages([]);
    setEditingId(null);
    setMessage("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const handleEditProduct = (product) => {
    const compatibility = product.compatibility || {};

    setForm({
      name: product.name || "",
      brand: product.brand || "",
      category: product.category || "CPU",
      description: product.description || "",
      price: product.price ?? "",
      images: [],
      stock: product.stock ?? "",
      isFeatured: product.isFeatured ?? false,
      isActive: product.isActive ?? true,
      compatibility: {
        socket: compatibility.socket || "",
        supportedSockets: (compatibility.supportedSockets || []).join(", "),
        ramType: compatibility.ramType || "",
        supportedRamTypes: (compatibility.supportedRamTypes || []).join(", "),
        formFactor: compatibility.formFactor || "",
        supportedFormFactors: (
          compatibility.supportedFormFactors || []
        ).join(", "),
        gpuLength: compatibility.gpuLength || "",
        maxGpuLength: compatibility.maxGpuLength || "",
        wattage: compatibility.wattage || "",
        requiredWattage: compatibility.requiredWattage || "",
        coolerHeight: compatibility.coolerHeight || "",
        maxCoolerHeight: compatibility.maxCoolerHeight || "",
      },
    });

    setExistingImages(product.images || []);
    setEditingId(product._id);
    setMessage("");
    setShowForm(true);
  };

  // CLOSE FORM
  const handleCloseForm = () => {
    setShowForm(false);
    setForm({
      ...initialForm,
      compatibility: { ...initialCompatibility },
      images: [],
    });
    setExistingImages([]);
    setEditingId(null);
  };

  // CONVERT COMPATIBILITY VALUES
  const getCompatibilityData = () => {
    const compatibility = { ...form.compatibility };

    compatibility.supportedSockets = compatibility.supportedSockets
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    compatibility.supportedRamTypes = compatibility.supportedRamTypes
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    compatibility.supportedFormFactors =
      compatibility.supportedFormFactors
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

    [
      "gpuLength",
      "maxGpuLength",
      "wattage",
      "requiredWattage",
      "coolerHeight",
      "maxCoolerHeight",
    ].forEach((field) => {
      compatibility[field] = Number(compatibility[field]) || 0;
    });

    return compatibility;
  };

  // ADD / UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!editingId && form.images.length === 0) {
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

      formData.append(
        "compatibility",
        JSON.stringify(getCompatibilityData())
      );

      form.images.forEach((image) => {
        formData.append("images", image);
      });

      const url = editingId
        ? `${API_URL}/admin/products/${editingId}`
        : `${API_URL}/admin/products`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            (editingId
              ? "Failed to update product"
              : "Failed to add product")
        );
      }

      setMessage(
        editingId
          ? "Product updated successfully"
          : "Product added successfully"
      );

      handleCloseForm();
      await fetchProducts();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE PRODUCT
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

      setProducts((prev) =>
        prev.filter((product) => product._id !== id)
      );

      setMessage("Product deleted successfully");
    } catch (error) {
      setMessage(error.message);
    }
  };

  // REUSABLE COMPATIBILITY INPUT
  const compatibilityInput = (
    label,
    name,
    placeholder,
    type = "text"
  ) => (
    <div>
      <label className="mb-2 block text-sm text-gray-300">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={form.compatibility[name]}
        onChange={handleCompatibilityChange}
        min={type === "number" ? "0" : undefined}
        className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 outline-none focus:border-blue-500"
        placeholder={placeholder}
      />
    </div>
  );

  // COMPATIBILITY FORM
  const renderCompatibilityFields = () => {
    switch (form.category) {
      case "CPU":
        return (
          <div className="grid gap-5 md:grid-cols-2">
            {compatibilityInput(
              "CPU Socket",
              "socket",
              "Example: AM5, AM4, LGA1700"
            )}
          </div>
        );

      case "Motherboard":
        return (
          <div className="grid gap-5 md:grid-cols-2">
            {compatibilityInput(
              "CPU Socket",
              "socket",
              "Example: AM5, LGA1700"
            )}

            {compatibilityInput(
              "Supported RAM Types",
              "supportedRamTypes",
              "Example: DDR4, DDR5"
            )}

            {compatibilityInput(
              "Motherboard Form Factor",
              "formFactor",
              "Example: ATX, Micro-ATX, Mini-ITX"
            )}
          </div>
        );

      case "RAM":
        return (
          <div className="grid gap-5 md:grid-cols-2">
            {compatibilityInput(
              "RAM Type",
              "ramType",
              "Example: DDR4 or DDR5"
            )}
          </div>
        );

      case "GPU":
        return (
          <div className="grid gap-5 md:grid-cols-2">
            {compatibilityInput(
              "GPU Length (mm)",
              "gpuLength",
              "Example: 300",
              "number"
            )}

            {compatibilityInput(
              "Required PSU Wattage (W)",
              "requiredWattage",
              "Example: 650",
              "number"
            )}
          </div>
        );

      case "Power Supply":
        return (
          <div className="grid gap-5 md:grid-cols-2">
            {compatibilityInput(
              "PSU Wattage (W)",
              "wattage",
              "Example: 750",
              "number"
            )}
          </div>
        );

      case "Cabinet":
        return (
          <div className="grid gap-5 md:grid-cols-2">
            {compatibilityInput(
              "Supported Motherboard Form Factors",
              "supportedFormFactors",
              "Example: ATX, Micro-ATX, Mini-ITX"
            )}

            {compatibilityInput(
              "Maximum GPU Length (mm)",
              "maxGpuLength",
              "Example: 350",
              "number"
            )}

            {compatibilityInput(
              "Maximum Cooler Height (mm)",
              "maxCoolerHeight",
              "Example: 165",
              "number"
            )}
          </div>
        );

      case "Cooler":
        return (
          <div className="grid gap-5 md:grid-cols-2">
            {compatibilityInput(
              "Supported CPU Sockets",
              "supportedSockets",
              "Example: AM4, AM5, LGA1700"
            )}

            {compatibilityInput(
              "Cooler Height (mm)",
              "coolerHeight",
              "Example: 155",
              "number"
            )}
          </div>
        );

      default:
        return (
          <p className="text-sm text-gray-400">
            No PC compatibility fields are required for this category.
          </p>
        );
    }
  };

  return (
    <div className="space-y-6 text-[#E5E7EB]">
      {/* HEADER */}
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
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleAddProduct}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      {/* MESSAGE */}
      {message && (
        <div className="flex items-center justify-between rounded-lg border border-[#263244] bg-[#111827] px-4 py-3 text-sm">
          <span>{message}</span>

          <button
            type="button"
            onClick={() => setMessage("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="rounded-xl border border-[#263244] bg-[#111827] p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {editingId ? "Edit Product" : "Add New Product"}
            </h2>

            <button
              type="button"
              onClick={handleCloseForm}
              className="text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* PRODUCT DETAILS */}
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

            {/* DESCRIPTION */}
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

            {/* PC COMPATIBILITY */}
            <div className="rounded-xl border border-blue-500/30 bg-[#080B12] p-5 space-y-5">
              <div>
                <h3 className="font-semibold text-blue-400">
                  PC Builder Compatibility
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  Enter accurate hardware specifications for compatibility
                  checking in the PC Builder.
                </p>
              </div>

              {renderCompatibilityFields()}

              <p className="text-xs text-gray-500">
                For multiple supported values, separate them with commas.
                Example: AM4, AM5.
              </p>
            </div>

            {/* EXISTING IMAGES */}
            {editingId && (
              <div>
                <label className="mb-3 block text-sm text-gray-300">
                  Current Product Images
                </label>

                <div className="flex flex-wrap gap-3">
                  {existingImages.map((image, index) => (
                    <img
                      key={`${image}-${index}`}
                      src={getImageUrl(image)}
                      alt={`Current product ${index + 1}`}
                      className="h-24 w-24 rounded-lg border border-[#263244] bg-[#080B12] object-contain p-2"
                    />
                  ))}
                </div>

                <p className="mt-3 text-xs text-gray-400">
                  Upload new images below to replace the current gallery.
                  Leave the uploader empty to keep these images.
                </p>
              </div>
            )}

            {/* IMAGE UPLOADER */}
            <div>
              <label className="mb-3 block text-sm text-gray-300">
                {editingId ? "Replace Product Images" : "Product Images"}
              </label>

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
            </div>

            {/* PRODUCT OPTIONS */}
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

            {/* FORM BUTTONS */}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseForm}
                className="rounded-lg border border-[#263244] px-5 py-2 hover:bg-[#080B12]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2 font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Product"
                    : "Save Product"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PRODUCT TABLE */}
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
                <tr
                  key={product._id}
                  className="hover:bg-[#080B12]/60"
                >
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
                          <Package
                            size={20}
                            className="text-gray-500"
                          />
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

                  <td className="px-5 py-4">
                    {product.stock}
                  </td>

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

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditProduct(product)}
                        className="rounded-lg p-2 text-blue-400 hover:bg-blue-500/10"
                        title="Edit product"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(product._id)}
                        className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
                        title="Delete product"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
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
