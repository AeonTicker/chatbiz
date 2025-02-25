"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function AuthCallback() {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(true); // ✅ Track loading state
  const [error, setError] = useState<string | null>(null); // ✅ Track error

  useEffect(() => {
    const handleAuth = async () => {
      try {
        setLoading(true);
        
        // ✅ Fetch user explicitly
        const { data, error } = await supabase.auth.getUser();
        if (error) throw error;

        if (data?.user) {
          console.log("✅ Authenticated, redirecting to dashboard...");
          router.replace("/dashboard");
        } else {
          console.log("❌ No session, redirecting to homepage...");
          router.replace("/");
        }
      } catch (error) {
        console.error("Auth error:", error);
        setError("Authentication failed. Redirecting...");
        setTimeout(() => router.replace("/"), 3000); // ✅ Failsafe redirect after 3 seconds
      } finally {
        setLoading(false);
      }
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

  if (error) {
    return (
      <main>
        <p className="bg-white min-h-[30vh] max-h-[50vh] flex flex-col justify-center items-center text-center text-xl text-red-600">
          {error}
        </p>
      </main>
    );
  }

  return null;
}
