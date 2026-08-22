import { Link, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { Loader } from "@/components/common/Loader";
import { useAuth } from "@/hooks/useAuth";

/**
 * Guards a subtree. Pass role="admin" to also require the admin role.
 * Redirects to /auth/phone when unverified, /onboarding/district when the
 * district is still unset.
 */
export function ProtectedRoute({ children, role, requireDistrict = true }) {
  const { ready, isAuthenticated, isAdmin, district } = useAuth();
  const router = useRouter();

  const needsAuth = ready && !isAuthenticated;
  const needsDistrict = ready && isAuthenticated && requireDistrict && !district;

  useEffect(() => {
    if (needsAuth) {
      router.navigate({
        to: "/auth/phone",
        search: { redirect: router.state.location.pathname },
      });
    } else if (needsDistrict) {
      router.navigate({ to: "/onboarding/district" });
    }
  }, [needsAuth, needsDistrict, router]);

  if (!ready) return <Loader label="Checking your session…" />;
  if (needsAuth || needsDistrict) return <Loader label="Redirecting…" />;

  if (role === "admin" && !isAdmin) {
    return (
      <div className="rounded-md border border-border bg-card p-6">
        <h1 className="text-base font-semibold text-card-foreground">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This area is limited to Civic Tracker moderators.
        </p>
        <Link to="/map" className="mt-4 inline-block text-sm font-medium text-primary underline">
          Back to the map
        </Link>
      </div>
    );
  }

  return children;
}
