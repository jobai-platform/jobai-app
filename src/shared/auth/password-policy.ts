import { z } from "zod";

export const passwordPolicyRules = [
  {
    label: "12 caractères ou plus.",
    test: (password: string) => password.length >= 12,
  },
  {
    label: "Au moins une majuscule.",
    test: (password: string) => /[A-Z]/.test(password),
  },
  {
    label: "Au moins un chiffre.",
    test: (password: string) => /\d/.test(password),
  },
  {
    label: "Au moins un caractère spécial.",
    test: (password: string) => /[^A-Za-z0-9]/.test(password),
  },
] as const;

export const passwordPolicySchema = z
  .string()
  .min(12, "Minimum 12 caractères")
  .regex(/[A-Z]/, "Ajoute au moins une majuscule")
  .regex(/\d/, "Ajoute au moins un chiffre")
  .regex(/[^A-Za-z0-9]/, "Ajoute au moins un caractère spécial");
