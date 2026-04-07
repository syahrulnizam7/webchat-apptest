import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { User } from "@/types";

export function useUsers(currentUserId: string) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .neq("id", currentUserId)
        .order("username", { ascending: true });

      if (!error && data) setUsers(data);
      setLoading(false);
    };

    if (currentUserId) {
      fetchUsers();
    }
  }, [currentUserId]);

  return { users, loading };
}