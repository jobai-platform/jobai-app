import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ApplicationServices } from "@/shared/api/composition-root";
import { isConfirmedPro, ProCheckoutFlow } from "./pro-checkout-flow";

const freemiumOverview = {
  invoices: [],
  profile: { paymentMethod: null },
  subscription: {
    amount: 0,
    cancelAtPeriodEnd: false,
    currency: "chf",
    currentPeriodEnd: null,
    plan: "freemium",
    status: "active",
  },
};

function createServices(overview = freemiumOverview): ApplicationServices {
  return {
    billing: {
      createProCheckoutSession: vi.fn(),
      getOverview: vi.fn().mockResolvedValue(overview),
    },
  } as unknown as ApplicationServices;
}

describe("ProCheckoutFlow", () => {
  beforeEach(() => {
    vi.useRealTimers();
    window.history.replaceState({}, "", "/profile#subscription");
  });

  it("requires an active Pro subscription from the server before treating checkout as success", () => {
    expect(isConfirmedPro(freemiumOverview)).toBe(false);
    expect(
      isConfirmedPro({
        ...freemiumOverview,
        subscription: { ...freemiumOverview.subscription, plan: " pro ", status: " pending " },
      }),
    ).toBe(false);
    expect(
      isConfirmedPro({
        ...freemiumOverview,
        subscription: { ...freemiumOverview.subscription, plan: " PRO ", status: " ACTIVE " },
      }),
    ).toBe(true);
    expect(
      isConfirmedPro({
        ...freemiumOverview,
        subscription: { ...freemiumOverview.subscription, plan: "pro", status: "pending" },
      }),
    ).toBe(false);
    expect(
      isConfirmedPro({
        ...freemiumOverview,
        subscription: { ...freemiumOverview.subscription, plan: "freemium", status: "active" },
      }),
    ).toBe(false);
    expect(isConfirmedPro({ ...freemiumOverview, subscription: null })).toBe(false);
    expect(isConfirmedPro(null)).toBe(false);
  });

  it("keeps Freemium access pending after a success return until Forge confirms Pro", async () => {
    window.history.replaceState({}, "", "/profile?checkout=success#subscription");
    const services = createServices();
    const onOverviewChange = vi.fn();

    render(
      <ProCheckoutFlow
        billingOverview={freemiumOverview}
        onOverviewChange={onOverviewChange}
        services={services}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText(/confirmation du webhook Forge en cours/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/accès Freemium reste actif/i)).toBeInTheDocument();
    expect(screen.queryByText(/ton accès Pro est actif/i)).not.toBeInTheDocument();
  });

  it("renders the canceled state and keeps the Pro action available", async () => {
    window.history.replaceState({}, "", "/profile?checkout=canceled#subscription");
    render(
      <ProCheckoutFlow
        billingOverview={freemiumOverview}
        onOverviewChange={vi.fn()}
        services={createServices()}
      />,
    );

    await waitFor(() => expect(screen.getByText(/Checkout a été annulé/i)).toBeInTheDocument());
    expect(screen.getByRole("button", { name: /choisir pro/i })).toBeInTheDocument();
  });

  it("recognizes checkout=pending without granting Pro", async () => {
    window.history.replaceState({}, "", "/profile?checkout=pending#subscription");
    const services = createServices();

    render(
      <ProCheckoutFlow
        billingOverview={freemiumOverview}
        onOverviewChange={vi.fn()}
        services={services}
      />,
    );

    await waitFor(() => expect(screen.getByText(/Paiement en cours de confirmation/i)).toBeInTheDocument());
    expect(screen.getByText(/accès Freemium reste actif/i)).toBeInTheDocument();
    expect(screen.queryByText(/ton accès Pro est actif/i)).not.toBeInTheDocument();
  });

  it("stops after five bounded refresh attempts and exposes retry", async () => {
    vi.useFakeTimers();
    window.history.replaceState({}, "", "/profile?checkout=pending#subscription");
    const services = createServices();

    render(
      <ProCheckoutFlow
        billingOverview={freemiumOverview}
        onOverviewChange={vi.fn()}
        services={services}
      />,
    );

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(3000);
      });
    }

    expect(services.billing.getOverview).toHaveBeenCalledTimes(5);
    expect(screen.getByText(/Confirmation retardée/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /réessayer/i })).toBeInTheDocument();
  });

  it("renders an error return with an explicit retry action", async () => {
    window.history.replaceState({}, "", "/profile?checkout=error#subscription");

    render(
      <ProCheckoutFlow
        billingOverview={freemiumOverview}
        onOverviewChange={vi.fn()}
        services={createServices()}
      />,
    );

    await waitFor(() => expect(screen.getByText(/Impossible de confirmer le paiement/i)).toBeInTheDocument());
    expect(screen.getByRole("button", { name: /réessayer/i })).toBeInTheDocument();
  });
});
