
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Package, Tag } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

const FeaturedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const serverURL = API_URL.replace(/\/api\/v1\/?$/, "");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_URL}/products/featured`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch products");
        }

        setProducts((data.products || []).slice(0, 8));
      } catch (error) {
        console.error("Featured products:", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const getImageURL = (image) => {
    if (!image) return "";

    return image.startsWith("http") ? image : `${serverURL}${image}`;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-500">
            Handpicked for you
          </p>

          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
            Featured Products
          </h2>

          <p className="text-sm text-gray-400 mt-2">
            Explore our selected gaming hardware.
          </p>
        </div>

        <Link
          to="/catalogue"
          className="hidden sm:inline-flex items-center gap-2 text-sm text-blue-500 hover:text-blue-400"
        >
          View All <ArrowRight size={17} />
        </Link>
      </div>

      {loading ? (
        <p className="py-12 text-center text-gray-400">
          Loading products...
        </p>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-gray-800 bg-[#111827] py-12 text-center">
          <Package className="mx-auto mb-3 text-gray-500" size={32} />

          <p className="text-gray-300">
            No featured products available.
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Select Featured Product when adding a product in Admin.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <Link
              to={`/product/${product._id}`}
              key={product._id}
              className="group overflow-hidden rounded-xl border border-gray-800 bg-[#111827] transition-all duration-300 hover:border-blue-500/60"
            >
              <div className="relative aspect-square overflow-hidden bg-[#080B12]">
                {product.images?.[0] ? (
                  <img
                    src={getImageURL(product.images[0])}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Package size={40} className="text-gray-600" />
                  </div>
                )}

                <span className="absolute left-3 top-3 rounded bg-blue-500/15 px-2 py-1 text-[10px] font-bold uppercase text-blue-400">
                  Featured
                </span>

                {product.isDiscountActive && (
                  <span className="absolute right-3 top-3 flex items-center gap-1 rounded bg-red-500 px-2 py-1 text-[10px] font-bold text-white shadow-lg">
                    <Tag size={11} />
                    {product.discountPercentage}% OFF
                  </span>
                )}
              </div>

              <div className="p-4">
                <p className="text-xs text-gray-500">
                  {product.brand}
                </p>

                <h3 className="mt-2 line-clamp-2 min-h-10 text-sm font-semibold text-white group-hover:text-blue-400">
                  {product.name}
                </h3>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <div>
                    {product.isDiscountActive ? (
                      <>
                        <p className="text-lg font-bold text-green-400">
                          ₹{Number(product.discountedPrice).toLocaleString("en-IN")}
                        </p>

                        <p className="text-xs text-gray-500 line-through">
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </p>
                      </>
                    ) : (
                      <p className="font-bold text-blue-400">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </p>
                    )}
                  </div>

                  <ArrowRight
                    size={17}
                    className="shrink-0 text-gray-500 transition-transform group-hover:translate-x-1 group-hover:text-blue-400"
                  />
                </div>

                {product.isDiscountActive && (
                  <p className="mt-2 text-xs font-medium text-green-400">
                    {product.discountEvent || "Special Offer"}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      <Link
        to="/catalogue"
        className="mt-6 inline-flex items-center gap-2 text-sm text-blue-500 hover:text-blue-400 sm:hidden"
      >
        View All Products <ArrowRight size={17} />
      </Link>
    </section>
  );
};

export default FeaturedProducts;
