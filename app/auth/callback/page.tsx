"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function AuthCallback() {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(true); // ✅ Track loading state

  useEffect(() => {
    const handleAuth = async () => {
      // ✅ Listen for auth changes
      const { data: authListener } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          if (session?.user) {
            router.replace("/dashboard"); // ✅ Redirect to dashboard if user is authenticated
          } else {
            console.error("Authentication failed:", event);
            router.replace("/"); // ✅ Redirect to homepage if no session
          }
        }
      );

      setLoading(false); // ✅ Ensure loading state updates
      return () => {
        authListener.subscription.unsubscribe(); // ✅ Cleanup listener on unmount
      };
    };

    handleAuth();
  }, [router, supabase]);

  if (loading) {
    return (
      <main>
        <p className="bg-white min-h-[30vh] max-h-[50vh] flex flex-col justify-center items-center text-center text-2xl text-gray-700">
          Loading...
        </p>
      </main>
    );
  }

  return null; // ✅ Avoid flashing "Loading..." once redirection occurs
}
