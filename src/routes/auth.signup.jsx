import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * Email/password signup has been retired: a voting-capable account must go
 * through phone verification, so this path now redirects to /auth/phone.
 */
export const Route = createFileRoute("/auth/signup")({
  beforeLoad: () => {
    throw redirect({ to: "/auth/phone" });
  },
});
