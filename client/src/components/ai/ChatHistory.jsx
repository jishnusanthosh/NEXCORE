
import { MessageSquare, Plus, Trash2 } from "lucide-react";

const ChatHistory = ({
  chats = [],
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
}) => {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-[#263244] bg-[#111827]">
      <div className="border-b border-[#263244] p-4">
        <button
          type="button"
          onClick={onNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          New Conversation
        </button>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Recent Conversations
        </p>

        {chats.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-gray-500">
            No previous conversations
          </p>
        ) : (
          chats.map((chat) => (
            <div
              key={chat._id}
              className={`group flex items-center gap-2 rounded-lg p-2 transition ${
                activeChatId === chat._id
                  ? "bg-blue-600/15 text-blue-400"
                  : "text-gray-400 hover:bg-[#263244] hover:text-white"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectChat(chat._id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <MessageSquare size={16} className="shrink-0" />

                <span className="truncate text-xs">
                  {chat.title || "New Conversation"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onDeleteChat(chat._id)}
                aria-label="Delete conversation"
                title="Delete conversation"
                className="shrink-0 rounded p-1 text-gray-500 opacity-0 transition hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100 focus:opacity-100"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-[#263244] p-3">
        <p className="text-center text-xs text-gray-500">
          Your NEXCORE AI chat history
        </p>
      </div>
    </aside>
  );
};

export default ChatHistory;
