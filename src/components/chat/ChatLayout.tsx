/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import { useEffect, useState } from "react";
import ChatSidebar from "./ChatSidebar";
import ChatWindow from "./ChatWindow";
import OnlineUsers from "./OnlineUsers";
import { useUsers } from "@/lib/hooks/useUsers";
import { usePresence } from "@/lib/hooks/usePresence";
import { signOut } from "next-auth/react";
import { User } from "@/types";
import { supabase } from "@/lib/supabase/client";

interface Props {
  roomId: string;
  sessionUser: { id: string; name: string };
}

export default function ChatLayout({ roomId, sessionUser }: Props) {
  const { users } = useUsers(sessionUser.id);
  const { onlineUsers } = usePresence(roomId, sessionUser.id, sessionUser.name);
  const [showUsers, setShowUsers] = useState(true);
  const [targetUser, setTargetUser] = useState<User | null>(null);
  const [unreads, setUnreads] = useState<Record<string, number>>({});

  // Reset unread count when changing room
  useEffect(() => {
    if (targetUser) {
      setUnreads((prev) => {
        if (prev[targetUser.id]) {
          const next = { ...prev };
          delete next[targetUser.id];
          return next;
        }
        return prev;
      });
    }
  }, [targetUser]);

  // Find who we are chatting with
  useEffect(() => {
    if (!roomId) return;
    const findTargetUser = async () => {
      const { data: room } = await supabase
        .from("rooms")
        .select("name")
        .eq("id", roomId)
        .single();

      if (room && room.name.startsWith("dm_")) {
        const ids = room.name.replace("dm_", "").split("_");
        const otherId = ids.find((id: string) => id !== sessionUser.id);

        if (otherId) {
          const { data: user } = await supabase
            .from("users")
            .select("*")
            .eq("id", otherId)
            .single();
          if (user) setTargetUser(user);
        }
      }
    };
    findTargetUser();
  }, [roomId, sessionUser.id]);

  // Listen to new messages globally
  useEffect(() => {
    if (!sessionUser?.id) return;
    const channel = supabase
      .channel("global_messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        async (payload) => {
          if (
            payload.new.room_id !== roomId &&
            payload.new.user_id !== sessionUser.id
          ) {
            const { data: room } = await supabase
              .from("rooms")
              .select("name")
              .eq("id", payload.new.room_id)
              .single();

            if (room && room.name.includes(sessionUser.id)) {
              // Add unread badge
              const otherUserId = room.name
                .replace("dm_", "")
                .split("_")
                .find((id: string) => id !== sessionUser.id);
              if (otherUserId) {
                setUnreads((prev) => ({
                  ...prev,
                  [otherUserId]: (prev[otherUserId] || 0) + 1,
                }));
              }
            }
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, sessionUser.id]);

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: "var(--bg-primary)" }}
    >
      {/* Sidebar */}
      <ChatSidebar
        users={
          users.map((u) => ({ ...u, unread: unreads[u.id] || 0 })) as User[]
        }
        currentRoomId={roomId}
        sessionUser={sessionUser}
        onSignOut={() => signOut({ callbackUrl: "/login" })}
      />

      {/* Main Chat */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{
            background: "var(--bg-secondary)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <div className="flex items-center gap-3">
            {targetUser && (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 shadow-sm"
                style={{
                  background: "var(--accent)",
                }}
              >
                {targetUser.username.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <h2
                className="font-semibold text-lg leading-tight"
                style={{ color: "var(--text-primary)" }}
              >
                {targetUser ? targetUser.username : "Private Message"}
              </h2>
              {targetUser && (
                <p
                  className="text-xs mt-0.5"
                  style={{ color: "var(--text-muted)" }}
                >
                  Direct Message
                </p>
              )}
            </div>
          </div>
          <button
            onClick={() => setShowUsers(!showUsers)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              color: showUsers
                ? "var(--accent-light)"
                : "var(--text-secondary)",
              background: showUsers ? "var(--accent)/10" : "transparent",
            }}
          >
            <span style={{ color: "var(--online)" }}>●</span>
            {onlineUsers.length} online
          </button>
        </div>

        {/* Chat area */}
        <div className="flex flex-1 overflow-hidden">
          <ChatWindow roomId={roomId} sessionUser={sessionUser} />
          {showUsers && <OnlineUsers users={onlineUsers} />}
        </div>
      </div>
    </div>
  );
}
