
import { Package, ShoppingBag } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL.replace(/\/api\/v1\/?$/, "");

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http")) return image;

  return `${API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const ProductRecommendation = ({ products = [] }) => {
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
        {products.map((product) => (
          <div
            key={product.id}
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
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductRecommendation;
