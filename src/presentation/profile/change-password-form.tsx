"use client";

import { useState } from "react";
import Link from "next/link";
import type { ApplicationServices } from "@/shared/api/composition-root";
import { Button } from "@/shared/ui";

export function ChangePasswordForm({
  auth,
  email,
}: {
  auth: ApplicationServices["auth"];
  email: string;
}) {
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <p className="text-sm leading-6 text-[#5b5b5b]">
          Le backend Sovrum ne permet pas encore de changer le mot de passe directement depuis le profil.
          Un lien de réinitialisation sera envoyé à ton email.
        </p>
        <div className="mt-3 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Email de réception</p>
          <p className="text-sm font-medium text-foreground">{email}</p>
        </div>
      </div>

      {isSent ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900" role="status">
          Un lien de réinitialisation a été envoyé. Vérifie aussi tes courriers indésirables.
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger" role="alert">
          {error}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          className="w-full sm:w-auto"
          loading={isSending}
          onClick={async () => {
            setIsSending(true);
            setError(null);

            try {
              await auth.requestPasswordReset({ email });
              setIsSent(true);
            } catch {
              setError("Impossible d'envoyer le lien de réinitialisation pour le moment.");
            } finally {
              setIsSending(false);
            }
          }}
          type="button"
        >
          Envoyer le lien de réinitialisation
        </Button>
        <Button asChild className="w-full sm:w-auto" variant="secondary">
          <Link href="/forgot-password">Ouvrir la page dédiée</Link>
        </Button>
      </div>

      <p className="text-xs leading-5 text-muted-foreground">
        Le nouveau mot de passe devra respecter la politique D4: 12 caractères minimum, une majuscule,
        un chiffre et un caractère spécial.
      </p>
    </div>
  );
}
