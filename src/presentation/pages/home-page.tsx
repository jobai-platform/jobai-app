import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  Building2,
  ChevronDown,
  FileCheck2,
  MapPin,
  Radar,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Badge, Button } from "@/shared/ui";
import { ThemeToggle } from "@/shared/theme/theme-toggle";

const metrics = [
  ["Inférence IA on-premise", "100%"],
  ["Données envoyées aux LLM tiers", "0"],
  ["Conformité", "nLPD"],
];

const rotatingProfiles = [
  {
    role: "Chef de produit IA",
    location: "Lausanne",
    cv: "92",
    letter: "Brouillon",
    skills: "12",
    match: "84%",
    ref: "SVR-PM-4208",
    photoUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=176&h=176&q=80",
  },
  {
    role: "Scientifique des données",
    location: "Zurich",
    cv: "88",
    letter: "Prêt",
    skills: "16",
    match: "81%",
    ref: "SVR-DS-9014",
    photoUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=176&h=176&q=80",
  },
  {
    role: "Chercheuse UX",
    location: "Genève",
    cv: "90",
    letter: "Revue",
    skills: "9",
    match: "79%",
    ref: "SVR-UX-7752",
    photoUrl:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=176&h=176&q=80",
  },
];

const jobRequestCards = [
  {
    company: "Entreprise tech romande",
    title: "Chef de produit IA",
    location: "Lausanne / hybride",
    contract: "Hybride",
    match: "84%",
    details: [
      "Roadmap IA, discovery et priorisation produit",
      "Stakeholders enterprise, allemand ou français utile",
    ],
    salary: "Salaire annoncé à confirmer",
    remaining: "Aperçu démo",
  },
  {
    company: "Institution financière suisse",
    title: "Analyste data et risque",
    location: "Zurich",
    contract: "Temps plein",
    match: "81%",
    details: [
      "Modèles de risque, reporting et gouvernance data",
      "SQL/Python, gouvernance interne, anglais professionnel",
    ],
    salary: "Salaire annoncé à confirmer",
    remaining: "Aperçu démo",
  },
  {
    company: "Scale-up produit suisse",
    title: "Ingénieur frontend",
    location: "Lausanne",
    contract: "Télétravail possible",
    match: "79%",
    details: [
      "React, TypeScript, design system et accessibilité",
      "Expérience produit B2C ou SaaS appréciée",
    ],
    salary: "Salaire annoncé à confirmer",
    remaining: "Aperçu démo",
  },
  {
    company: "Acteur e-commerce romand",
    title: "Responsable automatisation CRM",
    location: "Zurich / Ecublens",
    contract: "Hybride",
    match: "76%",
    details: [
      "Cycle de vie, segmentation et orchestration marketing",
      "Culture test-and-learn, privacy by design",
    ],
    salary: "Salaire annoncé à confirmer",
    remaining: "Aperçu démo",
  },
  {
    company: "Lab innovation IA",
    title: "Consultant solutions IA",
    location: "Lausanne",
    contract: "Temps plein",
    match: "74%",
    details: [
      "Ateliers clients, cadrage use cases et prototypes IA",
      "Capacité à traduire technique en valeur métier",
    ],
    salary: "Salaire annoncé à confirmer",
    remaining: "Aperçu démo",
  },
  {
    company: "Entreprise réglementée genevoise",
    title: "Responsable conformité sécurité",
    location: "Genève",
    contract: "Hybride sur site",
    match: "72%",
    details: [
      "Contrôles, auditabilité et gestion du risque fournisseur",
      "Connaissance LPD, sécurité fournisseur et contexte bancaire",
    ],
    salary: "Salaire annoncé à confirmer",
    remaining: "Aperçu démo",
  },
];

const demoCardBaseClassName =
  "group flex h-full min-h-[204px] flex-col rounded-[8px] border border-[#d7d2ba] bg-[#fffff3] p-5 text-[#1a1a1a] shadow-[0_0_0_1px_rgba(255,255,255,0.18)_inset] transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#c7bea0] hover:shadow-[0_10px_24px_rgba(26,26,26,0.04)]";

const demoCardMetaClassName = "text-[12px] font-medium text-[#6c6a61]";

const workflow = [
  {
    title: "Clarifier le profil",
    body: "Parcours, compétences, contraintes et objectifs sont structurés avant toute recommandation.",
    icon: UserCheck,
  },
  {
    title: "Cibler les opportunités",
    body: "Prioriser les rôles pertinents plutôt que multiplier les envois ou les signaux faibles.",
    icon: Radar,
  },
  {
    title: "Préparer les dossiers",
    body: "CV, lettres de motivation et arguments sont adaptés au poste avant revue candidat.",
    icon: FileCheck2,
  },
  {
    title: "Valider puis agir",
    body: "Tu gardes le dernier mot. Aucun envoi, prise de contact ou changement d'état ne part sans validation explicite.",
    icon: ClipboardCheck,
  },
];

