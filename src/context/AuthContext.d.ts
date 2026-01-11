import { ReactNode } from "react";

export type UserProfile = {
  auth: any; // Supabase user object
  profile: any; // profile row from Supabase
};

export type AuthContextType = {
  user: UserProfile | null;
  loginUser: (user: UserProfile) => void;
  logoutUser: () => void;
};

declare module "./AuthContext" {
  const useAuth: () => AuthContextType;
  export { useAuth };
}
