"use client";

import Link from "next/link";
import { type ClipboardEvent, useState } from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { CircleCheck, Eye, EyeOff } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { createApplicationServices } from "@/shared/api/composition-root";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from "@/shared/ui";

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

export function AuthCard({
  mode,
  variant = "card",
}: {
  mode: "login" | "register";
  variant?: "card" | "plain";
}) {
  const formSchema = mode === "register" ? registerSchema : loginSchema;
  const searchParams = useSearchParams();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const {
    formState: { errors },
    handleSubmit,
    register,
    watch,
  } = useForm<AuthFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });
  const password = mode === "register" ? watch("password") ?? "" : "";
  const confirmPassword = mode === "register" ? watch("confirmPassword") ?? "" : "";
  const nextPath = searchParams.get("next");
  const loginHref = getAuthHref("/login", nextPath);
  const registerHref = getAuthHref("/register", nextPath);

  const form = (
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
        <form
          className={variant === "plain" ? "space-y-5" : "space-y-4"}
          onSubmit={handleSubmit(async (values) => {
            setSubmitError(null);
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
              }

              window.location.assign(getSafeNextPath(searchParams.get("next")));
            } catch {
              setSubmitError("Connexion impossible pour le moment.");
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
                label={
                  showPassword
                    ? "Masquer le mot de passe"
                    : "Afficher le mot de passe"
                }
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
          {mode === "register" ? (
            <>
              <PasswordRules password={password} />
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
            type="submit"
          >
            {mode === "login" ? "Se connecter" : "Créer le compte"}
          </Button>
          {submitError ? (
            <p className="text-sm font-medium text-danger" role="alert">
              {submitError}
            </p>
          ) : null}
        </form>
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
    return <div className="w-full">{form}</div>;
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      {form}
    </Card>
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

function PasswordRules({ password }: { password: string }) {
  const rules = [
    {
      label: "12 caractères ou plus.",
      isValid: password.length >= 12,
    },
    {
      label: "Au moins une majuscule.",
      isValid: /[A-Z]/.test(password),
    },
    {
      label: "Au moins un chiffre.",
      isValid: /\d/.test(password),
    },
    {
      label: "Au moins un caractère spécial.",
      isValid: /[^A-Za-z0-9]/.test(password),
    },
  ];

  return (
    <ul aria-label="Règles du mot de passe" className="-mt-1 space-y-2">
      {rules.map((rule) => (
        <li
          className={`flex items-center gap-2 text-[13.5px] font-medium transition-colors ${
            rule.isValid ? "text-primary" : "text-[#606060]"
          }`}
          key={rule.label}
        >
          <CircleCheck aria-hidden="true" className="h-4.5 w-4.5 shrink-0" />
          <span>{rule.label}</span>
        </li>
      ))}
    </ul>
  );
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
      className="flex h-9 w-9 items-center justify-center rounded-full text-[#606060] transition hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:shadow-focus-ring"
      onClick={onToggle}
      type="button"
    >
      <Icon aria-hidden="true" className="h-5 w-5" />
    </button>
  );
}

function getSafeNextPath(nextPath: string | null) {
  if (nextPath && /^\/app(\/|$)/.test(nextPath)) {
    return nextPath;
  }

  return "/app";
}

function getAuthHref(pathname: "/login" | "/register", nextPath: string | null) {
  if (nextPath && /^\/app(\/|$)/.test(nextPath)) {
    return `${pathname}?next=${encodeURIComponent(nextPath)}`;
  }

  return pathname;
}
