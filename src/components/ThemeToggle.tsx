"use client";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function getSystemTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const cookieMatch = typeof document !== 'undefined' ? document.cookie.match(/(?:^|; )theme=(light|dark)/) : null;
    const cookieTheme = (cookieMatch ? cookieMatch[1] : null) as Theme | null;
    const saved = (typeof window !== "undefined" && (localStorage.getItem("theme") as Theme | null)) || null;
    const initial = cookieTheme || saved || getSystemTheme();
    setTheme(initial);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", initial);
    }
  }, []);

  function toggle() {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-theme", next);
    }
    if (typeof window !== "undefined") {
      localStorage.setItem("theme", next);
      document.cookie = `theme=${next}; path=/; max-age=31536000`;
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      className={
        className ||
        "inline-flex items-center gap-2 rounded-full border border-foreground/15 px-3 py-1.5 text-sm hover:bg-foreground/5 transition-colors"
      }
    >
      {theme === "dark" ? (
        <>
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
            <path fill="currentColor" d="M12 3a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1zm0 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm8-5a1 1 0 0 1 1 1h-2a1 1 0 1 1 0-2h2a1 1 0 0 1-1 1zM5 13a1 1 0 1 1 0-2H3a1 1 0 1 1 0 2h2zm11.95 6.536a1 1 0 0 1-1.414 0l-1.414-1.415a1 1 0 0 1 1.414-1.414l1.414 1.414a1 1 0 0 1 0 1.415zM7.464 7.464A1 1 0 0 1 6.05 6.05L7.464 4.636A1 1 0 1 1 8.88 6.05L7.464 7.464zm8.486-2.828 1.414-1.414A1 1 0 0 1 18.778 4.9l-1.414 1.414A1 1 0 1 1 15.95 4.636zM6.05 19.364a1 1 0 0 1 0-1.414l1.414-1.415a1 1 0 0 1 1.415 1.415L7.464 19.364a1 1 0 0 1-1.414 0z" />
          </svg>
          Gelap
        </>
      ) : (
        <>
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
            <path fill="currentColor" d="M21.64 13a9 9 0 1 1-10.64-10.64 1 1 0 0 1 1.11 1.48A7 7 0 1 0 20.16 11.9a1 1 0 0 1 1.48 1.11z" />
          </svg>
          Terang
        </>
      )}
    </button>
  );
}
