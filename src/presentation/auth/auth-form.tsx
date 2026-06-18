"use client";

import { type ClipboardEvent, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleCheck, Eye, EyeOff } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { UnauthorizedError } from "@/domain/auth/auth-errors";
import { createApplicationServices } from "@/shared/api/composition-root";
import { safeNextRedirect } from "@/shared/safe-next-redirect";
import { Button, Input } from "@/shared/ui";
import { showToast } from "@/shared/ui/toast";
import { PasswordPolicyHint } from "./password-policy-hint";

const loginSchema = z.object({
  email: z.string().email("Adresse email invalide"),
  password: z.string().min(8, "Minimum 8 caractères"),
});

const registerSchema = z
  .object({
    email: z.string().email("Adresse email invalide"),
    firstName: z.string().min(2, "Prénom trop court"),
    lastName: z.string().min(2, "Nom trop court"),
    username: z.string(),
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

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;
type AuthFormValues = LoginFormValues | RegisterFormValues;

const defaultValues = {
  email: "",
  firstName: "",
  lastName: "",
  password: "",
  confirmPassword: "",
  username: "",
};

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const formSchema = mode === "register" ? registerSchema : loginSchema;
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    resetField,
    setError,
    watch,
  } = useForm<AuthFormValues>({
    defaultValues,
    mode: "onChange",
    resolver: zodResolver(formSchema),
  });
  const password = mode === "register" ? watch("password") ?? "" : "";
  const confirmPassword = mode === "register" ? watch("confirmPassword") ?? "" : "";
  const rootError = errors.root?.server?.message;

  return (
    <form
      method="POST"
      className="space-y-5"
      onSubmit={handleSubmit(async (values) => {
        const services = createApplicationServices();

        try {
          if (mode === "login") {
            await services.auth.login({
              email: values.email,
              password: values.password,
            });
          } else if (isRegisterFormValues(values)) {
            await services.auth.registerCandidate({
              email: values.email,
              username: values.username.trim(),
              first_name: values.firstName,
              last_name: values.lastName,
              password: values.password,
            });
            showToast("success", "Bienvenue, plan Freemium");
          }

          router.replace(safeNextRedirect(searchParams.get("next")));
        } catch (error) {
          if (error instanceof UnauthorizedError) {
            resetField("password");
            setError("root.server", {
              message: "Email ou mot de passe incorrect.",
              type: "server",
            });
            return;
          }

          setError("root.server", {
            message: getServerErrorMessage(mode),
            type: "server",
          });
        }
      })}
    >
      {mode === "register" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              autoComplete="given-name"
              error={getRegisterError(errors, "firstName")}
              label="Prénom"
              required
              requiredLabel
              {...register("firstName")}
            />
            <Input
              autoComplete="family-name"
              error={getRegisterError(errors, "lastName")}
              label="Nom"
              required
              requiredLabel
              {...register("lastName")}
            />
          </div>
          <Input
            autoComplete="username"
            error={getRegisterError(errors, "username")}
            label="Nom utilisateur (optionnel)"
            {...register("username")}
          />
        </>
      ) : null}
      <Input
        autoComplete="email"
        error={errors.email?.message}
        label="Email"
        required
        requiredLabel
        type="email"
        {...register("email")}
      />
      <Input
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        endAdornment={
          <PasswordToggleButton
            isVisible={showPassword}
            label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            onToggle={() => setShowPassword((current) => !current)}
          />
        }
        error={errors.password?.message}
        label="Mot de passe"
        required
        requiredLabel
        type={showPassword ? "text" : "password"}
        {...register("password")}
      />
      {mode === "login" ? (
        <div className="-mt-2 text-right text-sm">
          <a
            className="font-semibold text-foreground underline-offset-4 transition hover:text-primary hover:underline"
            href="/forgot-password"
          >
            Mot de passe oublié ?
          </a>
        </div>
      ) : null}
      {mode === "register" ? (
        <>
          <PasswordPolicyHint password={password} />
          <Input
            autoComplete="new-password"
            endAdornment={
              <PasswordToggleButton
                isVisible={showConfirmPassword}
                label={
                  showConfirmPassword
                    ? "Masquer la confirmation du mot de passe"
                    : "Afficher la confirmation du mot de passe"
                }
                onToggle={() => setShowConfirmPassword((current) => !current)}
              />
            }
            error={getRegisterError(errors, "confirmPassword")}
            label="Confirmer le mot de passe"
            required
            requiredLabel
            onCopy={preventClipboardTransfer}
            onCut={preventClipboardTransfer}
            onPaste={preventClipboardTransfer}
            type={showConfirmPassword ? "text" : "password"}
            {...register("confirmPassword")}
          />
          <PasswordMatch password={password} confirmPassword={confirmPassword} />
        </>
      ) : null}
      <Button
        className="h-12 w-full rounded-full border border-primary hover:bg-white hover:text-primary"
        disabled={isSubmitting}
        type="submit"
      >
        {mode === "login" ? "Se connecter" : "Créer le compte"}
      </Button>
      {rootError ? (
        <p className="text-sm font-medium text-danger" role="alert">
          {rootError}
        </p>
      ) : null}
    </form>
  );
}

function isRegisterFormValues(values: AuthFormValues): values is RegisterFormValues {
  return "username" in values && "firstName" in values && "lastName" in values;
}

function getRegisterError(
  errors: Partial<Record<keyof RegisterFormValues, { message?: string }>>,
  field: keyof Pick<
    RegisterFormValues,
    "confirmPassword" | "firstName" | "lastName" | "username"
  >,
) {
  return errors[field]?.message;
}

function preventClipboardTransfer(event: ClipboardEvent<HTMLInputElement>) {
  event.preventDefault();
}

function PasswordMatch({
  confirmPassword,
  password,
}: {
  confirmPassword: string;
  password: string;
}) {
  if (!confirmPassword) {
    return null;
  }

  const isValid = password === confirmPassword;

  return (
    <p
      className={`-mt-2 flex items-center gap-2 text-[13.5px] font-medium transition-colors ${
        isValid ? "text-primary" : "text-[#606060]"
      }`}
    >
      <CircleCheck aria-hidden="true" className="h-4.5 w-4.5 shrink-0" />
      {isValid
        ? "Les mots de passe correspondent."
        : "Les mots de passe doivent correspondre."}
    </p>
  );
}

function PasswordToggleButton({
  isVisible,
  label,
  onToggle,
}: {
  isVisible: boolean;
  label: string;
  onToggle(): void;
}) {
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <button
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full text-[#606060] transition hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
      onClick={onToggle}
      type="button"
    >
      <Icon aria-hidden="true" className="h-5 w-5" />
    </button>
  );
}

function getServerErrorMessage(mode: "login" | "register") {
  return mode === "login"
    ? "Connexion impossible pour le moment."
    : "Création du compte impossible pour le moment.";
}
