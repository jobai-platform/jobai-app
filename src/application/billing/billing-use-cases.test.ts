import { describe, expect, it, vi } from "vitest";
import type { BillingRepository } from "@/domain/billing/billing-repository";
import { createBillingUseCases } from "./billing-use-cases";

describe("billing use cases", () => {
  it("creates only a Pro checkout request and preserves the idempotency key", async () => {
    const repository = {
      getOverview: vi.fn(),
      createCheckoutSession: vi.fn().mockResolvedValue({ checkoutUrl: "https://checkout.stripe.test/session" }),
    } satisfies BillingRepository;

    const result = await createBillingUseCases(repository).createProCheckoutSession({
      cancelUrl: "https://app.sovrum.test/profile?checkout=canceled",
      idempotencyKey: "checkout-key-1",
      successUrl: "https://app.sovrum.test/profile?checkout=success",
    });

    expect(result.checkoutUrl).toContain("stripe.test");
    expect(repository.createCheckoutSession).toHaveBeenCalledWith({
      cancelUrl: "https://app.sovrum.test/profile?checkout=canceled",
      idempotencyKey: "checkout-key-1",
      plan: "pro",
      successUrl: "https://app.sovrum.test/profile?checkout=success",
    });
  });
});
