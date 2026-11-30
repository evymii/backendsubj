"use client";

import { useEffect } from "react";

/**
 * Dialogs, selects and popovers are portaled to <body>, outside the layout
 * wrapper. This puts the section's theme class on <html> so they match.
 */
export function ThemeClass({ theme }: { theme: "dark" | "light" }) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
  }, [theme]);
  return null;
}
