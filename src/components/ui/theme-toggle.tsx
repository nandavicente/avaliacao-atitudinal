"use client";

import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  function toggleTheme() {
    const nextDark =
      !document.documentElement.classList.contains("dark");

    document.documentElement.classList.toggle("dark", nextDark);

    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch {
    }
  }

  return (
    <Button
      variant="secondary"
      onClick={toggleTheme}
      aria-label="Alternar tema"
    >
      Alternar tema
    </Button>
  );
}