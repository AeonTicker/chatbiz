import { useState, useEffect } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { User } from "@supabase/supabase-js"; // ✅ Import the correct User type


export const useAuth = () => {
  const supabase = createClientComponentClient();
  const [user, setUser] = useState<User | null>(null); // ✅ Strongly typed user state
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchUser = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error("Error fetching user:", error.message);
        setUser(null);
      } else {
        console.log("Fetched session:", data);
        setUser(data?.session?.user || null); // ✅ Safe assignment
      }

      setLoading(false);
    };

    fetchUser();

    // Listen for auth state changes (login/logout)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        console.log("Auth state changed:", session);
        setUser(session?.user || null);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  return { user, loading, setUser };
};
