import * as Sentry from "@sentry/nextjs";
import { initializeSentry } from "@/shared/observability/sentry-config";

initializeSentry();

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
