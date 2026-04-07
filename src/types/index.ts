export interface User {
  id: string;
  username: string;
  email: string;
  avatar_url?: string;
  created_at: string;
}

export interface Room {
  id: string;
  name: string;
  description?: string;
  created_by?: string;
  created_at: string;
}

export interface Message {
  id: string;
  room_id: string;
  user_id: string;
  content: string;
  created_at: string;
  users?: {
    username: string;
    avatar_url?: string;
  };
}

export interface PresenceUser {
  userId: string;
  username: string;
  onlineAt: string;
}
