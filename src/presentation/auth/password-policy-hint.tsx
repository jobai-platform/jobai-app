import { CircleCheck } from "lucide-react";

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
];

export function PasswordPolicyHint({ password }: { password: string }) {
  return (
    <ul aria-label="Règles du mot de passe" className="-mt-1 space-y-2">
      {passwordPolicyRules.map((rule) => {
        const isValid = rule.test(password);

        return (
          <li
            className={`flex items-center gap-2 text-[13.5px] font-medium transition-colors ${
              isValid ? "text-primary" : "text-[#606060]"
            }`}
            key={rule.label}
          >
            <CircleCheck aria-hidden="true" className="h-4.5 w-4.5 shrink-0" />
            <span>{rule.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
