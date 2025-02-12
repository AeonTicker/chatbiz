"use client";

import { ReactNode, useEffect, useState } from "react";
import { Inter } from "next/font/google";
import { Viewport } from "next";
import { getSEOTags } from "@/lib/seo";
import ClientLayout from "@/components/LayoutClient";
import config from "@/config";
import "./globals.css";

const font = Inter({ subsets: ["latin"] });

//  viewport giving error so it was removed
// export const viewport: Viewport = {
//	themeColor: config.colors.main,
//	width: "device-width",
//	initialScale: 1,
//};

// removed export const metadata = getSEOTags();

export default function RootLayout({ children }: { children: ReactNode }) {
	// 🔹 State to store the theme
	const [theme, setTheme] = useState<string>("light");

	// 🔹 Ensure theme is set correctly on mount
	useEffect(() => {
		const storedTheme = localStorage.getItem("theme") || "light";
		setTheme(storedTheme);
		document.documentElement.setAttribute("data-theme", storedTheme);
	}, []);

	return (
		<html lang="en" data-theme={theme} className={font.className}>
			<body>
				{/* ClientLayout contains wrappers (e.g., chat support, toasts, tooltips) */}
				<ClientLayout>{children}</ClientLayout>
			</body>
		</html>
	);
}
