"use client";

import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth"; // ✅ Ensure auth state updates

const Logout = () => {
  const router = useRouter();
  const { setUser } = useAuth(); // ✅ Ensure user state updates

  const handleLogout = async () => {
    console.log("Logging out...");
    
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout Error:", error.message);
      return;
    }

    setUser(null); // ✅ Clear auth state
    router.refresh(); // ✅ Refresh state
    router.push("/auth/login"); // ✅ Redirect
  };

  return (
    <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">
      Logout
    </button>
  );
};

export default Logout;
