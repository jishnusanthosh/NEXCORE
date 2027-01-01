
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Package,
  ShoppingCart,
  Heart,
  Tag,
} from "lucide-react";

import { addToCart } from "../services/cartService";

import {
  addToWishlist,
  getWishlist,
} from "../services/wishlistService";

import {
  showSuccess,
  showError,
} from "../services/toastService";

const API_URL = import.meta.env.VITE_API_URL;

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const serverURL = API_URL.replace(/\/api\/v1\/?$/, "");

  // Fetch Product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Product not found");
        }

        setProduct(data.product);
        setSelectedImage(data.product.images?.[0] || "");

        if (localStorage.getItem("token")) {
          const wishlistData = await getWishlist();

          const exists = wishlistData.wishlist.some(
            (item) => item._id === data.product._id
          );

          setIsWishlisted(exists);
        } else {
          setIsWishlisted(false);
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Image URL
  const getImageURL = (image) => {
    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `${serverURL}${image}`;
  };

  // Add to Cart
  const handleAddToCart = async () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    try {
      setAdding(true);

      await addToCart(product._id);

      showSuccess("Product added to cart successfully!");
    } catch (error) {
      showError(
        error.response?.data?.message || "Failed to add product to cart"
      );
    } finally {
      setAdding(false);
    }
  };

  // Add to Wishlist
  const handleAddToWishlist = async () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    if (isWishlisted || wishlistLoading) return;

    try {
      setWishlistLoading(true);

      await addToWishlist(product._id);

      setIsWishlisted(true);
    } catch (error) {
      console.error(
        "Failed to add product to Wishlist:",
        error.response?.data?.message || error.message
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark-950 text-gray-400">
        Loading product...
      </div>
    );
  }

  // Error State
  if (error || !product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-dark-950 text-white">
        <Package size={40} className="text-gray-500" />

        <p>{error || "Product not found"}</p>

        <Link
          to="/catalogue"
          className="text-blue-500 hover:text-blue-400"
        >
          Back to Catalogue
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-dark-950 px-4 py-10 text-forge-text">
      <div className="mx-auto max-w-7xl">

        {/* Back to Catalogue */}
        <Link
          to="/catalogue"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-blue-400"
        >
          <ArrowLeft size={17} />
          Back to Catalogue
        </Link>

        <div className="grid gap-10 lg:grid-cols-2">

          {/* Product Images */}
          <div>
            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-gray-800 bg-[#111827]">

              {selectedImage ? (
                <img
                  src={getImageURL(selectedImage)}
                  alt={product.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Package size={60} className="text-gray-600" />
              )}

              {/* Discount Badge */}
              {product.isDiscountActive && (
                <div className="absolute left-4 top-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white shadow-lg">
                  {product.discountPercentage}% OFF
                </div>
              )}
            </div>

            {/* Image Thumbnails */}
            {product.images?.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {product.images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    className={`aspect-square overflow-hidden rounded-lg border ${
                      selectedImage === image
                        ? "border-blue-500"
                        : "border-gray-800"
                    }`}
                  >
                    <img
                      src={getImageURL(image)}
                      alt={`${product.name} ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="space-y-6">

            {/* Product Name */}
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-500">
                {product.brand}
              </p>

              <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-3 text-sm text-gray-400">
                {product.category}
              </p>
            </div>

            {/* Price and Stock */}
            <div className="border-y border-gray-800 py-5">

              {product.isDiscountActive ? (
                <>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-3xl font-bold text-green-400">
                      ₹{Number(product.discountedPrice).toLocaleString("en-IN")}
                    </p>

                    <span className="rounded-md bg-red-500/10 px-3 py-1 text-sm font-bold text-red-400">
                      {product.discountPercentage}% OFF
                    </span>
                  </div>

                  <p className="mt-2 text-base text-gray-500 line-through">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </p>

                  {product.discountEvent && (
                    <div className="mt-4 flex items-center gap-2 text-sm font-medium text-yellow-400">
                      <Tag size={17} />
                      {product.discountEvent}
                    </div>
                  )}

                  <p className="mt-2 text-sm text-green-400">
                    You save ₹
                    {(
                      Number(product.price) -
                      Number(product.discountedPrice)
                    ).toLocaleString("en-IN")}
                  </p>
                </>
              ) : (
                <p className="text-3xl font-bold text-blue-400">
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </p>
              )}

              <p
                className={`mt-3 text-sm ${
                  product.stock > 0
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              >
                {product.stock > 0
                  ? `${product.stock} units available`
                  : "Out of stock"}
              </p>
            </div>

            {/* Description */}
            <div>
              <h2 className="mb-3 text-lg font-semibold text-white">
                Description
              </h2>

              <p className="whitespace-pre-line text-sm leading-7 text-gray-400">
                {product.description}
              </p>
            </div>

            {/* Specifications */}
            {product.specifications &&
              Object.entries(product.specifications).length > 0 && (
                <div>
                  <h2 className="mb-4 text-lg font-semibold text-white">
                    Specifications
                  </h2>

                  <div className="divide-y divide-gray-800 rounded-lg border border-gray-800">
                    {Object.entries(product.specifications).map(
                      ([key, value]) => (
                        <div
                          key={key}
                          className="flex justify-between gap-4 px-4 py-3 text-sm"
                        >
                          <span className="text-gray-400">
                            {key}
                          </span>

                          <span className="text-right text-gray-200">
                            {String(value)}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

            {/* Action Buttons */}
            <div className="flex gap-3">

              {/* Add to Cart */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock <= 0 || adding}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingCart size={19} />

                {adding
                  ? "Adding..."
                  : product.stock > 0
                    ? "Add to Cart"
                    : "Out of Stock"}
              </button>

              {/* Wishlist Heart */}
              <button
                type="button"
                onClick={handleAddToWishlist}
                disabled={wishlistLoading || isWishlisted}
                title={
                  isWishlisted
                    ? "Added to Wishlist"
                    : "Add to Wishlist"
                }
                className="flex items-center justify-center rounded-lg border border-gray-700 bg-[#111827] px-5 transition hover:border-red-500 disabled:cursor-default"
              >
                <Heart
                  size={22}
                  className={`transition-all duration-200 ${
                    isWishlisted
                      ? "fill-red-500 text-red-500"
                      : "text-gray-300 hover:fill-red-500 hover:text-red-500"
                  }`}
                />
              </button>

            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
