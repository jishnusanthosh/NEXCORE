
import { useEffect, useCallback, useState } from "react";
import {
  Tags,
  Plus,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Package,
  AlertTriangle,
} from "lucide-react";

import {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} from "../../services/categoryService";

import {
  showSuccess,
  showError,
  showWarning,
} from "../../services/toastService";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmCategory, setConfirmCategory] = useState(null);

  // FETCH CATEGORIES
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getCategories();

      setCategories(data.categories || []);
    } catch (error) {
      showError(
        error.response?.data?.message || "Failed to load categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // INITIAL CATEGORY LOADING
  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        const data = await getCategories();

        if (!cancelled) {
          setCategories(data.categories || []);
        }
      } catch (error) {
        if (!cancelled) {
          showError(
            error.response?.data?.message || "Failed to load categories."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  // OPEN ADD FORM
  const handleAdd = () => {
    setCategoryName("");
    setEditingId(null);
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const handleEdit = (category) => {
    setCategoryName(category.name);
    setEditingId(category._id);
    setShowForm(true);
  };

  // CLOSE FORM
  const handleCloseForm = () => {
    setCategoryName("");
    setEditingId(null);
    setShowForm(false);
  };

  // ADD / UPDATE CATEGORY
  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = categoryName.trim();

    if (name.length < 3 || name.length > 20) {
      showWarning(
        "Category name must contain between 3 and 20 characters."
      );
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateCategory(editingId, name);
        showSuccess("Category updated successfully.");
      } else {
        await addCategory(name);
        showSuccess("Category added successfully.");
      }

      handleCloseForm();
      await fetchCategories();
    } catch (error) {
      showError(
        error.response?.data?.message || "Failed to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  // OPEN DELETE CONFIRMATION
  const handleDelete = (category) => {
    setConfirmCategory(category);
  };

  // CONFIRM CATEGORY DELETION
  const confirmDelete = async () => {
    if (!confirmCategory) return;

    const category = confirmCategory;

    try {
      setDeletingId(category._id);
      setConfirmCategory(null);

      const data = await deleteCategory(category._id);

      showSuccess(
        data.message || "Category and associated products deleted."
      );

      await fetchCategories();
    } catch (error) {
      showError(
        error.response?.data?.message || "Failed to delete category."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const totalProducts = categories.reduce(
    (total, category) => total + (category.productCount || 0),
    0
  );

  return (
    <div className="space-y-6 text-[#E5E7EB]">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Category Management</h1>
          <p className="mt-1 text-sm text-gray-400">
            Manage product categories in your NEXCORE store.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={fetchCategories}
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
            onClick={handleAdd}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Category
          </button>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#263244] bg-[#111827] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Categories</p>
              <h2 className="mt-2 text-3xl font-bold">
                {categories.length}
              </h2>
            </div>

            <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
              <Tags size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#263244] bg-[#111827] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Products</p>
              <h2 className="mt-2 text-3xl font-bold">
                {totalProducts}
              </h2>
            </div>

            <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
              <Package size={25} />
            </div>
          </div>
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="rounded-xl border border-[#263244] bg-[#111827] p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {editingId ? "Edit Category" : "Add New Category"}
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
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Category Name
              </label>

              <input
                type="text"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                minLength={3}
                maxLength={20}
                required
                placeholder="Enter category name"
                className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 outline-none focus:border-blue-500"
              />

              <p className="mt-1 text-xs text-gray-500">
                Minimum 3 and maximum 20 characters.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseForm}
                disabled={saving}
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
                    ? "Update Category"
                    : "Save Category"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CATEGORY TABLE */}
      <div className="overflow-x-auto rounded-xl border border-[#263244] bg-[#111827]">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-[#263244] text-gray-400">
            <tr>
              <th className="px-5 py-4">Category</th>
              <th className="px-5 py-4">Products</th>
              <th className="px-5 py-4">Created</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#263244]">
            {loading && categories.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-10 text-center text-gray-400">
                  Loading categories...
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-10 text-center text-gray-400">
                  <Tags className="mx-auto mb-2" size={28} />
                  No categories found.
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr
                  key={category._id}
                  className="hover:bg-[#080B12]/60"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
                        <Tags size={18} />
                      </div>

                      <span className="font-medium">
                        {category.name}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-gray-300">
                    {category.productCount || 0}
                  </td>

                  <td className="px-5 py-4 text-gray-400">
                    {category.createdAt
                      ? new Date(category.createdAt).toLocaleDateString("en-IN")
                      : "-"}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(category)}
                        className="rounded-lg p-2 text-blue-400 hover:bg-blue-500/10"
                        title="Edit category"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(category)}
                        disabled={deletingId === category._id}
                        className="rounded-lg p-2 text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                        title="Delete category and its products"
                      >
                        {deletingId === category._id ? (
                          <RefreshCw size={17} className="animate-spin" />
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* CUSTOM DELETE CONFIRMATION */}
      {confirmCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-gray-700 bg-[#111827] p-6 shadow-2xl">

            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-full bg-red-500/10 p-3 text-red-400">
                <AlertTriangle size={24} />
              </div>

              <h2 className="text-xl font-bold">
                Delete Category?
              </h2>
            </div>

            <p className="text-sm leading-6 text-gray-400">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-white">
                "{confirmCategory.name}"
              </span>
              ?
            </p>

            <div className="my-5 rounded-lg border border-gray-700 bg-[#080B12] p-4">
              <p className="text-sm text-gray-300">
                This action will permanently delete:
              </p>

              <ul className="mt-3 space-y-2 text-sm text-gray-400">
                <li>• 1 category</li>
                <li>
                  • {confirmCategory.productCount || 0} associated product(s)
                </li>
              </ul>

              <p className="mt-3 text-xs text-red-400">
                This action cannot be undone.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmCategory(null)}
                className="rounded-lg border border-gray-700 px-4 py-2 text-sm hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold hover:bg-red-700"
              >
                Delete Category
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminCategories;
