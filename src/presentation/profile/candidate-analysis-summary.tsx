"use client";

import { useEffect, useState } from "react";
import { RefreshCcw, Sparkles } from "lucide-react";
import { AnalysisNotReadyError, AnalysisSessionExpiredError } from "@/domain/analysis/analysis-errors";
import type { CandidateAnalysisSummary } from "@/application/analysis/analysis-use-cases";
import type { ApplicationServices } from "@/shared/api/composition-root";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, StatusChip } from "@/shared/ui";
import { showToast } from "@/shared/ui/toast";

export function CandidateAnalysisSummaryCard({
  candidateId,
  services,
}: {
  candidateId: string;
  services: ApplicationServices;
}) {
  const [summary, setSummary] = useState<CandidateAnalysisSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isIndexing, setIsIndexing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSummary() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const nextSummary = await services.analysis.getCandidateAnalysisSummary(candidateId);
        if (!active) return;
        setSummary(nextSummary);
      } catch (error) {
        if (!active) return;

        if (error instanceof AnalysisSessionExpiredError) {
          setLoadError("Ta session a expiré. Reconnecte-toi pour consulter les analyses.");
          return;
        }

        setLoadError("Impossible de charger les analyses candidates pour le moment.");
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadSummary();

    return () => {
      active = false;
    };
  }, [candidateId, services.analysis]);

  async function refreshSummary() {
    setIsLoading(true);
    setLoadError(null);

    try {
      const nextSummary = await services.analysis.getCandidateAnalysisSummary(candidateId);
      setSummary(nextSummary);
    } catch {
      setLoadError("Impossible de charger les analyses candidates pour le moment.");
    } finally {
      setIsLoading(false);
    }
  }

  async function indexProfile() {
    setIsIndexing(true);
    try {
      await services.analysis.indexCandidateProfile(candidateId);
      await refreshSummary();
      showToast("success", "Profil réindexé pour le matching");
    } catch (error) {
      if (error instanceof AnalysisNotReadyError) {
        setLoadError("Le profil doit d'abord être complet avant l'indexation.");
        return;
      }

      showToast("error", "Impossible de lancer l’indexation du profil.");
    } finally {
      setIsIndexing(false);
    }
  }

  if (isLoading && !summary) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Analyse IA</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Chargement des signaux de matching...</p>
        </CardContent>
      </Card>
    );
  }

  if (loadError && !summary) {
    return (
      <Card className="border-amber-200 bg-amber-50/60">
        <CardHeader>
          <Badge tone="amber">Analyse IA</Badge>
          <CardTitle>Impossible de charger les signaux</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-6 text-muted-foreground">{loadError}</p>
          <Button onClick={() => void refreshSummary()} variant="secondary">
            <RefreshCcw className="h-4 w-4" />
            Réessayer
          </Button>
        </CardContent>
      </Card>
    );
  }

  const latestAnalysis = summary?.latestAnalysis ?? null;
  const jobMatches = summary?.jobMatches ?? [];

  return (
    <Card className="border-primary/15 bg-primary/5">
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <Badge tone="blue">Analyse IA</Badge>
            <CardTitle>Signaux de matching</CardTitle>
          </div>
          <Button
            loading={isIndexing}
            onClick={() => void indexProfile()}
            size="sm"
            variant="secondary"
          >
            <Sparkles className="h-4 w-4" />
            Réindexer
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {latestAnalysis ? (
          <div className="space-y-3 rounded-control border border-border bg-background/80 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-foreground">Dernière analyse</p>
              <StatusChip
                label={latestAnalysis.status === "completed" ? "Analyse complète" : "Analyse en cours"}
                status={latestAnalysis.status === "completed" ? "ready" : "attention"}
              />
            </div>
            {latestAnalysis.matchScore ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <SummaryStat label="Score global" value={`${toPercent(latestAnalysis.matchScore.overall)}`} />
                <SummaryStat label="Compétences" value={`${toPercent(latestAnalysis.matchScore.skillsScore)}`} />
                <SummaryStat label="Expérience" value={`${toPercent(latestAnalysis.matchScore.experienceScore)}`} />
                <SummaryStat label="Localisation" value={`${toPercent(latestAnalysis.matchScore.locationScore)}`} />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Aucun score détaillé pour cette analyse.</p>
            )}
            <p className="text-sm leading-6 text-muted-foreground">
              {latestAnalysis.matchScore?.explanation || "Le backend prépare encore le signal de matching."}
            </p>
          </div>
        ) : (
          <div className="rounded-control border border-dashed border-border bg-background/60 p-4 text-sm text-muted-foreground">
            Aucune analyse n’est encore disponible pour ce profil.
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-foreground">Jobs suggérés</p>
            <Badge tone={summary?.isIndexed ? "green" : "amber"}>
              {summary?.isIndexed ? "Indexé" : "À indexer"}
            </Badge>
          </div>

          {jobMatches.length ? (
            <div className="space-y-2">
              {jobMatches.map((match, index) => (
                <div key={match.id} className="rounded-control border border-border bg-background/80 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        {getMatchTitle(match) || `Suggestion ${index + 1}`}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {getMatchCompany(match) || "Entreprise non renseignée"}
                        {getMatchLocation(match) ? ` · ${getMatchLocation(match)}` : ""}
                      </p>
                    </div>
                    <Badge tone="blue">{toPercent(match.similarityScore)}</Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-control border border-dashed border-border bg-background/60 p-4 text-sm text-muted-foreground">
              {summary?.isIndexed
                ? "Aucune suggestion n’est encore calculée."
                : "Indexe le profil pour faire apparaître les suggestions de jobs."}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button onClick={() => void refreshSummary()} variant="secondary">
            <RefreshCcw className="h-4 w-4" />
            Actualiser
          </Button>
          {!summary?.isIndexed ? (
            <Button loading={isIndexing} onClick={() => void indexProfile()} type="button">
              <Sparkles className="h-4 w-4" />
              Indexer le profil
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-control border border-border bg-background px-3 py-2">
      <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}

function toPercent(value: number) {
  return `${Math.round(value * 100)}%`;
}

function getMatchTitle(match: { metadata: Record<string, unknown> }) {
  return getMatchString(match.metadata, "title");
}

function getMatchCompany(match: { metadata: Record<string, unknown> }) {
  return getMatchString(match.metadata, "company");
}

function getMatchLocation(match: { metadata: Record<string, unknown> }) {
  return getMatchString(match.metadata, "location");
}

function getMatchString(metadata: Record<string, unknown>, key: string) {
  const value = metadata[key];
  return typeof value === "string" ? value : "";
}

