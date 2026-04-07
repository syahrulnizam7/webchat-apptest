import { PresenceUser } from "@/types";

interface Props {
  users: PresenceUser[];
}

function getInitials(name: string) {
  return name?.slice(0, 2).toUpperCase() || "?";
}

function getAvatarColor(name: string) {
  const colors = ["#7c6ee0", "#e06e9d", "#6ec4e0", "#6ee0a8", "#e0b86e"];
  return colors[(name?.charCodeAt(0) || 0) % colors.length];
}

export default function OnlineUsers({ users }: Props) {
  return (
    <div
      className="w-52 flex-shrink-0 px-4 py-4 overflow-y-auto"
      style={{
        background: "var(--bg-secondary)",
        borderLeft: "1px solid var(--border)",
      }}
    >
      <p
        className="text-xs font-semibold uppercase tracking-wider mb-3"
        style={{ color: "var(--text-muted)" }}
      >
        Online — {users.length}
      </p>
      <div className="space-y-2">
        {users.map((user) => (
          <div key={user.userId} className="flex items-center gap-2.5">
            <div className="relative">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: getAvatarColor(user.username) }}
              >
                {getInitials(user.username)}
              </div>
              <div
                className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
                style={{
                  background: "var(--online)",
                  borderColor: "var(--bg-secondary)",
                }}
              />
            </div>
            <span
              className="text-sm truncate"
              style={{ color: "var(--text-secondary)" }}
            >
              {user.username}
            </span>
          </div>
        ))}
        {users.length === 0 && (
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Tidak ada yang online
          </p>
        )}
      </div>
    </div>
  );
}
