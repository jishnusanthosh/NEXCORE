
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL + "/wishlist";


export const getWishlist = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const addToWishlist = async (productId) => {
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

  return response.data;
};

export const removeFromWishlist = async (productId) => {
  const token = localStorage.getItem("token");

  const response = await axios.delete(
    `${API_URL}/remove/${productId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};
