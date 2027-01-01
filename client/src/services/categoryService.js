
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const getAdminConfig = () => {
  const token = localStorage.getItem("adminToken");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// GET PUBLIC CATEGORIES (CUSTOMER)
export const getPublicCategories = async () => {
  const response = await axios.get(
    `${API_URL}/products/categories`
  );

  return response.data;
};

// GET ALL CATEGORIES (ADMIN)
export const getCategories = async () => {
  const response = await axios.get(
    `${API_URL}/admin/categories`,
    getAdminConfig()
  );

  return response.data;
};

// ADD CATEGORY
export const addCategory = async (name) => {
  const response = await axios.post(
    `${API_URL}/admin/categories`,
    { name },
    getAdminConfig()
  );

  return response.data;
};

// UPDATE CATEGORY
export const updateCategory = async (id, name) => {
  const response = await axios.put(
    `${API_URL}/admin/categories/${id}`,
    { name },
    getAdminConfig()
  );

  return response.data;
};

// DELETE CATEGORY
export const deleteCategory = async (id) => {
  const response = await axios.delete(
    `${API_URL}/admin/categories/${id}`,
    getAdminConfig()
  );

  return response.data;
};
