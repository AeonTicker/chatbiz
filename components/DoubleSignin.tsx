"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client"; // Ensure this is correctly imported

const DoubleSignin = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient(); // ✅ Use client-side Supabase
  const emailInputRef = useRef<HTMLInputElement>(null); // ✅ Create ref for input

  useEffect(() => {
    emailInputRef.current?.focus(); // ✅ Auto-focus when component mounts
  }, []);

  const handleEmailLogin = async () => {
    if (!email) {
      setError("Please enter your email");
      return;
    }

    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true, // ✅ Ensure users can sign up
        emailRedirectTo: `${window.location.origin}/auth/callback`, // ✅ Ensure correct redirect URL
      },
    });
    
    if (error) {
      setError(error.message);
    } else {
      alert("Check your email for the magic link!");
    }

    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`, // ✅ Ensure correct redirect URL
      },
    });
  
    if (error) {
      setError(error.message);
    }
  };  

  return (
    <div className="max-w-md mx-auto bg-white border border-gray-300 p-6 rounded-lg shadow-md">
      {/* Email Input */}
      <input
        ref={emailInputRef} // ✅ Attach ref to input
        type="email"
        placeholder="Type your email..."
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full px-4 py-2 mb-4 border border-gray-400 rounded-md text-gray-800 font-semibold focus:outline-none placeholder-gray-700 focus:ring-2 focus:ring-blue-400"
      />

      {/* Email Login Button */}
      <button
        onClick={handleEmailLogin}
        className="w-full bg-gradient-to-r from-green-400 to-blue-500 text-white text-lg font-semibold py-3 rounded-md hover:opacity-90 transition-all duration-200"
        disabled={loading}
      >
        {loading ? "Processing..." : "Try it for free"}
      </button>

      <div className="flex items-center justify-center my-4">
        <hr className="w-1/3 border-gray-400" />
        <span className="px-2 text-gray-600">or</span>
        <hr className="w-1/3 border-gray-400" />
      </div>

      {/* Google Login Button */}
      <button
        onClick={handleGoogleLogin}
        className="w-full flex items-center justify-center border border-gray-400 bg-white text-gray-800 font-semibold py-2 rounded-md shadow-sm hover:shadow-md transition-all duration-200"
      >
        {/* Google Logo */}
        <div className="w-5 h-5 mr-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            className="w-full h-full"
          >
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            <path fill="none" d="M0 0h48v48H0z"></path>
          </svg>
        </div>

        {/* Button Text */}
        <span className="text-lg">Continue with Google</span>
      </button>

      {error && <p className="text-red-500 mt-4">{error}</p>}

      <p className="text-gray-700 text-center mt-4">
        If you already have an account, we&apos;ll log you in.
      </p>
    </div>
  );
};

export default DoubleSignin;
