
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL + "/orders";

// Create Order
export const createOrder = async (addressId) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(
    `${API_URL}/create`,
    { addressId },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};
