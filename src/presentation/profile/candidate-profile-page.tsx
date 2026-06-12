"use client";

import type { TextareaHTMLAttributes } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, RefreshCcw, Trash2, Upload } from "lucide-react";
import { z } from "zod";
import {
  ProfileError,
  ProfileNotFoundError,
  ProfileSessionExpiredError,
  ProfileValidationError,
} from "@/domain/profile/profile-errors";
import type {
  CandidateCvUploadResult,
  CandidateProfile,
  CandidateProfileInput,
  RemotePreference,
} from "@/domain/profile/candidate-profile";
import { createApplicationServices, type ApplicationServices } from "@/shared/api/composition-root";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, StatusChip } from "@/shared/ui";
import { showToast } from "@/shared/ui/toast";
import { AthenaPrototypePanel } from "./candidate-athena-prototypes";
import { CandidateAnalysisSummaryCard } from "./candidate-analysis-summary";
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
        <p className="text-sm font-medium text-muted-foreground">Chargement de la session...</p>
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
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const [isDeletingCv, setIsDeletingCv] = useState(false);
  const [lastUpload, setLastUpload] = useState<CandidateCvUploadResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    formState: { errors },
    handleSubmit,
    clearErrors,
    register,
    reset,
    setError,
    setValue,
    watch,
  } = useForm<ProfileFormValues>({
    defaultValues: emptyProfileFormValues,
    mode: "onChange",
    resolver: zodResolver(profileFormSchema),
  });

  const rootError = errors.root?.server?.message;
  const currentRemotePreference = watch("remotePreference");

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

  const completionStatus = profile?.isComplete ? "ready" : "attention";
  const completionLabel = profile?.isComplete ? "Profil complet" : "Profil à compléter";
  const salarySummary = useMemo(() => formatSalaryRange(profile), [profile]);

  if (isLoading && !profile) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <p className="text-sm font-medium text-muted-foreground">Chargement du profil candidat...</p>
      </div>
    );
  }

  if (loadError && !profile) {
    return (
      <div className="mx-auto max-w-5xl">
        <Card className="border-danger/20 bg-danger/5">
          <CardHeader>
            <Badge tone="red">Erreur</Badge>
            <CardTitle>Impossible de charger le profil</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-6 text-muted-foreground">{loadError}</p>
            <Button
              variant="secondary"
              onClick={() => {
                setLoadError(null);
                setIsLoading(true);
                void services.profile.getCandidateProfile(candidateId).then((nextProfile) => {
                  setProfile(nextProfile);
                  reset(toFormValues(nextProfile));
                  setIsLoading(false);
                }).catch((error) => {
                  setLoadError(toProfileMessage(error));
                  setIsLoading(false);
                });
              }}
            >
              Réessayer
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.9fr)]">
        <div className="space-y-6">
        <header className="space-y-3">
          <Badge tone="blue">Profil candidat</Badge>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Profil candidat</h1>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Gère les informations de profil utilisées pour la recherche et l’indexation
                côté Sovrum.
              </p>
            </div>
            <StatusChip label={completionLabel} status={completionStatus} />
          </div>
        </header>

        <Card variant="elevated">
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <CardTitle>{profile?.currentTitle || "Titre du profil à compléter"}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {profile?.bio || "Aucune bio pour le moment."}
                </p>
              </div>
              <Button
                className="sm:self-start"
                variant={isEditing ? "secondary" : "primary"}
                onClick={() => {
                  setIsEditing((current) => !current);
                  reset(profile ? toFormValues(profile) : emptyProfileFormValues);
                }}
              >
                {isEditing ? "Annuler l’édition" : "Modifier le profil"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {!isEditing ? (
              <ReadOnlyProfile profile={profile} salarySummary={salarySummary} />
            ) : (
              <form
                className="space-y-6"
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
                    setIsEditing(false);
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

                <Input
                  error={errors.skills?.message}
                  label="Compétences"
                  placeholder="product strategy, ai, discovery"
                  description="Sépare les compétences par des virgules."
                  {...register("skills")}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    inputMode="numeric"
                    error={errors.desiredSalaryMin?.message}
                    label="Salaire minimum"
                    placeholder="140000"
                    {...register("desiredSalaryMin")}
                  />
                  <Input
                    inputMode="numeric"
                    error={errors.desiredSalaryMax?.message}
                    label="Salaire maximum"
                    placeholder="165000"
                    {...register("desiredSalaryMax")}
                  />
                </div>

                <Input
                  error={errors.preferredLocations?.message}
                  label="Localisations préférées"
                  placeholder="Lausanne, Remote"
                  description="Sépare les localisations par des virgules."
                  {...register("preferredLocations")}
                />

                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-foreground">Préférence de travail</legend>
                  <div className="grid gap-2 sm:grid-cols-4">
                    {Object.entries(remotePreferenceLabels).map(([value, label]) => (
                      <Button
                        key={value}
                        className="justify-center"
                        size="sm"
                        type="button"
                        variant={currentRemotePreference === value ? "primary" : "secondary"}
                        onClick={() => {
                          setValue("remotePreference", value as RemotePreference, {
                            shouldDirty: true,
                            shouldTouch: true,
                            shouldValidate: true,
                          });
                        }}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                  {errors.remotePreference?.message ? (
                    <p className="text-sm font-medium text-danger">{errors.remotePreference.message}</p>
                  ) : null}
                </fieldset>

                <TextareaField
                  error={errors.bio?.message}
                  label="Bio"
                  placeholder="Décris ton positionnement, tes sujets forts et le type d’équipe que tu rejoins."
                  rows={6}
                  {...register("bio")}
                />

                {rootError ? (
                  <p className="rounded-control border border-danger/20 bg-danger/5 px-4 py-3 text-sm font-medium text-danger" role="alert">
                    {rootError}
                  </p>
                ) : null}

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      if (profile) {
                        reset(toFormValues(profile));
                      } else {
                        reset(emptyProfileFormValues);
                      }
                      setIsEditing(false);
                    }}
                    type="button"
                  >
                    Annuler
                  </Button>
                  <Button loading={isSaving} type="submit">
                    Enregistrer le profil
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>CV</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile?.cvUrl ? (
              <div className="space-y-2 rounded-control border border-border bg-muted/40 p-4">
                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 h-4 w-4 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">CV lié au profil</p>
                    <a
                      className="mt-1 block truncate text-sm text-primary underline-offset-4 hover:underline"
                      href={profile.cvUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {profile.cvUrl}
                    </a>
                  </div>
                </div>
                {lastUpload ? (
                  <p className="text-xs text-muted-foreground">
                    Dernier envoi: {formatFileSummary(lastUpload)}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="rounded-control border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
                Aucun CV n’est encore lié à ce profil.
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                loading={isUploadingCv}
                onClick={() => fileInputRef.current?.click()}
                variant="secondary"
              >
                <Upload className="h-4 w-4" />
                Envoyer un CV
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
                Supprimer le CV
              </Button>
            </div>

            <input
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";

                if (!file) return;

                setIsUploadingCv(true);
                try {
                  const data = new Uint8Array(await file.arrayBuffer());
                  const result = await services.profile.uploadCandidateCv(candidateId, {
                    filename: file.name,
                    contentType: file.type || "application/octet-stream",
                    data,
                  });
                  setProfile((current) => (current ? { ...current, cvUrl: result.url } : current));
                  setLastUpload(result);
                  showToast("success", "CV envoyé");
                } catch (error) {
                  if (error instanceof ProfileSessionExpiredError) {
                    router.replace("/login?reason=session_expired");
                    return;
                  }

                  showToast("error", toProfileMessage(error));
                } finally {
                  setIsUploadingCv(false);
                }
              }}
              ref={fileInputRef}
              type="file"
            />
          </CardContent>
        </Card>
        </div>

        <aside className="space-y-6">
        <Card className="lg:sticky lg:top-6">
          <CardHeader>
            <CardTitle>Résumé</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <SummaryRow label="Statut" value={completionLabel} />
            <SummaryRow label="Titre" value={profile?.currentTitle || "Non renseigné"} />
            <SummaryRow
              label="Expérience"
              value={
                profile
                  ? profile.yearsOfExperience === null
                    ? "Non renseignée"
                    : `${profile.yearsOfExperience} ans`
                  : "Non renseignée"
              }
            />
            <SummaryRow label="Salaire" value={salarySummary} />
            <SummaryRow
              label="Préférence"
              value={remotePreferenceLabels[profile?.remotePreference ?? "any"]}
            />
            <SummaryRow
              label="Compétences"
              value={profile && profile.skills.length ? `${profile.skills.length} compétences` : "Aucune"}
            />
            <SummaryRow
              label="Localisations"
              value={
                profile && profile.preferredLocations.length
                  ? profile.preferredLocations.join(", ")
                  : "Aucune"
              }
            />
            <SummaryRow
              label="Dernière mise à jour"
              value={profile ? new Date(profile.updatedAt).toLocaleString("fr-CH") : "Non disponible"}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Compétences</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {profile?.skills.length ? (
              profile.skills.map((skill) => (
                <Badge key={skill} tone="blue">
                  {skill}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Aucune compétence renseignée.</p>
            )}
          </CardContent>
        </Card>

        <CandidateAnalysisSummaryCard candidateId={candidateId} services={services} />

        {loadError ? (
          <Card className="border-danger/20 bg-danger/5">
            <CardHeader>
              <CardTitle>Erreur de chargement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-6 text-muted-foreground">{loadError}</p>
              <Button
                variant="secondary"
                onClick={() => {
                  setLoadError(null);
                  setIsLoading(true);
                  void services.profile.getCandidateProfile(candidateId).then((nextProfile) => {
                    setProfile(nextProfile);
                    reset(toFormValues(nextProfile));
                    setIsLoading(false);
                  }).catch((error) => {
                    setLoadError(toProfileMessage(error));
                    setIsLoading(false);
                  });
                }}
              >
                <RefreshCcw className="h-4 w-4" />
                Réessayer
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {profile?.bio ? (
          <Card>
            <CardHeader>
              <CardTitle>Bio</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">{profile.bio}</p>
            </CardContent>
          </Card>
        ) : null}
        </aside>
      </div>

      <div className="mx-auto mt-6 max-w-6xl">
        <AthenaPrototypePanel
          candidateDisplayName={candidateDisplayName}
          candidateEmail={candidateEmail}
          profile={profile}
        />
      </div>
    </>
  );
}

function ReadOnlyProfile({
  profile,
  salarySummary,
}: {
  profile: CandidateProfile | null;
  salarySummary: string;
}) {
  if (!profile) {
    return (
      <p className="text-sm leading-6 text-muted-foreground">
        Le profil est encore vide. Passe en édition pour renseigner les premiers champs.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SummaryRow label="Titre" value={profile.currentTitle || "Non renseigné"} />
      <SummaryRow
        label="Expérience"
        value={profile.yearsOfExperience === null ? "Non renseignée" : `${profile.yearsOfExperience} ans`}
      />
      <SummaryRow label="Salaire" value={salarySummary} />
      <SummaryRow
        label="Préférence"
        value={remotePreferenceLabels[profile.remotePreference]}
      />
      <SummaryRow
        label="Compétences"
        value={profile.skills.length ? profile.skills.join(", ") : "Aucune"}
      />
      <SummaryRow
        label="Localisations"
        value={profile.preferredLocations.length ? profile.preferredLocations.join(", ") : "Aucune"}
      />
      <div className="sm:col-span-2">
        <p className="text-sm font-semibold text-muted-foreground">Bio</p>
        <p className="mt-2 text-sm leading-6 text-foreground">
          {profile.bio || "Aucune bio pour le moment."}
        </p>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-control border border-border bg-muted/30 px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 text-sm font-medium text-foreground">{value}</p>
    </div>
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
        <label className="text-sm font-semibold text-foreground" htmlFor={id}>
          {label}
        </label>
      ) : null}
      <textarea
        className={[
          "min-h-32 w-full rounded-control border border-border bg-card px-control-x py-control-y text-[16px] text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:shadow-focus-ring",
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
    yearsOfExperience:
      profile.yearsOfExperience === null ? "" : String(profile.yearsOfExperience),
    skills: profile.skills.join(", "),
    desiredSalaryMin:
      profile.desiredSalaryMin === null ? "" : String(profile.desiredSalaryMin),
    desiredSalaryMax:
      profile.desiredSalaryMax === null ? "" : String(profile.desiredSalaryMax),
    preferredLocations: profile.preferredLocations.join(", "),
    remotePreference: profile.remotePreference,
    bio: profile.bio,
  };
}

function toProfileInput(
  values: ProfileFormValues,
  cvUrl: string | null,
): CandidateProfileInput {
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
