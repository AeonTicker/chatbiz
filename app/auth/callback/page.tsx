"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Suspense } from 'react'
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function AuthCallback() {
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    const handleAuth = async () => {
      const { data, error } = await supabase.auth.getSession(); // ✅ Refresh session

      if (data?.session) {
        router.replace("/dashboard"); // ✅ Redirect only after confirming session
      } else {
        console.error("Error confirming session:", error?.message);
        router.replace("/login"); // ✅ Redirect back to login if session fails
      }
    };

    handleAuth();
  }, [router, supabase]);

  return (
    <main className ="bg-white">
      <Suspense>
        <Header user={{}} />
      </Suspense>
      <main>
        <p className="text-center text-2xl text-gray-800">Loading...</p>       
      </main>
      <Footer />
    </main>
  );
}
