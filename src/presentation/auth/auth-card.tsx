"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from "@/shared/ui";

const schema = z.object({
  name: z.string().min(2, "Nom trop court").optional(),
  email: z.string().email("Adresse email invalide"),
  password: z.string().min(8, "Minimum 8 caractères"),
});

type AuthFormValues = z.infer<typeof schema>;

export function AuthCard({ mode }: { mode: "login" | "register" }) {
  const {
    formState: { errors },
    handleSubmit,
    register,
  } = useForm<AuthFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      name: "",
      password: "",
    },
  });

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>{mode === "login" ? "Connexion" : "Créer un compte"}</CardTitle>
        <CardDescription>
          {mode === "login"
            ? "Accès candidat avec authentification backend à intégrer."
            : "Création de compte candidat. Flux réel à connecter à l'API existante."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={handleSubmit(() => {
            window.location.assign("/app");
          })}
        >
          {mode === "register" ? (
            <Input
              autoComplete="name"
              error={errors.name?.message}
              label="Nom complet"
              {...register("name")}
            />
          ) : null}
          <Input
            autoComplete="email"
            error={errors.email?.message}
            label="Email"
            type="email"
            {...register("email")}
          />
          <Input
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            error={errors.password?.message}
            label="Mot de passe"
            type="password"
            {...register("password")}
          />
          <Button className="w-full" type="submit">
            {mode === "login" ? "Se connecter" : "Créer le compte"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-muted-foreground">
          {mode === "login" ? "Pas encore de compte ?" : "Déjà inscrit ?"}{" "}
          <Link className="font-semibold text-primary" href={mode === "login" ? "/register" : "/login"}>
            {mode === "login" ? "Créer un compte" : "Se connecter"}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
