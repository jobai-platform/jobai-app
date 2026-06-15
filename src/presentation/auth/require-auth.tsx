"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { AuthSessionUseCases } from "./use-auth-session";
import { useAuthSession } from "./use-auth-session";

const PROTECTED_CANDIDATE_PATH = /^\/(overview|profile|search-agent)(\/|$)/;

type RequireAuthProps = {
  children: ReactNode;
  authSessionUseCases?: AuthSessionUseCases;
};

export function RequireAuth({
  children,
  authSessionUseCases,
}: RequireAuthProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isLoading, session, sessionExpired } = useAuthSession(authSessionUseCases);

  useEffect(() => {
    if (isLoading || session || !PROTECTED_CANDIDATE_PATH.test(pathname)) {
      return;
    }

    const query = searchParams.toString();
    const nextPath = query ? `${pathname}?${query}` : pathname;

    const reason = sessionExpired ? "&reason=session_expired" : "";
    router.replace(`/login?next=${encodeURIComponent(nextPath)}${reason}`);
  }, [isLoading, pathname, router, searchParams, session, sessionExpired]);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-6">
        <p className="text-sm font-medium text-muted-foreground">
          Vérification de la session...
        </p>
      </main>
    );
  }

  if (!session && PROTECTED_CANDIDATE_PATH.test(pathname)) {
    return null;
  }

  return children;
}
