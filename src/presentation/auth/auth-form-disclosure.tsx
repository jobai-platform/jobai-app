"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { AuthCard } from "./auth-card";

export function AuthFormDisclosure({
  mode,
}: {
  mode: "login" | "register";
}) {
  const [isOpen, setIsOpen] = useState(false);

  if (isOpen) {
    return <AuthCard mode={mode} variant="plain" />;
  }

  return (
    <button
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-primary bg-transparent px-4 text-[14.5px] font-medium tracking-[-0.01em] text-primary transition hover:bg-primary hover:text-[#fffff0] focus-visible:outline-none focus-visible:shadow-focus-ring"
      onClick={() => setIsOpen(true)}
      type="button"
    >
      <Mail aria-hidden="true" className="h-4 w-4" />
      Continuer par email
    </button>
  );
}
