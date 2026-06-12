"use client";

import type { ReactNode, TextareaHTMLAttributes } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, RefreshCcw, Sparkles, Trash2, Upload } from "lucide-react";
import { z } from "zod";
import { AnalysisNotReadyError, AnalysisSessionExpiredError } from "@/domain/analysis/analysis-errors";
import type { CandidateAnalysisSummary } from "@/application/analysis/analysis-use-cases";
import type {
  CandidateCvUploadResult,
  CandidateProfile,
  CandidateProfileInput,
  RemotePreference,
} from "@/domain/profile/candidate-profile";
import {
  ProfileError,
  ProfileNotFoundError,
  ProfileSessionExpiredError,
  ProfileValidationError,
} from "@/domain/profile/profile-errors";
import { createApplicationServices, type ApplicationServices } from "@/shared/api/composition-root";
import { Badge, Button, Input, StatusChip } from "@/shared/ui";
import { showToast } from "@/shared/ui/toast";
import { useAuthSession } from "@/presentation/auth/use-auth-session";
import type { AuthSessionUseCases } from "@/presentation/auth/use-auth-session";

const remotePreferenceLabels: Record<RemotePreference, string> = {
  remote: "Télétravail",
  hybrid: "Hybride",
  onsite: "Présentiel",
  any: "Flexible",
};

const profileFormSchema = z
  .object({
    currentTitle: z.string().max(255, "Le titre est trop long"),
    yearsOfExperience: z
      .string()
      .trim()
      .refine((value) => value === "" || /^\d+$/.test(value), "Nombre invalide"),
    skills: z.string(),
    desiredSalaryMin: z
      .string()
      .trim()
      .refine((value) => value === "" || /^\d+$/.test(value), "Salaire minimum invalide"),
    desiredSalaryMax: z
      .string()
      .trim()
      .refine((value) => value === "" || /^\d+$/.test(value), "Salaire maximum invalide"),
    preferredLocations: z.string(),
    remotePreference: z.enum(["remote", "hybrid", "onsite", "any"]),
    bio: z.string().max(2000, "La bio est trop longue"),
  })
  .refine(
    (value) => {
      const min = value.desiredSalaryMin.trim() === "" ? null : Number(value.desiredSalaryMin);
      const max = value.desiredSalaryMax.trim() === "" ? null : Number(value.desiredSalaryMax);
      return min === null || max === null || min <= max;
    },
    {
      message: "Le salaire minimum doit être inférieur ou égal au salaire maximum",
      path: ["desiredSalaryMax"],
    },
  );

type ProfileFormValues = z.infer<typeof profileFormSchema>;
type ProfileTab =
  | "profile"
  | "resume"
  | "matching"
  | "security"
  | "communications"
  | "availability"
  | "legal"
  | "activity";

const emptyProfileFormValues: ProfileFormValues = {
  currentTitle: "",
  yearsOfExperience: "",
  skills: "",
  desiredSalaryMin: "",
  desiredSalaryMax: "",
  preferredLocations: "",
  remotePreference: "any",
  bio: "",
};

const profileTabs: Array<{ id: ProfileTab; label: string }> = [
  { id: "profile", label: "Profile" },
  { id: "resume", label: "CV" },
  { id: "matching", label: "Match profile" },
  { id: "security", label: "Identity & Security" },
  { id: "communications", label: "Communications" },
  { id: "availability", label: "Availability" },
  { id: "legal", label: "Legal" },
  { id: "activity", label: "Activity" },
];

