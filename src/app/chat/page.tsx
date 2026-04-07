import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ChatLayout from "@/components/chat/ChatLayout";

export default async function ChatPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <ChatLayout
      roomId=""
      sessionUser={{ id: session.user.id, name: session.user.name || "" }}
    />
  );
}
