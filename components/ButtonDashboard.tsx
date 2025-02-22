"use client";

import { useRouter } from "next/navigation";

const ButtonDashboard = ({ user }: { user: any }) => {
  const router = useRouter();

  if (!user) return null; // ✅ Prevents rendering if user is not logged in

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
