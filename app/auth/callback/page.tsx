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
        console.log("Error confirming session:", error?.message);
        router.replace("/"); // ✅ Redirect back to login if session fails
      }
    };

    handleAuth();
  }, [router, supabase]);

  return (
    <main>
      <Suspense>
        <Header user={{}} />
      </Suspense>
      <main>
        <p className="bg-white min-h-[30vh] max-h-[50vh] flex flex-col justify-center items-center text-center text-2xl text-gray-700">Loading...</p>       
      </main>
      <Footer />
    </main>
  );
}

