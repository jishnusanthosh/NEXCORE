
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, ShoppingBag, ShoppingCart, LoaderCircle } from "lucide-react";
import { addToCart } from "../../services/cartService";

const API_BASE_URL = import.meta.env.VITE_API_URL.replace(
  /\/api\/v1\/?$/,
  ""
);

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http")) return image;

  return `${API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const ProductRecommendation = ({ products = [] }) => {
  const navigate = useNavigate();

  const [addingProductId, setAddingProductId] = useState(null);
  const [actionMessage, setActionMessage] = useState("");

  const handleAddToCart = async (product) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const productId = product._id || product.id;

    if (!productId) {
      setActionMessage("Product ID is missing.");
      return;
    }

    try {
      setAddingProductId(productId);
      setActionMessage("");

      await addToCart(productId);

      setActionMessage(`${product.name} added to cart successfully.`);
    } catch (error) {
      setActionMessage(
        error.response?.data?.message || "Failed to add product to cart."
      );
    } finally {
      setAddingProductId(null);
    }
  };

  if (!products.length) return null;

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center gap-2">
        <ShoppingBag size={17} className="text-blue-400" />

        <h3 className="text-sm font-bold text-white">
          Recommended NEXCORE Products
        </h3>

        <span className="rounded-full bg-blue-600/15 px-2 py-0.5 text-xs text-blue-400">
          {products.length}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {products.map((product) => {
          const productId = product._id || product.id;
          const isAdding = addingProductId === productId;

          return (
            <div
              key={productId}
              className="overflow-hidden rounded-xl border border-[#263244] bg-[#111827] transition hover:border-blue-500/60"
            >
              <div className="flex h-36 items-center justify-center bg-[#080B12] p-3">
                {product.images?.[0] ? (
                  <img
                    src={getImageUrl(product.images[0])}
                    alt={product.name}
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                ) : (
                  <Package size={36} className="text-gray-600" />
                )}
              </div>

              <div className="space-y-2 p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-blue-400">
                  {product.category}
                </p>

                <h4 className="line-clamp-2 text-sm font-semibold text-white">
                  {product.name}
                </h4>

                <p className="text-xs text-gray-400">
                  {product.brand}
                </p>

                <div className="flex items-center justify-between gap-2">
                  <p className="text-base font-bold text-white">
                    ₹{product.price?.toLocaleString("en-IN")}
                  </p>

                  <span className="text-xs text-green-400">
                    {product.stock > 0
                      ? `${product.stock} in stock`
                      : "Out of stock"}
                  </span>
                </div>

                {product.specifications &&
                  Object.entries(product.specifications)
                    .slice(0, 3)
                    .map(([key, value]) => (
                      <div
                        key={key}
                        className="flex justify-between gap-2 border-t border-[#263244] pt-2 text-xs"
                      >
                        <span className="text-gray-500">{key}</span>
                        <span className="text-right text-gray-300">
                          {value}
                        </span>
                      </div>
                    ))}

                <button
                  onClick={() => handleAddToCart(product)}
                  disabled={product.stock <= 0 || isAdding}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isAdding ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={16} />
                      {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {actionMessage && (
        <p className="text-xs text-blue-400">
          {actionMessage}
        </p>
      )}
    </div>
  );
};

export default ProductRecommendation;
