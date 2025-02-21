"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

const ButtonDashboard = () => {
  const { user, loading } = useAuth();
  const router = useRouter();

  if (loading || !user) return null; // ✅ Prevents flickering and unnecessary rendering

  return (
    <button
      onClick={() => router.push("/dashboard")}
      className="flex bg-white text-black font-semibold py-2 px-4 rounded-md hover:border-2 transition-all duration-200"
    >
      Dashboard
    </button>
  );
};

export default ButtonDashboard;
