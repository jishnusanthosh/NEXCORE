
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
      requestUrl.includes("/auth/register") ||
      requestUrl.includes("/auth/verify-email") ||
      requestUrl.includes("/auth/resend-otp");

    const backendMessage =
      responseData?.message ||
      responseData?.error ||
      "";

    const isBlocked =
      responseData?.blocked === true ||
      responseData?.isBlocked === true ||
      responseData?.code === "USER_BLOCKED" ||
      backendMessage.toLowerCase().includes("blocked");

    // FORCE LOGOUT WHEN ADMIN BLOCKS CUSTOMER
    if (
      status === 403 &&
      isBlocked &&
      localStorage.getItem("token") &&
      !isAuthRequest
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      showError(
        backendMessage ||
          "Your account has been blocked. Please contact support."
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

      showError("Your session has expired. Please login again.");

      window.dispatchEvent(new Event("authExpired"));

      return Promise.reject(error);
    }

    // HANDLE OTHER API ERRORS
    const errorMessage =
      backendMessage ||
      error.message ||
      "Something went wrong. Please try again.";

    showError(errorMessage);

    return Promise.reject(error);
  }
);

export default API;
