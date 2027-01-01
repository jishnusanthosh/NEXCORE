import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { addToCart } from "../services/cartService";
import {
  showSuccess,
  showError,
  showWarning,
} from "../services/toastService";
import { ShoppingCart, Check, Trash2 } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;
const SERVER_URL = API_URL.replace("/api/v1", "");
const BUILD_STORAGE_KEY = "pcBuilderSelectedComponents";

const COMPONENT_CATEGORIES = [
  "CPU",
  "Motherboard",
  "GPU",
  "RAM",
  "Storage",
  "Power Supply",
  "Cabinet",
  "Cooler",
];

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price || 0);

const getProductImage = (product) => {
  const image = Array.isArray(product.images)
    ? product.images[0]
    : product.images;

  if (!image) return null;

  if (image.startsWith("http")) {
    return image;
  }

  return `${SERVER_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

// RESTORE SAVED BUILD
const getSavedBuild = () => {
  try {
    const savedBuild = sessionStorage.getItem(BUILD_STORAGE_KEY);

    return savedBuild ? JSON.parse(savedBuild) : {};
  } catch (error) {
    console.error("PC BUILDER RESTORE ERROR:", error);
    return {};
  }
};

const PCBuilder = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState({});
  const [selectedComponents, setSelectedComponents] =
    useState(getSavedBuild);

  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);
  const [error, setError] = useState("");
  const [selectionMessage, setSelectionMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [cartMessage, setCartMessage] = useState("");

  // SAVE SELECTED BUILD
  useEffect(() => {
    try {
      sessionStorage.setItem(
        BUILD_STORAGE_KEY,
        JSON.stringify(selectedComponents)
      );
    } catch (error) {
      console.error("PC BUILDER SAVE ERROR:", error);
    }
  }, [selectedComponents]);

  // FETCH ALL PC COMPONENTS
  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        const responses = await Promise.all(
          COMPONENT_CATEGORIES.map((category) =>
            axios.get(`${API_URL}/pc-builder/products`, {
              params: { category },
            })
          )
        );

        if (cancelled) return;

        const productData = {};

        COMPONENT_CATEGORIES.forEach((category, index) => {
          productData[category] =
            responses[index].data.products || [];
        });

        setProducts(productData);
        setError("");
      } catch (error) {
        console.error("PC BUILDER PRODUCTS ERROR:", error);

        if (!cancelled) {
          setError(
            error.response?.data?.message ||
              "Failed to load PC components. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // AUTOMATIC COMPATIBILITY CHECK
 // AUTOMATIC COMPATIBILITY CHECK
const selectComponent = async (category, product) => {
  if (selecting || addingToCart) return;

  const updatedComponents = {
    ...selectedComponents,
    [category]: product,
  };

  const productIds = Object.values(updatedComponents).map(
    (item) => item._id
  );

  try {
    setSelecting(product._id);
    setSelectionMessage("");
    setMessageType("");
    setCartMessage("");

    const response = await axios.post(
      `${API_URL}/pc-builder/check-compatibility`,
      { productIds }
    );

    const result = response.data;

    if (result.compatible === false) {
      showWarning(
        result.errors?.join(" ") ||
          "This component is not compatible with your current build."
      );
      return;
    }

    setSelectedComponents(updatedComponents);

    showSuccess(`${product.name} added successfully.`);
  } catch (error) {
    console.error("COMPATIBILITY CHECK ERROR:", error);

    const errorMessage =
      error.response?.data?.errors?.join(" ") ||
      error.response?.data?.message ||
      "Unable to verify compatibility. Component was not added.";

    showError(errorMessage);
  } finally {
    setSelecting("");
  }
};

  // REMOVE SELECTED COMPONENT
  const removeComponent = (category) => {
    setSelectedComponents((previous) => {
      const updated = { ...previous };
      delete updated[category];
      return updated;
    });

    setSelectionMessage("");
    setMessageType("");
    setCartMessage("");
  };

  // SELECTED PRODUCTS
  const selectedProducts = Object.values(selectedComponents);

  // TOTAL PRICE
  const totalPrice = selectedProducts.reduce(
    (total, product) => total + Number(product.price || 0),
    0
  );

  // ADD COMPLETE BUILD TO CART
  const handleAddBuildToCart = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      showWarning("Please login to add components to your cart.");

      navigate("/login", {
        state: { from: "/pc-builder" },
      });

      return;
    }

    if (selectedProducts.length === 0) {
      setCartMessage("Please select at least one component.");
      return;
    }

    try {
      setAddingToCart(true);
      setCartMessage("");

      for (const product of selectedProducts) {
        await addToCart(product._id);
      }

      sessionStorage.removeItem(BUILD_STORAGE_KEY);

      showSuccess("Your PC build has been added to the cart!");

      navigate("/cart");
    } catch (error) {
      console.error("ADD BUILD TO CART ERROR:", error);

      const errorMessage =
        error.response?.data?.message ||
        "Failed to add your complete PC build to cart. Please check your cart before retrying.";

      setCartMessage(errorMessage);
      showError(errorMessage);
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B12] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* PAGE HEADER */}
        <div className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[3px] text-[#00D4FF]">
            NEXCORE CUSTOM BUILDER
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Build Your Dream PC
          </h1>

          <p className="mt-3 max-w-2xl text-gray-400">
            Choose your components and build your custom PC.
            Every component is checked automatically for
            compatibility before being added to your build.
          </p>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* COMPATIBILITY MESSAGE */}
        {selectionMessage && (
          <div
            className={`mb-6 rounded-lg border p-4 text-sm ${
              messageType === "success"
                ? "border-green-500/30 bg-green-500/10 text-green-400"
                : "border-red-500/30 bg-red-500/10 text-red-400"
            }`}
          >
            {selectionMessage}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-gray-800 bg-[#111827] p-10 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-700 border-t-[#00D4FF]" />

            <p className="mt-4 text-gray-400">
              Loading PC components...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* COMPONENT PRODUCTS */}
            <div className="space-y-8 lg:col-span-2">
              {COMPONENT_CATEGORIES.map((category) => {
                const categoryProducts = products[category] || [];
                const selected = selectedComponents[category];

                return (
                  <section
                    key={category}
                    className="rounded-xl border border-gray-800 bg-[#111827] p-5"
                  >
                    {/* CATEGORY HEADER */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-semibold">
                          {category}
                        </h2>

                        <p className="mt-1 text-xs text-gray-500">
                          {categoryProducts.length} products available
                        </p>
                      </div>

                      {selected && (
                        <button
                          type="button"
                          onClick={() => removeComponent(category)}
                          disabled={addingToCart}
                          className="flex items-center gap-2 text-sm text-red-400 transition hover:text-red-300 disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                          Remove Selected
                        </button>
                      )}
                    </div>

                    {/* SELECTED PRODUCT */}
                    {selected && (
                      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#008CFF]/40 bg-[#008CFF]/10 p-3">
                        <div>
                          <p className="text-xs text-gray-400">
                            Currently selected
                          </p>

                          <p className="mt-1 font-semibold">
                            {selected.name}
                          </p>
                        </div>

                        <p className="font-semibold text-[#00D4FF]">
                          {formatPrice(selected.price)}
                        </p>
                      </div>
                    )}

                    {/* PRODUCT LIST */}
                    {categoryProducts.length === 0 ? (
                      <div className="rounded-lg bg-[#080B12] p-6 text-center">
                        <p className="text-sm text-gray-500">
                          No products available in this category.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {categoryProducts.map((product) => {
                          const isSelected =
                            selected?._id === product._id;

                          const isChecking =
                            selecting === product._id;

                          const image = getProductImage(product);

                          return (
                            <div
                              key={product._id}
                              className={`overflow-hidden rounded-xl border bg-[#080B12] transition ${
                                isSelected
                                  ? "border-[#008CFF] shadow-lg shadow-blue-500/10"
                                  : "border-gray-800 hover:border-[#008CFF]/60"
                              }`}
                            >
                              {/* PRODUCT IMAGE */}
                              <div className="flex h-48 items-center justify-center bg-[#111827] p-4">
                                {image ? (
                                  <img
                                    src={image}
                                    alt={product.name}
                                    className="h-full w-full object-contain transition duration-300 hover:scale-105"
                                    loading="lazy"
                                    onError={(event) => {
                                      event.currentTarget.style.display =
                                        "none";
                                    }}
                                  />
                                ) : (
                                  <div className="text-sm text-gray-500">
                                    No Image Available
                                  </div>
                                )}
                              </div>

                              {/* PRODUCT DETAILS */}
                              <div className="flex flex-col justify-between p-4">
                                <div>
                                  <h3 className="min-h-10 font-semibold leading-5">
                                    {product.name}
                                  </h3>

                                  <p className="mt-1 text-sm text-gray-500">
                                    {product.brand}
                                  </p>

                                  <p className="mt-3 text-lg font-bold text-[#00D4FF]">
                                    {formatPrice(product.price)}
                                  </p>

                                  <p className="mt-1 text-xs text-gray-500">
                                    Stock: {product.stock}
                                  </p>
                                </div>

                                {/* SELECT BUTTON */}
                                <button
                                  type="button"
                                  disabled={
                                    selecting !== "" ||
                                    addingToCart ||
                                    isSelected ||
                                    product.stock <= 0
                                  }
                                  onClick={() =>
                                    selectComponent(category, product)
                                  }
                                  className={`mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed ${
                                    isSelected
                                      ? "bg-green-600 text-white"
                                      : "bg-[#008CFF] text-white hover:bg-[#0074D9] disabled:opacity-50"
                                  }`}
                                >
                                  {isChecking ? (
                                    "Checking Compatibility..."
                                  ) : isSelected ? (
                                    <>
                                      <Check size={16} />
                                      Selected
                                    </>
                                  ) : product.stock <= 0 ? (
                                    "Out of Stock"
                                  ) : (
                                    "Select Component"
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>

            {/* BUILD SUMMARY */}
            <aside className="h-fit rounded-xl border border-gray-800 bg-[#111827] p-5 lg:sticky lg:top-24">
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#00D4FF]">
                  PC Configuration
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Your Build
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Your selected PC components
                </p>
              </div>

              {/* SELECTED COMPONENTS */}
              <div className="space-y-4">
                {COMPONENT_CATEGORIES.map((category) => {
                  const product = selectedComponents[category];

                  return (
                    <div
                      key={category}
                      className="flex items-start justify-between gap-3 border-b border-gray-800 pb-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500">
                          {category}
                        </p>

                        <p className="mt-1 truncate text-sm font-medium">
                          {product ? product.name : "Not selected"}
                        </p>
                      </div>

                      <p className="whitespace-nowrap text-sm font-semibold">
                        {product ? formatPrice(product.price) : "—"}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* TOTAL PRICE */}
              <div className="mt-6 border-t border-gray-700 pt-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-gray-400">
                    Total Price
                  </span>

                  <span className="text-xl font-bold text-[#00D4FF]">
                    {formatPrice(totalPrice)}
                  </span>
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  {selectedProducts.length} of{" "}
                  {COMPONENT_CATEGORIES.length} components selected
                </p>
              </div>

              {/* BUILD PROGRESS */}
              <div className="mt-5 rounded-lg border border-gray-700 bg-[#080B12] p-4">
                <p className="text-sm font-semibold">
                  Build Progress
                </p>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-700">
                  <div
                    className="h-full rounded-full bg-[#008CFF] transition-all duration-300"
                    style={{
                      width: `${
                        (selectedProducts.length /
                          COMPONENT_CATEGORIES.length) *
                        100
                      }%`,
                    }}
                  />
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  {Math.round(
                    (selectedProducts.length /
                      COMPONENT_CATEGORIES.length) *
                      100
                  )}
                  % completed
                </p>
              </div>

              {/* ADD BUILD TO CART */}
              <button
                type="button"
                onClick={handleAddBuildToCart}
                disabled={
                  addingToCart ||
                  selecting !== "" ||
                  selectedProducts.length === 0
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#008CFF] px-5 py-3 font-semibold text-white transition hover:bg-[#0074D9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingCart size={18} />

                {addingToCart
                  ? "Adding Build to Cart..."
                  : "Add Complete Build to Cart"}
              </button>

              {cartMessage && (
                <p className="mt-3 text-center text-sm text-red-400">
                  {cartMessage}
                </p>
              )}

              <p className="mt-3 text-center text-xs text-gray-500">
                Login required to add components to your cart.
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default PCBuilder;