"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { showToast } from "@/shared/ui/toast";

const SESSION_EXPIRED_MESSAGE = "Session expirée. Connecte-toi à nouveau.";

export function AuthToastBanner() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");

  useEffect(() => {
    if (reason === "session_expired") {
      showToast("error", SESSION_EXPIRED_MESSAGE);
    }
  }, [reason]);

  return null;
}
