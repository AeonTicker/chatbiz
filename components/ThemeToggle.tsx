"use client";

import { useEffect, useState } from "react";

const ThemeToggle = () => {
  const [theme, setTheme] = useState<string>(() =>
    typeof window !== "undefined" ? localStorage.getItem("theme") || "light" : "light"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <label className="flex items-center space-x-2 cursor-pointer">
      <span className="text-lg font-medium">{theme === "light" ? "Light mode" : "Dark mode"}</span>
      <input
        type="checkbox"
        className="toggle toggle-md"
        checked={theme === "dark"}
        onChange={() => setTheme(theme === "light" ? "dark" : "light")}
      />
    </label>
  );
};

export default ThemeToggle;
