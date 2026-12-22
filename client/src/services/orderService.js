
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

// Get My Orders
export const getMyOrders = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${API_URL}/my-orders`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};
