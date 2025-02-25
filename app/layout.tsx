import { ReactNode, Suspense } from "react";
import { Inter } from "next/font/google";
import ClientLayout from "@/components/LayoutClient";
import { createClient } from "@/utils/supabase/server"; // ✅ Use Supabase server client
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Analytics } from "@vercel/analytics/react"
import { GoogleTagManager } from '@next/third-parties/google' 

const font = Inter({ subsets: ["latin"] });

export default async function RootLayout({ children }: { children: ReactNode }) {
  // ✅ Fetch authenticated user using Supabase Server Client
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser(); // ✅ Get user from server session

  return (
    <html lang="en" className={font.className} data-theme="light">
        <GoogleTagManager gtmId="GTM-NGSST4L7" />
      <body>
        <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-NGSST4L7"
        height="0" width="0" style={{ display: "none", visibility: "hidden" }}></iframe></noscript>
        <Suspense fallback={<p>Loading...</p>}>
          <Header />
        </Suspense>
        <ClientLayout user={user}>{children}</ClientLayout>
        <Analytics />
        <Footer />
      </body>
    </html>
  );
}
