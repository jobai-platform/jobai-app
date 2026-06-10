"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { createApplicationServices } from "@/shared/api/composition-root";
import { Button, Input } from "@/shared/ui";

const forgotPasswordSchema = z.object({
  email: z.string().email("Adresse email invalide"),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

const successMessage = "Si un compte existe, un email a été envoyé.";

export function ForgotPasswordForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<ForgotPasswordFormValues>({
    defaultValues: { email: "" },
    mode: "onChange",
    resolver: zodResolver(forgotPasswordSchema),
  });

  if (isSubmitted) {
    return (
      <div
        aria-live="polite"
        className="rounded-2xl border border-[#d9efe3] bg-[#f4fbf7] p-5 text-[14.5px] leading-6 text-[#24533c]"
        role="status"
      >
        <p className="font-semibold">{successMessage}</p>
        <p className="mt-2 text-[#456a58]">
          Vérifie ta boîte de réception et tes courriers indésirables. Le lien reste limité dans le temps.
        </p>
        <Button asChild className="mt-5" variant="secondary">
          <Link href="/login">Retour à la connexion</Link>
        </Button>
      </div>
    );
  }

  return (
    <form
      method="POST"
      className="space-y-5"
      onSubmit={handleSubmit(async (values) => {
        await createApplicationServices().auth.requestPasswordReset(values).catch(() => undefined);
        setIsSubmitted(true);
      })}
    >
      <Input
        autoComplete="email"
        error={errors.email?.message}
        label="Email"
        required
        requiredLabel
        type="email"
        {...register("email")}
      />
      <Button className="w-full" loading={isSubmitting} type="submit">
        Envoyer le lien de réinitialisation
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Tu as retrouvé ton mot de passe ?{" "}
        <Link className="font-semibold text-foreground underline-offset-4 hover:underline" href="/login">
          Se connecter
        </Link>
      </p>
    </form>
  );
}

export { successMessage as forgotPasswordSuccessMessage };
