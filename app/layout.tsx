"use client";

import { ReactNode, useEffect, useState } from "react";
import { Inter } from "next/font/google";
import ClientLayout from "@/components/LayoutClient";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { SessionContextProvider } from "@supabase/auth-helpers-react";
import "./globals.css";

const font = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }: { children: ReactNode }) {
  // 🔹 Initialize Supabase client
  const supabase = createClientComponentClient();

  // 🔹 State to store the theme
  const [theme, setTheme] = useState<string>("light");

  // 🔹 Ensure theme is set correctly on mount & updates dynamically
  useEffect(() => {
    const storedTheme = localStorage.getItem("theme") || "light";
    setTheme(storedTheme);
    document.documentElement.setAttribute("data-theme", storedTheme);
  }, [theme]); // ✅ Add dependency to trigger re-renders on change

  return (
    <html lang="en" data-theme={theme} className={font.className}>
      <body>
        {/* ✅ Supabase Session Provider ensures authentication state persists */}
        <SessionContextProvider supabaseClient={supabase}>
          {/* ✅ ClientLayout handles wrappers like tooltips, toasts, etc. */}
          <ClientLayout>{children}</ClientLayout>
        </SessionContextProvider>
      </body>
    </html>
  );
}
