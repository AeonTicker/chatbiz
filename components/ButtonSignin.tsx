/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import config from "../config";

const ButtonSignin = ({
  text = "Get started",
  extraStyle,
}: {
  text?: string;
  extraStyle?: string;
}) => {
  const router = useRouter();
  const supabase = createClientComponentClient();

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (session?.session?.user) {
        setUser(session.session.user);
      }
    };
    fetchUser();
  }, [supabase]);

  const handleClick = async () => {
    if (user) {
      // If already signed in, navigate to the callback URL.
      router.push(config.auth.callbackUrl);
    } else {
      // Trigger OAuth sign-in with Google.
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: config.auth.callbackUrl,
        },
      });
      if (error) {
        console.error("Google Sign-in Error:", error.message);
      }
    }
  };

  if (user) {
    return (
      <Link
        href={config.auth.callbackUrl}
        className={`btn ${extraStyle ? extraStyle : ""}`}
      >
        {user?.user_metadata?.avatar_url ? (
          <img
            src={user?.user_metadata?.avatar_url}
            alt={user?.user_metadata?.full_name || "Account"}
            className="w-6 h-6 rounded-full shrink-0"
            referrerPolicy="no-referrer"
            width={24}
            height={24}
          />
        ) : (
          <span className="w-6 h-6 bg-base-300 flex justify-center items-center rounded-full shrink-0">
            {user?.user_metadata?.full_name?.charAt(0) || user?.email?.charAt(0)}
          </span>
        )}
        {user?.user_metadata?.full_name || user?.email || "Account"}
      </Link>
    );
  }

  return (
    <button
    className={`btn bg-gradient-to-r from-green-400 to-blue-500 text-white text-lg font-semibold py-2 rounded-md hover:opacity-90 transition-all duration-200 ${extraStyle ? extraStyle : ""}`}
    onClick={handleClick}
    >
      {text}
    </button>
  );
};

export default ButtonSignin;
