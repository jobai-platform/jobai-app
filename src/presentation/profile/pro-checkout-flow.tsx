"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Clock3, ExternalLink, RefreshCcw, ShieldCheck, XCircle } from "lucide-react";
import type { BillingOverview } from "@/domain/billing/billing-overview";
import type { ApplicationServices } from "@/shared/api/composition-root";
import { Badge, Button } from "@/shared/ui";

export type CheckoutReturnState =
  | "idle"
  | "loading"
  | "success"
  | "canceled"
  | "pending"
  | "error"
  | "retry"
  | "timeout";

const MAX_REFRESH_ATTEMPTS = 5;
const REFRESH_INTERVAL_MS = 3000;

export function ProCheckoutFlow({
  billingOverview,
  onOverviewChange,
  services,
}: {
  billingOverview: BillingOverview | null;
  onOverviewChange: (overview: BillingOverview) => void;
  services: ApplicationServices;
}) {
  const [state, setState] = useState<CheckoutReturnState>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [refreshAttempt, setRefreshAttempt] = useState(0);
  const [isStartingCheckout, setIsStartingCheckout] = useState(false);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const proIsConfirmed = useMemo(() => isConfirmedPro(billingOverview), [billingOverview]);

  const refreshSubscription = useCallback(async () => {
    const overview = await services.billing.getOverview();
    onOverviewChange(overview);
    return overview;
  }, [onOverviewChange, services.billing]);

  const resolveReturnState = useCallback(async (returnState: CheckoutReturnState) => {
    if (returnState === "canceled") {
      setState("canceled");
      setMessage("Le Checkout a été annulé. Ton accès Freemium est conservé.");
      return;
    }

    if (returnState === "error") {
      setState("error");
      setMessage("Impossible de confirmer le paiement. Tu peux réessayer sans perdre le contexte.");
      return;
    }

    if (returnState === "pending") {
      setState("pending");
      setRefreshAttempt(0);
      setMessage("Paiement en cours de confirmation. Ton accès Freemium reste actif.");
      return;
    }

    setState("loading");
    setMessage(null);
    try {
      const overview = await refreshSubscription();
      if (isConfirmedPro(overview)) {
        setState("success");
        setMessage("Paiement confirmé. Ton accès Pro est actif.");
      } else {
        setState("pending");
        setRefreshAttempt(0);
        setMessage("Paiement reçu, confirmation du webhook Forge en cours. Ton accès Freemium reste actif.");
      }
    } catch {
      setState("error");
      setMessage("Le statut de paiement est temporairement indisponible. Réessaie sans perdre le contexte.");
    }
  }, [refreshSubscription]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const returnState = params.get("checkout");
    if (returnState === "success" || returnState === "canceled" || returnState === "pending" || returnState === "error") {
      void resolveReturnState(returnState);
    }
  }, [resolveReturnState]);

  useEffect(() => {
    if (state !== "pending") return;
    if (proIsConfirmed) {
      setState("success");
      setMessage("Paiement confirmé. Ton accès Pro est actif.");
      return;
    }
    if (refreshAttempt >= MAX_REFRESH_ATTEMPTS) {
      setState("timeout");
      setMessage("La confirmation prend plus de temps que prévu. Ton accès Freemium reste actif.");
      return;
    }

    refreshTimerRef.current = setTimeout(async () => {
      try {
        const overview = await refreshSubscription();
        if (isConfirmedPro(overview)) {
          setState("success");
          setMessage("Paiement confirmé. Ton accès Pro est actif.");
          return;
        }
      } catch {
        // A transient refresh failure keeps the Candidate on Freemium and consumes one bounded attempt.
      }
      setRefreshAttempt((attempt) => attempt + 1);
    }, REFRESH_INTERVAL_MS);

    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, [proIsConfirmed, refreshAttempt, refreshSubscription, state]);

  async function startCheckout() {
    setIsStartingCheckout(true);
    setState("loading");
    setMessage(null);
    try {
      const origin = window.location.origin;
      const idempotencyKey = createIdempotencyKey();
      const result = await services.billing.createProCheckoutSession({
        cancelUrl: `${origin}/profile?checkout=canceled`,
        idempotencyKey,
        successUrl: `${origin}/profile?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      });
      window.location.assign(result.checkoutUrl);
    } catch {
      setState("error");
      setMessage("Impossible de démarrer le Checkout Stripe. Réessaie sans perdre le contexte.");
    } finally {
      setIsStartingCheckout(false);
    }
  }

  async function retry() {
    setState("retry");
    setRefreshAttempt(0);
    setMessage("Actualisation du statut de souscription…");
    try {
      const overview = await refreshSubscription();
      if (isConfirmedPro(overview)) {
        setState("success");
        setMessage("Paiement confirmé. Ton accès Pro est actif.");
      } else {
        setState("pending");
        setMessage("Confirmation du webhook Forge en cours. Ton accès Freemium reste actif.");
      }
    } catch {
      setState("timeout");
      setMessage("Le statut reste indisponible. Ton accès Freemium est conservé.");
    }
  }

  if (proIsConfirmed && state === "idle") return null;

  const status = state === "idle" ? "available" : state;

  return (
    <section aria-labelledby="pro-checkout-title" className="rounded-card border border-primary/20 bg-card p-card shadow-panel sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(240px,0.7fr)] lg:items-start">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blue">PlanCard</Badge>
            <Badge tone={status === "success" ? "green" : "neutral"}>{statusLabel(status)}</Badge>
          </div>
          <div className="space-y-2">
            <h2 id="pro-checkout-title" className="text-2xl font-semibold tracking-tight text-foreground">Passe à Pro</h2>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Active les capacités Pro depuis ton Profil. Le paiement est traité exclusivement par Stripe Checkout.
              Sovrum ne manipule jamais de numéro de carte ni de CVC.
            </p>
          </div>
          <div aria-live="polite" aria-atomic="true" className="min-h-6 text-sm font-medium text-foreground">
            {message}
          </div>
        </div>

        <div className="grid gap-3">
          {state === "success" ? (
            <div className="rounded-control border border-success/30 bg-success/10 p-4 text-sm text-foreground">
              <CheckCircle2 aria-hidden="true" className="mb-2 size-5 text-success" />
              Pro est actif après confirmation serveur Forge.
            </div>
          ) : state === "canceled" ? (
            <div className="rounded-control border border-border bg-muted/50 p-4 text-sm text-foreground">
              <XCircle aria-hidden="true" className="mb-2 size-5 text-muted-foreground" />
              Freemium reste disponible.
            </div>
          ) : state === "pending" || state === "retry" || state === "timeout" ? (
            <div className="rounded-control border border-border bg-muted/50 p-4 text-sm text-foreground">
              <Clock3 aria-hidden="true" className="mb-2 size-5 text-warning" />
              {state === "timeout" ? "Confirmation retardée" : "Confirmation en cours"}
            </div>
          ) : null}

          {(state === "idle" || state === "error" || state === "canceled") ? (
            <Button className="min-h-11 w-full" loading={isStartingCheckout} onClick={() => void startCheckout()}>
              <ExternalLink aria-hidden="true" />
              Choisir Pro
            </Button>
          ) : null}
          {(state === "error" || state === "timeout") ? (
            <Button className="min-h-11 w-full" variant="secondary" onClick={() => void retry()}>
              <RefreshCcw aria-hidden="true" />
              Réessayer
            </Button>
          ) : null}
          {(state === "pending" || state === "retry" || state === "timeout") ? (
            <Button className="min-h-11 w-full" variant="ghost" onClick={() => window.location.assign("/profile#subscription")}>
              Retour au profil
            </Button>
          ) : null}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
            L’accès Pro dépend uniquement de la Subscription confirmée par webhook Forge.
          </div>
        </div>
      </div>
    </section>
  );
}

export function isConfirmedPro(overview: BillingOverview | null) {
  return (
    overview?.subscription?.plan.trim().toLowerCase() === "pro" &&
    overview.subscription.status.trim().toLowerCase() === "active"
  );
}

function createIdempotencyKey() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `pro-checkout-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function statusLabel(state: CheckoutReturnState | "available") {
  switch (state) {
    case "success": return "success";
    case "canceled": return "canceled";
    case "pending": return "pending";
    case "error": return "error";
    case "loading": return "loading";
    case "retry": return "retry";
    case "timeout": return "timeout fallback";
    default: return "available";
  }
}
