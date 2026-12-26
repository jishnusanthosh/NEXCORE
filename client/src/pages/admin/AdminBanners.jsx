
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  ImagePlus,
  Eye,
  EyeOff,
  Save,
  LoaderCircle,
  Tag,
  CalendarDays,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;
const SERVER_URL = API_URL.replace(/\/api\/v1\/?$/, "");

const emptyForm = {
  title: "",
  highlight: "",
  description: "",
  buttonText: "",
  buttonLink: "",
  order: 0,
  promotionType: "none",
  eventName: "",
  discountPercentage: 0,
  selectedProducts: [],
  discountStartDate: "",
  discountEndDate: "",
};

function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const token = localStorage.getItem("adminToken");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // FETCH BANNERS AND PRODUCTS
  useEffect(() => {
  let isMounted = true;

  const loadData = async () => {
    const requestHeaders = {
      Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
    };

    try {
      const [bannerResponse, productResponse] = await Promise.all([
        axios.get(`${API_URL}/admin/banners`, {
          headers: requestHeaders,
        }),
        axios.get(`${API_URL}/products`),
      ]);

      if (isMounted) {
        setBanners(bannerResponse.data.banners || []);
        setProducts(productResponse.data.products || []);
      }
    } catch (error) {
      console.error("FETCH ADMIN BANNER DATA ERROR:", error);
      alert(error.response?.data?.message || "Failed to load banner data");
    } finally {
      if (isMounted) {
        setFetching(false);
      }
    }
  };

  loadData();

  return () => {
    isMounted = false;
  };
}, []);

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // HANDLE PRODUCT SELECTION
  const handleProductSelection = (e) => {
    const selectedIds = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );

    setForm((prev) => ({
      ...prev,
      selectedProducts: selectedIds,
    }));
  };

  // HANDLE IMAGE SELECTION
  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    if (!selectedImage) return;

    setImage(selectedImage);
    setPreview(URL.createObjectURL(selectedImage));
  };

  // OPEN CREATE FORM
  const handleCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setImage(null);
    setPreview("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const handleEdit = (banner) => {
    const selectedProductIds = (banner.selectedProducts || []).map(
      (product) =>
        typeof product === "object" ? product._id : product
    );

    setEditingId(banner._id);

    setForm({
      title: banner.title || "",
      highlight: banner.highlight || "",
      description: banner.description || "",
      buttonText: banner.buttonText || "",
      buttonLink: banner.buttonLink || "",
      order: banner.order ?? 0,
      promotionType: banner.promotionType || "none",
      eventName: banner.eventName || "",
      discountPercentage: banner.discountPercentage || 0,
      selectedProducts: selectedProductIds,
      discountStartDate: banner.discountStartDate
        ? new Date(banner.discountStartDate).toISOString().slice(0, 10)
        : "",
      discountEndDate: banner.discountEndDate
        ? new Date(banner.discountEndDate).toISOString().slice(0, 10)
        : "",
    });

    setImage(null);
    setPreview(`${SERVER_URL}${banner.image}`);
    setShowForm(true);
  };

  // CLOSE FORM
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setImage(null);
    setPreview("");
  };

  // REFRESH BANNERS
  const refreshBanners = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/banners`, {
        headers,
      });

      setBanners(response.data.banners || []);
    } catch (error) {
      console.error("REFRESH BANNERS ERROR:", error);
      alert(error.response?.data?.message || "Failed to refresh banners");
    }
  };

  // CREATE OR UPDATE BANNER
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!editingId && !image) {
      alert("Please select a banner image");
      return;
    }

    if (form.promotionType !== "none") {
      if (Number(form.discountPercentage) <= 0) {
        alert("Please enter a valid discount percentage");
        return;
      }

      if (Number(form.discountPercentage) > 100) {
        alert("Discount percentage cannot exceed 100%");
        return;
      }

      if (form.selectedProducts.length === 0) {
        alert("Please select at least one product for this promotion");
        return;
      }

      if (!form.discountStartDate || !form.discountEndDate) {
        alert("Please select promotion start and end dates");
        return;
      }

      if (form.discountEndDate < form.discountStartDate) {
        alert("End date cannot be earlier than start date");
        return;
      }

      if (form.promotionType === "event" && !form.eventName.trim()) {
        alert("Please enter an event name");
        return;
      }
    }

    try {
      setLoading(true);

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (key === "selectedProducts") {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, value);
        }
      });

      if (image) {
        formData.append("image", image);
      }

      if (editingId) {
        await axios.put(
          `${API_URL}/admin/banners/${editingId}`,
          formData,
          { headers }
        );

        alert("Banner updated successfully");
      } else {
        await axios.post(`${API_URL}/admin/banners`, formData, {
          headers,
        });

        alert("Banner created successfully");
      }

      closeForm();
      await refreshBanners();
    } catch (error) {
      console.error("SAVE BANNER ERROR:", error);
      alert(error.response?.data?.message || "Failed to save banner");
    } finally {
      setLoading(false);
    }
  };

  // TOGGLE BANNER STATUS
  const handleStatusChange = async (banner) => {
    try {
      await axios.patch(
        `${API_URL}/admin/banners/${banner._id}/status`,
        { isActive: !banner.isActive },
        { headers }
      );

      await refreshBanners();
    } catch (error) {
      console.error("STATUS UPDATE ERROR:", error);
      alert(error.response?.data?.message || "Failed to update status");
    }
  };

  // UPDATE DISPLAY ORDER
  const handleOrderChange = async (banner, value) => {
    const newOrder = Number(value);

    if (!Number.isFinite(newOrder) || newOrder === banner.order) return;

    try {
      await axios.put(
        `${API_URL}/admin/banners/${banner._id}`,
        { order: newOrder },
        { headers }
      );

      await refreshBanners();
    } catch (error) {
      console.error("ORDER UPDATE ERROR:", error);
      alert(error.response?.data?.message || "Failed to update order");
    }
  };

  // DELETE BANNER
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this banner?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(`${API_URL}/admin/banners/${id}`, {
        headers,
      });

      alert("Banner deleted successfully");
      await refreshBanners();
    } catch (error) {
      console.error("DELETE BANNER ERROR:", error);
      alert(error.response?.data?.message || "Failed to delete banner");
    }
  };

  if (fetching) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-500" size={36} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080B12] p-4 text-white sm:p-6 lg:p-8">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Banner Management
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Manage homepage banners, event sales, and product discounts.
          </p>
        </div>

        <button
          onClick={handleCreate}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
        >
          <Plus size={19} />
          Add New Banner
        </button>
      </div>

      {/* BANNER COUNT */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#263244] bg-[#111827] p-5">
          <p className="text-sm text-gray-400">Total Banners</p>
          <h2 className="mt-2 text-3xl font-bold">{banners.length}</h2>
        </div>

        <div className="rounded-xl border border-[#263244] bg-[#111827] p-5">
          <p className="text-sm text-gray-400">Active Banners</p>
          <h2 className="mt-2 text-3xl font-bold text-green-400">
            {banners.filter((banner) => banner.isActive).length}
          </h2>
        </div>

        <div className="rounded-xl border border-[#263244] bg-[#111827] p-5">
          <p className="text-sm text-gray-400">Inactive Banners</p>
          <h2 className="mt-2 text-3xl font-bold text-red-400">
            {banners.filter((banner) => !banner.isActive).length}
          </h2>
        </div>
      </div>

      {/* BANNER LIST */}
      {banners.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#263244] bg-[#111827] px-6 py-16 text-center">
          <ImagePlus size={48} className="mx-auto text-gray-500" />

          <h3 className="mt-4 text-lg font-semibold">
            No banners available
          </h3>

          <p className="mt-2 text-sm text-gray-400">
            Create your first promotional banner.
          </p>

          <button
            onClick={handleCreate}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 font-semibold hover:bg-blue-500"
          >
            Create Banner
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {banners.map((banner) => (
            <div
              key={banner._id}
              className="overflow-hidden rounded-xl border border-[#263244] bg-[#111827]"
            >
              {/* IMAGE */}
              <div className="relative h-56">
                <img
                  src={`${SERVER_URL}${banner.image}`}
                  alt={banner.title}
                  className="h-full w-full object-cover"
                />

                <span
                  className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                    banner.isActive
                      ? "bg-green-500/20 text-green-400"
                      : "bg-red-500/20 text-red-400"
                  }`}
                >
                  {banner.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              {/* DETAILS */}
              <div className="p-5">
                <h3 className="text-xl font-bold">
                  {banner.title}{" "}
                  <span className="text-blue-400">
                    {banner.highlight}
                  </span>
                </h3>

                <p className="mt-2 line-clamp-2 text-sm text-gray-400">
                  {banner.description}
                </p>

                {/* PROMOTION DETAILS */}
                {banner.promotionType !== "none" && (
                  <div className="mt-4 rounded-lg border border-blue-500/20 bg-blue-500/5 p-4">
                    <div className="flex items-center gap-2 text-blue-400">
                      <Tag size={17} />
                      <span className="text-sm font-semibold">
                        {banner.promotionType === "event"
                          ? banner.eventName
                          : "Product Discount"}
                      </span>
                    </div>

                    <p className="mt-2 text-lg font-bold text-green-400">
                      {banner.discountPercentage}% OFF
                    </p>

                    <p className="mt-2 text-xs text-gray-400">
                      {(banner.selectedProducts || []).length} selected
                      product(s)
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} />
                        Start:{" "}
                        {banner.discountStartDate
                          ? new Date(
                              banner.discountStartDate
                            ).toLocaleDateString("en-IN")
                          : "Not set"}
                      </span>

                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} />
                        End:{" "}
                        {banner.discountEndDate
                          ? new Date(
                              banner.discountEndDate
                            ).toLocaleDateString("en-IN")
                          : "Not set"}
                      </span>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-500">Button</p>
                    <p className="text-sm font-medium">
                      {banner.buttonText}
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor={`order-${banner._id}`}
                      className="mb-1 block text-xs text-gray-500"
                    >
                      Display Order
                    </label>

                    <input
                      id={`order-${banner._id}`}
                      type="number"
                      defaultValue={banner.order}
                      onBlur={(e) =>
                        handleOrderChange(banner, e.target.value)
                      }
                      className="w-20 rounded-lg border border-[#263244] bg-[#080B12] px-3 py-2 text-sm outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* ACTIONS */}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-[#263244] pt-4">
                  <button
                    onClick={() => handleEdit(banner)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-500/10 px-3 py-2.5 text-sm font-medium text-blue-400 transition hover:bg-blue-500 hover:text-white"
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    onClick={() => handleStatusChange(banner)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-yellow-500/10 px-3 py-2.5 text-sm font-medium text-yellow-400 transition hover:bg-yellow-500 hover:text-white"
                  >
                    {banner.isActive ? (
                      <>
                        <EyeOff size={16} />
                        Deactivate
                      </>
                    ) : (
                      <>
                        <Eye size={16} />
                        Activate
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleDelete(banner._id)}
                    className="flex items-center justify-center gap-2 rounded-lg bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4">
          <div className="my-auto w-full max-w-3xl rounded-2xl border border-[#263244] bg-[#111827] p-5 shadow-2xl sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit Banner" : "Create New Banner"}
              </h2>

              <button
                onClick={closeForm}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* IMAGE UPLOAD */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Banner Image
                </label>

                <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-[#374151] bg-[#080B12] transition hover:border-blue-500">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Banner preview"
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <>
                      <ImagePlus size={32} className="text-gray-500" />
                      <span className="mt-2 text-sm text-gray-400">
                        Click to upload banner image
                      </span>
                      <span className="mt-1 text-xs text-gray-500">
                        JPG, PNG or WebP (Max 5 MB)
                      </span>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>

              {/* TITLE */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                    placeholder="Build Your Dream"
                    className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Highlight
                  </label>
                  <input
                    type="text"
                    name="highlight"
                    value={form.highlight}
                    onChange={handleChange}
                    required
                    placeholder="Gaming Setup"
                    className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="Write your promotional description..."
                  className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* BUTTON DETAILS */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Button Text
                  </label>
                  <input
                    type="text"
                    name="buttonText"
                    value={form.buttonText}
                    onChange={handleChange}
                    required
                    placeholder="Explore Now"
                    className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Button Link
                  </label>
                  <input
                    type="text"
                    name="buttonLink"
                    value={form.buttonLink}
                    onChange={handleChange}
                    required
                    placeholder="/catalogue"
                    className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* PROMOTION SETTINGS */}
              <div className="space-y-4 rounded-xl border border-blue-500/20 bg-[#080B12] p-4 sm:p-5">
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-semibold">
                    <Tag size={19} className="text-blue-400" />
                    Promotion Settings
                  </h3>
                  <p className="mt-1 text-xs text-gray-400">
                    Configure an event sale or a discount for selected products.
                  </p>
                </div>

                {/* PROMOTION TYPE */}
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Promotion Type
                  </label>

                  <select
                    name="promotionType"
                    value={form.promotionType}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-[#263244] bg-[#111827] px-4 py-3 text-sm outline-none focus:border-blue-500"
                  >
                    <option value="none">No Promotion</option>
                    <option value="event">Event Sale</option>
                    <option value="product">Selected Product Discount</option>
                  </select>
                </div>

                {form.promotionType !== "none" && (
                  <>
                    {/* EVENT NAME AND DISCOUNT */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {form.promotionType === "event" && (
                        <div>
                          <label className="mb-2 block text-sm font-medium">
                            Event Name
                          </label>

                          <input
                            type="text"
                            name="eventName"
                            value={form.eventName}
                            onChange={handleChange}
                            required
                            placeholder="Christmas Sale"
                            className="w-full rounded-lg border border-[#263244] bg-[#111827] px-4 py-3 text-sm outline-none focus:border-blue-500"
                          />
                        </div>
                      )}

                      <div className="sm:col-span-1">
                        <label className="mb-2 block text-sm font-medium">
                          Discount Percentage
                        </label>

                        <div className="flex gap-2">
                          <select
                            value={
                              ["15", "20", "25", "30"].includes(
                                String(form.discountPercentage)
                              )
                                ? String(form.discountPercentage)
                                : "custom"
                            }
                            onChange={(e) => {
                              setForm((prev) => ({
                                ...prev,
                                discountPercentage:
                                  e.target.value === "custom"
                                    ? ""
                                    : Number(e.target.value),
                              }));
                            }}
                            className="min-w-0 flex-1 rounded-lg border border-[#263244] bg-[#111827] px-3 py-3 text-sm outline-none focus:border-blue-500"
                          >
                            <option value="15">15% OFF</option>
                            <option value="20">20% OFF</option>
                            <option value="25">25% OFF</option>
                            <option value="30">30% OFF</option>
                            <option value="custom">Custom</option>
                          </select>

                          <input
                            type="number"
                            name="discountPercentage"
                            min="1"
                            max="100"
                            value={form.discountPercentage}
                            onChange={handleChange}
                            required
                            placeholder="%"
                            className="w-24 rounded-lg border border-[#263244] bg-[#111827] px-3 py-3 text-sm outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* PRODUCT SELECTION */}
                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        Select Products
                      </label>

                      <select
                        multiple
                        value={form.selectedProducts}
                        onChange={handleProductSelection}
                        required
                        className="min-h-44 w-full rounded-lg border border-[#263244] bg-[#111827] px-3 py-3 text-sm outline-none focus:border-blue-500"
                      >
                        {products.map((product) => (
                          <option key={product._id} value={product._id}>
                            {product.name} — ₹
                            {Number(product.price).toLocaleString("en-IN")}
                          </option>
                        ))}
                      </select>

                      <p className="mt-2 text-xs text-gray-500">
                        Hold Ctrl (Windows) or Command (Mac) to select multiple products.
                        {` ${form.selectedProducts.length} product(s) selected.`}
                      </p>
                    </div>

                    {/* PROMOTION DATES */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium">
                          <span className="flex items-center gap-2">
                            <CalendarDays size={16} className="text-blue-400" />
                            Start Date
                          </span>
                        </label>

                        <input
                          type="date"
                          name="discountStartDate"
                          value={form.discountStartDate}
                          onChange={handleChange}
                          required
                          className="w-full rounded-lg border border-[#263244] bg-[#111827] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium">
                          <span className="flex items-center gap-2">
                            <CalendarDays size={16} className="text-blue-400" />
                            End Date
                          </span>
                        </label>

                        <input
                          type="date"
                          name="discountEndDate"
                          value={form.discountEndDate}
                          onChange={handleChange}
                          min={form.discountStartDate || undefined}
                          required
                          className="w-full rounded-lg border border-[#263244] bg-[#111827] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* DISPLAY ORDER */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Display Order
                </label>
                <input
                  type="number"
                  name="order"
                  value={form.order}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Lower numbers appear first on the homepage.
                </p>
              </div>

              {/* SUBMIT */}
              <div className="flex gap-3 border-t border-[#263244] pt-5">
                <button
                  type="button"
                  onClick={closeForm}
                  className="flex-1 rounded-lg border border-[#374151] px-4 py-3 font-semibold text-gray-300 transition hover:bg-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <LoaderCircle size={19} className="animate-spin" />
                  ) : (
                    <Save size={19} />
                  )}

                  {loading
                    ? "Saving..."
                    : editingId
                      ? "Update Banner"
                      : "Create Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminBanners;
