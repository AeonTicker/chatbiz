"use client";

import { useEffect } from "react";
import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Crisp } from "crisp-sdk-web";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "react-hot-toast";
import { Tooltip } from "react-tooltip";
import config from "@/config";
import { SupabaseUser } from "@/types/user";
import Header from "@/components/Header"; // ✅ Import Header
import Footer from "@/components/Footer"; // ✅ Import Footer

// ✅ Crisp customer chat support
const CrispChat = ({ user }: { user: SupabaseUser }) => {
  const pathname = usePathname();

  // ✅ Setup Crisp Chat with optional hiding logic
  useEffect(() => {
    if (config?.crisp?.id) {
      Crisp.configure(config.crisp.id);

      // Hide Crisp chat on specific routes
      if (
        config.crisp.onlyShowOnRoutes &&
        !config.crisp.onlyShowOnRoutes.includes(pathname)
      ) {
        Crisp.chat.hide();
        Crisp.chat.onChatClosed(() => {
          Crisp.chat.hide();
        });
      }
    }
  }, [pathname]);

  // ✅ Attach User ID to Crisp for personalized support
  useEffect(() => {
    if (user?.id && config?.crisp?.id) {
      Crisp.session.setData({ userId: user.id });
    }
  }, [user]);

  return null;
};

// ✅ Client-side layout wrappers
const ClientLayout = ({ children, user }: { children: ReactNode; user: SupabaseUser }) => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* ✅ Show a loading progress bar when navigating between pages */}
      <NextTopLoader color={config.colors.main} showSpinner={false} />

      {/* ✅ Include the Header on all pages */}
      <Header user={user} />

      {/* ✅ Main content from app/page.tsx */}
      <main className="flex-grow">{children}</main>

      {/* ✅ Include the Footer on all pages */}
      <Footer />

      {/* ✅ Show success/error notifications anywhere in the app */}
      <Toaster toastOptions={{ duration: 3000 }} />

      {/* ✅ Display tooltips when using data-tooltip-id="tooltip" */}
      <Tooltip id="tooltip" className="z-[60] !opacity-100 max-w-sm shadow-lg" />

      {/* ✅ Enable Crisp customer chat, passing user prop */}
      <CrispChat user={user} />
    </div>
  );
};

export default ClientLayout;
