"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" aria-label="Toggle theme" className="rounded-full w-9 h-9">
        <Sun className="h-5 w-5 opacity-0" />
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
      className="rounded-full w-9 h-9 transition-all duration-500 hover:bg-accent hover:text-accent-foreground relative overflow-hidden group"
    >
      {/* Sun glow halo */}
      <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 dark:opacity-0 bg-gradient-to-br from-orange-200/30 to-amber-200/30" />
      {/* Moon glow halo */}
      <div className="absolute inset-0 rounded-full opacity-0 dark:group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-blue-400/20 to-cyan-400/20" />

      <Sun className="h-5 w-5 absolute transition-all duration-500 rotate-0 scale-100 dark:-rotate-90 dark:scale-0 text-orange-500 fill-orange-500/20 drop-shadow-[0_0_6px_rgba(249,115,22,0.4)]" />
      <Moon className="h-5 w-5 absolute transition-all duration-500 rotate-90 scale-0 dark:rotate-0 dark:scale-100 text-blue-400 fill-blue-400/20 drop-shadow-[0_0_6px_rgba(96,165,250,0.4)]" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
