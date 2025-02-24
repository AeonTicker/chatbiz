import { ReactNode } from "react";
import { Inter } from "next/font/google";
import ClientLayout from "@/components/LayoutClient";
import { createClient } from "@/utils/supabase/server"; // ✅ Use Supabase server client
import "./globals.css";
import GoogleAnalytics from "@/components/GoogleAnalytics";

const font = Inter({ subsets: ["latin"] });

export default async function RootLayout({ children }: { children: ReactNode }) {
  // ✅ Fetch authenticated user using Supabase Server Client
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser(); // ✅ Get user from server session

  return (
    <html lang="en" className={font.className} data-theme="light">
      <body>
        {/* ✅ Pass user from SSR to ClientLayout */}
        <GoogleAnalytics />
        <ClientLayout user={user}>{children}</ClientLayout>
      </body>
    </html>
  );
}
