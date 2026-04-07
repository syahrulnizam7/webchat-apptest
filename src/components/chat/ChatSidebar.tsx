"use client";
import { useRouter } from "next/navigation";
import { User } from "@/types";
import { getOrCreateDMRoom } from "@/lib/hooks/useDM";

interface Props {
  users: User[];
  currentRoomId: string;
  sessionUser: { id: string; name: string };
  onSignOut: () => void;
}

function getInitials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

function getAvatarColor(name: string) {
  const colors = ["#7c6ee0", "#e06e9d", "#6ec4e0", "#6ee0a8", "#e0b86e"];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
}

export default function ChatSidebar({
  users,
  currentRoomId,
  sessionUser,
  onSignOut,
}: Props) {
  const router = useRouter();

  const handleStartChat = async (targetUserId: string) => {
    const roomId = await getOrCreateDMRoom(sessionUser.id, targetUserId);
    if (roomId) {
      router.push(`/chat/${roomId}`);
    }
  };
  return (
    <div
      className="w-64 flex flex-col"
      style={{
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border)",
      }}
    >
      {/* App header */}
      <div
        className="px-5 py-4"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "var(--accent)" }}
          >
            <svg width="16" height="16" fill="white" viewBox="0 0 24 24">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
            </svg>
          </div>
          <span
            className="font-bold text-sm"
            style={{ color: "var(--text-primary)" }}
          >
            ChatterBox
          </span>
        </div>
      </div>

      {/* Users */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <p
          className="text-xs font-semibold uppercase tracking-wider mb-2 px-2"
          style={{ color: "var(--text-muted)" }}
        >
          Direct Messages
        </p>
        <nav className="space-y-0.5">
          {users.map((user: User & { unread?: number }) => {
            // We can't strictly compare isActive with just currentRoomId because roomId is combination
            // But we'll let it be simple for now.
            return (
              <button
                key={user.id}
                onClick={() => handleStartChat(user.id)}
                className="w-full justify-between flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all"
                style={{
                  background: "transparent",
                  color: "var(--text-secondary)",
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                    style={{ background: getAvatarColor(user.username) }}
                  >
                    {getInitials(user.username)}
                  </div>
                  <span className="truncate">{user.username}</span>
                </div>
                {user.unread ? (
                  <span
                    className="flex shrink-0 items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold"
                    style={{ background: "var(--accent)", color: "white" }}
                  >
                    {user.unread > 99 ? "99+" : user.unread}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User footer */}
      <div
        className="px-3 py-3"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        <div
          className="flex items-center gap-3 px-2 py-2 rounded-lg"
          style={{ background: "var(--bg-tertiary)" }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
            style={{ background: getAvatarColor(sessionUser.name) }}
          >
            {getInitials(sessionUser.name)}
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="text-sm font-medium truncate"
              style={{ color: "var(--text-primary)" }}
            >
              {sessionUser.name}
            </p>
            <p className="text-xs" style={{ color: "var(--online)" }}>
              ● Online
            </p>
          </div>
          <button
            onClick={onSignOut}
            className="p-1.5 rounded-md transition-all hover:opacity-70"
            style={{ color: "var(--text-muted)" }}
            title="Keluar"
          >
            <svg
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
