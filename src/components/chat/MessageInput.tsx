"use client";
import { useState, useRef } from "react";

interface Props {
  onSend: (content: string) => void;
  onTyping?: (isTyping: boolean) => void;
}

export default function MessageInput({ onSend, onTyping }: Props) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    if (onTyping) {
      onTyping(false);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 120) + "px";

    if (onTyping) {
      onTyping(true);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        onTyping(false);
      }, 2000);
    }
  };

  return (
    <div className="px-6 py-4" style={{ borderTop: "1px solid var(--border)" }}>
      <div
        className="flex items-end gap-3 px-4 py-3 rounded-2xl"
        style={{
          background: "var(--bg-tertiary)",
          border: "1px solid var(--border)",
        }}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ketik pesan... (Enter untuk kirim)"
          rows={1}
          className="flex-1 bg-transparent text-sm resize-none outline-none"
          style={{ color: "var(--text-primary)", maxHeight: "120px" }}
        />
        <button
          onClick={handleSend}
          disabled={!value.trim()}
          className="w-8 h-8 rounded-xl flex items-center justify-center transition-all disabled:opacity-30 flex-shrink-0"
          style={{
            background: value.trim() ? "var(--accent)" : "var(--bg-hover)",
          }}
        >
          <svg width="14" height="14" fill="white" viewBox="0 0 24 24">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
          </svg>
        </button>
      </div>
      <p
        className="text-xs mt-2 text-center"
        style={{ color: "var(--text-muted)" }}
      >
        Enter kirim · Shift+Enter baris baru
      </p>
    </div>
  );
}
