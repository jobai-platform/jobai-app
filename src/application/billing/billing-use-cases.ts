import type { BillingRepository } from "@/domain/billing/billing-repository";

export function createBillingUseCases(repository: BillingRepository) {
  return {
    getOverview: () => repository.getOverview(),
  };
}
