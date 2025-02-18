"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleEmailSignIn = async () => {
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Check your email for the Magic Link!");
    }

    setLoading(false);
  };

  const handleGoogleSignIn = async () => {
    await supabase.auth.signInWithOAuth({ provider: "google" });
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white shadow-md rounded">
      <h2 className="text-2xl font-bold mb-4">Sign In</h2>

      {/* Email Input */}
      <input
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full px-4 py-2 mb-4 border rounded"
      />

      {/* Email Login Button */}
      <button
        onClick={handleEmailSignIn}
        className="w-full bg-blue-500 text-white py-2 rounded mb-4"
        disabled={loading}
      >
        {loading ? "Processing..." : "Send Magic Link"}
      </button>

      <button
        onClick={handleGoogleSignIn}
        className="w-full bg-red-500 text-white py-2 rounded"
      >
        Continue with Google
      </button>

      {message && <p className="mt-4 text-center text-gray-700">{message}</p>}
    </div>
  );
};

export default LoginPage;
