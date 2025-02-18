"use client";

import { useEffect, useState } from "react";
import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Crisp } from "crisp-sdk-web";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "react-hot-toast";
import { Tooltip } from "react-tooltip";
import { useAuth } from "@/hooks/useAuth"; // ✅ Now using `useAuth()`
import config from "@/config";

// ✅ Crisp customer chat support
const CrispChat = (): null => {
  const pathname = usePathname();
  const { user } = useAuth(); // ✅ Use `useAuth()` instead of manually fetching session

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
const ClientLayout = ({ children }: { children: ReactNode }) => {
  return (
    <>
      {/* ✅ Show a loading progress bar when navigating between pages */}
      <NextTopLoader color={config.colors.main} showSpinner={false} />

      {/* ✅ Main content from app/page.tsx */}
      {children}

      {/* ✅ Show success/error notifications anywhere in the app */}
      <Toaster
        toastOptions={{
          duration: 3000,
        }}
      />

      {/* ✅ Display tooltips when using data-tooltip-id="tooltip" */}
      <Tooltip id="tooltip" className="z-[60] !opacity-100 max-w-sm shadow-lg" />

      {/* ✅ Enable Crisp customer chat */}
      <CrispChat />
    </>
  );
};

export default ClientLayout;
