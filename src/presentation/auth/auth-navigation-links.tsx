"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { normalizeCandidatePath } from "@/shared/safe-next-redirect";

export function RegisterLink() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const href = getAuthHref("/register", nextPath);

  return (
    <Link
      className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-full border border-primary px-4 text-[14.5px] font-medium tracking-[-0.01em] text-primary transition hover:bg-primary hover:text-[#fffff0]"
      href={href}
    >
      Créer un compte
    </Link>
  );
}

export function LoginLink({
  children = "Se connecter",
  className,
}: {
  children?: ReactNode;
  className?: string;
}) {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");

  return (
    <Link className={className} href={getAuthHref("/login", nextPath)}>
      {children}
    </Link>
  );
}

function getAuthHref(pathname: "/login" | "/register", nextPath: string | null) {
  const normalizedNextPath = nextPath ? normalizeCandidatePath(nextPath) : null;

  if (normalizedNextPath) {
    return `${pathname}?next=${encodeURIComponent(normalizedNextPath)}`;
  }

  return pathname;
}
