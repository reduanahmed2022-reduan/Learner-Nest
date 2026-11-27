"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className={`grid size-10 place-items-center rounded-full border border-[var(--ml-border)] bg-[var(--ml-surface)] text-[var(--ml-ink)] transition hover:-translate-y-0.5 hover:border-[var(--ml-accent)] hover:text-[var(--ml-accent)] dark:text-[#eef0fb] ${className}`}
    >
      {isDark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}

export default ThemeToggle;
