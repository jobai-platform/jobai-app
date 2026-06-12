"use client";

import { type ClipboardEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { InvalidTokenError } from "@/domain/auth/auth-errors";
import { createApplicationServices } from "@/shared/api/composition-root";
import { Button, Input } from "@/shared/ui";
import { PasswordPolicyHint } from "./password-policy-hint";

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(12, "Minimum 12 caractères")
      .regex(/[A-Z]/, "Ajoute au moins une majuscule")
      .regex(/\d/, "Ajoute au moins un chiffre")
      .regex(/[^A-Za-z0-9]/, "Ajoute au moins un caractère spécial"),
    confirmPassword: z.string().min(1, "Confirme le mot de passe"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Les mots de passe doivent correspondre",
    path: ["confirmPassword"],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

const invalidTokenMessage = "Lien expiré ou invalide";
const operationalErrorMessage = "Impossible de réinitialiser le mot de passe pour le moment. Réessaie dans quelques minutes.";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    resetField,
    setError,
    watch,
  } = useForm<ResetPasswordFormValues>({
    defaultValues: { confirmPassword: "", password: "" },
    mode: "onChange",
    resolver: zodResolver(resetPasswordSchema),
  });
  const password = watch("password") ?? "";

  if (!token) {
    return <InvalidResetLink />;
  }

  return (
    <form
      method="POST"
      className="space-y-5"
      onSubmit={handleSubmit(async (values) => {
        try {
          await createApplicationServices().auth.resetPassword({
            password: values.password,
            token,
          });
          router.replace("/login?reason=password_reset_success");
        } catch (error) {
          resetField("password");
          resetField("confirmPassword");
          setError("root.server", {
            message: error instanceof InvalidTokenError
              ? invalidTokenMessage
              : operationalErrorMessage,
            type: "server",
          });
        }
      })}
    >
      <Input
        autoComplete="new-password"
        endAdornment={
          <PasswordVisibilityButton
            isVisible={showPassword}
            onClick={() => setShowPassword((current) => !current)}
          />
        }
        error={errors.password?.message}
        label="Nouveau mot de passe"
        required
        requiredLabel
        type={showPassword ? "text" : "password"}
        {...register("password")}
      />
      <PasswordPolicyHint password={password} />
      <Input
        autoComplete="new-password"
        endAdornment={
          <PasswordVisibilityButton
            isVisible={showConfirmPassword}
            onClick={() => setShowConfirmPassword((current) => !current)}
          />
        }
        error={errors.confirmPassword?.message}
        label="Confirmer le mot de passe"
        onPaste={(event: ClipboardEvent<HTMLInputElement>) => event.preventDefault()}
        required
        requiredLabel
        type={showConfirmPassword ? "text" : "password"}
        {...register("confirmPassword")}
      />
      {errors.root?.server?.message ? (
        <div className="rounded-control border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger" role="alert">
          <p>{errors.root.server.message}</p>
          {errors.root.server.message === invalidTokenMessage ? (
            <Link className="mt-2 inline-flex underline-offset-4 hover:underline" href="/forgot-password">
              Demander un nouveau lien
            </Link>
          ) : null}
        </div>
      ) : null}
      <Button className="w-full" loading={isSubmitting} type="submit">
        Réinitialiser le mot de passe
      </Button>
    </form>
  );
}

function InvalidResetLink() {
  return (
    <div
      className="rounded-2xl border border-danger/30 bg-danger/10 p-5 text-[14.5px] leading-6 text-danger"
      role="alert"
    >
      <p className="font-semibold">{invalidTokenMessage}</p>
      <p className="mt-2 text-danger/80">
        Demande un nouveau lien pour protéger ton compte Sovrum.
      </p>
      <Button asChild className="mt-5" variant="secondary">
        <Link href="/forgot-password">Demander un nouveau lien</Link>
      </Button>
    </div>
  );
}

function PasswordVisibilityButton({
  isVisible,
  onClick,
}: {
  isVisible: boolean;
  onClick: () => void;
}) {
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <button
      aria-label={isVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
      className="rounded-full p-1 text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
      onClick={onClick}
      type="button"
    >
      <Icon aria-hidden="true" className="h-4 w-4" />
    </button>
  );
}

export { invalidTokenMessage as resetPasswordInvalidTokenMessage };
