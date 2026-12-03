import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import { describe, expect, it } from "vitest";
import type { SessionStore } from "@/domain/auth/session-store";
import { HttpBillingRepository } from "./http-billing-repository";

const sessionStore = {
  clearOAuthState: () => undefined,
  clearSession: () => undefined,
  getOAuthState: () => null,
  getSession: () => null,
  saveOAuthState: () => undefined,
  saveSession: () => undefined,
} satisfies SessionStore;

describe("HttpBillingRepository checkout", () => {
  it("sends only the Pro plan and an idempotency key to Forge", async () => {
    const client = axios.create({ baseURL: "https://api.sovrum.test/api/v1" });
    const mock = new MockAdapter(client);
    mock.onPost("/stripe/checkout-session").reply((config) => {
      expect(JSON.parse(config.data as string)).toEqual({
        cancel_url: "https://app.sovrum.test/profile?checkout=canceled",
        plan: "pro",
        success_url: "https://app.sovrum.test/profile?checkout=success",
      });
      expect(config.headers?.["Idempotency-Key"]).toBe("key-1");
      return [202, { checkout_url: "https://checkout.stripe.test/session" }];
    });

    const repository = new HttpBillingRepository({
      client,
      refreshSession: async () => "token",
      sessionStore,
    });

    await expect(
      repository.createCheckoutSession({
        cancelUrl: "https://app.sovrum.test/profile?checkout=canceled",
        idempotencyKey: "key-1",
        plan: "pro",
        successUrl: "https://app.sovrum.test/profile?checkout=success",
      }),
    ).resolves.toEqual({ checkoutUrl: "https://checkout.stripe.test/session" });
  });
});
