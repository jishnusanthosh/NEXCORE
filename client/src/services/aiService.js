
const API_URL = `${import.meta.env.VITE_API_URL}/ai/chats`;

const getToken = () => localStorage.getItem("token");

const request = async (endpoint, options = {}) => {
  const token = getToken();

  if (!token) {
    throw new Error("Please login to use the AI Assistant");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// CREATE CONVERSATION
export const createChat = () => {
  return request("", {
    method: "POST",
  });
};

// GET ALL CONVERSATIONS
export const getChats = () => {
  return request("");
};

// GET SINGLE CONVERSATION
export const getChatById = (chatId) => {
  return request(`/${chatId}`);
};

// SEND MESSAGE
export const sendMessage = (chatId, message) => {
  return request(`/${chatId}/messages`, {
    method: "POST",
    body: JSON.stringify({ message }),
  });
};

// DELETE CONVERSATION
export const deleteChat = (chatId) => {
  return request(`/${chatId}`, {
    method: "DELETE",
  });
};
