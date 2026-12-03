import type { BillingRepository } from "@/domain/billing/billing-repository";

export function createBillingUseCases(repository: BillingRepository) {
  return {
    getOverview: () => repository.getOverview(),
    createProCheckoutSession: (input: {
      successUrl: string;
      cancelUrl: string;
      idempotencyKey: string;
    }) => repository.createCheckoutSession({ plan: "pro", ...input }),
  };
}
