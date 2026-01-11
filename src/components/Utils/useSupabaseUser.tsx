import { useEffect, useState } from "react";
import { supabase } from "../../supabase";
import type { User } from "@supabase/supabase-js";

export default function useSupabaseUser() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Load once
    supabase.auth.getUser().then(({ data }) => setUser(data.user));

    // check for auth changes
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  return user;
}
