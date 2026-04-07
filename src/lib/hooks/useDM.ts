import { supabase } from "@/lib/supabase/client";

export async function getOrCreateDMRoom(userId1: string, userId2: string) {
  // Urutkan ID agar nama ruangan selalu sama jika yang meminta A->B atau B->A
  const [id1, id2] = [userId1, userId2].sort();
  const roomName = `dm_${id1}_${id2}`;

  // 1. Cek apakah room DM ini sudah ada
  const { data: existingRoom } = await supabase
    .from("rooms")
    .select("id")
    .eq("name", roomName)
    .single();

  if (existingRoom) {
    return existingRoom.id;
  }

  // 2. Jika tidak ada, buat baru
  const { data: newRoom, error: createError } = await supabase
    .from("rooms")
    .insert({ 
      name: roomName, 
      description: "Private Message"
    })
    .select("id")
    .single();

  if (createError) {
    console.error("Gagal membuat room DM:", createError);
    return null;
  }

  return newRoom?.id;
}