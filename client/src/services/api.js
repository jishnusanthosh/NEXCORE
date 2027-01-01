
import axios from "axios";
import { showError } from "./toastService";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach customer token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle API errors globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";
    const responseData = error.response?.data;

    const isAuthRequest =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register");

    // HANDLE BLOCKED CUSTOMER WITH AN ACTIVE SESSION
    if (
      status === 403 &&
      responseData?.blocked === true &&
      localStorage.getItem("token") &&
      !isAuthRequest
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      sessionStorage.setItem(
        "authMessage",
        responseData.message ||
          "Your account has been blocked. Please contact our support team for assistance."
      );

      window.dispatchEvent(new Event("authExpired"));

      return Promise.reject(error);
    }

    // HANDLE EXPIRED CUSTOMER SESSION
    if (
      status === 401 &&
      localStorage.getItem("token") &&
      !isAuthRequest
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.dispatchEvent(new Event("authExpired"));

      showError("Your session has expired. Please login again.");

      return Promise.reject(error);
    }

    // GET BACKEND ERROR MESSAGE
    const errorMessage =
      responseData?.message ||
      responseData?.error ||
      error.message ||
      "Something went wrong. Please try again.";

    showError(errorMessage);

    return Promise.reject(error);
  }
);

export default API;
