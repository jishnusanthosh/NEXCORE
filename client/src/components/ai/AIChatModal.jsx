
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";

import ChatHeader from "./ChatHeader";
import ChatHistory from "./ChatHistory";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import ProductRecommendation from "./ProductRecommendation";

import {
  createChat,
  getChats,
  getChatById,
  sendMessage,
  deleteChat,
} from "../../services/aiService";

const AIChatModal = ({ onClose }) => {
  const navigate = useNavigate();

  const [isAuthenticated] = useState(
    Boolean(localStorage.getItem("token"))
  );

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(false);
 const [historyLoading, setHistoryLoading] = useState(
  () => Boolean(localStorage.getItem("token"))
);
  const [error, setError] = useState("");

  // LOAD PREVIOUS CONVERSATIONS
useEffect(() => {
  if (!isAuthenticated) return;

  let cancelled = false;

  const loadChats = async () => {
    try {
      const data = await getChats();

      if (cancelled) return;

      setChats(data.chats);

      if (data.chats.length > 0) {
        const latestChat = data.chats[0];
        const result = await getChatById(latestChat._id);

        if (cancelled) return;

        setActiveChatId(result.chat._id);
        setMessages(result.chat.messages || []);
      } else {
        const result = await createChat();

        if (cancelled) return;

        setChats([result.chat]);
        setActiveChatId(result.chat._id);
        setMessages([]);
      }
    } catch (err) {
      if (!cancelled) {
        setError(err.message);
      }
    } finally {
      if (!cancelled) {
        setHistoryLoading(false);
      }
    }
  };

  loadChats();

  return () => {
    cancelled = true;
  };
}, [isAuthenticated]);

  // CREATE NEW CHAT
  const handleNewChat = async () => {
    try {
      setError("");
      setProducts([]);

      const result = await createChat();

      setChats((previous) => [result.chat, ...previous]);
      setActiveChatId(result.chat._id);
      setMessages([]);
    } catch (err) {
      setError(err.message);
    }
  };

  // OPEN EXISTING CHAT
  const handleSelectChat = async (chatId) => {
    try {
      setError("");
      setProducts([]);
      setHistoryLoading(true);

      const result = await getChatById(chatId);

      setActiveChatId(result.chat._id);
      setMessages(result.chat.messages || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  // SEND MESSAGE
  const handleSendMessage = async (message) => {
    if (!activeChatId || loading) return;

    const previousMessages = messages;

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: message,
        createdAt: new Date(),
      },
    ]);

    setError("");
    setLoading(true);
    setProducts([]);

    try {
      const result = await sendMessage(activeChatId, message);

      setMessages(result.chat.messages || []);
      setProducts(result.products || []);

      setChats((previous) => [
        result.chat,
        ...previous.filter((chat) => chat._id !== result.chat._id),
      ]);
    } catch (err) {
      setMessages(previousMessages);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // DELETE CHAT
  const handleDeleteChat = async (chatId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) return;

    try {
      await deleteChat(chatId);

      const remainingChats = chats.filter(
        (chat) => chat._id !== chatId
      );

      setChats(remainingChats);

      if (activeChatId === chatId) {
        setMessages([]);
        setProducts([]);
        setActiveChatId(null);

        if (remainingChats.length > 0) {
          await handleSelectChat(remainingChats[0]._id);
        } else {
          await handleNewChat();
        }
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // CLOSE MODAL USING ESCAPE
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex h-[90vh] max-h-[800px] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#263244] bg-[#080B12] shadow-2xl">
        <ChatHeader
          onClose={onClose}
          onNewChat={
            isAuthenticated
              ? handleNewChat
              : () => navigate("/login")
          }
        />

        {!isAuthenticated ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <LogIn size={42} className="mb-4 text-blue-400" />

            <h3 className="text-xl font-bold text-white">
              Login Required
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-400">
              Please login to chat with NEXCORE AI and receive
              personalized product recommendations.
            </p>

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate("/login");
              }}
              className="mt-6 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Login to Continue
            </button>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1">
            <div className="hidden md:flex">
              <ChatHistory
                chats={chats}
                activeChatId={activeChatId}
                onSelectChat={handleSelectChat}
                onNewChat={handleNewChat}
                onDeleteChat={handleDeleteChat}
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
              {error && (
                <div className="mx-4 mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              {historyLoading ? (
                <div className="flex flex-1 items-center justify-center text-sm text-gray-400">
                  Loading conversations...
                </div>
              ) : (
                <>
                  <ChatMessages
                    messages={messages}
                    loading={loading}
                  />

                  {products.length > 0 && (
                    <div className="max-h-64 overflow-y-auto px-5 pb-3">
                      <ProductRecommendation products={products} />
                    </div>
                  )}
                </>
              )}

              <ChatInput
                onSend={handleSendMessage}
                loading={loading || historyLoading}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIChatModal;
