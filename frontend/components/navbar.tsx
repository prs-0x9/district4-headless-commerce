"use client"

import { useState } from "react"
import { Menu, Search, ShoppingBag, User, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { SearchModal } from "@/components/search-modal"
import { useCart } from "@/lib/cartStore"
import { useAuth } from "@/lib/authStore"

const NAV_LINKS = [
  { label: "Back to School", href: "/collection/back-to-school" },
  { label: "Viral Drops", href: "/collection/viral-drops" },
  { label: "Essentials", href: "/collection/essentials" },
]

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { totalItems, toggleCart, clearCart } = useCart()
  const { session, hydrated, logout } = useAuth()

  async function handleSignOut() {
    try {
      await logout()
      clearCart()
      setUserMenuOpen(false)
    } catch {
      // Still signed in, so leave the menu open to try again
    }
  }

  return (
    <>
    <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center px-4 py-4">

        {/* Left: logo + primary nav */}
        <div className="flex items-center gap-10">
          <a href="/" className="shrink-0">
            <span className="font-serif text-2xl leading-none tracking-tight text-foreground md:text-3xl">
              District4
            </span>
          </a>

          <nav className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Mobile hamburger (fills gap between logo and icons on small screens) */}
        <Button
          variant="ghost"
          size="icon"
          className="ml-3 rounded-full md:hidden"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>

        {/* Right: utility icons */}
        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label="Search"
            onClick={() => setSearchOpen(true)}
          >
            <Search className="size-5" />
          </Button>
          <ThemeToggle />

          {hydrated && session ? (
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
                aria-label={`Account — ${session.firstName}`}
                onClick={() => setUserMenuOpen((v) => !v)}
              >
                <User className="size-5" />
              </Button>
              {userMenuOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 min-w-[180px] border border-border bg-background shadow-sm">
                  <div className="border-b border-border px-4 py-3">
                    <p className="text-xs font-medium text-foreground">{session.firstName} {session.lastName}</p>
                    <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{session.email}</p>
                  </div>
                  <a href="/orders" className="block border-b border-border px-4 py-3 text-xs font-medium tracking-widest uppercase text-muted-foreground transition-colors hover:bg-secondary/40 hover:text-foreground">
                    My orders
                  </a>
                  {session.role === "ADMIN" && (
                    <a href="/admin" className="block border-b border-border px-4 py-3 text-xs font-medium tracking-widest uppercase text-muted-foreground transition-colors hover:bg-secondary/40 hover:text-foreground">
                      Dashboard
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full px-4 py-3 text-left text-xs font-medium tracking-widest uppercase text-muted-foreground transition-colors hover:bg-secondary/40 hover:text-foreground"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <a
              href="/login"
              aria-label="Sign in"
              className="inline-flex size-8 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
            >
              <User className="size-5" />
            </a>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full"
            aria-label="Cart"
            onClick={toggleCart}
          >
            <ShoppingBag className="size-5" />
            {totalItems > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-foreground text-[10px] font-medium leading-none text-background">
                {totalItems > 9 ? "9+" : totalItems}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Mobile nav panel */}
      {open && (
        <nav className="border-t border-border bg-background md:hidden">
          <ul className="mx-auto max-w-7xl px-4 py-2">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="block py-3 text-center text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
    </>
  )
}
