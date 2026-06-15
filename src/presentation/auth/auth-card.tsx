"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui";
import { normalizeCandidatePath } from "@/shared/safe-next-redirect";
import { AuthForm } from "./auth-form";

export function AuthCard({
  mode,
  variant = "card",
}: {
  mode: "login" | "register";
  variant?: "card" | "plain";
}) {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const loginHref = getAuthHref("/login", nextPath);
  const registerHref = getAuthHref("/register", nextPath);
  const content = (
    <>
      {variant === "plain" ? null : (
        <CardHeader>
          <CardTitle>{mode === "login" ? "Connexion" : "Créer un compte"}</CardTitle>
          <CardDescription>
            {mode === "login"
              ? "Accède à ton espace candidat souverain."
              : "Crée ton espace candidat pour configurer ton agent de recherche."}
          </CardDescription>
        </CardHeader>
      )}
      <CardContent className={variant === "plain" ? "p-0" : undefined}>
        <AuthForm mode={mode} />
        {variant === "plain" ? null : (
          <p className="mt-5 text-center text-sm text-muted-foreground">
            {mode === "login" ? "Pas encore de compte ?" : "Déjà inscrit ?"}{" "}
            <Link
              className="font-semibold text-primary"
              href={mode === "login" ? registerHref : loginHref}
            >
              {mode === "login" ? "Créer un compte" : "Se connecter"}
            </Link>
          </p>
        )}
      </CardContent>
    </>
  );

  if (variant === "plain") {
    return <div className="w-full">{content}</div>;
  }

  return <Card className="mx-auto w-full max-w-md">{content}</Card>;
}

function getAuthHref(pathname: "/login" | "/register", nextPath: string | null) {
  const normalizedNextPath = nextPath ? normalizeCandidatePath(nextPath) : null;

  if (normalizedNextPath) {
    return `${pathname}?next=${encodeURIComponent(normalizedNextPath)}`;
  }

  return pathname;
}
