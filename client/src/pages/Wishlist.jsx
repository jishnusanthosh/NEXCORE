
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Package } from "lucide-react";

import {
  getWishlist,
  removeFromWishlist,
} from "../services/wishlistService";

import { addToCart } from "../services/cartService";

const API_URL = import.meta.env.VITE_API_URL;

const Wishlist = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [removingId, setRemovingId] = useState("");
  const [addingId, setAddingId] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const serverURL = API_URL.replace(/\/api\/v1\/?$/, "");

  // Get Product Image URL
  const getImageURL = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    if (image.startsWith("/")) {
      return `${serverURL}${image}`;
    }

    return `${serverURL}/uploads/${image}`;
  };

  // Fetch Wishlist Products
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true);

        const response = await getWishlist();

        setProducts(response.wishlist || []);
      } catch (error) {
        setError(
          error.response?.data?.message || "Failed to load wishlist"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  // Remove Product from Wishlist
  const handleRemove = async (productId) => {
    try {
      setRemovingId(productId);
      setActionMessage("");

      await removeFromWishlist(productId);

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product._id !== productId)
      );
    } catch (error) {
      setActionMessage(
        error.response?.data?.message || "Failed to remove product"
      );
    } finally {
      setRemovingId("");
    }
  };

  // Add Product to Cart
  const handleAddToCart = async (product) => {
    try {
      setAddingId(product._id);
      setActionMessage("");

      await addToCart(product._id);

      setActionMessage(`${product.name} added to cart successfully`);
    } catch (error) {
      setActionMessage(
        error.response?.data?.message || "Failed to add product to cart"
      );
    } finally {
      setAddingId("");
    }
  };

  return (
    <div className="min-h-screen bg-[#080B12] px-4 py-10 text-white">
      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            My Wishlist
          </h1>

          <p className="mt-2 text-gray-400">
            Your favourite products, all in one place.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <p className="py-10 text-center text-gray-400">
            Loading your wishlist...
          </p>
        )}

        {/* Error */}
        {!loading && error && (
          <p className="py-10 text-center text-red-500">
            {error}
          </p>
        )}

        {/* Action Message */}
        {!loading && actionMessage && (
          <p className="mb-6 text-center text-sm text-gray-300">
            {actionMessage}
          </p>
        )}

        {/* Empty Wishlist */}
        {!loading && !error && products.length === 0 && (
          <div className="py-20 text-center">
            <Heart
              size={48}
              className="mx-auto mb-4 text-gray-600"
            />

            <h2 className="mb-2 text-xl font-semibold">
              Your wishlist is empty
            </h2>

            <p className="mb-6 text-gray-400">
              Start adding your favourite products!
            </p>

            <Link
              to="/catalogue"
              className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Explore Products
            </Link>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {products.map((product) => (
              <div
                key={product._id}
                className="group overflow-hidden rounded-xl border border-gray-800 bg-[#111827] transition hover:-translate-y-1 hover:border-blue-500/60"
              >
                {/* Product Image */}
                <div className="relative flex h-52 items-center justify-center overflow-hidden bg-[#0D1420]">

                  <Link
                    to={`/product/${product._id}`}
                    className="flex h-full w-full items-center justify-center"
                  >
                    {product.images?.[0] ? (
                      <img
                        src={getImageURL(product.images[0])}
                        alt={product.name}
                        className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <Package
                        size={48}
                        className="text-gray-600"
                      />
                    )}
                  </Link>

                  {/* Remove Wishlist Heart */}
                  <button
                    type="button"
                    onClick={() => handleRemove(product._id)}
                    disabled={removingId === product._id}
                    title="Remove from Wishlist"
                    className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-gray-700 bg-[#111827]/90 transition hover:border-red-500 disabled:opacity-50"
                  >
                    <Heart
                      size={20}
                      className="fill-red-500 text-red-500"
                    />
                  </button>
                </div>

                {/* Product Details */}
                <div className="p-4">

                  <p className="mb-1 text-sm text-blue-400">
                    {product.category}
                  </p>

                  <Link to={`/product/${product._id}`}>
                    <h2 className="mb-3 text-lg font-semibold text-white transition hover:text-blue-400">
                      {product.name}
                    </h2>
                  </Link>

                  <p className="text-xl font-bold text-blue-400">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </p>

                  {/* Stock Status */}
                  <p
                    className={`mt-2 text-sm ${
                      product.stock > 0
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {product.stock > 0
                      ? `${product.stock} units available`
                      : "Out of stock"}
                  </p>

                  {/* Add to Cart Button */}
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product)}
                    disabled={
                      product.stock <= 0 ||
                      addingId === product._id
                    }
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingCart size={18} />

                    {addingId === product._id
                      ? "Adding..."
                      : product.stock > 0
                        ? "Add to Cart"
                        : "Out of Stock"}
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
};

export default Wishlist;
