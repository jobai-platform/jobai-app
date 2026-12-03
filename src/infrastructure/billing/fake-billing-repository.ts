import type { BillingRepository, CreateCheckoutSessionInput } from "@/domain/billing/billing-repository";
import type { BillingOverview } from "@/domain/billing/billing-overview";

export class FakeBillingRepository implements BillingRepository {
  async getOverview(): Promise<BillingOverview> {
    return {
      subscription: null,
      invoices: [],
      profile: null,
    };
  }

  async createCheckoutSession(input: CreateCheckoutSessionInput): Promise<{ checkoutUrl: string }> {
    void input;
    return { checkoutUrl: "https://checkout.stripe.test/session" };
  }
}
