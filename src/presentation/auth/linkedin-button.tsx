"use client";

import { env } from "@/shared/config/env";

const OAUTH_STATE_KEY = "sovrum.auth.oauthState";
const LEGACY_OAUTH_STATE_KEY = "state";

type LinkedInButtonProps = {
  className?: string;
  createState?: () => string;
  navigate?: (url: string) => void;
};

export function LinkedInButton({
  className,
  createState = createOAuthState,
  navigate = (url) => window.location.assign(url),
}: LinkedInButtonProps) {
  return (
    <button
      className={
        className ??
        "inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full border border-primary bg-primary px-4 text-[14.5px] font-medium tracking-[-0.01em] text-[#fffff0] transition hover:bg-white hover:text-primary focus-visible:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
      }
      onClick={() => {
        const state = createState();
        window.sessionStorage.setItem(OAUTH_STATE_KEY, state);
        window.sessionStorage.setItem(LEGACY_OAUTH_STATE_KEY, state);
        navigate(buildLinkedInAuthUrl(state));
      }}
      type="button"
    >
      <LinkedInMark className="h-[17px] w-[17px]" />
      Continuer avec LinkedIn
    </button>
  );
}

export function buildLinkedInAuthUrl(state: string) {
  const baseUrl = env.apiBaseUrl?.replace(/\/$/, "") ?? "";
  const endpoint = `${baseUrl}/auth/linkedin`;
  const url = new URL(endpoint, window.location.origin);
  url.searchParams.set("state", state);
  url.searchParams.set(
    "redirect_uri",
    `${window.location.origin}/auth/linkedin/callback`,
  );
  return url.toString();
}

function createOAuthState() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function LinkedInMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 448 512">
      <path d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z" />
    </svg>
  );
}
