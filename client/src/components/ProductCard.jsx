
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Eye, Heart } from "lucide-react";

import { addToWishlist } from "../services/wishlistService";
import { showSuccess, showError } from "../services/toastService";

function ProductCard({ product, onAddToCart }) {
  const navigate = useNavigate();

  const [wishlistLoading, setWishlistLoading] = useState(false);

  const {
    _id,
    name,
    brand,
    price,
    image,
    stock,
  } = product;

  const isOutOfStock = stock <= 0;

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

  // Add Product to Wishlist
  const handleAddToWishlist = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setWishlistLoading(true);

      const response = await addToWishlist(_id);

      showSuccess(response.message || "Product added to wishlist");
    } catch (error) {
      showError(
        error.response?.data?.message || "Failed to add product to wishlist"
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  return (
    <div className="group overflow-hidden rounded-xl border border-[#263244] bg-[#111827] transition-all duration-300 hover:border-blue-500/60 hover:-translate-y-1">

      {/* Product Image */}
      <div className="relative">

        <Link
          to={`/product/${_id}`}
          className="relative block h-56 overflow-hidden bg-[#080B12]"
        >
          <img
            src={image}
            alt={name}
            className="h-full w-full object-contain p-5 transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />

          {/* Stock Status */}
          <span
            className={`absolute left-3 top-3 rounded-md px-3 py-1 text-xs font-semibold ${
              isOutOfStock
                ? "bg-red-500/10 text-red-400 border border-red-500/20"
                : "bg-green-500/10 text-green-400 border border-green-500/20"
            }`}
          >
            {isOutOfStock ? "Out of Stock" : "In Stock"}
          </span>

          {/* View Product */}
          <div className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 text-white opacity-0 transition-all duration-300 group-hover:opacity-100">
            <Eye size={18} />
          </div>
        </Link>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleAddToWishlist}
          disabled={wishlistLoading}
          title="Add to Wishlist"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-gray-700 bg-[#111827]/90 text-gray-300 transition-all duration-300 hover:border-red-500 hover:bg-red-500 hover:text-white disabled:opacity-50"
        >
          <Heart
            size={19}
            className={wishlistLoading ? "animate-pulse" : ""}
          />
        </button>

      </div>

      {/* Product Information */}
      <div className="p-4">

        <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
          {brand}
        </p>

        <Link to={`/product/${_id}`}>
          <h3 className="mt-2 min-h-12 text-base font-semibold text-white line-clamp-2 transition-colors hover:text-blue-400">
            {name}
          </h3>
        </Link>

        {/* Price */}
        <div className="mt-3">
          <p className="text-xl font-bold text-white">
            {formattedPrice}
          </p>
        </div>

        {/* Add to Cart */}
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => onAddToCart(product)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-500 px-4 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-700 disabled:text-gray-400"
        >
          <ShoppingCart size={17} />
          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
        </button>

      </div>
    </div>
  );
}

export default ProductCard;
