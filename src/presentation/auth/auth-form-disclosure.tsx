"use client";

import { Mail } from "lucide-react";
import { AuthCard } from "./auth-card";

export function AuthFormDisclosure({
  mode,
}: {
  mode: "login" | "register";
}) {
  return (
    <details className="group">
      <summary className="inline-flex h-12 w-full cursor-pointer list-none items-center justify-center gap-2 rounded-full border border-primary bg-transparent px-4 text-[14.5px] font-medium text-primary transition hover:bg-primary hover:text-[#fffff0] focus-visible:outline-none focus-visible:shadow-focus-ring [&::-webkit-details-marker]:hidden">
        <Mail aria-hidden="true" className="h-4 w-4" />
        Continuer par email
      </summary>
      <div className="mt-5">
        <AuthCard mode={mode} variant="plain" />
      </div>
    </details>
  );
}
