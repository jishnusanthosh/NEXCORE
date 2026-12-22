
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL + "/addresses";

// Get Saved Addresses
export const getAddresses = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Add New Address
export const addAddress = async (address) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(
    `${API_URL}/add`,
    address,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Update Address
export const updateAddress = async (addressId, address) => {
  const token = localStorage.getItem("token");

  const response = await axios.put(
    `${API_URL}/update/${addressId}`,
    address,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Delete Address
export const deleteAddress = async (addressId) => {
  const token = localStorage.getItem("token");

  const response = await axios.delete(
    `${API_URL}/delete/${addressId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};
