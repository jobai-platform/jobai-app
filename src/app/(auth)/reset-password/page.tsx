import Link from "next/link";
import { ResetPasswordForm } from "@/presentation/auth/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-[#f8f5ec] text-[#1a1a1a]">
      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-10">
        <div className="flex w-full max-w-[460px] flex-col">
          <Link aria-label="Accueil Sovrum" className="mb-10 inline-flex w-fit items-center gap-3" href="/">
            <SovrumMark className="h-8 w-8 text-[#1a1a1a]" />
            <span className="text-[17px] font-semibold tracking-[-0.02em]">Sovrum</span>
          </Link>

          <div className="mb-3.5 inline-flex items-center gap-[7px] font-mono text-[10.5px] uppercase tracking-[0.16em] text-primary">
            <span className="inline-block h-[5px] w-[5px] rounded-full bg-primary" />
            Nouveau mot de passe
          </div>
          <h1 className="m-0 text-[32px] font-medium leading-[1.12] tracking-[-0.03em] text-[#1a1a1a]">
            Sécuriser ton accès Sovrum
          </h1>
          <p className="mt-3 text-[15px] leading-6 text-[#606060]">
            Choisis un mot de passe robuste. Le lien de réinitialisation ne peut être utilisé qu’une seule fois.
          </p>

          <div className="mt-8 rounded-[28px] border border-[#ede9dc] bg-[#fffff0] p-6 shadow-[0_24px_80px_rgba(26,26,26,0.08)]">
            <ResetPasswordForm />
          </div>
        </div>
      </section>
    </main>
  );
}

function SovrumMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="14.5" stroke="currentColor" strokeOpacity="0.45" />
      <circle cx="16" cy="16" r="10.5" fill="currentColor" fillOpacity="0.1" />
      <path
        d="M20.8 10.5c-1.1-.7-2.6-1.2-4.1-1.2-1.7 0-2.8.6-2.8 1.7 0 1.2 1.4 1.5 3.4 2 2.6.6 5.1 1.6 5.1 4.8 0 3.5-2.8 5.6-6.7 5.6-2.3 0-4.6-.7-6.1-1.9l1.3-2.5c1.2.9 3.1 1.6 4.8 1.6 1.9 0 3.1-.8 3.1-2.1 0-1.2-1.2-1.6-3.5-2.1-2.7-.6-5-1.6-5-4.9 0-3 2.4-5 6.2-5 2.1 0 4 .6 5.3 1.4l-1 2.6Z"
        fill="currentColor"
      />
    </svg>
  );
}
