
import { useEffect, useRef } from "react";
import { Bot, User, LoaderCircle } from "lucide-react";
import ProductRecommendation from "./ProductRecommendation";

const ChatMessages = ({ messages = [], loading = false }) => {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  return (
    <div className="flex-1 space-y-5 overflow-y-auto bg-[#080B12] p-5">
      {messages.length === 0 && (
        <div className="flex min-h-full flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600/15">
            <Bot size={32} className="text-blue-400" />
          </div>

          <h3 className="text-lg font-bold text-white">
            Welcome to NEXCORE AI
          </h3>

          <p className="mt-2 max-w-sm text-sm text-gray-400">
            Tell me what you're looking for. I can help you find gaming PCs,
            laptops, components and peripherals within your budget.
          </p>
        </div>
      )}

      {messages.map((message, index) => {
        const isUser = message.role === "user";

        return (
          <div
            key={message._id || index}
            className={`flex items-start gap-3 ${
              isUser ? "justify-end" : "justify-start"
            }`}
          >
            {!isUser && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600">
                <Bot size={18} className="text-white" />
              </div>
            )}

            <div
              className={`min-w-0 ${
                isUser
                  ? "max-w-[85%]"
                  : "w-full max-w-[90%]"
              }`}
            >
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
                  isUser
                    ? "rounded-tr-sm bg-blue-600 text-white"
                    : "rounded-tl-sm border border-[#263244] bg-[#111827] text-gray-200"
                }`}
              >
                <p className="whitespace-pre-wrap break-words">
                  {message.content}
                </p>

                {message.createdAt && (
                  <p
                    className={`mt-2 text-[10px] ${
                      isUser ? "text-blue-100" : "text-gray-500"
                    }`}
                  >
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                )}
              </div>

              {!isUser && message.products?.length > 0 && (
                <ProductRecommendation products={message.products} />
              )}
            </div>

            {isUser && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#263244]">
                <User size={18} className="text-white" />
              </div>
            )}
          </div>
        );
      })}

      {loading && (
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600">
            <Bot size={18} className="text-white" />
          </div>

          <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-[#263244] bg-[#111827] px-4 py-3 text-sm text-gray-400">
            <LoaderCircle size={16} className="animate-spin text-blue-400" />
            NEXCORE AI is thinking...
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatMessages;
