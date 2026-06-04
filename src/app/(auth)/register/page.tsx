import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AuthCard } from "@/presentation/auth/auth-card";
import { LoginLink } from "@/presentation/auth/auth-navigation-links";
import { AuthToastBanner } from "@/presentation/auth/auth-toast-banner";
import { LinkedInButton } from "@/presentation/auth/linkedin-button";
import { SovereignAIBadge } from "@/presentation/auth/sovereign-ai-badge";

export const metadata: Metadata = {
  title: "Créer un compte | Sovrum",
  description:
    "Crée ton compte Sovrum pour configurer ton agent IA souverain et garder le contrôle de tes démarches.",
};

export default function RegisterPage() {
  return (
    <main className="grid min-h-screen grid-cols-1 bg-[#fbfaed] text-[#1a1a1a] lg:grid-cols-2">
      <AuthToastBanner />
      <section className="hidden p-2 lg:flex" aria-label="Présentation Sovrum">
        <div className="relative w-full overflow-hidden rounded-3xl bg-primary px-14 py-12 text-[#fffff0]">
          <Link aria-label="Accueil Sovrum" className="relative z-10 inline-flex w-fit items-center gap-3" href="/">
            <SovrumMark className="h-8 w-8 text-[#fffff0]" />
            <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#fffff0]">Sovrum</span>
          </Link>

          <h1 className="absolute left-14 top-[41.5%] z-10 m-0 max-w-[590px] text-[76px] font-medium leading-[0.98] tracking-[-0.04em] text-[#fffff0]">
            Ton agent reste sous ton contrôle.
          </h1>
          <p className="absolute bottom-12 left-14 z-10 m-0 max-w-[430px] text-[16px] leading-[1.5] text-[#fffff0]/75">
            Crée ton espace, renseigne ton profil et valide chaque étape avant toute action.
          </p>
        </div>
      </section>

      <section className="relative flex min-h-screen items-center justify-center px-6 py-12 sm:px-10">
        <div className="absolute right-6 top-6 inline-flex items-center gap-2 text-[12px] text-[#606060] sm:right-10 sm:top-8 sm:gap-2.5 sm:text-[13.5px]">
          <span>Déjà inscrit ?</span>
          <LoginLink
            className="inline-flex items-center gap-1.5 border-b border-[#1a1a1a] pb-px font-medium tracking-[-0.01em] text-[#1a1a1a] transition hover:text-primary"
          >
            Se connecter
            <ArrowRight aria-hidden="true" className="h-3 w-3 text-[#606060]" />
          </LoginLink>
        </div>

        <div className="flex w-full max-w-[520px] flex-col">
          <Link aria-label="Accueil Sovrum" className="mb-10 inline-flex w-fit items-center gap-3 lg:hidden" href="/">
            <SovrumMark className="h-8 w-8 text-[#1a1a1a]" />
            <span className="text-[17px] font-semibold tracking-[-0.02em]">Sovrum</span>
          </Link>

          <div className="mb-3.5 inline-flex items-center gap-[7px] font-mono text-[10.5px] uppercase tracking-[0.16em] text-primary">
            <span className="inline-block h-[5px] w-[5px] rounded-full bg-primary" />
            Pour candidats
          </div>
          <SovereignAIBadge />
          <h2 className="m-0 text-[30px] font-medium leading-[1.15] tracking-[-0.02em] text-[#1a1a1a]">
            Créer ton espace Sovrum
          </h2>
          <p className="mt-3 text-[15px] text-[#606060]">
            Ces informations préparent ton profil candidat et restent modifiables.
          </p>

          <div className="mt-8 space-y-6">
            <LinkedInButton />
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-[#ede9dc]" />
              <span className="font-mono text-[11px] lowercase tracking-[0.08em] text-[#a19d92]">
                ou par email
              </span>
              <div className="h-px flex-1 bg-[#ede9dc]" />
            </div>
            <AuthCard mode="register" variant="plain" />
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
