
import { useState } from "react";
import { MessageCircle } from "lucide-react";
import AIChatModal from "./AIChatModal";

const AIChatButton = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open NEXCORE AI Assistant"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full border border-[#263244] bg-[#111827] px-5 py-3 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:border-blue-500 hover:bg-[#1F2937]"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600">
          <MessageCircle size={22} />
        </span>

        <span className="text-left">
          <span className="block text-sm font-bold">
            AI Assistant
          </span>

          <span className="block text-xs text-gray-400">
            Find your perfect setup
          </span>
        </span>
      </button>

      {isOpen && (
        <AIChatModal onClose={() => setIsOpen(false)} />
      )}
    </>
  );
};

export default AIChatButton;
