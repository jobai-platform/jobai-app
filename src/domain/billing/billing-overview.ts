export type BillingSubscription = {
  plan: string;
  status: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean | null;
  amount: number | null;
  currency: string | null;
};

export type BillingInvoice = {
  id: string;
  number: string | null;
  status: string;
  amount: number;
  currency: string;
  date: string;
};

export type BillingProfile = {
  paymentMethod: string | null;
};

export type BillingOverview = {
  subscription: BillingSubscription | null;
  invoices: BillingInvoice[];
  profile: BillingProfile | null;
};
