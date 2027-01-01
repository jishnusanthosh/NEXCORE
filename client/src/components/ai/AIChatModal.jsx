
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, AlertTriangle } from "lucide-react";

import ChatHeader from "./ChatHeader";
import ChatHistory from "./ChatHistory";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";

import {
  createChat,
  getChats,
  getChatById,
  sendMessage,
  deleteChat,
} from "../../services/aiService";

import {
  showSuccess,
  showError,
} from "../../services/toastService";

const AIChatModal = ({ onClose }) => {
  const navigate = useNavigate();

  const [isAuthenticated] = useState(
    Boolean(localStorage.getItem("token"))
  );

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);

  const [loading, setLoading] = useState(false);

  const [historyLoading, setHistoryLoading] = useState(
    () => Boolean(localStorage.getItem("token"))
  );

  const [error, setError] = useState("");
  const [confirmChatId, setConfirmChatId] = useState(null);
  const [deleting, setDeleting] = useState(false);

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

      const result = await createChat();

      setChats((previous) => [
        result.chat,
        ...previous,
      ]);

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

    try {
      const result = await sendMessage(activeChatId, message);

      setMessages(result.chat.messages || []);

      setChats((previous) => [
        result.chat,
        ...previous.filter(
          (chat) => chat._id !== result.chat._id
        ),
      ]);
    } catch (err) {
      setMessages(previousMessages);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // OPEN DELETE CONFIRMATION
  const handleDeleteChat = (chatId) => {
    setConfirmChatId(chatId);
  };

  // CONFIRM DELETE CHAT
  const confirmDeleteChat = async () => {
    if (!confirmChatId || deleting) return;

    const chatId = confirmChatId;

    try {
      setDeleting(true);

      await deleteChat(chatId);

      const remainingChats = chats.filter(
        (chat) => chat._id !== chatId
      );

      setChats(remainingChats);
      setConfirmChatId(null);

      showSuccess("Conversation deleted successfully.");

      if (activeChatId === chatId) {
        setMessages([]);
        setActiveChatId(null);

        if (remainingChats.length > 0) {
          await handleSelectChat(remainingChats[0]._id);
        } else {
          await handleNewChat();
        }
      }
    } catch (err) {
      showError(
        err.response?.data?.message ||
        err.message ||
        "Failed to delete conversation."
      );
    } finally {
      setDeleting(false);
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
        if (event.target === event.currentTarget) {
          onClose();
        }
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
                <ChatMessages
                  messages={messages}
                  loading={loading}
                />
              )}

              <ChatInput
                onSend={handleSendMessage}
                loading={loading || historyLoading}
              />
            </div>
          </div>
        )}
      </div>

      {/* CUSTOM DELETE CONFIRMATION */}
      {confirmChatId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-xl border border-[#263244] bg-[#111827] p-6 shadow-2xl">

            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-full bg-red-500/10 p-3 text-red-400">
                <AlertTriangle size={23} />
              </div>

              <h3 className="text-lg font-semibold text-white">
                Delete Conversation?
              </h3>
            </div>

            <p className="mb-6 text-sm leading-6 text-gray-400">
              Are you sure you want to permanently delete this conversation?
              This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmChatId(null)}
                disabled={deleting}
                className="rounded-lg border border-[#263244] px-4 py-2 text-sm text-gray-300 hover:bg-[#080B12] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteChat}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default AIChatModal;
