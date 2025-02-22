"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";

const AuthCallbackPage = () => {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [fetchingSession, setFetchingSession] = useState(true); // ✅ Track session fetch

  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          console.error("Auth Callback Error:", error.message);
          router.push("/auth/login");
          return;
        }

        if (data?.session?.user) {
          console.log("✅ User authenticated:", data.session.user);
          router.replace("/dashboard"); // ✅ Redirect logged-in users
        } else {
          console.warn("❌ No session found, redirecting to login...");
          router.replace("/auth/login");
        }
      } catch (err) {
        console.error("⚠️ Unexpected error in AuthCallback:", err);
        router.push("/auth/login");
      } finally {
        setFetchingSession(false);
      }
    };

    if (!loading) {
      if (!user) {
        checkSession(); // ✅ Ensure session is checked even if `useAuth` is stale
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, loading, router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <p className="text-lg font-semibold">
        {fetchingSession ? "Authenticating..." : "Redirecting..."}
      </p>
    </div>
  );
};

export default AuthCallbackPage;
