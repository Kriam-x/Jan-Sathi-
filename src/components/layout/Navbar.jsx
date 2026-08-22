import { Link } from "@tanstack/react-router";
import { Landmark, Menu } from "lucide-react";
import { useState } from "react";

import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";

const links = [
  { to: "/map", label: "Map" },
  { to: "/social-workers/register", label: "Volunteer" },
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
    <header className="sticky top-0 z-1100 border-b border-border bg-background/90 backdrop-blur">
      <div className="flex h-20 w-full items-center justify-between gap-4 px-6 sm:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 font-display text-2xl font-semibold tracking-tight"
        >
          <Landmark className="h-6 w-6 text-primary" aria-hidden="true" />
          Jan-sakshi
        </Link>

        <nav className="hidden items-center gap-2 sm:flex" aria-label="Main">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-md px-4 py-2.5 text-base text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              activeProps={{
                className: "rounded-md px-4 py-2.5 text-base font-medium text-foreground bg-accent",
              }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {isAuthenticated ? (
            <button
              type="button"
              onClick={signOut}
              className="hidden h-11 items-center rounded-md border border-border px-4 text-base text-foreground transition-colors hover:bg-accent sm:inline-flex"
            >
              Sign out
            </button>
          ) : (
            <>
              <Link
                to="/auth/phone"
                className="hidden h-11 items-center rounded-md border border-border px-4 text-base text-foreground transition-colors hover:bg-accent sm:inline-flex"
              >
                Sign in
              </Link>
              <Link
                to="/auth/phone"
                className="hidden h-11 items-center rounded-md bg-primary px-4 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex"
              >
                Sign up
              </Link>

            </>
          )}
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border sm:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border px-6 py-3 sm:hidden" aria-label="Mobile">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className="block rounded-md px-2 py-2.5 text-base text-muted-foreground hover:bg-accent hover:text-foreground"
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
                to="/auth/phone"
                onClick={() => setOpen(false)}
                className="block rounded-md px-2 py-2 text-sm font-medium text-primary"
              >
                Sign up with phone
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
