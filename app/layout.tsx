import { ReactNode } from "react";
import { Inter } from "next/font/google";
import ClientLayout from "@/components/LayoutClient";
import Header from "@/components/Header";
import { cookies } from "next/headers"; // ✅ Use `cookies()` instead of `headers()`
import "./globals.css";

const font = Inter({ subsets: ["latin"] });

export default async function RootLayout({ children }: { children: ReactNode }) {
  // ✅ Read user from `cookies()` instead of `headers()`
  const userCookie = await cookies().then(c => c.get("x-user")?.value);
  const user = userCookie ? JSON.parse(userCookie) : null;

  return (
    <html lang="en" className={font.className} data-theme="light">
      <body>
        {/* ✅ Pass user to Header and ClientLayout */}
        <ClientLayout user={user}>{children}</ClientLayout>
      </body>
    </html>
  );
}
