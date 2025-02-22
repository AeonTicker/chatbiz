"use client";

import { useEffect, Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth"; 
import Header from "@/components/Header";
import Upload from "@/components/Upload";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabase"; // Ensure this is imported

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [sessionChecked, setSessionChecked] = useState(false); // ✅ Track session check

  useEffect(() => {
    const checkSession = async () => {
      if (!loading) {
        if (!user) {
          // 🔹 Check session manually if `useAuth` didn't set it
          const { data } = await supabase.auth.getSession();
          if (!data?.session) {
            router.replace("/auth/login");
          } else {
            console.log("✅ Session found via Supabase:", data.session);
          }
        }
        setSessionChecked(true);
      }
    };

    checkSession();
  }, [user, loading, router]);

  // ✅ Ensure session check is complete before rendering
  if (loading || (!sessionChecked && typeof window !== "undefined")) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg font-semibold">Loading...</p>
      </div>
    );
  }

  return (
    <>
      <Suspense>
        <Header />
      </Suspense>
      <main className="bg-white container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center mb-6">Dashboard</h1>
        <Upload />
      </main>
      <Footer />
    </>
  );
}
