import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",  // Include app router pages
    "./src/components/**/*.{js,ts,jsx,tsx}",  // Include components
    "./src/**/*.{js,ts,jsx,tsx}"  // Include everything in src
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
    },
  },
  darkMode: "media", // Automatically uses `prefers-color-scheme`
  plugins: [],
};

export default config;