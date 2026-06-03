"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AuthSession } from "@/domain/auth/auth-session";
import { createApplicationServices } from "@/shared/api/composition-root";

export type AuthSessionUseCases = {
  bootSessionUseCase(): Promise<unknown>;
  getCurrentSessionUseCase(): Promise<AuthSession | null>;
  logoutUseCase(): Promise<void>;
};

const defaultAuthSessionUseCases: AuthSessionUseCases = {
  bootSessionUseCase: () => createApplicationServices().auth.bootSession(),
  getCurrentSessionUseCase: () => createApplicationServices().auth.getCurrentSession(),
  logoutUseCase: () => createApplicationServices().auth.logout(),
};

export function useAuthSession(
  useCases: AuthSessionUseCases = defaultAuthSessionUseCases,
) {
  const bootStartedRef = useRef(false);
  const bootPromiseRef = useRef<Promise<AuthSession | null> | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function boot() {
      if (!bootStartedRef.current) {
        bootStartedRef.current = true;
        bootPromiseRef.current = (async () => {
          await useCases.bootSessionUseCase();
          return useCases.getCurrentSessionUseCase();
        })();
      }

      const currentSession = await bootPromiseRef.current;

      if (!ignore) {
        setSession(currentSession);
        setIsLoading(false);
      }
    }

    void boot();

    return () => {
      ignore = true;
    };
  }, [useCases]);

  const logout = useCallback(async () => {
    await useCases.logoutUseCase();
    setSession(null);
  }, [useCases]);

  return {
    session,
    isLoading,
    logout,
  };
}
