
import API from "./api";

// Get logged-in user's profile
export const getMyProfile = async () => {
  const response = await API.get("/profile");
  return response.data;
};

// Update logged-in user's profile
export const updateMyProfile = async (name) => {
  const response = await API.put("/profile", { name });
  return response.data;
};

// Get logged-in user's wallet
export const getMyWallet = async () => {
  const response = await API.get("/profile/wallet");
  return response.data;
};
