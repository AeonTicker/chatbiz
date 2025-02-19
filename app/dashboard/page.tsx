"use client";

import { useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth"; // ✅ Corrected import path
import Header from "@/components/Header";
import Upload from "@/components/Upload";
import Footer from "@/components/Footer";

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // ✅ Delay redirect until loading is complete
  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login");
    }
  }, [user, loading, router]);

  // ✅ Show a loading state while checking auth
  if (loading || (!user && typeof window !== "undefined")) {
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
