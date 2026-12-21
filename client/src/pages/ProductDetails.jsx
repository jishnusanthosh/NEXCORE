
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Package, ShoppingCart } from "lucide-react";
import { addToCart } from "../services/cartService";

const API_URL = import.meta.env.VITE_API_URL;

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  const serverURL = API_URL.replace(/\/api\/v1\/?$/, "");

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
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const getImageURL = (image) => {
    if (!image) return "";

    return image.startsWith("http") ? image : `${serverURL}${image}`;
  };

  // Add to Cart
  const handleAddToCart = async () => {
    if (!localStorage.getItem("token")) {
      alert("Please login to add products to cart");
      return;
    }

    try {
      setAdding(true);

      await addToCart(product._id);

      alert("Product added to cart successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add product");
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center text-gray-400">
        Loading product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center gap-4 text-white">
        <Package size={40} className="text-gray-500" />
        <p>{error || "Product not found"}</p>
        <Link to="/catalogue" className="text-blue-500 hover:text-blue-400">
          Back to Catalogue
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-dark-950 px-4 py-10 text-forge-text">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/catalogue"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-blue-400"
        >
          <ArrowLeft size={17} />
          Back to Catalogue
        </Link>

        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-gray-800 bg-[#111827]">
              {selectedImage ? (
                <img
                  src={getImageURL(selectedImage)}
                  alt={product.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Package size={60} className="text-gray-600" />
              )}
            </div>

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

          <div className="space-y-6">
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

            <div className="border-y border-gray-800 py-5">
              <p className="text-3xl font-bold text-blue-400">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>

              <p
                className={`mt-3 text-sm ${
                  product.stock > 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {product.stock > 0
                  ? `${product.stock} units available`
                  : "Out of stock"}
              </p>
            </div>

            <div>
              <h2 className="mb-3 text-lg font-semibold text-white">
                Description
              </h2>

              <p className="whitespace-pre-line text-sm leading-7 text-gray-400">
                {product.description}
              </p>
            </div>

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
                          <span className="text-gray-400">{key}</span>
                          <span className="text-right text-gray-200">
                            {String(value)}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock <= 0 || adding}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart size={19} />
              {adding
                ? "Adding..."
                : product.stock > 0
                  ? "Add to Cart"
                  : "Out of Stock"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
