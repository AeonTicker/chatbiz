/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/utils/supabase/client"; // Import your custom Supabase client
import config from "../config";
import { SupabaseUser } from "@/types/user"; // ✅ Import the type


const ButtonSignin = ({
  text = "Get started",
  extraStyle,
  user = null, // ✅ Default to null
}: {
  text?: string;
  extraStyle?: string;
  user: SupabaseUser; // Securely validated user session
}) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const supabase = createClient(); // Use your custom Supabase client

  const handleClick = async () => {
    if (user) {
      router.push("/dashboard");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: config.auth.callbackUrl },
    });

    if (error) {
      console.error("Google Sign-in Error:", error.message);
    }

    setLoading(false);
  };

  if (user) {
    return (
      <Link
        href="/dashboard"
        className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-gray-800 bg-gray-200 hover:bg-gray-300 transition-all duration-200 ${extraStyle || ""}`}
      >
        {user?.user_metadata?.avatar_url ? (
          <img
            src={user.user_metadata.avatar_url}
            alt={user.user_metadata.full_name || "Account"}
            className="w-6 h-6 rounded-full shrink-0"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="w-6 h-6 bg-gray-400 flex justify-center items-center rounded-full shrink-0 text-white">
            {user?.user_metadata?.full_name?.charAt(0) || user?.email?.charAt(0)}
          </span>
        )}
        {user?.user_metadata?.full_name || user?.email || "Account"}
      </Link>
    );
  }

  return (
    <button
      className={`btn bg-gradient-to-r from-green-400 to-blue-500 text-white text-lg font-semibold py-2 px-4 rounded-md hover:opacity-90 transition-all duration-200 ${extraStyle || ""}`}
      onClick={handleClick}
      disabled={loading}
    >
      {loading ? "Signing in..." : text}
    </button>
  );
};

export default ButtonSignin;
