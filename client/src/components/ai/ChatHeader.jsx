
import { MessageCircle, Plus, X } from "lucide-react";

const ChatHeader = ({ onClose, onNewChat }) => {
  return (
    <div className="flex items-center justify-between border-b border-[#263244] bg-[#111827] px-5 py-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600">
          <MessageCircle size={22} className="text-white" />
        </div>

        <div>
          <h2 className="text-base font-bold text-white">
            NEXCORE AI
          </h2>

          <p className="flex items-center gap-2 text-xs text-gray-400">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Your Gaming Hardware Assistant
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onNewChat}
          aria-label="Start new chat"
          title="New chat"
          className="rounded-lg p-2 text-gray-400 transition hover:bg-[#263244] hover:text-white"
        >
          <Plus size={20} />
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close AI Assistant"
          title="Close"
          className="rounded-lg p-2 text-gray-400 transition hover:bg-[#263244] hover:text-white"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
};

export default ChatHeader;
