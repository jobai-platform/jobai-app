"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { showToast } from "@/shared/ui/toast";

const toastReasons = {
  email_already_used: {
    kind: "error",
    message: "Cette adresse email est déjà utilisée.",
  },
  logged_out: {
    kind: "success",
    message: "Déconnexion effectuée.",
  },
  password_reset_success: {
    kind: "success",
    message: "Mot de passe réinitialisé. Connecte-toi avec ton nouveau mot de passe.",
  },
  session_expired: {
    kind: "error",
    message: "Session expirée. Connecte-toi à nouveau.",
  },
} as const;

export function AuthToastBanner() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");

  useEffect(() => {
    if (!isToastReason(reason)) {
      return;
    }

    const toast = toastReasons[reason];
    showToast(toast.kind, toast.message);
    router.replace(pathname);
  }, [pathname, reason, router]);

  return null;
}

function isToastReason(reason: string | null): reason is keyof typeof toastReasons {
  return Boolean(reason && reason in toastReasons);
}
