"use client";
import { useEffect, useRef } from "react";
import { useMessages } from "@/lib/hooks/useMessage";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";

interface Props {
  roomId: string;
  sessionUser: { id: string; name: string };
}

export default function ChatWindow({ roomId, sessionUser }: Props) {
  const { messages, loading, sendMessage, typingUsers, sendTyping } = useMessages(roomId);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUsers]);

  const handleSend = async (content: string) => {
    await sendMessage(content, sessionUser.id);
    sendTyping(sessionUser.id, sessionUser.name, false);
  };

  const handleTyping = (isTyping: boolean) => {
    sendTyping(sessionUser.id, sessionUser.name, isTyping);
  };

  // Abaikan diri sendiri dari list mengetik
  const otherTypingUsers = typingUsers?.filter((u) => u !== sessionUser.name) || [];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-1">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-sm" style={{ color: "var(--text-muted)" }}>
              Memuat pesan...
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2">
            <div className="text-4xl">💬</div>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Belum ada pesan. Mulai obrolan!
            </p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isOwn = msg.user_id === sessionUser.id;
            const prevMsg = messages[i - 1];
            const showAvatar = !prevMsg || prevMsg.user_id !== msg.user_id;
            return (
              <MessageBubble
                key={msg.id}
                message={msg}
                isOwn={isOwn}
                showAvatar={showAvatar}
              />
            );
          })
        )}
        {otherTypingUsers.length > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 ml-2">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {otherTypingUsers.join(", ")} {otherTypingUsers.length > 1 ? "are" : "is"} typing
            </span>
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="typing-dot w-1.5 h-1.5 rounded-full"
                  style={{ background: "var(--text-muted)" }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <MessageInput onSend={handleSend} onTyping={handleTyping} />
    </div>
  );
}
