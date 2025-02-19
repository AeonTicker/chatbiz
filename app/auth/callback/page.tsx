"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase"; // Ensure supabase client is imported

const AuthCallbackPage = () => {
  const router = useRouter();

  useEffect(() => {
    const handleAuth = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error("Auth Callback Error:", error);
        return;
      }

      if (data?.session) {
        // ✅ Redirect authenticated users to the dashboard
        router.push("/dashboard");
      } else {
        // ❌ If no session, go back to login page
        router.push("/auth/login");
      }
    };

    handleAuth();
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-lg font-semibold">Authenticating...</p>
    </div>
  );
};

export default AuthCallbackPage;
