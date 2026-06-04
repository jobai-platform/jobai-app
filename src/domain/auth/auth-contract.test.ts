import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, expectTypeOf, it } from "vitest";
import {
  AuthError,
  ConflictError,
  CsrfError,
  SessionExpiredError,
  UnauthorizedError,
} from "./auth-errors";
import type { AuthTokens } from "./auth-session";
import type { AuthSyncMessage } from "./auth-sync";
import type {
  Credentials,
  LoginCredentials,
  RegisterPayload,
} from "./auth-repository";

const authDomainPath = dirname(fileURLToPath(import.meta.url));
const forbiddenDomainDependencies = [
  "react",
  "next",
  "axios",
  "@tanstack/react-query",
  "window",
  "document",
  "localStorage",
  "sessionStorage",
];

describe("auth domain contract", () => {
  it("keeps auth domain files free from framework and infrastructure dependencies", () => {
    const files = readdirSync(authDomainPath)
      .filter((fileName) => fileName.endsWith(".ts"))
      .filter((fileName) => !fileName.endsWith(".test.ts"));

    for (const fileName of files) {
      const source = readFileSync(join(authDomainPath, fileName), "utf8");

      for (const dependency of forbiddenDomainDependencies) {
        expect(source, `${fileName} must not reference ${dependency}`).not.toContain(
          dependency,
        );
      }
    }
  });

  it("exposes the domain errors required by auth use cases", () => {
    expect(new AuthError().name).toBe("AuthError");
    expect(new UnauthorizedError().name).toBe("UnauthorizedError");
    expect(new ConflictError().name).toBe("ConflictError");
    expect(new SessionExpiredError().name).toBe("SessionExpiredError");
    expect(new CsrfError().name).toBe("CsrfError");
  });

  it("keeps compatibility aliases for the auth ticket vocabulary", () => {
    expectTypeOf<Credentials>().toEqualTypeOf<LoginCredentials>();
    expectTypeOf<RegisterPayload>().toEqualTypeOf<{
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      username?: string;
    }>();
    expectTypeOf<AuthTokens>().toEqualTypeOf<{
      accessToken: string;
      refreshToken: string;
      tokenType?: string;
    }>();
    expectTypeOf<AuthSyncMessage>().toEqualTypeOf<
      | { type: "login" }
      | { type: "logout" }
    >();
  });
});
