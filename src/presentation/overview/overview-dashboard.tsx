"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import {
  Check,
  ChevronRight,
  CircleDashed,
  Clock3,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import type { CandidateProfile } from "@/domain/profile/candidate-profile";
import type { SearchAgentSummary } from "@/domain/search-agent/search-agent";
import { StatusChip } from "@/shared/ui";

type JobTab = "opportunities" | "applied" | "awaiting";

type JobCard = {
  company: string;
  companyInitials: string;
  earned: string;
  publishedAt: string;
  statusLabel: string;
  statusTone: "success" | "neutral";
  location: string;
  title: string;
  summary: string;
  tags: string[];
  actionLabel: string;
};

type OverviewDashboardProps = {
  candidateEmail: string | null;
  profile: CandidateProfile | null;
  searchAgent: SearchAgentSummary | null;
};

const sampleJobs: JobCard[] = [
  {
    actionLabel: "Synchroniser",
    company: "Northwind Labs",
    companyInitials: "NL",
    earned: "$112.00",
    publishedAt: "28 days ago",
    statusLabel: "Approved",
    statusTone: "success",
    location: "Lausanne · Hybrid",
    summary: "Senior AI product role focused on compliance-aware workflow orchestration.",
    tags: ["CHF 140k-165k", "AI", "B2B"],
    title: "Senior AI Product Manager",
  },
  {
    actionLabel: "Synchroniser",
    company: "Helios Systems",
    companyInitials: "HS",
    earned: "$98.00",
    publishedAt: "12 days ago",
    statusLabel: "Approved",
    statusTone: "success",
    location: "Zurich · Remote-first",
    summary: "Lead product discovery for a sovereign hiring and workflow platform.",
    tags: ["Remote", "Platform", "Product"],
    title: "Product Lead",
  },
  {
    actionLabel: "Synchroniser",
    company: "Atlas Forge",
    companyInitials: "AF",
    earned: "$76.00",
    publishedAt: "5 days ago",
    statusLabel: "Approved",
    statusTone: "success",
    location: "Bern · Hybrid",
    summary: "Growth-oriented product role with direct collaboration across design and engineering.",
    tags: ["Growth", "SaaS", "CHF"],
    title: "Lead Product Manager",
  },
];

const tabLabels: Record<JobTab, string> = {
  opportunities: "Opportunitées",
  applied: "Postulée",
  awaiting: "Awating review",
};

