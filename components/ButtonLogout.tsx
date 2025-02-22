"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client"; // ✅ Use Supabase client

const Logout = ({ user }: { user: any }) => {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient(); // ✅ Use client-side Supabase
    await supabase.auth.signOut();
    router.push("/"); // ✅ Redirect after logout
  };

  if (!user) return null; // ✅ Hide button if already logged out

  return (
    <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">
      Logout
    </button>
  );
};

export default Logout;
