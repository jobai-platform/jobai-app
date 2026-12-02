"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createApplicationServices } from "@/shared/api/composition-root";
import { showToast } from "@/shared/ui/toast";

const LINKEDIN_STATE_STORAGE_KEY = "sovrum.auth.oauthState";
const LEGACY_LINKEDIN_STATE_STORAGE_KEY = "state";

type LinkedInOAuthUseCase = {
  callback(code: string, redirectUri: string, state: string): Promise<{ isNewUser: boolean }>;
};

type LinkedInCallbackPageProps = {
  linkedInOAuthUseCase?: LinkedInOAuthUseCase;
};

const defaultLinkedInOAuthUseCase: LinkedInOAuthUseCase = {
  callback: (code, redirectUri, state) =>
    createApplicationServices().auth.linkedInOAuth({
      code,
      redirectUri,
      state,
    }),
};

export function LinkedInCallbackPage({
  linkedInOAuthUseCase = defaultLinkedInOAuthUseCase,
}: LinkedInCallbackPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    let ignore = false;

    async function handleCallback() {
      const error = searchParams.get("error");

      if (error === "access_denied") {
        router.replace("/login");
        return;
      }

      const code = searchParams.get("code");
      const state = searchParams.get("state");
      const expectedState =
        window.sessionStorage.getItem(LINKEDIN_STATE_STORAGE_KEY) ??
        window.sessionStorage.getItem(LEGACY_LINKEDIN_STATE_STORAGE_KEY);

      if (!code || !state || state !== expectedState) {
        console.warn("LinkedIn OAuth callback rejected because CSRF state is invalid.");
        clearLinkedInState();
        router.replace("/login");
        return;
      }

      const redirectUri = `${window.location.origin}/auth/linkedin/callback`;

      try {
        const result = await linkedInOAuthUseCase.callback(code, redirectUri, state);

        if (ignore) {
          return;
        }

        clearLinkedInState();

        if (result.isNewUser) {
          showToast("success", "Bienvenue, plan Freemium");
        }

        router.replace("/overview");
      } catch (error) {
        if (ignore) {
          return;
        }

        if (isEmailAlreadyUsedConflict(error)) {
          clearLinkedInState();
          showToast("error", "Cette adresse email est déjà utilisée.");
          router.replace("/login?reason=email_already_used");
          return;
        }

        throw error;
      }
    }

    void handleCallback();

    return () => {
      ignore = true;
    };
  }, [linkedInOAuthUseCase, router, searchParams]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fbfaed] px-6 text-[#1a1a1a]">
      <p className="text-[15px] text-[#606060]">Connexion LinkedIn en cours...</p>
    </main>
  );
}

function clearLinkedInState() {
  window.sessionStorage.removeItem(LINKEDIN_STATE_STORAGE_KEY);
  window.sessionStorage.removeItem(LEGACY_LINKEDIN_STATE_STORAGE_KEY);
}

function isEmailAlreadyUsedConflict(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  const candidate = error as {
    code?: unknown;
    reason?: unknown;
    status?: unknown;
    statusCode?: unknown;
  };

  return (
    (candidate.status === 409 || candidate.statusCode === 409) &&
    (candidate.code === "email_already_used" ||
      candidate.reason === "email_already_used")
  );
}
