const REDACTED_VALUE = "[Filtered by Sovrum]";

const SENSITIVE_KEY_PATTERN =
  /(?:authorization|cookie|password|secret|api[_-]?key|access[_-]?token|refresh[_-]?token|token|email|cv|resume|payload|request[_-]?body|response[_-]?body)/i;

const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const BEARER_PATTERN = /\bBearer\s+[A-Z0-9._~+\-/]+=*/gi;
const JWT_PATTERN = /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g;
const SENSITIVE_URL_PARAMETER_PATTERN =
  /([?&#](?:token|code|state|access_token|refresh_token|id_token)=)[^&#\s]*/gi;

export type ScrubbableValue =
  | null
  | boolean
  | number
  | string
  | ScrubbableValue[]
  | { [key: string]: ScrubbableValue };

function scrubString(value: string): string {
  return value
    .replace(
      SENSITIVE_URL_PARAMETER_PATTERN,
      `$1${encodeURIComponent(REDACTED_VALUE)}`,
    )
    .replace(EMAIL_PATTERN, REDACTED_VALUE)
    .replace(BEARER_PATTERN, REDACTED_VALUE)
    .replace(JWT_PATTERN, REDACTED_VALUE);
}

function scrubValue(
  value: unknown,
  key?: string,
  parentKey?: string,
): ScrubbableValue {
  if (key && SENSITIVE_KEY_PATTERN.test(key)) {
    return REDACTED_VALUE;
  }

  if (key?.toLowerCase() === "data" && parentKey?.toLowerCase() === "request") {
    return REDACTED_VALUE;
  }

  if (typeof value === "string") {
    return scrubString(value);
  }

  if (Array.isArray(value)) {
    return value.map((item) => scrubValue(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([entryKey, entryValue]) => [
        entryKey,
        scrubValue(entryValue, entryKey, key),
      ]),
    ) as { [key: string]: ScrubbableValue };
  }

  if (value === null || typeof value === "boolean" || typeof value === "number") {
    return value;
  }

  return REDACTED_VALUE;
}

export function scrubSentryEvent<T extends object>(event: T): T {
  return scrubValue(event) as T;
}

export { REDACTED_VALUE };
