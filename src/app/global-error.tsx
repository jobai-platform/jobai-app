"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import "./globals.css";

export default function GlobalError({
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
    <html lang="fr-CH">
      <body>
        <main role="alert" className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-center text-white">
          <div className="max-w-lg">
            <h1 className="text-2xl font-semibold">Sovrum est momentanément indisponible</h1>
            <p className="mt-3 text-sm leading-6 text-white/70">
              Réessaie maintenant. Si le problème persiste, reviens plus tard.
            </p>
            <button
              className="mt-6 rounded-control bg-white px-4 py-2 text-sm font-semibold text-slate-950"
              onClick={() => reset()}
              type="button"
            >
              Réessayer
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
