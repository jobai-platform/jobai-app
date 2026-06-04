"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { BrowserSessionStore } from "@/infrastructure/auth/browser-session-store";
import { subscribeToAuthSync } from "@/infrastructure/auth/multi-tab-auth-sync";

type MultiTabAuthSyncListenerProps = {
  subscribe?: typeof subscribeToAuthSync;
  sessionStore?: BrowserSessionStore;
};

const defaultSessionStore = new BrowserSessionStore();

export function MultiTabAuthSyncListener({
  subscribe = subscribeToAuthSync,
  sessionStore = defaultSessionStore,
}: MultiTabAuthSyncListenerProps) {
  const router = useRouter();

  useEffect(() => {
    return subscribe((message) => {
      if (message.type !== "logout") {
        return;
      }

      sessionStore.clearSession();
      sessionStore.clearOAuthState();
      router.replace("/login");
    });
  }, [router, sessionStore, subscribe]);

  return null;
}
