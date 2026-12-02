"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { Button } from "@/shared/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-6 py-16">
      <section aria-labelledby="error-title" className="w-full max-w-lg rounded-card border border-border bg-card p-8 text-center shadow-panel">
        <p className="text-sm font-medium text-muted-foreground">Sovrum</p>
        <h1 id="error-title" className="mt-2 text-2xl font-semibold text-foreground">
          Une erreur est survenue
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          La page n’a pas pu être chargée. Réessaie, ou reviens un peu plus tard.
        </p>
        <Button className="mt-6" onClick={() => reset()}>
          Réessayer
        </Button>
      </section>
    </main>
  );
}
