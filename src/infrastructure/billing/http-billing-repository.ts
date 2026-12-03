import axios, { AxiosHeaders, type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import type { BillingInvoice, BillingOverview, BillingProfile, BillingSubscription } from "@/domain/billing/billing-overview";
import type { BillingRepository, CreateCheckoutSessionInput } from "@/domain/billing/billing-repository";
import type { SessionStore } from "@/domain/auth/session-store";
import { SingleFlightRefreshGuard } from "@/application/auth/single-flight-refresh-guard";
import { env } from "@/shared/config/env";

type RetryConfig = InternalAxiosRequestConfig & { _billingRetry?: boolean };

type BillingRepositoryOptions = {
  client?: AxiosInstance;
  sessionStore: SessionStore;
  refreshSession: () => Promise<string>;
};

export class HttpBillingRepository implements BillingRepository {
  private readonly client: AxiosInstance;
  private readonly sessionStore: SessionStore;
  private readonly refreshSession: () => Promise<string>;
  private readonly refreshGuard = new SingleFlightRefreshGuard();

  constructor(options: BillingRepositoryOptions) {
    this.client = options.client ?? createBillingHttpClient();
    this.sessionStore = options.sessionStore;
    this.refreshSession = options.refreshSession;
    this.installInterceptors();
  }

  async getOverview(): Promise<BillingOverview> {
    const [subscriptionResponse, historyResponse, profileResponse] = await Promise.all([
      this.client.get<SubscriptionDto>("/stripe/subscriptions/me").catch((error) => {
        if (axios.isAxiosError(error) && error.response?.status === 404) return null;
        throw error;
      }),
      this.client.get<BillingHistoryDto>("/stripe/billing-history"),
      this.client.get<BillingProfileDto>("/stripe/billing-profile"),
    ]);

    return {
      subscription: subscriptionResponse ? toSubscription(subscriptionResponse.data) : null,
      invoices: historyResponse.data.items.map(toInvoice),
      profile: toBillingProfile(profileResponse.data),
    };
  }

  async createCheckoutSession(input: CreateCheckoutSessionInput): Promise<{ checkoutUrl: string }> {
    const response = await this.client.post<CheckoutSessionDto>(
      "/stripe/checkout-session",
      {
        plan: input.plan,
        success_url: input.successUrl,
        cancel_url: input.cancelUrl,
      },
      { headers: { "Idempotency-Key": input.idempotencyKey } },
    );

    return { checkoutUrl: response.data.checkout_url };
  }

  private installInterceptors() {
    this.client.interceptors.request.use((config) => {
      const session = this.sessionStore.getSession();
      if (!session) return config;
      const headers = AxiosHeaders.from(config.headers);
      headers.set("Authorization", `Bearer ${session.accessToken}`);
      config.headers = headers;
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      async (error: unknown) => {
        if (!axios.isAxiosError(error)) throw error;
        const config = error.config as RetryConfig | undefined;
        if (!config || error.response?.status !== 401 || config._billingRetry) throw error;
        config._billingRetry = true;
        const accessToken = await this.refreshGuard.refresh(this.refreshSession);
        const headers = AxiosHeaders.from(config.headers);
        headers.set("Authorization", `Bearer ${accessToken}`);
        config.headers = headers;
        return this.client.request(config);
      },
    );
  }
}

export function createBillingHttpClient() {
  return axios.create({ baseURL: env.apiBaseUrl, withCredentials: true });
}

type SubscriptionDto = {
  plan: string;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean | null;
  amount: number | null;
  currency: string | null;
};

type BillingHistoryDto = { items: InvoiceDto[] };
type InvoiceDto = {
  stripe_invoice_id?: string | null;
  stripe_payment_id?: string | null;
  number?: string | null;
  status?: string | null;
  amount?: number | null;
  currency?: string | null;
  date?: string | null;
};
type BillingProfileDto = { payment_method_snapshot?: { masked_display?: string | null } | null };
type CheckoutSessionDto = { checkout_url: string };

function toSubscription(dto: SubscriptionDto): BillingSubscription {
  return {
    plan: dto.plan,
    status: dto.status,
    currentPeriodEnd: dto.current_period_end,
    cancelAtPeriodEnd: dto.cancel_at_period_end,
    amount: dto.amount,
    currency: dto.currency,
  };
}

function toInvoice(dto: InvoiceDto): BillingInvoice {
  return {
    id: dto.stripe_invoice_id ?? dto.stripe_payment_id ?? `${dto.date}-${dto.amount}`,
    number: dto.number ?? null,
    status: dto.status ?? "unknown",
    amount: dto.amount ?? 0,
    currency: dto.currency ?? "CHF",
    date: dto.date ?? new Date(0).toISOString(),
  };
}

function toBillingProfile(dto: BillingProfileDto): BillingProfile {
  const snapshot = dto.payment_method_snapshot;
  return { paymentMethod: snapshot?.masked_display ?? null };
}
