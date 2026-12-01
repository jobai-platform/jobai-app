import type { BillingOverview } from "./billing-overview";

export interface BillingRepository {
  getOverview(): Promise<BillingOverview>;
}