export function CandidateProfilePage() {
  const servicesRef = useRef<ApplicationServices | null>(null);
  const authSessionUseCasesRef = useRef<AuthSessionUseCases | null>(null);

  if (!servicesRef.current) {
    servicesRef.current = createApplicationServices();
  }

  if (!authSessionUseCasesRef.current) {
    authSessionUseCasesRef.current = {
      bootSessionUseCase: () => servicesRef.current!.auth.bootSession(),
      getCurrentSessionUseCase: () => servicesRef.current!.auth.getCurrentSession(),
      logoutUseCase: () => servicesRef.current!.auth.logout(),
    };
  }

  const { session, isLoading: isSessionLoading } = useAuthSession(authSessionUseCasesRef.current);

  if (isSessionLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm font-medium text-[#7b7666]">Chargement de la session...</p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <CandidateProfilePanel
      candidateId={session.user.id}
      candidateDisplayName={session.user.name}
      candidateEmail={session.user.email}
      services={servicesRef.current}
    />
  );
}

export function CandidateProfilePanel({
  candidateId,
  candidateDisplayName = "Candidate Sovrum",
  candidateEmail = "candidate@sovrum.ch",
  services,
}: {
  candidateId: string;
  candidateDisplayName?: string;
  candidateEmail?: string;
  services: ApplicationServices;
}) {
  const router = useRouter();
  const redirectToLogin = router.replace;
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [analysisSummary, setAnalysisSummary] = useState<CandidateAnalysisSummary | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<ProfileTab>("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const [isDeletingCv, setIsDeletingCv] = useState(false);
  const [isIndexing, setIsIndexing] = useState(false);
  const [lastUpload, setLastUpload] = useState<CandidateCvUploadResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    formState: { errors },
    handleSubmit,
    clearErrors,
    register,
    reset,
    setError,
  } = useForm<ProfileFormValues>({
    defaultValues: emptyProfileFormValues,
    mode: "onChange",
    resolver: zodResolver(profileFormSchema),
  });

  const rootError = errors.root?.server?.message;
  const salarySummary = useMemo(() => formatSalaryRange(profile), [profile]);
  const hasCv = Boolean(profile?.cvUrl);
  const profileMissingItems = useMemo(() => getMissingProfileItems(profile), [profile]);
  const profileIsComplete = Boolean(profile?.isComplete && profileMissingItems.length === 0);
  const lastUpdatedSummary = profile ? new Date(profile.updatedAt).toLocaleString("fr-CH") : "Non disponible";

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const nextProfile = await services.profile.getCandidateProfile(candidateId);
        if (!active) return;

        setProfile(nextProfile);
        setLastUpload(null);
        reset(toFormValues(nextProfile));
      } catch (error) {
        if (!active) return;

        if (error instanceof ProfileSessionExpiredError) {
          redirectToLogin("/login?reason=session_expired");
          return;
        }

        setLoadError(toProfileMessage(error));
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [candidateId, redirectToLogin, reset, services.profile]);

  useEffect(() => {
    if (!profile) {
      setAnalysisSummary(null);
      setAnalysisError(null);
      setIsAnalysisLoading(false);
      return;
    }

    let active = true;

    async function loadAnalysisSummary() {
      setIsAnalysisLoading(true);
      setAnalysisError(null);

      try {
        const nextSummary = await services.analysis.getCandidateAnalysisSummary(candidateId);
        if (!active) return;
        setAnalysisSummary(nextSummary);
      } catch (error) {
        if (!active) return;

        if (error instanceof AnalysisSessionExpiredError) {
          redirectToLogin("/login?reason=session_expired");
          return;
        }

        setAnalysisError("Impossible de charger les signaux de matching pour le moment.");
      } finally {
        if (active) {
          setIsAnalysisLoading(false);
        }
      }
    }

    void loadAnalysisSummary();

    return () => {
      active = false;
    };
  }, [candidateId, profile, redirectToLogin, services.analysis]);

  if (isLoading && !profile) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <p className="text-sm font-medium text-[#7b7666]">Chargement du profil candidat...</p>
      </div>
    );
  }

  if (loadError && !profile) {
    return (
      <div className="mx-auto max-w-5xl">
        <SimpleNotice
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setLoadError(null);
                setIsLoading(true);
                void services.profile
                  .getCandidateProfile(candidateId)
                  .then((nextProfile) => {
                    setProfile(nextProfile);
                    reset(toFormValues(nextProfile));
                    setIsLoading(false);
                  })
                  .catch((error) => {
                    setLoadError(toProfileMessage(error));
                    setIsLoading(false);
                  });
              }}
            >
              Réessayer
            </Button>
          }
          title="Impossible de charger le profil"
        >
          {loadError}
        </SimpleNotice>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] space-y-8 pb-16">
      <section className="rounded-[28px] border border-border bg-card px-6 py-6 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-muted text-lg font-black text-foreground">
              {getInitials(candidateDisplayName)}
            </div>
            <div className="space-y-3">
              <div className="space-y-1">
                <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-[40px]">{candidateDisplayName}</h1>
                <p className="text-sm text-muted-foreground sm:text-base">{candidateEmail}</p>
              </div>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
                {profile?.currentTitle || "Titre du profil à compléter"}
                {profile?.bio ? ` · ${profile.bio}` : " · Ajoute une bio concise pour aider le matching et les approvals."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-2 lg:justify-end">
            <StatusChip label={profileIsComplete ? "Profil complet" : "Profil à compléter"} status={profileIsComplete ? "ready" : "attention"} />
            <StatusChip label={hasCv ? "CV prêt" : "CV à ajouter"} status={hasCv ? "secured" : "attention"} />
            <StatusChip
              label={profile ? remotePreferenceLabels[profile.remotePreference] : "Préférence"}
              status="secured"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <StatLine label="Titre" value={profile?.currentTitle || "Non renseigné"} />
          <StatLine
            label="Expérience"
            value={
              profile
                ? profile.yearsOfExperience === null
                  ? "Non renseignée"
                  : `${profile.yearsOfExperience} ans`
                : "Non renseignée"
            }
          />
          <StatLine label="Salaire" value={salarySummary} />
          <StatLine label="CV" value={hasCv ? "Lié au backend" : "À importer"} />
          <StatLine label="Mise à jour" value={lastUpdatedSummary} />
        </div>
      </section>

      <div className="border-b border-border">
        <div className="flex gap-6 overflow-x-auto">
          {profileTabs.map((tab) => (
            <ProfileTabButton
              active={activeTab === tab.id}
              key={tab.id}
              label={tab.label}
              onClick={() => setActiveTab(tab.id)}
            />
          ))}
        </div>
      </div>

      {activeTab === "profile" ? (
        <form
          id="candidate-profile-form"
          className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]"
          onSubmit={handleSubmit(async (values) => {
            if (!profile) return;

            setIsSaving(true);
            clearErrors("root.server");

            try {
              const updated = await services.profile.updateCandidateProfile(
                candidateId,
                toProfileInput(values, profile.cvUrl),
              );
              setProfile(updated);
              reset(toFormValues(updated));
              showToast("success", "Profil candidat mis à jour");
            } catch (error) {
              if (error instanceof ProfileSessionExpiredError) {
                redirectToLogin("/login?reason=session_expired");
                return;
              }

              setError("root.server", {
                message: toProfileMessage(error),
                type: "server",
              });
            } finally {
              setIsSaving(false);
            }
          })}
        >
          <div className="space-y-6">
            <ProfileSection
              description="Titre, expérience et résumé public du profil."
              title="Informations principales"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  autoComplete="organization-title"
                  error={errors.currentTitle?.message}
                  label="Titre actuel"
                  placeholder="Senior Product Manager AI"
                  {...register("currentTitle")}
                />
                <Input
                  inputMode="numeric"
                  error={errors.yearsOfExperience?.message}
                  label="Années d’expérience"
                  placeholder="8"
                  {...register("yearsOfExperience")}
                />
              </div>
            </ProfileSection>

            <ProfileSection
              description="Positionnement, sujets forts et contexte de travail."
              title="Bio"
            >
              <TextareaField
                error={errors.bio?.message}
                label="Bio"
                placeholder="Décris ton positionnement, tes sujets forts et le type d’équipe que tu rejoins."
                rows={7}
                {...register("bio")}
              />
            </ProfileSection>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                onClick={() => {
                  if (profile) {
                    reset(toFormValues(profile));
                  } else {
                    reset(emptyProfileFormValues);
                  }
                }}
                type="button"
              >
                Annuler
              </Button>
              <Button loading={isSaving} type="submit">
                Enregistrer le profil
              </Button>
            </div>

            {rootError ? <InlineError>{rootError}</InlineError> : null}
          </div>

          <aside className="space-y-6 border-t border-[#efe8d3] pt-6 xl:border-t-0 xl:border-l xl:pl-6 xl:pt-0">
            <ProfileSection description="Ce qu’il manque encore avant un matching propre." title="Onboarding">
              <div className="space-y-3">
                {getOnboardingNotes(profile).map((note) => (
                  <KeyValueRow key={note.label} label={note.label} value={note.value} />
                ))}
              </div>
            </ProfileSection>

            <ProfileSection description="État du profil côté backend." title="Snapshot">
              <div className="space-y-3">
                <KeyValueRow label="CV" value={hasCv ? "Synchronisé" : "Non lié"} />
                <KeyValueRow label="Remote" value={profile ? remotePreferenceLabels[profile.remotePreference] : "—"} />
                <KeyValueRow label="Localisations" value={profile?.preferredLocations.join(", ") || "—"} />
              </div>
            </ProfileSection>
          </aside>
        </form>
      ) : null}

      {activeTab === "resume" ? (
        <section className="space-y-6">
          <ProfileSection
            description="Upload, remplacement et suppression du CV."
            title="Resume"
            actions={<StatusChip label={hasCv ? "Uploaded" : "Not uploaded"} status={hasCv ? "secured" : "attention"} />}
          >
            <div className="space-y-4">
              {profile?.cvUrl ? (
                <div className="space-y-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f0ede1] text-[#1f1f1f]">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-semibold text-[#1f1f1f]">CV lié au profil</p>
                        <a
                          className="block truncate text-sm text-[#2454ff] underline-offset-4 hover:underline"
                          href={profile.cvUrl}
                          rel="noreferrer"
                          target="_blank"
                        >
                          {profile.cvUrl}
                        </a>
                        <p className="text-xs text-[#5b5b5b]">
                          Dernier envoi: {lastUpload ? formatFileSummary(lastUpload) : "Disponible via le backend"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Button loading={isUploadingCv} onClick={() => fileInputRef.current?.click()} variant="secondary">
                        <Upload className="h-4 w-4" />
                        Remplacer
                      </Button>
                      <Button
                        disabled={!profile?.cvUrl}
                        loading={isDeletingCv}
                        onClick={async () => {
                          if (!profile?.cvUrl) return;

                          setIsDeletingCv(true);
                          try {
                            await services.profile.deleteCandidateCv(candidateId);
                            setProfile((current) => (current ? { ...current, cvUrl: null } : current));
                            setLastUpload(null);
                            showToast("success", "CV supprimé");
                          } catch (error) {
                            if (error instanceof ProfileSessionExpiredError) {
                              redirectToLogin("/login?reason=session_expired");
                              return;
                            }

                            showToast("error", toProfileMessage(error));
                          } finally {
                            setIsDeletingCv(false);
                          }
                        }}
                        variant="secondary"
                      >
                        <Trash2 className="h-4 w-4" />
                        Supprimer
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 rounded-[18px] border border-dashed border-[#e5dcc1] bg-[#fffdf7] px-4 py-6">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#1f1f1f]">Aucun CV n’est encore lié à ce profil.</p>
                    <p className="text-sm leading-6 text-[#5b5b5b]">
                      Dépose un PDF, DOC ou DOCX. Le fichier est envoyé au backend puis réattaché au profil candidat.
                    </p>
                  </div>
                  <Button loading={isUploadingCv} onClick={() => fileInputRef.current?.click()} variant="secondary">
                    <Upload className="h-4 w-4" />
                    Ajouter un CV
                  </Button>
                </div>
              )}

              <label className="sr-only" htmlFor="candidate-cv-upload">
                Téléverser un CV
              </label>
              <input
                accept=".pdf,.doc,.docx"
                className="sr-only"
                id="candidate-cv-upload"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";

                  if (!file) return;

                  setIsUploadingCv(true);
                  try {
                    const data = new Uint8Array(await file.arrayBuffer());
                    const uploadResult = await services.profile.uploadCandidateCv(candidateId, {
                      filename: file.name,
                      contentType: file.type || "application/octet-stream",
                      data,
                    });

                    const baseProfile = profile ?? (await services.profile.getCandidateProfile(candidateId));
                    const syncedProfile = await services.profile.updateCandidateProfile(
                      candidateId,
                      toProfileInput(toFormValues(baseProfile), uploadResult.url),
                    );

                    setProfile(syncedProfile);
                    reset(toFormValues(syncedProfile));
                    setLastUpload(uploadResult);
                    showToast("success", "CV envoyé et lié au profil");
                  } catch (error) {
                    if (error instanceof ProfileSessionExpiredError) {
                      redirectToLogin("/login?reason=session_expired");
                      return;
                    }

                    showToast("error", toProfileMessage(error));
                  } finally {
                    setIsUploadingCv(false);
                  }
                }}
                ref={(node) => {
                  fileInputRef.current = node;
                }}
                type="file"
              />
            </div>
          </ProfileSection>
        </section>
      ) : null}

      {activeTab === "matching" ? (
        <section className="space-y-8">
          <ProfileSection
            description="Le backend calcule le signal de matching dès que le profil est complet."
            title="Signaux de matching"
            actions={
              <Button loading={isIndexing} onClick={() => void indexProfile()} size="sm" variant="secondary">
                <Sparkles className="h-4 w-4" />
                Réindexer
              </Button>
            }
          >
            {analysisSummary?.latestAnalysis ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#1f1f1f]">Dernière analyse</p>
                  <StatusChip
                    label={
                      analysisSummary.latestAnalysis.status === "completed" ? "Analyse complète" : "Analyse en cours"
                    }
                    status={analysisSummary.latestAnalysis.status === "completed" ? "ready" : "attention"}
                  />
                </div>
                {analysisSummary.latestAnalysis.matchScore ? (
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricRow label="Score global" value={toPercent(analysisSummary.latestAnalysis.matchScore.overall)} />
                    <MetricRow
                      label="Compétences"
                      value={toPercent(analysisSummary.latestAnalysis.matchScore.skillsScore)}
                    />
                    <MetricRow
                      label="Expérience"
                      value={toPercent(analysisSummary.latestAnalysis.matchScore.experienceScore)}
                    />
                    <MetricRow
                      label="Localisation"
                      value={toPercent(analysisSummary.latestAnalysis.matchScore.locationScore)}
                    />
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-[#5b5b5b]">Aucun score détaillé pour cette analyse.</p>
                )}
                <p className="max-w-3xl text-sm leading-6 text-[#5b5b5b]">
                  {analysisSummary.latestAnalysis.matchScore?.explanation ||
                    "Le backend prépare encore le signal de matching."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm leading-6 text-[#5b5b5b]">
                  {isAnalysisLoading
                    ? "Chargement des signaux de matching..."
                    : "Aucune analyse n’est encore disponible pour ce profil."}
                </p>
                {analysisError ? <InlineError>{analysisError}</InlineError> : null}
              </div>
            )}
          </ProfileSection>

          <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_1fr]">
            <ProfileSection description="Compétences visibles dans le matching." title="Compétences">
              <div className="flex flex-wrap gap-2">
                {profile?.skills.length ? (
                  profile.skills.map((skill) => (
                    <Badge key={skill} tone="blue">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm leading-6 text-[#5b5b5b]">Aucune compétence renseignée.</p>
                )}
              </div>
            </ProfileSection>

            <ProfileSection
              description="Jobs calculés par le moteur de matching."
              title="Jobs suggérés"
            >
              <div className="space-y-3">
                {analysisSummary?.jobMatches.length ? (
                  analysisSummary.jobMatches.map((match, index) => (
                    <SuggestionRow
                      key={match.id}
                      score={toPercent(match.similarityScore)}
                      subtitle={[
                        getMatchCompany(match),
                        getMatchLocation(match),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      title={getMatchTitle(match) || `Suggestion ${index + 1}`}
                    />
                  ))
                ) : (
                  <p className="text-sm leading-6 text-[#5b5b5b]">
                    {analysisSummary?.isIndexed
                      ? "Aucune suggestion n’est encore calculée."
                      : "Indexe le profil pour faire apparaître les suggestions de jobs."}
                  </p>
                )}
              </div>
            </ProfileSection>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button onClick={() => void refreshAnalysisSummary()} variant="secondary">
              <RefreshCcw className="h-4 w-4" />
              Actualiser
            </Button>
            {!analysisSummary?.isIndexed ? (
              <Button loading={isIndexing} onClick={() => void indexProfile()} type="button">
                <Sparkles className="h-4 w-4" />
                Indexer le profil
              </Button>
            ) : null}
          </div>
        </section>
      ) : null}

      {activeTab === "security" ? (
        <section className="space-y-6">
          <ProfileSection description="Ce que la plateforme sait et protège." title="Identity & Security">
            <div className="space-y-3">
              <KeyValueRow label="Session" value="Active" />
              <KeyValueRow label="Email" value={candidateEmail} />
              <KeyValueRow label="Protection" value="Data flows through Sovrum backend" />
              <KeyValueRow label="CV" value={hasCv ? "Linked to candidate profile" : "Not uploaded yet"} />
            </div>
          </ProfileSection>

          <div className="grid gap-8 lg:grid-cols-2">
            <ProfileSection description="Contrôle d’accès et confidentialité." title="Security checklist">
              <div className="space-y-3">
                <ChecklistRow label="Compte actif" value="Ready" />
                <ChecklistRow label="Données backend" value="Secured" />
                <ChecklistRow label="CV synchronisé" value={hasCv ? "Yes" : "Pending"} />
                <ChecklistRow label="User approval" value="Required" />
              </div>
            </ProfileSection>

            <ProfileSection description="Le cadre produit actuel." title="Notes">
              <p className="text-sm leading-6 text-[#5b5b5b]">
                Sovrum évite les actions automatiques non validées. Les flux sensibles restent côté backend, avec
                approbation utilisateur quand nécessaire.
              </p>
            </ProfileSection>
          </div>
        </section>
      ) : null}

      {activeTab === "communications" ? (
        <section className="space-y-6">
          <ProfileSection description="Canaux visibles pour le candidat." title="Communications">
            <div className="space-y-3">
              <KeyValueRow label="Email principal" value={candidateEmail} />
              <KeyValueRow label="Notifications" value="Backend managed" />
              <KeyValueRow label="Alertes SearchAgent" value="User approved" />
              <KeyValueRow label="Support" value="Sovrum inbox" />
            </div>
          </ProfileSection>

          <ProfileSection description="Ce que l’utilisateur voit." title="Messaging">
            <p className="text-sm leading-6 text-[#5b5b5b]">
              Cette zone reste légère et lisible. Le but est de confirmer où arrivent les notifications, pas de
              multiplier les widgets.
            </p>
          </ProfileSection>
        </section>
      ) : null}

      {activeTab === "availability" ? (
        <section className="space-y-6">
          <ProfileSection description="Disponibilité et contexte de recherche." title="Availability">
            <div className="space-y-3">
              <KeyValueRow label="Préférence" value={profile ? remotePreferenceLabels[profile.remotePreference] : "—"} />
              <KeyValueRow label="Localisations" value={profile?.preferredLocations.join(", ") || "—"} />
              <KeyValueRow label="Salaire" value={salarySummary} />
              <KeyValueRow label="À jour" value={profile?.updatedAt ? lastUpdatedSummary : "—"} />
            </div>
          </ProfileSection>

          <ProfileSection description="Ce que le SearchAgent doit respecter." title="Search constraints">
            <p className="text-sm leading-6 text-[#5b5b5b]">
              Les critères de disponibilité sont utilisés pour filtrer les propositions avant toute validation
              humaine.
            </p>
          </ProfileSection>
        </section>
      ) : null}

      {activeTab === "legal" ? (
        <section className="space-y-6">
          <ProfileSection description="Cadre légal et confidentialité." title="Legal">
            <div className="space-y-3">
              <KeyValueRow label="Traitement" value="Via Sovrum backend" />
              <KeyValueRow label="Suppression CV" value="Disponible" />
              <KeyValueRow label="Contrôle utilisateur" value="Prioritaire" />
              <KeyValueRow label="Conformité" value="nLPD / OCE aligned" />
            </div>
          </ProfileSection>

          <ProfileSection description="Ce qui est affiché publiquement." title="Visibility">
            <p className="text-sm leading-6 text-[#5b5b5b]">
              Le profil reste lisible, sobre et sous contrôle candidat. Les données sensibles ne doivent jamais être
              exposées plus que nécessaire.
            </p>
          </ProfileSection>
        </section>
      ) : null}

      {activeTab === "activity" ? (
        <section className="space-y-6">
          <ProfileSection
            description="Historique récent de la synchronisation."
            title="Activity"
            actions={<StatusChip label={analysisSummary?.isIndexed ? "Indexed" : "Draft"} status={analysisSummary?.isIndexed ? "ready" : "draft"} />}
          >
            <div className="space-y-3">
              <KeyValueRow label="Profil mis à jour" value={lastUpdatedSummary} />
              <KeyValueRow label="Dernier upload CV" value={lastUpload ? formatFileSummary(lastUpload) : "Aucun"} />
              <KeyValueRow label="Analyses" value={analysisSummary?.analyses.length ? `${analysisSummary.analyses.length}` : "0"} />
              <KeyValueRow label="Jobs suggérés" value={analysisSummary?.jobMatches.length ? `${analysisSummary.jobMatches.length}` : "0"} />
            </div>
          </ProfileSection>

          <ProfileSection description="Retour rapide sur le matching." title="Recent analysis">
            <div className="space-y-3">
              {analysisSummary?.latestAnalysis ? (
                <>
                  <KeyValueRow
                    label="Statut"
                    value={analysisSummary.latestAnalysis.status === "completed" ? "Completed" : "In progress"}
                  />
                  <KeyValueRow
                    label="Score global"
                    value={
                      analysisSummary.latestAnalysis.matchScore
                        ? toPercent(analysisSummary.latestAnalysis.matchScore.overall)
                        : "—"
                    }
                  />
                </>
              ) : (
                <p className="text-sm leading-6 text-[#5b5b5b]">
                  {isAnalysisLoading
                    ? "Chargement des analyses..."
                    : "Aucune analyse récente n’est disponible."}
                </p>
              )}
            </div>
          </ProfileSection>

          {analysisError ? <InlineError>{analysisError}</InlineError> : null}
        </section>
      ) : null}
    </div>
  );

  async function refreshAnalysisSummary() {
    setIsAnalysisLoading(true);
    setAnalysisError(null);

    try {
      const nextSummary = await services.analysis.getCandidateAnalysisSummary(candidateId);
      setAnalysisSummary(nextSummary);
    } catch {
      setAnalysisError("Impossible de charger les signaux de matching pour le moment.");
    } finally {
      setIsAnalysisLoading(false);
    }
  }

  async function indexProfile() {
    setIsIndexing(true);
    try {
      await services.analysis.indexCandidateProfile(candidateId);
      await refreshAnalysisSummary();
      showToast("success", "Profil réindexé pour le matching");
    } catch (error) {
      if (error instanceof AnalysisNotReadyError) {
        setAnalysisError("Le profil doit d'abord être complet avant l'indexation.");
        return;
      }

      showToast("error", "Impossible de lancer l’indexation du profil.");
    } finally {
      setIsIndexing(false);
    }
  }
}

function SimpleNotice({
  action,
  children,
  title,
}: {
  action: ReactNode;
  children: ReactNode;
  title: string;
}) {
  return (
    <section className="space-y-4 border border-[#efe8d3] bg-[#fffdf8] px-6 py-5">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-[#1f1f1f]">{title}</h2>
        <p className="text-sm leading-6 text-[#5b5b5b]">{children}</p>
      </div>
      <div>{action}</div>
    </section>
  );
}

function ProfileSection({
  actions,
  children,
  description,
  title,
}: {
  actions?: ReactNode;
  children: ReactNode;
  description: string;
  title: string;
}) {
  return (
    <section className="border-t border-[#efe8d3] pt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-[#1f1f1f]">{title}</h2>
          <p className="text-sm leading-6 text-[#5b5b5b]">{description}</p>
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function ProfileTabButton({
  active = false,
  label,
  onClick,
}: {
  active?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-selected={active}
      className={[
        "relative whitespace-nowrap px-1 py-3 text-sm font-medium transition focus-visible:outline-none",
        active ? "text-[#1f1f1f]" : "text-[#7b7666] hover:text-[#1f1f1f]",
      ].join(" ")}
      onClick={onClick}
      role="tab"
      type="button"
    >
      {label}
      <span
        className={[
          "absolute inset-x-0 -bottom-px h-0.5 rounded-full transition",
          active ? "bg-[#2454ff]" : "bg-transparent",
        ].join(" ")}
      />
    </button>
  );
}

function StatLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-[#efe8d3] pb-2">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8a836c]">{label}</p>
      <p className="mt-2 text-sm font-medium text-[#1f1f1f]">{value}</p>
    </div>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-[#efe8d3] pb-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8a836c]">{label}</p>
      <p className="mt-2 text-base font-semibold text-[#1f1f1f]">{value}</p>
    </div>
  );
}

function KeyValueRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#efe8d3] py-3 last:border-b-0">
      <p className="text-sm text-[#7b7666]">{label}</p>
      <p className="text-right text-sm font-medium text-[#1f1f1f]">{value}</p>
    </div>
  );
}

function ChecklistRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#efe8d3] py-3 last:border-b-0">
      <p className="text-sm text-[#7b7666]">{label}</p>
      <p className="text-sm font-medium text-[#1f1f1f]">{value}</p>
    </div>
  );
}

function SuggestionRow({
  score,
  subtitle,
  title,
}: {
  score: string;
  subtitle: string;
  title: string;
}) {
  return (
    <div className="border-b border-[#efe8d3] py-3 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#1f1f1f]">{title}</p>
          <p className="text-sm text-[#5b5b5b]">{subtitle || "Entreprise non renseignée"}</p>
        </div>
        <Badge tone="blue">{score}</Badge>
      </div>
    </div>
  );
}

function InlineError({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-control border border-danger/20 bg-danger/5 px-4 py-3 text-sm font-medium text-danger">
      {children}
    </p>
  );
}

function TextareaField({
  className,
  error,
  label,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  error?: string;
  label?: string;
}) {
  const id = props.id ?? props.name;

  return (
    <div className="space-y-2">
      {label ? (
        <label className="text-sm font-semibold text-[#1f1f1f]" htmlFor={id}>
          {label}
        </label>
      ) : null}
      <textarea
        className={[
          "min-h-32 w-full rounded-control border border-[#e6dcc1] bg-[#fffdf8] px-control-x py-control-y text-[16px] text-[#1f1f1f] outline-none transition placeholder:text-[#9a9482] focus:border-[#2454ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
          error ? "border-danger focus:border-danger" : "",
          className ?? "",
        ].join(" ")}
        id={id}
        {...props}
      />
      {error ? <p className="text-sm font-medium text-danger">{error}</p> : null}
    </div>
  );
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) {
    return "S";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getMissingProfileItems(profile: CandidateProfile | null) {
  if (!profile) {
    return ["le profil", "le CV", "les préférences"];
  }

  const missing: string[] = [];

  if (!profile.currentTitle.trim()) missing.push("le titre");
  if (!profile.skills.length) missing.push("les compétences");
  if (profile.desiredSalaryMin === null && profile.desiredSalaryMax === null) missing.push("la rémunération");
  if (!profile.preferredLocations.length) missing.push("les localisations");
  if (!profile.bio.trim()) missing.push("la bio");
  if (!profile.cvUrl) missing.push("le CV");

  return missing;
}

function getOnboardingNotes(profile: CandidateProfile | null) {
  const missing = getMissingProfileItems(profile);
  const profileComplete = Boolean(profile?.isComplete && missing.length === 0);

  return [
    {
      label: "Profil candidat",
      value: profileComplete ? "Complet" : `Manque ${missing.join(", ")}.`,
    },
    {
      label: "Matching",
      value: profileComplete ? "Indexable" : "À compléter avant indexation.",
    },
    {
      label: "CV",
      value: profile?.cvUrl ? "Synchronisé" : "À importer.",
    },
    {
      label: "Sécurité",
      value: "Session active et contrôle utilisateur requis.",
    },
  ];
}

function formatSalaryRange(profile: CandidateProfile | null) {
  if (!profile) {
    return "Non renseigné";
  }

  if (profile.desiredSalaryMin === null && profile.desiredSalaryMax === null) {
    return "Non renseigné";
  }

  const formatter = new Intl.NumberFormat("fr-CH", {
    currency: "CHF",
    maximumFractionDigits: 0,
    style: "currency",
  });

  const min = profile.desiredSalaryMin === null ? "—" : formatter.format(profile.desiredSalaryMin);
  const max = profile.desiredSalaryMax === null ? "—" : formatter.format(profile.desiredSalaryMax);
  return `${min} à ${max}`;
}

function formatFileSummary(upload: CandidateCvUploadResult) {
  return `${upload.filename ?? upload.key} · ${upload.size} octets · ${upload.contentType}`;
}

function toProfileMessage(error: unknown) {
  if (error instanceof ProfileValidationError) {
    return "Certaines valeurs du profil sont invalides.";
  }

  if (error instanceof ProfileNotFoundError) {
    return "Le profil candidat est introuvable.";
  }

  if (error instanceof ProfileError) {
    return error.message;
  }

  return "Une erreur est survenue pendant la synchronisation du profil.";
}

function toFormValues(profile: CandidateProfile): ProfileFormValues {
  return {
    currentTitle: profile.currentTitle,
    yearsOfExperience: profile.yearsOfExperience === null ? "" : String(profile.yearsOfExperience),
    skills: profile.skills.join(", "),
    desiredSalaryMin: profile.desiredSalaryMin === null ? "" : String(profile.desiredSalaryMin),
    desiredSalaryMax: profile.desiredSalaryMax === null ? "" : String(profile.desiredSalaryMax),
    preferredLocations: profile.preferredLocations.join(", "),
    remotePreference: profile.remotePreference,
    bio: profile.bio,
  };
}

function toProfileInput(values: ProfileFormValues, cvUrl: string | null): CandidateProfileInput {
  return {
    currentTitle: values.currentTitle.trim(),
    yearsOfExperience: toNullableInteger(values.yearsOfExperience),
    skills: toNormalizedList(values.skills, true),
    desiredSalaryMin: toNullableInteger(values.desiredSalaryMin),
    desiredSalaryMax: toNullableInteger(values.desiredSalaryMax),
    preferredLocations: toNormalizedList(values.preferredLocations),
    remotePreference: values.remotePreference,
    bio: values.bio.trim(),
    cvUrl,
  };
}

function toNullableInteger(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function toNormalizedList(value: string, lowerCase = false) {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of value.split(",")) {
    const normalized = lowerCase ? item.trim().toLowerCase() : item.trim();
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(normalized);
  }

  return result;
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
