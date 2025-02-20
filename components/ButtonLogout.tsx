"use client";

import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";

const Logout = () => {
  const router = useRouter();
  const { user } = useAuth(); // ✅ Ensure user state updates

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth/login"); // ✅ Redirect after logout
  };

  if (!user) return null; // ✅ Hide button if already logged out

  return (
    <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">
      Logout
    </button>
  );
};

export default Logout;
