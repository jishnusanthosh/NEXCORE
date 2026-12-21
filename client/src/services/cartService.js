
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL + "/cart";

// Notify Navbar when cart changes
const updateCartCount = () => {
  window.dispatchEvent(new Event("cartUpdated"));
};

// Get Cart
export const getCart = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Add to Cart
export const addToCart = async (productId) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(
    `${API_URL}/add`,
    { productId },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  updateCartCount();

  return response.data;
};

// Update Cart
export const updateCart = async (productId, quantity) => {
  const token = localStorage.getItem("token");

  const response = await axios.put(
    `${API_URL}/update/${productId}`,
    { quantity },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  updateCartCount();

  return response.data;
};

// Remove from Cart
export const removeFromCart = async (productId) => {
  const token = localStorage.getItem("token");

  const response = await axios.delete(
    `${API_URL}/remove/${productId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  updateCartCount();

  return response.data;
};

// Clear Cart
export const clearCart = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.delete(`${API_URL}/clear`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  updateCartCount();

  return response.data;
};
