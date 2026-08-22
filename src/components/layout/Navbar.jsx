import { Link } from "@tanstack/react-router";
import { Landmark, Menu } from "lucide-react";
import { useState } from "react";

import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";

const links = [
  { to: "/map", label: "Map" },
  { to: "/about", label: "About" },
];

export function Navbar() {
  const { isAuthenticated, isAdmin, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const navLinks = [
    ...links,
    ...(isAuthenticated ? [{ to: "/profile", label: "Profile" }] : []),
    ...(isAdmin ? [{ to: "/admin/scrape-jobs", label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-[1100] border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-sm font-semibold tracking-tight">
          <Landmark className="h-4 w-4 text-primary" aria-hidden="true" />
          Civic Tracker
        </Link>

        <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              activeProps={{ className: "rounded-md px-3 py-2 text-sm font-medium text-foreground bg-accent" }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <button
              type="button"
              onClick={signOut}
              className="hidden h-9 items-center rounded-md border border-border px-3 text-sm text-foreground transition-colors hover:bg-accent sm:inline-flex"
            >
              Sign out
            </button>
          ) : (
            <>
              <Link
                to="/auth/phone"
                className="hidden h-9 items-center rounded-md border border-border px-3 text-sm text-foreground transition-colors hover:bg-accent sm:inline-flex"
              >
                Sign in
              </Link>
              <Link
                to="/auth/signup"
                className="hidden h-9 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex"
              >
                Sign up
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border sm:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border px-6 py-2 sm:hidden" aria-label="Mobile">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className="block rounded-md px-2 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                signOut();
                setOpen(false);
              }}
              className="block w-full rounded-md px-2 py-2 text-left text-sm text-muted-foreground hover:bg-accent"
            >
              Sign out
            </button>
          ) : (
            <>
              <Link
                to="/auth/signup"
                onClick={() => setOpen(false)}
                className="block rounded-md px-2 py-2 text-sm font-medium text-primary"
              >
                Sign up
              </Link>
              <Link
                to="/auth/phone"
                onClick={() => setOpen(false)}
                className="block rounded-md px-2 py-2 text-sm text-muted-foreground hover:bg-accent"
              >
                Sign in with phone
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
