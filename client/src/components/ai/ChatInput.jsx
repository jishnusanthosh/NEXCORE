
import { useState } from "react";
import { Send } from "lucide-react";

const ChatInput = ({ onSend, loading = false }) => {
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading) return;

    onSend(trimmedMessage);
    setMessage("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-[#263244] bg-[#111827] p-4"
    >
      <div className="flex items-end gap-3 rounded-xl border border-[#263244] bg-[#080B12] p-2 transition focus-within:border-blue-500">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about gaming PCs, laptops, components..."
          rows={1}
          maxLength={2000}
          disabled={loading}
          className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-gray-500 disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={!message.trim() || loading}
          aria-label="Send message"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send size={18} />
        </button>
      </div>

      <p className="mt-2 text-center text-xs text-gray-500">
        NEXCORE AI can make mistakes. Verify product specifications before purchasing.
      </p>
    </form>
  );
};

export default ChatInput;

