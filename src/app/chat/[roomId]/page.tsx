import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import ChatLayout from "@/components/chat/ChatLayout";

interface Props {
  params: Promise<{ roomId: string }>;
}

export default async function RoomPage({ params }: Props) {
  const resolvedParams = await params;
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <ChatLayout
      roomId={resolvedParams.roomId}
      sessionUser={{ id: session.user.id, name: session.user.name || "" }}
    />
  );
}
