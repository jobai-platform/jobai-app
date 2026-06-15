const DEFAULT_NEXT_REDIRECT = "/profile";

const SAFE_NEXT_REDIRECT_PATTERN = /^(\/profile(?:[/?]|$)|\/search-agent(?:[/?]|$)|\/app(?:[/?]|$))/;

export function safeNextRedirect(next: string | null | undefined) {
  if (!next) {
    return DEFAULT_NEXT_REDIRECT;
  }

  const normalized = normalizeCandidatePath(next);
  return normalized ?? DEFAULT_NEXT_REDIRECT;
}

export function normalizeCandidatePath(next: string) {
  if (!SAFE_NEXT_REDIRECT_PATTERN.test(next)) {
    return null;
  }

  if (next.startsWith("/app")) {
    if (next === "/app") {
      return DEFAULT_NEXT_REDIRECT;
    }

    const suffix = next.slice("/app".length);
    if (suffix.startsWith("?")) {
      return `${DEFAULT_NEXT_REDIRECT}${suffix}`;
    }

    return next.replace(/^\/app/, "");
  }

  return next;
}
