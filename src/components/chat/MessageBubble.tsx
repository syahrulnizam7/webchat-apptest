import { Message } from "@/types";

interface Props {
  message: Message;
  isOwn: boolean;
  showAvatar: boolean;
}

function getInitials(name: string) {
  return name?.slice(0, 2).toUpperCase() || "??";
}

function getAvatarColor(name: string) {
  const colors = ["#7c6ee0", "#e06e9d", "#6ec4e0", "#6ee0a8", "#e0b86e"];
  return colors[(name?.charCodeAt(0) || 0) % colors.length];
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MessageBubble({ message, isOwn, showAvatar }: Props) {
  const username = message.users?.username || "Unknown";

  return (
    <div
      className={`flex items-end gap-2 msg-animate ${isOwn ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div className="w-7 h-7 flex-shrink-0">
        {showAvatar && !isOwn && (
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
            style={{ background: getAvatarColor(username) }}
          >
            {getInitials(username)}
          </div>
        )}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-xs lg:max-w-md ${isOwn ? "items-end" : "items-start"} flex flex-col gap-1`}
      >
        {showAvatar && !isOwn && (
          <span
            className="text-xs font-medium px-1"
            style={{ color: "var(--text-muted)" }}
          >
            {username}
          </span>
        )}
        <div
          className="px-4 py-2 rounded-2xl text-sm leading-relaxed break-words"
          style={{
            background: isOwn ? "var(--bubble-own)" : "var(--bubble-other)",
            color: "var(--text-primary)",
            borderRadius: isOwn
              ? showAvatar
                ? "18px 18px 4px 18px"
                : "18px 4px 4px 18px"
              : showAvatar
                ? "4px 18px 18px 18px"
                : "4px 18px 18px 4px",
          }}
        >
          {message.content}
        </div>
        <span className="text-xs px-1" style={{ color: "var(--text-muted)" }}>
          {formatTime(message.created_at)}
        </span>
      </div>
    </div>
  );
}
