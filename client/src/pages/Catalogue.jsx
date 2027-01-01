
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import {
  Package,
  ArrowUpRight,
  Search,
  SlidersHorizontal,
  X,
  Heart,
  Tag,
} from "lucide-react";

import { addToWishlist } from "../services/wishlistService";
import { getPublicCategories } from "../services/categoryService";
import { showSuccess, showError } from "../services/toastService";

const API_URL = import.meta.env.VITE_API_URL;
const PRODUCTS_PER_PAGE = 12;

const Catalogue = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["All Products"]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [wishlistLoading, setWishlistLoading] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory =
    searchParams.get("category") || "All Products";

  const serverURL = API_URL.replace(/\/api\/v1\/?$/, "");

  // FETCH PUBLIC CATEGORIES
  useEffect(() => {
    let cancelled = false;

    getPublicCategories()
      .then((data) => {
        if (!cancelled) {
          const categoryNames = (data.categories || []).map(
            (category) => category.name
          );

          setCategories(["All Products", ...categoryNames]);
        }
      })
      .catch((error) => {
        console.error("FETCH CATEGORIES ERROR:", error);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // FETCH PRODUCTS
  useEffect(() => {
    let cancelled = false;

    const query =
      selectedCategory === "All Products"
        ? ""
        : `?category=${encodeURIComponent(selectedCategory)}`;

    fetch(`${API_URL}/products${query}`)
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch products");
        }

        return data;
      })
      .then((data) => {
        if (!cancelled) {
          setProducts(data.products || []);
          setError("");
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setError(error.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCategory]);

  // CHANGE CATEGORY
  const handleCategoryChange = (category) => {
    setCurrentPage(1);

    if (category === "All Products") {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  // GET ACTUAL SELLING PRICE
  const getSellingPrice = (product) => {
    return product.isDiscountActive
      ? Number(product.discountedPrice)
      : Number(product.price);
  };

  // FILTER AND SORT PRODUCTS
  const filteredProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();
    const minimum = minPrice === "" ? null : Number(minPrice);
    const maximum = maxPrice === "" ? null : Number(maxPrice);

    return products
      .filter((product) => {
        const matchesSearch =
          product.name.toLowerCase().includes(searchText) ||
          product.brand.toLowerCase().includes(searchText);

        const sellingPrice = getSellingPrice(product);

        const matchesMin =
          minimum === null || sellingPrice >= minimum;

        const matchesMax =
          maximum === null || sellingPrice <= maximum;

        return matchesSearch && matchesMin && matchesMax;
      })
      .sort((a, b) => {
        if (sort === "low") {
          return getSellingPrice(a) - getSellingPrice(b);
        }

        if (sort === "high") {
          return getSellingPrice(b) - getSellingPrice(a);
        }

        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [products, search, sort, minPrice, maxPrice]);

  // PAGINATION
  const totalPages = Math.ceil(
    filteredProducts.length / PRODUCTS_PER_PAGE
  );

  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;

  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + PRODUCTS_PER_PAGE
  );

  // IMAGE URL
  const getImageURL = (image) => {
    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `${serverURL}${image}`;
  };

  // CLEAR ALL FILTERS
  const clearFilters = () => {
    setSearch("");
    setSort("newest");
    setMinPrice("");
    setMaxPrice("");
    setCurrentPage(1);
    setSearchParams({});
  };

  // ADD PRODUCT TO WISHLIST
  const handleAddToWishlist = async (productId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setWishlistLoading(productId);

      const response = await addToWishlist(productId);

      showSuccess(response.message || "Product added to wishlist");
    } catch (error) {
      showError(
        error.response?.data?.message ||
          "Failed to add product to wishlist"
      );
    } finally {
      setWishlistLoading("");
    }
  };

  return (
    <section className="min-h-screen bg-[#080B12] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* PAGE HEADING */}
        <div className="mb-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-blue-500">
            NEXCORE Store
          </p>

          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            Explore Our Products
          </h1>

          <p className="mt-3 text-gray-400">
            Discover PC components, gaming laptops and accessories
            for your ultimate gaming setup.
          </p>
        </div>

        {/* CATEGORIES */}
        <div className="mb-10">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Shop by Category
          </h2>

          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleCategoryChange(category)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                  selectedCategory === category
                    ? "border-blue-500 bg-blue-500 text-white"
                    : "border-[#263244] bg-[#111827] text-gray-300 hover:border-blue-500 hover:text-white"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* SEARCH AND SORT */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search products or brands..."
              className="w-full rounded-xl border border-[#263244] bg-[#111827] py-3 pl-12 pr-4 text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
            />
          </div>

          {/* SORTING */}
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-xl border border-[#263244] bg-[#111827] px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="newest">Newest First</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>

        {/* PRICE FILTERS */}
        <div className="mb-10 rounded-xl border border-[#263244] bg-[#111827] p-5">
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-blue-400" />

            <h2 className="font-semibold text-white">
              Filter by Price
            </h2>
          </div>

          <p className="mb-4 text-xs text-gray-500">
            Price filters use the discounted price when an offer is active.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Minimum price (₹)"
              className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 text-white outline-none focus:border-blue-500 sm:max-w-xs"
            />

            <span className="text-gray-500">to</span>

            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Maximum price (₹)"
              className="w-full rounded-lg border border-[#263244] bg-[#080B12] px-4 py-3 text-white outline-none focus:border-blue-500 sm:max-w-xs"
            />

            <button
              onClick={clearFilters}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#263244] px-4 py-3 text-sm text-gray-300 transition hover:border-red-500 hover:text-red-400"
            >
              <X size={16} />
              Clear Filters
            </button>
          </div>
        </div>

        {/* PRODUCT HEADING */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">
              {selectedCategory}
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              {filteredProducts.length} products found
            </p>
          </div>

          <span className="text-sm text-gray-400">
            Showing{" "}
            {filteredProducts.length === 0 ? 0 : startIndex + 1}
            {"–"}
            {Math.min(
              startIndex + PRODUCTS_PER_PAGE,
              filteredProducts.length
            )}{" "}
            of {filteredProducts.length}
          </span>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="py-20 text-center text-gray-400">
            Loading products...
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-400">
            {error}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="rounded-xl border border-[#263244] bg-[#111827] py-20 text-center">
            <Package
              className="mx-auto mb-4 text-gray-500"
              size={40}
            />

            <h3 className="text-xl font-semibold text-white">
              No Products Found
            </h3>

            <p className="mt-2 text-gray-400">
              Try changing your search or filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* PRODUCT GRID */}
        {!loading && !error && currentProducts.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {currentProducts.map((product) => (
                <div
                  key={product._id}
                  className="group overflow-hidden rounded-2xl border border-[#263244] bg-[#111827] transition hover:-translate-y-1 hover:border-blue-500/70"
                >
                  {/* PRODUCT IMAGE */}
                  <div className="relative flex h-56 items-center justify-center overflow-hidden bg-[#0D1420]">
                    <Link
                      to={`/product/${product._id}`}
                      className="flex h-full w-full items-center justify-center"
                    >
                      {product.images?.[0] ? (
                        <img
                          src={getImageURL(product.images[0])}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <Package
                          size={48}
                          className="text-gray-600"
                        />
                      )}
                    </Link>

                    {/* DISCOUNT BADGE */}
                    {product.isDiscountActive && (
                      <span className="absolute left-3 top-3 flex items-center gap-1 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg">
                        <Tag size={13} />
                        {product.discountPercentage}% OFF
                      </span>
                    )}

                    {/* WISHLIST BUTTON */}
                    <button
                      type="button"
                      onClick={() => handleAddToWishlist(product._id)}
                      disabled={wishlistLoading === product._id}
                      title="Add to Wishlist"
                      className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-gray-700 bg-[#111827]/90 text-gray-300 shadow-lg transition hover:border-red-500 hover:bg-red-500 hover:text-white disabled:opacity-50"
                    >
                      <Heart
                        size={19}
                        className={
                          wishlistLoading === product._id
                            ? "animate-pulse"
                            : ""
                        }
                      />
                    </button>
                  </div>

                  {/* PRODUCT INFORMATION */}
                  <Link
                    to={`/product/${product._id}`}
                    className="block p-5"
                  >
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
                      {product.brand} · {product.category}
                    </p>

                    <h3 className="min-h-12 text-lg font-semibold text-white transition group-hover:text-blue-400">
                      {product.name}
                    </h3>

                    {/* PRODUCT PRICE */}
                    <div className="mt-4">
                      {product.isDiscountActive ? (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xl font-bold text-green-400">
                              ₹
                              {Number(
                                product.discountedPrice
                              ).toLocaleString("en-IN")}
                            </span>

                            <span className="text-sm text-gray-500 line-through">
                              ₹
                              {Number(product.price).toLocaleString(
                                "en-IN"
                              )}
                            </span>
                          </div>

                          <p className="mt-1 text-xs font-medium text-green-400">
                            {product.discountEvent || "Special Offer"}
                          </p>
                        </>
                      ) : (
                        <span className="text-xl font-bold text-white">
                          ₹
                          {Number(product.price).toLocaleString(
                            "en-IN"
                          )}
                        </span>
                      )}
                    </div>

                    {/* STOCK */}
                    <p
                      className={`mt-3 text-sm ${
                        product.stock > 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {product.stock > 0
                        ? `${product.stock} in stock`
                        : "Out of stock"}
                    </p>

                    <div className="mt-4 flex items-center justify-end">
                      <ArrowUpRight
                        size={20}
                        className="text-blue-400 transition group-hover:translate-x-1 group-hover:-translate-y-1"
                      />
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                  className="rounded-lg border border-[#263244] px-4 py-2 text-sm text-white transition hover:border-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`h-10 w-10 rounded-lg border text-sm transition ${
                      currentPage === page
                        ? "border-blue-500 bg-blue-500 text-white"
                        : "border-[#263244] text-gray-300 hover:border-blue-500"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() =>
                    setCurrentPage((prev) =>
                      Math.min(totalPages, prev + 1)
                    )
                  }
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-[#263244] px-4 py-2 text-sm text-white transition hover:border-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default Catalogue;