const verificationTags = ["CV", "LM", "SK", "ID"];
const barcodeBars = [3, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3, 2, 1, 3, 1, 2, 1, 2];
const faqItems = [
  {
    question: "Sovrum envoie-t-il des candidatures automatiquement ?",
    answer:
      "Non. Sovrum cherche, score, prépare et explique. Toute action sortante reste contrôlée par toi.",
  },
  {
    question: "Les données sont-elles traitées de manière souveraine ?",
    answer:
      "Oui, par architecture. L'inférence IA tourne sur notre infrastructure en Suisse, avec des modèles locaux. Aucune donnée candidat n'est envoyée à OpenAI, Anthropic, Google ou tout autre fournisseur LLM tiers. Conforme nLPD et GDPR.",
  },
  {
    question: "Puis-je garder la main avant toute action externe ?",
    answer:
      "Oui. Le parcours est conçu pour que tu valides chaque étape clé avant tout envoi ou changement d'état.",
  },
  {
    question: "Combien coûte Sovrum ?",
    answer:
      "Un accès candidat est prévu pour démarrer gratuitement pendant la phase pilote. Les plans Pro et OCE seront publiés séparément, sans engagement caché.",
  },
];

const footerGroups = [
  {
    title: "Plateforme",
    links: [
      { label: "Espace candidat", href: "/register" },
      { label: "Fonctionnement", href: "#fonctionnement" },
      { label: "Contrôle du parcours", href: "#faq" },
      { label: "Hébergement suisse", href: "#oce" },
    ],
  },
  {
    title: "Ressources",
    links: [
      { label: "FAQ", href: "#faq" },
      { label: "Sécurité", href: "#faq" },
      { label: "Contact", href: "mailto:support@sovrum.ch" },
      { label: "Nouveautés", href: "#fonctionnement" },
    ],
  },
  {
    title: "Entreprise",
    links: [
      { label: "À propos", href: "#oce" },
      { label: "OCE", href: "#oce" },
      { label: "Contacter l'équipe", href: "mailto:support@sovrum.ch" },
      { label: "Mentions légales", href: "mailto:support@sovrum.ch" },
    ],
  },
];

