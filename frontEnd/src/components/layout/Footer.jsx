import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>Civic Tracker — a community record of local commitments.</p>
        <nav className="flex gap-4" aria-label="Footer">
          <Link to="/about" className="hover:text-foreground">
            About &amp; disclaimer
          </Link>
          <Link to="/map" className="hover:text-foreground">
            Map
          </Link>
        </nav>
      </div>
    </footer>
  );
}