export function OverviewDashboard({
  candidateEmail,
  profile,
  searchAgent,
}: OverviewDashboardProps) {
  const [activeTab, setActiveTab] = useState<JobTab>("opportunities");

  const onboardingLinks = useMemo(
    () => [
      {
        href: "/app/profile",
        label: "Profil candidat",
      },
      {
        href: "/app/search-agent",
        label: "SearchAgent",
      },
      {
        href: "/app/profile",
        label: "Sécurité",
      },
    ],
    [],
  );

  const completionCount = useMemo(
    () => [profile?.isComplete, Boolean(searchAgent), Boolean(candidateEmail)].filter(Boolean).length,
    [candidateEmail, profile?.isComplete, searchAgent],
  );

  return (
    <div className="min-h-full marketing-page">
      <div className="mx-auto max-w-[1540px] px-4 py-3 md:px-6 md:py-3 lg:px-12">
        <div className="space-y-8">
          <div className="flex flex-wrap items-start justify-end gap-3">
            <UtilityPill label="Office Hours · Tue 4:00 PM" icon={<Clock3 className="h-3.5 w-3.5" />} />
            <UtilityPill label="What&apos;s new" icon={<Sparkles className="h-3.5 w-3.5" />} />
          </div>

          <section
            className="marketing-section-shell rounded-[8px] border px-4 py-3 lg:-mt-5 lg:mb-10 lg:h-[80px] lg:px-5 lg:py-0"
            style={{
              backgroundColor: "oklab(0.969713 -0.000782371 0.0176754 / 0.5)",
              borderBottomColor: "rgb(244, 240, 225)",
              borderBottomLeftRadius: "8px",
              borderBottomRightRadius: "8px",
              borderBottomStyle: "solid",
              borderBottomWidth: "0px",
              borderLeftColor: "rgb(244, 240, 225)",
              borderLeftStyle: "solid",
              borderLeftWidth: "0px",
              borderRightColor: "rgb(244, 240, 225)",
              borderRightStyle: "solid",
              borderRightWidth: "0px",
              borderTopColor: "rgb(244, 240, 225)",
              borderTopStyle: "solid",
              borderTopWidth: "0px",
            }}
          >
            <div className="flex flex-col gap-4 lg:h-full lg:flex-row lg:items-center lg:justify-between lg:gap-5">
              <div className="flex items-center gap-3">
                <ProgressRing value={completionCount} max={3} />
                <div className="space-y-0.5">
                  <h1 className="text-[14px] font-semibold leading-tight tracking-[-0.01em] text-[rgb(var(--marketing-foreground))] sm:text-[15px]">
                    Complète ton profil pour être mis en relation
                  </h1>
                  <p className="marketing-section-muted text-[13px] font-light leading-tight sm:text-[14px]">
                    Termine les étapes clés pour que la plateforme puisse fonctionner correctement.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex flex-wrap gap-x-3.5 gap-y-1">
                  {onboardingLinks.map((link) => (
                    <Link
                      className="flex items-center gap-1.5 text-[14px] font-medium text-[rgb(var(--marketing-foreground))] transition hover:text-primary"
                      href={link.href}
                      key={link.label}
                    >
                      <Check className="h-3.5 w-3.5 text-success" />
                      {link.label}
                    </Link>
                  ))}
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[rgb(var(--marketing-muted))]" />
              </div>
            </div>

          </section>

          <nav className="relative -mt-2">
            <div
              aria-label="Synchronisation des jobs"
              className="scrollbar-hide flex flex-nowrap items-center gap-[6px] overflow-x-auto pb-0.5"
              role="tablist"
            >
              {(["opportunities", "applied", "awaiting"] as const).map((tab) => (
                <button
                  aria-selected={activeTab === tab}
                  className={[
                    "relative shrink-0 rounded-none bg-transparent px-3 py-2 text-sm font-normal transition-colors border-b border-[rgb(244,240,225)]",
                    activeTab === tab ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                  key={tab}
                  role="tab"
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  style={{
                    backgroundColor: "rgba(0, 0, 0, 0)",
                    borderBottomColor: "rgb(244, 240, 225)",
                    borderBottomLeftRadius: "0px",
                    borderBottomRightRadius: "0px",
                    borderBottomStyle: "solid",
                    borderBottomWidth: "1px",
                  }}
                >
                  <span className="whitespace-nowrap">{tabLabels[tab]}</span>
                  {activeTab === tab ? <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#2454ff]" /> : null}
                </button>
              ))}
            </div>
          </nav>

          <section className="space-y-4">
            {activeTab === "opportunities" ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-[14px] xl:grid-cols-3">
                {sampleJobs.map((job) => (
                  <JobCardView job={job} key={`${job.company}-${job.title}`} />
                ))}
              </div>
            ) : (
              <EmptyJobsState tabLabel={tabLabels[activeTab]} />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function JobCardView({ job }: { job: JobCard }) {
  return (
    <article
      className="border-border bg-card group hover:border-foreground/15 flex h-full animate-[fadeUp_0.4s_ease_both] cursor-pointer flex-col rounded-xl border px-4 py-4 transition-all select-none"
      role="button"
      tabIndex={0}
      style={{
        animationDelay: "0s",
        animationDirection: "normal",
        animationDuration: "0.4s",
        animationFillMode: "both",
        animationIterationCount: 1,
        animationName: "fadeUp",
        animationPlayState: "running",
        animationRangeEnd: "normal",
        animationRangeStart: "normal",
        animationTimeline: "auto",
        animationTimingFunction: "ease",
        backgroundColor: "rgb(255, 255, 243)",
        borderBottomColor: "rgb(244, 240, 225)",
        borderBottomLeftRadius: "8px",
        borderBottomRightRadius: "8px",
        borderBottomStyle: "solid",
        borderBottomWidth: "1px",
        borderLeftColor: "rgb(244, 240, 225)",
        borderLeftStyle: "solid",
        borderLeftWidth: "1px",
        borderRightColor: "rgb(244, 240, 225)",
        borderRightStyle: "solid",
        borderRightWidth: "1px",
        borderTopColor: "rgb(244, 240, 225)",
        borderTopLeftRadius: "8px",
        borderTopRightRadius: "8px",
        borderTopStyle: "solid",
        borderTopWidth: "1px",
        boxSizing: "border-box",
        color: "rgb(26, 26, 26)",
        colorScheme: "light",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        fontFamily: 'GeistSans, "GeistSans Fallback"',
        fontFeatureSettings: "normal",
        fontVariationSettings: "normal",
        height: "155.094px",
        lineHeight: "24px",
        outlineColor: "oklab(0.217785 0.00000996143 0.00000435114 / 0.5)",
        paddingBottom: "16px",
        paddingInlineEnd: "16px",
        paddingInlineStart: "16px",
        paddingTop: "16px",
        scrollbarColor: "rgb(26, 26, 26) rgba(0, 0, 0, 0)",
        tabSize: 4,
        textSizeAdjust: "100%",
        transitionDuration: "0.15s",
        transitionProperty: "all",
        transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
        unicodeBidi: "isolate",
        userSelect: "none",
        WebkitFontSmoothing: "antialiased",
        WebkitTapHighlightColor: "rgba(0, 0, 0, 0)",
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-muted flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full">
            <span className="text-[10px] font-semibold text-[rgb(var(--marketing-muted))]">{job.companyInitials}</span>
          </div>
          <span className="text-[rgb(var(--marketing-muted))]/70 text-[12px] font-medium">{job.company}</span>
        </div>
        <StatusChip
          label={job.statusLabel}
          status={job.statusTone === "success" ? "secured" : "draft"}
        />
      </div>

      <div className="mb-1.5 text-[16px] font-semibold leading-[1.35] tracking-[-0.015em] text-[rgb(var(--marketing-foreground))]">
        {job.title}
      </div>
      <p className="mb-3.5 flex flex-1 items-center gap-2 text-[13px] font-light text-[rgb(var(--marketing-muted))]">
        <span>{job.publishedAt}</span>
        <span aria-hidden="true">·</span>
        <span>{job.location}</span>
      </p>

      <p className="mb-3 text-[14px] leading-6 text-[rgb(var(--marketing-muted))]">{job.summary}</p>

      <div className="mt-auto flex flex-wrap gap-2">
        {job.tags.map((tag) => (
          <span
            className="inline-flex items-center rounded-full border border-[rgb(var(--marketing-card-border)/0.62)] bg-[rgb(var(--marketing-background)/0.28)] px-2.5 py-1 text-[12px] font-medium text-[rgb(var(--marketing-muted))]"
            key={tag}
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2.5">
        <span className="shrink-0 whitespace-nowrap">
          <span className="text-[rgb(var(--marketing-muted))]/50 text-[12px] font-light">Earned </span>
          <strong className="text-[rgb(var(--marketing-foreground))] text-[15px] font-bold tracking-[-0.02em]">{job.earned}</strong>
        </span>
        <span className="text-[rgb(var(--marketing-muted))]/0 group-hover:text-[rgb(var(--marketing-muted))] flex items-center gap-1 text-[12.5px] font-normal transition-all duration-200">
          View
          <ExternalLink className="-rotate-45 transition-transform duration-200 h-[13px] w-[13px]" />
        </span>
      </div>
    </article>
  );
}

function EmptyJobsState({ tabLabel }: { tabLabel: string }) {
  return (
    <div className="border-border bg-card group hover:border-foreground/15 flex h-full animate-[fadeUp_0.4s_ease_both] cursor-pointer flex-col rounded-xl border px-4 py-4 text-center transition-all select-none">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[rgb(var(--marketing-card-border)/0.62)] bg-[rgb(var(--marketing-background)/0.28)] text-[rgb(var(--marketing-muted))]">
        <CircleDashed className="h-5 w-5" />
      </div>
      <p className="mt-4 text-[15px] font-semibold text-[rgb(var(--marketing-foreground))]">Aucune opportunité dans {tabLabel}</p>
      <p className="mt-2 text-[14px] leading-6 text-[rgb(var(--marketing-muted))]">
        Synchronise des jobs depuis LinkedIn ou un autre connecteur pour remplir cette section.
      </p>
    </div>
  );
}

function ProgressRing({ value, max }: { value: number; max: number }) {
  const percentage = Math.max(0, Math.min(1, value / max));

  return (
    <div
      aria-label={`${value}/${max}`}
      className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white"
      style={{
        background: `conic-gradient(#1d9e75 ${percentage * 360}deg, #e8e8e8 0deg)`,
      }}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f9f7ed] text-[12px] font-semibold text-[#6c6a61]">
        {value}/{max}
      </div>
    </div>
  );
}

function UtilityPill({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="marketing-soft-badge inline-flex items-center gap-2 rounded-[14px] border px-4 py-2 text-[14px] font-medium">
      {icon}
      {label}
    </div>
  );
}