export function HomePage() {
  return (
    <main className="marketing-page">
      <section className="relative z-10 mx-3 overflow-visible rounded-[1.75rem] bg-primary text-primary-foreground sm:mx-4 lg:mx-6">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.75rem] opacity-50">
          <div className="absolute inset-x-[-10%] top-24 h-px bg-white/25" />
          <div className="absolute inset-x-[-10%] top-[54%] h-px bg-white/20" />
          <div className="absolute left-1/2 top-0 h-40 w-px bg-white/40" />
          <div className="absolute left-[8%] top-[46%] h-[34rem] w-[34rem] rounded-full border border-white/10" />
          <div className="absolute right-[-8rem] top-[38%] h-[32rem] w-[32rem] rounded-full border border-white/10" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.10)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.10)_1px,transparent_1px)] bg-[size:72px_72px]" />
        </div>

        <div className="relative mx-auto flex min-h-[calc(100vh-132px)] w-full max-w-7xl flex-col items-center px-4 pb-52 pt-36 text-center sm:px-6 lg:px-8 lg:pb-60">
          <div className="relative mb-8 hidden h-[19.5rem] w-[13.5rem] flex-col items-center sm:flex">
            <svg
              aria-hidden="true"
              className="absolute -top-40 z-0 h-52 w-28 overflow-visible"
              fill="none"
              preserveAspectRatio="none"
              viewBox="0 0 180 500"
            >
              <path d="M86 0 C 84 130, 30 320, 90 500" fill="none" stroke="#050507" strokeLinecap="round" strokeWidth="3" />
              <path d="M94 0 C 96 130, 150 320, 90 500" fill="none" stroke="#050507" strokeLinecap="round" strokeWidth="3" />
              <path d="M86 0 C 84 130, 30 320, 90 500" fill="none" stroke="rgba(255,255,255,0.18)" strokeLinecap="round" strokeWidth="0.8" transform="translate(-0.6, 0.6)" />
              <path d="M94 0 C 96 130, 150 320, 90 500" fill="none" stroke="rgba(255,255,255,0.14)" strokeLinecap="round" strokeWidth="0.8" transform="translate(0.6, 0.6)" />
            </svg>

            <div className="jobai-hanging-card relative z-10 mt-16 w-[13.5rem]">
              <div className="absolute left-1/2 top-[-7px] z-30 h-[14px] w-[36px] -translate-x-1/2">
                <div className="absolute inset-0 rounded-full border border-[#d7d2ba] bg-[#ece7cf]" />
                <div className="absolute left-1/2 top-1/2 h-[6px] w-[16px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fbfaed]" />
                <div className="absolute left-2 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-primary" />
                <div className="absolute right-2 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-primary" />
              </div>

              <div className="relative overflow-hidden rounded-[16px] border border-[#d7d2ba] bg-[#fbfaed] text-[#0b1020]">
                <div className="flex items-center justify-between bg-primary px-3 py-1.5">
                  <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#fbfaed]">
                    Candidat
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    <span className="font-mono text-[8.5px] uppercase tracking-wider text-[#fbfaed]/90">
                      Verifie
                    </span>
                  </div>
                </div>

                <div className="relative h-[16.9rem]">
                {rotatingProfiles.map((profile, index) => (
                  <div
                    className="jobai-profile-slide absolute inset-x-0 top-0"
                    key={profile.role}
                    style={{ animationDelay: `${index * 2.2}s` }}
                    >
                    <div className="flex flex-col items-center px-3 pt-3 pb-2">
                      <div className="relative h-[88px] w-[88px] rounded-full border-2 border-[#d7d2ba] bg-[#ece7cf] p-1">
                        <Image
                          alt=""
                          className="h-full w-full rounded-full object-cover"
                          draggable={false}
                          height={88}
                          loading={index === 0 ? "eager" : "lazy"}
                          src={profile.photoUrl}
                          unoptimized
                          width={88}
                        />
                        <div className="pointer-events-none absolute inset-1 rounded-full ring-1 ring-black/5" />
                        <div className="absolute -bottom-1 -right-1 flex h-[28px] w-[28px] items-center justify-center rounded-full border-[3px] border-[#fbfaed] bg-primary">
                          <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-[#fbfaed]" />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-0.5 px-3 pb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold tracking-normal text-foreground">
                          Profil candidat
                        </span>
                        <span aria-label="Suisse" className="text-[12px] leading-none">
                          CH
                        </span>
                      </div>
                      <span className="font-mono text-[8.5px] uppercase tracking-[0.05em] text-slate-500">
                        {profile.role}
                      </span>
                    </div>

                    <div className="mx-3 mt-1.5 mb-2 grid grid-cols-4 gap-1 rounded-[6px] border border-[#e4dfc9] bg-white/45 px-1 py-1.5">
                      {[
                        ["CV", profile.cv],
                        ["LM", profile.letter],
                        ["COMP.", profile.skills],
                        ["SCORE", profile.match],
                      ].map(([label, value]) => (
                        <div className="flex flex-col items-center" key={label}>
                          <span className="font-mono text-[10px] font-semibold leading-none tabular-nums text-foreground">
                            {value}
                          </span>
                          <span className="mt-0.5 font-mono text-[6px] uppercase tracking-[0.12em] text-slate-500">
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-center gap-1 px-3 pb-2">
                      {verificationTags.map((tag) => (
                        <div className="flex h-[16px] items-center justify-center gap-0.5 rounded-full border border-[#d7d2ba] bg-[#fffdf1] px-1.5" key={tag}>
                          <CheckCircle2 aria-hidden="true" className="h-2 w-2 text-success" />
                          <span className="font-mono text-[7px] tracking-wider text-slate-500">{tag}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-end gap-[1.5px] border-t border-[#e4dfc9] px-3 py-1.5">
                      {barcodeBars.map((width, barIndex) => (
                        <span
                          className="bg-slate-700/80"
                          key={`${profile.ref}-${barIndex}`}
                          style={{ height: 12, width }}
                        />
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-[#e4dfc9] bg-[#fffdf1] px-3 py-1.5">
                      <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-slate-500">
                        Sovrum
                      </span>
                      <span className="font-mono text-[7.5px] tracking-[0.12em] text-slate-500">
                        {profile.ref}
                      </span>
                    </div>
                  </div>
                ))}
                </div>

                <div className="jobai-card-shimmer pointer-events-none absolute inset-y-0 w-[40%]" />
              </div>
            </div>
          </div>

          <Badge className="border-white/20 bg-white/10 text-white" tone="blue">
            Agent carrière IA souverain suisse
          </Badge>
          <h1 className="mt-6 max-w-5xl text-balance text-5xl font-black leading-[0.98] sm:text-6xl lg:text-7xl">
            Ton agent IA qui cherche ton prochain job, sans jamais partager tes données.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/78 sm:text-lg">
            Ton agent IA cherche ton prochain poste en Romandie, score chaque opportunité et prépare tes candidatures, sans jamais envoyer ton CV à OpenAI ou Anthropic. Inférence 100% sur notre infrastructure en Suisse. Conforme nLPD.
          </p>
          <div className="mt-8 flex w-full max-w-md flex-col justify-center gap-3 sm:flex-row">
            <Button asChild className="bg-[#fbfaed] text-primary hover:bg-white" size="lg">
              <Link href="/register">
                Créer mon agent
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              className="border-white/25 bg-white/10 text-white hover:bg-white/15"
              size="lg"
              variant="secondary"
            >
              <Link href="#fonctionnement">Voir comment ça marche</Link>
            </Button>
          </div>

          <div className="mt-10 inline-flex max-w-full flex-wrap justify-center overflow-hidden rounded-full border border-white/20 bg-white/10 px-2 py-2 text-xs backdrop-blur">
            {metrics.map(([label, value]) => (
              <div className="flex items-center gap-2 border-white/20 px-4 py-1.5 [&:not(:last-child)]:border-r" key={label}>
                <span className="text-white/65">{label}</span>
                <span className="font-mono font-bold text-white">{value}</span>
              </div>
            ))}
          </div>
        </div>

      </section>

      <section className="marketing-section-shell relative z-20 -mt-40 overflow-hidden border-b px-4 pb-14 pt-28 sm:px-6 lg:-mt-48 lg:px-8 lg:pt-32">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-[radial-gradient(circle_at_50%_0%,rgba(0,78,255,0.30),transparent_62%)]" />
        <div className="relative mx-auto max-w-7xl">
          <div className="mb-6 flex flex-col gap-2 text-white sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge className="border-white/20 bg-white/10 text-white" tone="blue">
                Aperçu de démonstration
              </Badge>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">
                Ces opportunités illustrent le fonctionnement du SearchAgent. Les entreprises sont génériques jusqu&apos;au branchement des offres réelles.
              </p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {jobRequestCards.map((job) => (
              <article
                className={demoCardBaseClassName}
                key={`${job.company}-${job.title}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full border border-[#d7d2ba] bg-[#ece7cf]">
                      <BriefcaseBusiness aria-hidden="true" className="h-3.5 w-3.5 text-[#6c6a61]" />
                    </div>
                    <span className={demoCardMetaClassName}>{job.company}</span>
                  </div>
                  <Link
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2454ff] opacity-0 transition-opacity duration-200 hover:text-[#1a1a1a] focus:opacity-100 focus-visible:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2454ff] focus-visible:outline-offset-2 group-hover:opacity-100"
                    href="/register"
                  >
                    Analyser ce poste
                    <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <h2 className="mt-5 text-[18px] font-semibold leading-[1.25] tracking-[-0.015em] text-[#1a1a1a]">
                  {job.title}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6c6a61]">
                    <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-[#2454ff]" />
                    {job.location}
                  </span>
                  <span className="text-[12px] font-medium text-[#6c6a61]">{job.contract}</span>
                </div>
                <ul className="mt-4 space-y-2 text-sm leading-6 text-[#6c6a61]">
                  {job.details.map((detail) => (
                    <li className="flex gap-2" key={detail}>
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#6c6a61]/45" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-end justify-between gap-4 border-t border-[#e4dfc9] pt-4">
                  <div>
                    <p className="text-xs font-medium text-[#a19d92]">Rémunération</p>
                    <p className="mt-1 font-mono text-[18px] font-bold tracking-[-0.02em] text-[#1a1a1a]">{job.salary}</p>
                  </div>
                  <p className="pb-1 text-right text-xs font-semibold text-[#6c6a61]">
                    {job.remaining}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Button
              asChild
              className="h-14 rounded-full bg-[#fbfaed] px-8 text-base text-[#111318] hover:bg-white"
              size="lg"
            >
              <Link href="/register">
                Explorer les opportunités
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section
        id="fonctionnement"
        className="relative mx-3 overflow-hidden rounded-[1.75rem] bg-primary px-4 py-12 text-primary-foreground sm:mx-4 sm:px-6 lg:mx-6 lg:px-8 lg:py-16"
        style={{ marginBottom: "1.5em" }}
      >
        <div className="pointer-events-none absolute inset-0 opacity-55">
          <div className="absolute inset-x-0 top-10 h-px bg-white/22" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/18" />
          <div className="absolute inset-y-0 left-[8%] w-px bg-white/16" />
          <div className="absolute inset-y-0 right-[5%] w-px bg-white/12" />
          <div className="absolute left-[16%] top-[-8%] h-[120%] w-[120%] rounded-full border border-white/12" />
          <div className="absolute right-[-10%] top-[14%] h-[90%] w-[90%] rounded-full border border-white/10" />
        </div>

        <div className="relative mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1fr_minmax(360px,1fr)] lg:items-center lg:gap-12">
          <div className="pt-4 lg:pt-8">
            <Badge className="border-white/20 bg-white/10 text-white" tone="blue">
              Fonctionnement
            </Badge>
            <h2 className="mt-6 max-w-[600px] text-balance text-3xl font-medium leading-[1.08] tracking-[-1.5px] sm:text-4xl lg:text-[50px]">
              Quatre étapes pour passer du profil à l’action.
            </h2>
            <p className="mt-6 max-w-[500px] text-lg font-medium leading-relaxed text-white/80">
              Du profil à la validation, le parcours reste explicite, contrôlé et lisible.
            </p>

            <div className="mt-10 max-w-[500px]">
              {workflow.map((step, index) => {
                const Icon = step.icon;
                return (
                  <article className="flex gap-6 border-b border-white/15 py-4 lg:py-5 first:border-t first:border-t-white/15" key={step.title}>
                    <span className="font-mono text-lg font-medium text-white/50">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <div className="flex items-center gap-3">
                        <Icon aria-hidden="true" className="h-[18px] w-[18px] text-white" />
                        <h3 className="text-xl font-medium text-white lg:text-[1.7rem]">{step.title}</h3>
                      </div>
                      <p className="mt-2 text-base leading-relaxed text-white/70">{step.body}</p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-6">
              <Link className="inline-flex items-center gap-2 text-base font-medium text-white transition hover:text-white" href="/register">
                Configurer mon SearchAgent
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative flex min-h-[340px] items-center justify-center lg:min-h-[420px]">
            <div className="relative h-[420px] w-full max-w-[700px] lg:-translate-x-4 xl:-translate-x-8">
              <div className="pointer-events-none absolute left-[68%] top-10 hidden -translate-x-1/2 lg:block" aria-hidden="true">
                <div className="animate-[howItWorksFloat1_3s_ease-in-out_infinite]">
                  <div className="w-[170px] rounded-[10px] border border-[#d7d2ba] bg-[#fbfaed] px-3 py-2.5 text-[#111318]">
                    <div className="mb-1.5 inline-flex items-center gap-1 rounded-full border border-[#9fe6c4] bg-[#dff6ec] px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#18a85a]">
                      <span className="h-1 w-1 rounded-full bg-[#18a85a]" />
                      Compatible
                    </div>
                    <p className="text-[12px] font-medium leading-tight text-[#111318]">PM seniors</p>
                    <p className="text-[10px] leading-tight text-[#5b5c57]">Entretien 30 min</p>
                  </div>
                </div>
              </div>

              <div className="pointer-events-none absolute left-1/2 top-[52%] hidden -translate-x-1/2 -translate-y-1/2 lg:block">
                <div className="animate-[howItWorksFloat2_3.5s_ease-in-out_infinite_0.5s]">
                  <div className="relative w-[198px] rounded-[14px] border border-[#d7d2ba] bg-[#fbfaed] text-[#0b1020]">
                    <div className="relative overflow-hidden rounded-[14px]">
                      <div className="flex items-center justify-between bg-primary px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#fbfaed]">
                        <span>Expert</span>
                        <span className="inline-flex items-center gap-1 text-[#fbfaed]/90">
                          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                          Niveau 1
                        </span>
                      </div>
                      <div className="flex flex-col items-center px-3 pt-4 pb-2">
                        <div className="relative h-[80px] w-[80px] overflow-hidden rounded-full border-2 border-[#d7d2ba] bg-[#ece7cf] p-1">
                          <Image
                            alt=""
                            className="h-full w-full rounded-full object-cover"
                            height={80}
                            src={rotatingProfiles[1].photoUrl}
                            unoptimized
                            width={80}
                          />
                          <div className="absolute -bottom-1 -right-1 flex h-[26px] w-[26px] items-center justify-center rounded-full border-[3px] border-[#fbfaed] bg-primary text-white">
                            <ShieldCheck aria-hidden="true" className="h-3 w-3" />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-center gap-0.5 px-3 pb-1 text-center">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] font-medium tracking-[-0.02em] text-foreground">
                            Olivier Brown
                          </span>
                          <span aria-label="Suisse" className="text-[12px] leading-none">
                            CH
                          </span>
                        </div>
                        <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-slate-500">
                          Ingénieur logiciel senior
                        </span>
                      </div>

                      <div className="mx-3 mt-1.5 mb-2 grid grid-cols-3 gap-1 rounded-[6px] border border-[#e4dfc9] bg-white/40 px-1 py-1.5">
                        {[
                          ["7", "ANS"],
                          ["143", "DOSSIERS"],
                          ["CHF 145", "TAUX"],
                        ].map(([value, label]) => (
                          <div className="flex flex-col items-center" key={label}>
                            <span className="font-mono text-[11px] font-semibold leading-none tabular-nums text-foreground">
                              {value}
                            </span>
                            <span className="mt-0.5 font-mono text-[7px] uppercase tracking-[0.1em] text-slate-500">
                              {label}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-center gap-1 px-3 pb-2">
                        {verificationTags.map((tag) => (
                          <div className="flex h-[16px] items-center justify-center gap-0.5 rounded-full border border-[#d7d2ba] bg-[#fffdf1] px-1.5" key={tag}>
                            <CheckCircle2 aria-hidden="true" className="h-2 w-2 text-success" />
                            <span className="font-mono text-[7px] tracking-wider text-slate-500">{tag}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-end gap-[1.5px] border-t border-[#e4dfc9] px-3 py-1.5">
                        {barcodeBars.map((width, barIndex) => (
                          <span
                            className="bg-slate-700/80"
                            key={`workflow-${barIndex}`}
                            style={{ height: 12, width }}
                          />
                        ))}
                      </div>

                      <div className="flex items-center justify-between border-t border-[#e4dfc9] bg-[#fffdf1] px-3 py-1.5">
                        <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-slate-500">
                          Sovrum
                        </span>
                        <span className="font-mono text-[7.5px] tracking-[0.12em] text-slate-500">
                          SVR-B22F-4581
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pointer-events-none absolute left-[8%] bottom-10 hidden lg:block" aria-hidden="true">
                <div className="animate-[howItWorksFloat2_3.5s_ease-in-out_infinite_0.5s]">
                  <div className="w-[160px] rounded-[10px] border border-[#d7d2ba] bg-[#fbfaed] px-3 py-2.5 text-[#111318]">
                    <div className="mb-1.5 flex items-center gap-1.5">
                      <div className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#9fe6c4] bg-[#dff6ec]">
                        <CheckCircle2 aria-hidden="true" className="h-2 w-2 text-success" />
                      </div>
                      <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#5d63c3]">
                        Validation
                      </span>
                    </div>
                    <p className="text-[12px] font-medium leading-tight text-[#111318]">Entretien synchronisé</p>
                    <p className="text-[10px] leading-tight text-[#5b5c57]">Validation en attente</p>
                  </div>
                </div>
              </div>

              <div className="pointer-events-none absolute right-[4%] bottom-8 hidden lg:block" aria-hidden="true">
                <div className="animate-[howItWorksFloat3_2.8s_ease-in-out_infinite_1s]">
                  <div className="w-[160px] rounded-[10px] border border-[#d7d2ba] bg-[#fbfaed] px-3 py-2.5 text-[#111318]">
                    <div className="mb-1.5 flex items-center gap-1.5">
                      <div className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0050ff]">
                        <Radar aria-hidden="true" className="h-2.5 w-2.5 text-[#fbfaed]" />
                      </div>
                      <span className="font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#0050ff]">Analyse IA</span>
                    </div>
                    <p className="text-[14px] font-semibold leading-tight text-[#111318]">Score 88%</p>
                    <p className="text-[10px] leading-tight text-[#5b5c57]">Prêt pour revue</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="marketing-faq px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-20 lg:pt-12">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-black tracking-[-0.04em] sm:text-5xl">FAQ</h2>
          <p className="marketing-section-muted mx-auto mt-4 max-w-2xl text-base leading-7 sm:text-lg">
            Le parcours reste explicite. Pour toute autre question, écris à support@sovrum.ch.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-4xl">
          <div className="marketing-faq-rule border-t">
            {faqItems.map((item, index) => (
              <details
                className="marketing-faq-rule group border-b py-5"
                key={item.question}
                open={index === 0}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6">
                  <span className="text-lg font-medium leading-7 sm:text-[1.55rem]">
                    {item.question}
                  </span>
                  <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                    <ChevronDown
                      aria-hidden="true"
                      className="absolute h-5 w-5 transition-opacity group-open:opacity-0"
                    />
                    <span className="absolute h-px w-4 bg-current transition-opacity group-open:opacity-100" />
                  </span>
                </summary>
                <p className="marketing-section-muted mt-5 max-w-3xl text-base leading-8">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section
        className="mx-3 rounded-[1.75rem] bg-primary px-4 py-12 text-primary-foreground sm:mx-4 sm:px-6 lg:mx-6 lg:px-8 lg:py-16"
        style={{ marginTop: "1em" }}
      >
        <div className="relative mx-auto flex min-h-[740px] max-w-7xl flex-col overflow-hidden">
          <div className="pointer-events-none absolute inset-0 opacity-45">
            <div className="absolute inset-x-0 top-10 h-px bg-white/20" />
            <div className="absolute inset-x-0 top-1/2 h-px bg-white/16" />
            <div className="absolute inset-y-0 left-[7%] w-px bg-white/14" />
            <div className="absolute inset-y-0 right-[7%] w-px bg-white/10" />
            <div className="absolute left-[17%] top-[-10%] h-[125%] w-[125%] rounded-full border border-white/10" />
            <div className="absolute right-[-12%] top-[18%] h-[88%] w-[88%] rounded-full border border-white/10" />
          </div>

          <div className="relative flex flex-1 items-center justify-center py-16 lg:py-20">
            <div className="pointer-events-none absolute left-[9%] top-[24%] hidden lg:block">
              <div className="jobai-card-float h-[112px] w-[112px] rounded-[24px] bg-[#2a2a2a]">
                <div className="absolute inset-3 rounded-[20px] bg-[#0c1cff]">
                  <FileCheck2 className="absolute left-4 top-4 h-7 w-7 text-white/85" aria-hidden="true" />
                  <div className="absolute left-4 top-12 h-0.5 w-11 bg-white/25" />
                  <div className="absolute left-4 top-[3.35rem] h-0.5 w-9 bg-white/25" />
                  <div className="absolute left-4 top-[4.1rem] h-0.5 w-12 bg-white/25" />
                  <div className="absolute left-4 top-[4.85rem] h-0.5 w-8 bg-white/25" />
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute right-[9%] top-[24%] hidden lg:block">
              <div className="jobai-card-float rounded-[24px] bg-[#2a2a2a] p-3">
                <div className="flex h-[112px] w-[112px] items-center justify-center rounded-[18px] bg-[#0c1cff]">
                  <div className="grid place-items-center rounded-[18px] bg-white/10 p-3 text-center text-white">
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/65">Dec.</span>
                    <span className="text-3xl font-black leading-none">28</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute left-[12%] bottom-[22%] hidden lg:block">
              <div className="jobai-card-float rounded-[24px] bg-[#2a2a2a] p-3">
                <div className="flex h-[108px] w-[108px] items-center justify-center rounded-[18px] bg-[#0c1cff]">
                  <div className="relative h-[76px] w-[76px] rounded-[18px] bg-black/35">
                    <CheckCircle2 className="absolute left-3 top-3 h-5 w-5 text-white" aria-hidden="true" />
                    <div className="absolute right-3 top-3 rounded-full bg-white/15 px-2 py-1 text-[10px] font-semibold text-white">
                      Sovrum
                    </div>
                    <div className="absolute left-3 bottom-3 h-3 w-3 rounded-full bg-white/85" />
                    <div className="absolute left-7 bottom-3 h-3 w-3 rounded-full bg-white/25" />
                  </div>
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute right-[11%] bottom-[22%] hidden lg:block">
              <div className="jobai-card-float rounded-[24px] bg-[#2a2a2a] p-3">
                <div className="flex h-[108px] w-[108px] items-center justify-center rounded-[18px] bg-[#0c1cff]">
                  <div className="relative h-[76px] w-[76px] rounded-full border border-white/10 bg-black/35">
                    <div className="absolute inset-4 rounded-full border border-white/10" />
                    <div className="absolute inset-x-4 bottom-4 h-0.5 rounded-full bg-white/25" />
                    <div className="absolute inset-x-6 bottom-5 h-0.5 rotate-[-18deg] rounded-full bg-white/35" />
                    <span className="absolute right-[-6px] top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-2 py-1 text-[11px] font-semibold text-white">
                      24h
                    </span>
                    <div className="absolute inset-x-5 bottom-3 h-5 rounded-b-full border-b-[10px] border-l-[10px] border-r-[10px] border-b-white/65 border-l-transparent border-r-transparent" />
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center rounded-md border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">
                Prêt à reprendre le contrôle ?
              </span>
              <h2 className="mt-6 text-balance text-4xl font-black leading-[0.98] sm:text-5xl lg:text-[4.75rem]">
                Lance ton agent IA et trouve ton prochain poste sans diffuser ton CV.
              </h2>
              <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-8 text-white/78 sm:text-xl">
                En 2 minutes, configure ton SearchAgent: tes critères, ton secteur, ta zone. Toutes les analyses tournent sur notre infrastructure en Suisse, sans envoi à OpenAI, Anthropic ou Google.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild className="bg-[#fbfaed] text-primary hover:bg-white" size="lg">
                  <Link href="/register">
                    Créer mon compte
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild className="border-white/25 bg-white/10 text-white hover:bg-white/15" size="lg" variant="secondary">
                  <Link href="#fonctionnement">
                    Voir la démo
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          <section
            id="oce"
            className="relative mx-auto mb-4 w-full max-w-6xl border-t border-white/15 px-0 py-10 text-white md:px-10 lg:py-12"
          >
            <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
              <div>
                <Badge className="border-white/20 bg-white/10 text-white" tone="blue">
                  Vous êtes un Office Cantonal de l&apos;Emploi (OCE) ?
                </Badge>
                <h2 className="mt-5 max-w-3xl text-balance text-3xl font-black leading-tight sm:text-4xl">
                  Sovrum pour les conseillers OCE en Romandie.
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-7 text-white/75">
                  Multi-dossier dashboard, pré-scoring multi-dimensionnel, génération de CV et lettres, exports PDF/Excel. Conforme nLPD par architecture. Pilot gratuit de 6 mois pour les OCE romands.
                </p>
              </div>
              <div className="grid gap-3 text-sm text-white/75 sm:grid-cols-2 lg:grid-cols-1">
                {[
                  "Vue conseillers par portefeuille",
                  "Scoring explicable avant validation",
                  "Exports prêts pour suivi administratif",
                ].map((item) => (
                  <div className="flex items-center gap-3 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-3" key={item}>
                    <Building2 aria-hidden="true" className="h-4 w-4 shrink-0 text-white" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="bg-[#fbfaed] text-primary hover:bg-white" size="lg">
                <Link href="mailto:support@sovrum.ch?subject=Pilot%20OCE%20Sovrum">
                  Demander un pilot
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild className="border-white/25 bg-white/10 text-white hover:bg-white/15" size="lg" variant="secondary">
                <Link href="mailto:support@sovrum.ch?subject=White%20paper%20Sovrum%20OCE">
                  Lire le white paper
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </section>

          <footer className="relative mt-auto px-0 pb-7 pt-12 sm:px-2 md:px-10 lg:px-8" role="contentinfo">
            <div className="mx-auto flex max-w-7xl flex-col gap-10">
              <div className="grid gap-12 md:grid-cols-5">
                <div className="space-y-6 md:col-span-2">
                  <Link aria-label="Sovrum home" className="inline-flex items-center gap-3" href="/">
                    <span className="grid h-8 w-8 place-items-center rounded-full border border-white/35 bg-white/10 text-sm font-bold text-white">
                      S
                    </span>
                    <span className="text-sm font-semibold text-white">Sovrum</span>
                  </Link>
                  <p className="max-w-sm text-sm leading-6 text-balance text-white/80">
                    Espace IA souverain suisse qui t&apos;aide à structurer ta recherche, préparer tes dossiers et garder le contrôle de chaque action.
                  </p>
                </div>

                <div className="col-span-3 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {footerGroups.map((group) => (
                    <div className="space-y-4 text-sm" key={group.title}>
                      <span className="block font-medium text-white/60">{group.title}</span>
                      <div className="flex flex-wrap gap-4 sm:flex-col">
                        {group.links.map((item) => (
                          <Link className="block text-white transition duration-150 hover:text-white/80" href={item.href} key={item.label}>
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px bg-white/20" />

              <div className="flex flex-col gap-4 text-xs sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-4">
                  <ThemeToggle />
                </div>
                <div className="flex flex-wrap items-center gap-6 text-sm text-white/60">
                  <Link className="transition duration-150 hover:text-white" href="mailto:support@sovrum.ch?subject=Politique%20de%20confidentialite">
                    Politique de confidentialité
                  </Link>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                    <span>Conforme nLPD - Hébergement Suisse</span>
                  </div>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </section>
      <div className="marketing-copyright px-4 py-7 text-center text-sm font-semibold">
        © 2026 Sovrum SA - Tous droits réservés
      </div>
    </main>
  );
}
