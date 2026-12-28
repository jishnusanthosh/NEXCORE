
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL + "/profile";

// Get logged-in user's profile
export const getMyProfile = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Update logged-in user's profile
export const updateMyProfile = async (name) => {
  const token = localStorage.getItem("token");

  const response = await axios.put(
    API_URL,
    { name },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Get logged-in user's wallet
export const getMyWallet = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${API_URL}/wallet`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
