"use client"

import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const isDark = mounted && resolvedTheme === "dark"

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="flex size-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
    >
      {mounted ? (
        isDark
          ? <Sun className="size-4 text-foreground" strokeWidth={1.5} />
          : <Moon className="size-4 text-foreground" strokeWidth={1.5} />
      ) : (
        <span className="size-4" />
      )}
    </button>
  )
}
