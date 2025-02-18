/* eslint-disable @next/next/no-img-element */
"use client";

import { useAuth } from "@/hooks/useAuth"; // Import custom Supabase Auth hook
import Link from "next/link";
import { useRouter } from "next/navigation";
import config from "../config";
import { supabase } from "../lib/supabase";

const ButtonSignin = ({
  text = "Get started",
  extraStyle,
}: {
  text?: string;
  extraStyle?: string;
}) => {
  const { user } = useAuth(); // Use auth state from custom hook
  const router = useRouter();

  const handleClick = async () => {
    if (user) {
      router.push(config.auth.callbackUrl);
    } else {
      // Trigger OAuth sign-in with Google
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: config.auth.callbackUrl },
      });

      if (error) {
        console.error("Google Sign-in Error:", error.message);
      }
    }
  };

  // If user is logged in, show their profile link
  if (user) {
    return (
      <Link
        href={config.auth.callbackUrl}
        className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-gray-800 bg-gray-200 hover:bg-gray-300 transition-all duration-200 ${extraStyle ? extraStyle : ""}`}
      >
        {user?.user_metadata?.avatar_url ? (
          <img
            src={user?.user_metadata?.avatar_url}
            alt={user?.user_metadata?.full_name || "Account"}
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

  // If not logged in, show the sign-in button
  return (
    <button
      className={`btn bg-gradient-to-r from-green-400 to-blue-500 text-white text-lg font-semibold py-2 px-4 rounded-md hover:opacity-90 transition-all duration-200 ${extraStyle ? extraStyle : ""}`}
      onClick={handleClick}
    >
      {text}
    </button>
  );
};

export default ButtonSignin;
