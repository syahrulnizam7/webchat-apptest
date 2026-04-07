import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { PresenceUser } from "@/types";

export function usePresence(roomId: string, userId: string, username: string) {
  const [onlineUsers, setOnlineUsers] = useState<PresenceUser[]>([]);

  useEffect(() => {
    if (!userId || !username) return;

    const channel = supabase.channel(`presence:${roomId}`, {
      config: { presence: { key: userId } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState<{
          username: string;
          onlineAt: string;
        }>();
        const users = Object.entries(state).map(([key, value]) => ({
          userId: key,
          username: value[0].username,
          onlineAt: value[0].onlineAt,
        }));
        setOnlineUsers(users);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({ username, onlineAt: new Date().toISOString() });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, userId, username]);

  return { onlineUsers };
}
