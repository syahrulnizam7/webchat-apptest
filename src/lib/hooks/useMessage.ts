import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { Message } from "@/types";

// Keep track of channels outside of React lifecycle.
const activeChannels: Record<string, ReturnType<typeof supabase.channel>> = {};

export function useMessages(roomId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  useEffect(() => {
    if (!roomId || roomId === "undefined") {
      // Avoid fetching if roomId is not a valid UUID
      return;
    }

    let isMounted = true;

    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*, users(username, avatar_url)")
        .eq("room_id", roomId)
        .order("created_at", { ascending: true })
        .limit(50);

      if (isMounted) {
        if (!error && data) setMessages(data as Message[]);
        setLoading(false);
      }
    };

    fetchMessages();

    const channel = supabase
      .channel(`messages:${roomId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `room_id=eq.${roomId}`,
        },
        async (payload) => {
          // Fetch user info for new message
          const { data: userData } = await supabase
            .from("users")
            .select("username, avatar_url")
            .eq("id", payload.new.user_id)
            .single();

          const newMsg = { ...payload.new, users: userData } as Message;
          setMessages((prev) => [...prev, newMsg]);
        },
      )
      .on(
        "broadcast",
        { event: "typing" },
        ({ payload }) => {
          if (payload.userId) {
            if (payload.isTyping) {
              setTypingUsers((prev) => {
                if (!prev.includes(payload.username)) return [...prev, payload.username];
                return prev;
              });
            } else {
              setTypingUsers((prev) => prev.filter((u) => u !== payload.username));
            }
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          // channelRef doesn't exist like this since it's a hook, we better store it
        }
      });

    // Store channel for broadcast function later
    activeChannels[roomId] = channel;

    return () => {
      isMounted = false;
      delete activeChannels[roomId];
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  const sendTyping = (userId: string, username: string, isTyping: boolean) => {
    const channel = activeChannels[roomId];
    if (channel) {
      channel.send({
        type: "broadcast",
        event: "typing",
        payload: { userId, username, isTyping },
      });
    }
  };

  const sendMessage = async (content: string, userId: string) => {
    const { error } = await supabase
      .from("messages")
      .insert({ room_id: roomId, user_id: userId, content });
    return !error;
  };

  return { messages, loading, sendMessage, typingUsers, sendTyping };
}
