"use client";

import type { ReactNode } from "react";
import { Badge, Card, CardContent, CardHeader, CardTitle, Input } from "@/shared/ui";
import type { CandidateProfile } from "@/domain/profile/candidate-profile";

type AthenaPrototypePanelProps = {
  candidateDisplayName: string;
  candidateEmail: string;
  profile: CandidateProfile | null;
};

export function AthenaPrototypePanel({
  candidateDisplayName,
  candidateEmail,
  profile,
}: AthenaPrototypePanelProps) {
  const desiredSalaryMin = profile?.desiredSalaryMin ?? null;
  const desiredSalaryMax = profile?.desiredSalaryMax ?? null;
  const salaryValue =
    desiredSalaryMin === null || desiredSalaryMax === null
      ? "À préciser"
      : `${formatCurrency(desiredSalaryMin)} à ${formatCurrency(desiredSalaryMax)}`;

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <Badge tone="amber">Athena prototypes</Badge>
          <h2 className="text-2xl font-black tracking-tight">Sections candidates à brancher</h2>
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
            Cette zone matérialise les futures sections du profil candidat. Elles restent
            intentionnellement en lecture seule tant qu’un contrat backend dédié n’existe pas.
          </p>
        </div>
        <Badge tone="neutral">Prototype UI</Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PrototypeCard title="Informations personnelles" description="Identité, contact et localisation principale.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input disabled label="Nom affiché" name={toFieldName("Nom affiché")} value={candidateDisplayName} />
            <Input disabled label="Email" name={toFieldName("Email")} value={candidateEmail} />
            <Input disabled label="Téléphone" name={toFieldName("Téléphone")} value="+41 79 000 00 00" />
            <Input disabled label="LinkedIn" name={toFieldName("LinkedIn")} value="linkedin.com/in/sovrum-candidate" />
            <Input disabled label="Adresse" name={toFieldName("Adresse")} value="Lausanne, Switzerland" className="sm:col-span-2" />
          </div>
        </PrototypeCard>

        <PrototypeCard title="Préférences & disponibilité" description="Type de poste, modalités et attentes.">
          <div className="grid gap-4 sm:grid-cols-2">
            <ReadonlyField label="Type de poste" value="CDI, mission ou hybride" />
            <ReadonlyField label="Télétravail" value={remotePreferenceLabel(profile?.remotePreference)} />
            <ReadonlyField label="Salaire attendu" value={salaryValue} />
            <ReadonlyField label="Disponibilité" value="Sous 30 jours" />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="blue">Flexible</Badge>
            <Badge tone="green">Disponible rapidement</Badge>
            <Badge tone="neutral">Confidentialité prioritaire</Badge>
          </div>
        </PrototypeCard>

        <PrototypeCard title="Expérience professionnelle" description="Chronologie des postes, responsabilités et impacts.">
          <div className="space-y-3">
            <ExperienceItem
              company="Northwind Labs"
              dates="2023 - aujourd’hui"
              title={profile?.currentTitle || "Senior Product Manager AI"}
              description="Produit d’outillage IA pour workflows sensibles, coordination design-tech et gouvernance."
            />
            <ExperienceItem
              company="Helios Systems"
              dates="2020 - 2023"
              title="Product Lead"
              description="Plateforme B2B, définition du scope, priorisation et cadrage des livraisons."
            />
          </div>
        </PrototypeCard>

        <PrototypeCard title="Formation" description="Diplômes et formations utiles au matching.">
          <div className="space-y-3">
            <ExperienceItem
              company="EPFL"
              dates="2014 - 2016"
              title="Master en management"
              description="Conduite produit, stratégie et collaboration interdisciplinaire."
            />
            <ExperienceItem
              company="University of Geneva"
              dates="2011 - 2014"
              title="Bachelor en économie"
              description="Base analytique pour la structuration de décisions produit."
            />
          </div>
        </PrototypeCard>

        <PrototypeCard title="Privacy & consent" description="Accords de partage, visibilité et traitement des données.">
          <div className="space-y-3">
            <ConsentRow title="Partage aux recruteurs" value="Autorisé" tone="green" />
            <ConsentRow title="Visibilité du profil" value="Privé par défaut" tone="amber" />
            <ConsentRow title="Analyse IA" value="Activée" tone="blue" />
            <ConsentRow title="Export des données" value="Téléchargeable" tone="green" />
          </div>
        </PrototypeCard>
      </div>
    </section>
  );
}

function PrototypeCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card variant="elevated" className="border-primary/10 bg-background/90">
      <CardHeader>
        <div className="space-y-1">
          <CardTitle>{title}</CardTitle>
          <p className="text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return <Input disabled label={label} name={toFieldName(label)} value={value} />;
}

function ExperienceItem({
  company,
  dates,
  description,
  title,
}: {
  company: string;
  dates: string;
  description: string;
  title: string;
}) {
  return (
    <div className="rounded-control border border-border bg-muted/20 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="text-sm text-muted-foreground">
            {company} · {dates}
          </p>
        </div>
        <Badge tone="neutral">Prototype</Badge>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}

function ConsentRow({
  title,
  tone,
  value,
}: {
  title: string;
  tone: "blue" | "green" | "amber";
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-muted/20 px-4 py-3">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <Badge tone={tone}>{value}</Badge>
    </div>
  );
}

function remotePreferenceLabel(value?: CandidateProfile["remotePreference"]) {
  switch (value) {
    case "remote":
      return "Télétravail complet";
    case "hybrid":
      return "Hybride";
    case "onsite":
      return "Présentiel";
    case "any":
    default:
      return "Flexible";
  }
}

function formatCurrency(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return "—";
  }

  return new Intl.NumberFormat("fr-CH", {
    currency: "CHF",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(value);
}

function toFieldName(label: string) {
  return label
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
