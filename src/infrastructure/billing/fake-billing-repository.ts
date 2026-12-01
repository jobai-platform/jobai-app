import type { BillingRepository } from "@/domain/billing/billing-repository";
import type { BillingOverview } from "@/domain/billing/billing-overview";

export class FakeBillingRepository implements BillingRepository {
  async getOverview(): Promise<BillingOverview> {
    return {
      subscription: null,
      invoices: [],
      profile: null,
    };
  }
}
