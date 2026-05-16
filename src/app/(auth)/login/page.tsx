import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Connexion | JobAI",
  description:
    "Connectez-vous à JobAI pour structurer votre recherche, préparer vos dossiers et garder le contrôle de vos candidatures.",
};

const authProviders = [
  { label: "Continuer avec Facebook", icon: FacebookMark },
  { label: "Continuer avec Google", icon: GoogleMark },
  { label: "Continuer avec Microsoft", icon: MicrosoftMark },
];

export default function LoginPage() {
  return (
    <main className="grid min-h-screen grid-cols-1 bg-[#fbfaed] text-[#1a1a1a] lg:grid-cols-2">
      <section className="hidden p-2 lg:flex" aria-label="Présentation JobAI">
        <div className="relative flex w-full flex-col justify-between overflow-hidden rounded-3xl bg-primary px-14 py-12 text-[#fffff0]">
          <div className="pointer-events-none absolute inset-0 opacity-45">
            <div className="absolute inset-x-[-8%] top-24 h-px bg-white/24" />
            <div className="absolute inset-x-[-8%] top-[48%] h-px bg-white/16" />
            <div className="absolute left-[18%] top-[-18%] h-[55rem] w-[55rem] rounded-full border border-white/10" />
            <div className="absolute right-[-22rem] bottom-[-14rem] h-[44rem] w-[44rem] rounded-full border border-white/10" />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.10)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.10)_1px,transparent_1px)] bg-[size:78px_78px]" />
          </div>

          <Link aria-label="Accueil JobAI" className="relative z-10 inline-flex w-fit items-center gap-3" href="/">
            <JobAIMark className="h-8 w-8 text-[#fffff0]" />
            <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#fffff0]">JobAI</span>
          </Link>

          <div className="relative z-10 space-y-6">
            <h1 className="m-0 max-w-[620px] text-[76px] font-medium leading-[0.98] tracking-[-0.04em] text-[#fffff0]">
              Votre carrière mérite un copilote précis.
            </h1>
            <p className="m-0 max-w-[430px] text-[16px] leading-[1.5] text-[#fffff0]/75">
              Structurez votre recherche, préparez vos dossiers et gardez le contrôle à chaque étape.
            </p>
          </div>
        </div>
      </section>

      <section className="relative flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="absolute right-6 top-6 inline-flex items-center gap-2 text-[12px] text-[#606060] sm:right-10 sm:top-8 sm:gap-2.5 sm:text-[13.5px]">
          <span>Vous êtes recruteur ?</span>
          <a
            className="inline-flex items-center gap-1.5 border-b border-[#1a1a1a] pb-px font-medium tracking-[-0.01em] text-[#1a1a1a] transition hover:text-primary"
            href="mailto:contact@jobai.ch"
          >
            Contacter l&apos;équipe
            <ArrowRight aria-hidden="true" className="h-3 w-3 text-[#606060]" />
          </a>
        </div>

        <div className="flex w-full max-w-[360px] flex-col">
          <Link aria-label="Accueil JobAI" className="mb-10 inline-flex w-fit items-center gap-3 lg:hidden" href="/">
            <JobAIMark className="h-8 w-8 text-[#1a1a1a]" />
            <span className="text-[17px] font-semibold tracking-[-0.02em]">JobAI</span>
          </Link>

          <div className="mb-3.5 inline-flex items-center gap-[7px] font-mono text-[10.5px] uppercase tracking-[0.16em] text-primary">
            <span className="inline-block h-[5px] w-[5px] rounded-full bg-primary" />
            Pour candidats
          </div>
          <h2 className="m-0 text-[30px] font-medium leading-[1.15] tracking-[-0.02em] text-[#1a1a1a]">
            Bienvenue sur JobAI
          </h2>
          <p className="mt-3 text-[15px] text-[#606060]">
            Connectez-vous ou créez un compte pour démarrer.
          </p>

          <div className="relative mt-[22px]">
            <span className="absolute right-[14px] top-[-10px] z-[2]">
              <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#a19d92] bg-white px-[5px] py-[2px] font-sans text-[10px] font-medium leading-[1.2] tracking-[-0.005em] text-[#a19d92]">
                Dernière utilisation
              </span>
            </span>
            <button
              className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-full border border-primary bg-primary px-4 py-[13px] text-[14.5px] font-medium tracking-[-0.01em] text-[#fffff0] opacity-70 transition-colors"
              disabled
              title="Connexion LinkedIn à brancher à l'API auth"
              type="button"
            >
              <LinkedInMark className="h-[17px] w-[17px] text-[#fffff0]" />
              Continuer avec LinkedIn
            </button>
          </div>

          <p className="mt-[18px] text-left text-[12px] leading-[1.55] text-[#a19d92]">
            En continuant, vous acceptez nos{" "}
            <Link className="text-[#606060] underline transition hover:text-[#1a1a1a]" href="/legal/terms-of-service">
              Conditions
            </Link>{" "}
            et notre{" "}
            <Link className="text-[#606060] underline transition hover:text-[#1a1a1a]" href="/legal/privacy-policy">
              Politique de confidentialité
            </Link>
            .
          </p>

          <div className="mb-5 mt-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#ede9dc]" />
            <span className="font-mono text-[11px] lowercase tracking-[0.08em] text-[#a19d92]">
              ou continuer avec
            </span>
            <div className="h-px flex-1 bg-[#ede9dc]" />
          </div>

          <div className="flex items-center justify-center gap-4">
            {authProviders.map(({ label, icon: Icon }) => (
              <button
                aria-label={label}
                className="inline-flex h-[52px] w-[56px] cursor-not-allowed items-center justify-center rounded-[10px] border border-transparent bg-transparent opacity-60 transition-colors hover:border-[#ede9dc] hover:bg-[#fcfbed]"
                disabled
                key={label}
                title={`${label} à brancher à l'API auth`}
                type="button"
              >
                <Icon className="h-[27px] w-[27px]" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function JobAIMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="14.5" stroke="currentColor" strokeOpacity="0.45" />
      <circle cx="16" cy="16" r="10.5" fill="currentColor" fillOpacity="0.1" />
      <path
        d="M18.2 8.4v10.9c0 3-1.8 4.6-4.4 4.6-1.6 0-2.9-.6-3.8-1.6l1.7-2.1c.6.6 1.2.9 2 .9 1.1 0 1.8-.7 1.8-2V8.4h2.7Z"
        fill="currentColor"
      />
    </svg>
  );
}

function LinkedInMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="currentColor" viewBox="0 0 448 512">
      <path d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z" />
    </svg>
  );
}

function FacebookMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} fill="#1877F2" viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function MicrosoftMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24">
      <path d="M1 1h10v10H1z" fill="#F25022" />
      <path d="M13 1h10v10H13z" fill="#7FBA00" />
      <path d="M1 13h10v10H1z" fill="#00A4EF" />
      <path d="M13 13h10v10H13z" fill="#FFB900" />
    </svg>
  );
}
