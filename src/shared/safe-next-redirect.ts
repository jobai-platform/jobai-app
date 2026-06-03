const DEFAULT_NEXT_REDIRECT = "/app";
const SAFE_NEXT_REDIRECT_PATTERN = /^\/app(\/|$)/;

export function safeNextRedirect(next: string | null | undefined) {
  if (!next) {
    return DEFAULT_NEXT_REDIRECT;
  }

  return SAFE_NEXT_REDIRECT_PATTERN.test(next) ? next : DEFAULT_NEXT_REDIRECT;
}
