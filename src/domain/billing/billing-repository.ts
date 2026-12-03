import type { BillingOverview } from "./billing-overview";

export type CreateCheckoutSessionInput = {
  plan: "pro";
  successUrl: string;
  cancelUrl: string;
  idempotencyKey: string;
};

export interface BillingRepository {
  getOverview(): Promise<BillingOverview>;
  createCheckoutSession(input: CreateCheckoutSessionInput): Promise<{ checkoutUrl: string }>;
}
