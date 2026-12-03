"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ChevronsUpDown,
  CalendarClock,
  FileText,
  Info,
  LogOut,
  CreditCard,
  History,
  RefreshCcw,
  Repeat2,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { z } from "zod";
import { AnalysisNotReadyError, AnalysisSessionExpiredError } from "@/domain/analysis/analysis-errors";
import { ForbiddenError, SessionExpiredError } from "@/domain/auth/auth-errors";
import type { BillingOverview } from "@/domain/billing/billing-overview";
import type { CandidateAnalysisSummary } from "@/application/analysis/analysis-use-cases";
import type {
  CandidateCvUploadResult,
  CandidateProfile,
  CandidateProfileInput,
  RemotePreference,
} from "@/domain/profile/candidate-profile";
import type { UpdateUserInput } from "@/domain/auth/auth-repository";
import {
  ProfileError,
  ProfileAccessDeniedError,
  ProfileNotFoundError,
  ProfileSessionExpiredError,
  ProfileValidationError,
} from "@/domain/profile/profile-errors";
import { createApplicationServices, type ApplicationServices } from "@/shared/api/composition-root";
import { Badge, Button, Input, StatusChip, Tabs, TabsList, TabsTrigger } from "@/shared/ui";
import { showToast } from "@/shared/ui/toast";
import { UserAvatar } from "@/shared/ui/user-avatar";
import { isRemoteAvatarUrl } from "@/shared/auth/avatar-url";
import { useAuthSession } from "@/presentation/auth/use-auth-session";
import type { AuthSessionUseCases } from "@/presentation/auth/use-auth-session";
import { createProtectedAssetUrl, revokeProtectedAssetUrl } from "@/presentation/auth/protected-asset-url";
import { ChangePasswordForm } from "./change-password-form";
import { ProCheckoutFlow } from "./pro-checkout-flow";

const remotePreferenceLabels: Record<RemotePreference, string> = {
  remote: "Télétravail",
  hybrid: "Hybride",
  onsite: "Présentiel",
  any: "Flexible",
};

const languageOptions = [
  { label: "Français", value: "fr" },
  { label: "English", value: "en" },
  { label: "Deutsch", value: "de" },
  { label: "Italiano", value: "it" },
] as const;

const profileFormSchema = z
  .object({
    firstName: z.string().min(1, "Le prénom est requis"),
    lastName: z.string().min(1, "Le nom est requis"),
    username: z.string().min(1, "Le nom d'utilisateur est requis"),
    language: z.enum(["fr", "en", "de", "it"]),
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
type CandidateIdentity = {
  email: string;
  avatarUrl?: string | null;
  firstName: string;
  fullName: string;
  lastName: string;
  createdAt?: string | null;
  linkedinUrl?: string | null;
  plan?: string | null;
  username: string;
};

const emptyProfileFormValues: ProfileFormValues = {
  firstName: "",
  lastName: "",
  username: "",
  language: "fr",
  currentTitle: "",
  yearsOfExperience: "",
  skills: "",
  desiredSalaryMin: "",
  desiredSalaryMax: "",
  preferredLocations: "",
  remotePreference: "any",
  bio: "",
};

const profileTabItems = [
  { href: "#profile", label: "Profil" },
  { href: "#subscription", label: "Souscription" },
  { href: "#match-profile", label: "Correspondance" },
  { href: "#identity-security", label: "Identité & Sécurité" },
  { href: "#communications", label: "Communications" },
  { href: "#availability", label: "Disponibilité" },
  { href: "#legal", label: "Légal" },
  { href: "#activity", label: "Activité" },
] as const;

export function CandidateProfilePage() {
  const router = useRouter();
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
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [avatarPreviewError, setAvatarPreviewError] = useState<string | null>(null);
  const avatarObjectUrlRef = useRef<string | null>(null);
  const candidateIdentity = useMemo(
    () => (session ? createCandidateIdentity(session.user) : null),
    [session],
  );

  useEffect(() => {
    let active = true;
    revokeProtectedAssetUrl(avatarObjectUrlRef.current);
    avatarObjectUrlRef.current = null;

    if (!session?.user.avatar_url) {
      setAvatarPreviewUrl(null);
      setAvatarPreviewError(null);
      return () => {
        active = false;
      };
    }

    if (isRemoteAvatarUrl(session.user.avatar_url)) {
      setAvatarPreviewUrl(session.user.avatar_url);
      setAvatarPreviewError(null);
      return () => {
        active = false;
      };
    }

    void servicesRef.current!.auth
      .getAvatar(session.user.id)
      .then((asset) => {
        if (!active) {
          if (asset) revokeProtectedAssetUrl(createProtectedAssetUrl(asset));
          return;
        }

        const nextUrl = asset ? createProtectedAssetUrl(asset) : null;
        avatarObjectUrlRef.current = nextUrl;
        setAvatarPreviewUrl(nextUrl);
        setAvatarPreviewError(null);
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof SessionExpiredError) {
          router.replace("/login?reason=session_expired");
          return;
        }
        if (error instanceof ForbiddenError) {
          setAvatarPreviewError(error.message);
          setAvatarPreviewUrl(null);
          return;
        }
        setAvatarPreviewError(null);
        setAvatarPreviewUrl(null);
      });

    return () => {
      active = false;
      revokeProtectedAssetUrl(avatarObjectUrlRef.current);
      avatarObjectUrlRef.current = null;
    };
  }, [router, session?.user.avatar_url, session?.user.id]);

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
      candidateIdentity={candidateIdentity!}
      initialAvatarError={avatarPreviewError}
      initialAvatarUrl={avatarPreviewUrl}
      services={servicesRef.current}
    />
  );
}

export function CandidateProfilePanel({
  candidateId,
  candidateIdentity,
  initialAvatarError,
  initialAvatarUrl,
  services,
}: {
  candidateId: string;
  candidateIdentity: CandidateIdentity;
  initialAvatarError?: string | null;
  initialAvatarUrl?: string | null;
  services: ApplicationServices;
}) {
  const router = useRouter();
  const redirectToLogin = router.replace;
  const [activeTab, setActiveTab] = useState<(typeof profileTabItems)[number]["href"]>("#profile");
  const [editableCandidateIdentity, setEditableCandidateIdentity] = useState(candidateIdentity);
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [analysisSummary, setAnalysisSummary] = useState<CandidateAnalysisSummary | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLogoutLoading, setIsLogoutLoading] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const [isDownloadingCv, setIsDownloadingCv] = useState(false);
  const [isDeletingCv, setIsDeletingCv] = useState(false);
  const [isIndexing, setIsIndexing] = useState(false);
  const [billingOverview, setBillingOverview] = useState<BillingOverview | null>(null);
  const [billingError, setBillingError] = useState<string | null>(null);
  const [lastUpload, setLastUpload] = useState<CandidateCvUploadResult | null>(null);
  const [profilePicturePreviewUrl, setProfilePicturePreviewUrl] = useState(
    initialAvatarUrl ?? null,
  );
  const [profilePictureError, setProfilePictureError] = useState<string | null>(initialAvatarError ?? null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const profilePictureInputRef = useRef<HTMLInputElement | null>(null);
  const profilePictureObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!profilePictureObjectUrlRef.current) {
      setProfilePicturePreviewUrl(initialAvatarUrl ?? null);
      setProfilePictureError(initialAvatarError ?? null);
    }
  }, [initialAvatarError, initialAvatarUrl]);

  const {
    formState: { errors, isDirty },
    handleSubmit,
    clearErrors,
    register,
    reset,
    setValue,
    setError,
    watch,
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
  const profileLocationSummary = profile?.preferredLocations[0] ?? "Non renseignée";
  const profileIdentitySummary = profileIsComplete ? "Verified" : "Pending";
  const profileJoinedSummary = formatJoinedSummary(editableCandidateIdentity.createdAt ?? profile?.createdAt);
  const subscriptionSnapshot = useMemo(() => getSubscriptionSnapshot(billingOverview), [billingOverview]);
  const selectedLanguage = watch("language");
  const candidateEmail = candidateIdentity.email;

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
        reset(toFormValues(nextProfile, candidateIdentity));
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
  }, [candidateId, candidateIdentity, redirectToLogin, reset, services.profile]);

  useEffect(() => {
    let active = true;

    async function loadBilling() {
      setBillingError(null);
      try {
        const overview = await services.billing.getOverview();
        if (active) setBillingOverview(overview);
      } catch {
        if (active) setBillingError("Impossible de charger les informations de souscription pour le moment.");
      }
    }

    void loadBilling();
    return () => {
      active = false;
    };
  }, [services.billing]);

  useEffect(() => {
    return () => {
      if (profilePictureObjectUrlRef.current) {
        URL.revokeObjectURL(profilePictureObjectUrlRef.current);
      }
    };
  }, []);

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

        setAnalysisError("Impossible de charger les signaux de correspondance pour le moment.");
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
        <p className="text-sm font-medium text-muted-foreground">Chargement du profil candidat...</p>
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
                    reset(toFormValues(nextProfile, candidateIdentity));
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
    <div className="mx-auto max-w-[1540px] px-4 py-3 md:px-6 md:py-3 lg:px-12">
      <div className="space-y-0">
        <CandidateProfileHeader
          avatarUrl={profilePicturePreviewUrl}
          candidateIdentity={editableCandidateIdentity}
          identitySummary={profileIdentitySummary}
          joinedSummary={profileJoinedSummary}
          locationSummary={profileLocationSummary}
        />

        <Tabs onValueChange={setActiveTab} value={activeTab}>
          <div className="border-border mt-2 flex items-end border-b">
            <TabsList className="scrollbar-hide relative flex-1 overflow-x-auto">
              <div className="relative flex flex-nowrap items-center gap-[6px] pb-0.5">
                {profileTabItems.map((item) => (
                  <TabsTrigger key={item.label} value={item.href}>
                    {item.label}
                  </TabsTrigger>
                ))}
              </div>
            </TabsList>
          </div>

          <div className="pb-12 pt-6">
            {activeTab === "#profile" ? (
              <div className="space-y-0">
            <section id="profile" className="scroll-mt-24">
              <h2 className="mb-1 text-xl font-semibold tracking-tight">Informations de profil</h2>
              <p className="mb-8 text-sm text-muted-foreground">Gérez vos informations personnelles.</p>

              <form
                className="space-y-8"
                id="candidate-profile-form"
                onSubmit={handleSubmit(async (values) => {
                  if (!profile) return;

                  setIsSaving(true);
                  clearErrors("root.server");

                  try {
                    const updated = await services.profile.updateCandidateProfile(
                      candidateId,
                      toProfileInput(values, profile.cvUrl),
                      );
                    const updatedIdentity = await services.auth.updateUser(candidateId, toUserInput(values));
                    setProfile(updated);
                    const nextIdentity = createCandidateIdentity(updatedIdentity);
                    setEditableCandidateIdentity(nextIdentity);
                    reset(toFormValues(updated, nextIdentity));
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
                <div className="grid items-start gap-8 lg:grid-cols-2">
                  <div className="space-y-8">
                  <div className="space-y-4">
                    <InputWithHint
                      autoComplete="given-name"
                      className="h-9"
                      error={errors.firstName?.message}
                      hint="Votre prénom légal tel qu'il apparaît sur les documents officiels"
                      label="Prénom"
                      placeholder="Saisissez votre prénom"
                      {...register("firstName")}
                    />
                    <InputWithHint
                      autoComplete="family-name"
                      className="h-9"
                      error={errors.lastName?.message}
                      hint="Votre nom de famille légal tel qu'il apparaît sur les documents officiels"
                      label="Nom de famille"
                      placeholder="Saisissez votre nom de famille"
                      {...register("lastName")}
                    />
                  </div>

                  <div className="space-y-4">
                    <Input
                      autoComplete="username"
                      error={errors.username?.message}
                      label="Nom d'utilisateur"
                      placeholder="Saisissez votre nom d'utilisateur"
                      {...register("username")}
                    />
                    <LanguageCombobox
                      error={errors.language?.message}
                      label="Langue"
                      value={selectedLanguage}
                      onChange={(nextValue) => {
                        setValue("language", nextValue, { shouldDirty: true, shouldValidate: true });
                      }}
                    />
                  </div>
                  </div>

                  <div>
                {rootError ? <InlineError>{rootError}</InlineError> : null}

                <ProfileSection description="Mettez à jour votre photo de profil" title="Photo de profil">
                  <div className="grid gap-4 lg:grid-cols-[auto,minmax(0,1fr)] lg:items-center">
                    <div className="flex items-center gap-4">
                      <span className="relative flex size-20 shrink-0 overflow-hidden rounded-full border-2 border-primary">
                        <UserAvatar
                          alt={`${candidateIdentity.fullName} avatar`}
                          className="h-20 w-20"
                          name={candidateIdentity.fullName}
                          size="lg"
                          src={profilePicturePreviewUrl}
                        />
                      </span>
                    </div>

                    <div className="flex space-y-3">
                      <input
                        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                        className="sr-only"
                        id="profile-picture-upload"
                        onChange={async (event) => {
                          const file = event.target.files?.[0];
                          event.target.value = "";

                          if (!file) return;

                          const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];
                          if (!acceptedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
                            setProfilePictureError("JPG, PNG ou WebP (max. 5 Mo)");
                            return;
                          }

                          const previousPreview = profilePicturePreviewUrl;
                          if (profilePictureObjectUrlRef.current) {
                            URL.revokeObjectURL(profilePictureObjectUrlRef.current);
                          }

                          const nextPreview = URL.createObjectURL(file);
                          profilePictureObjectUrlRef.current = nextPreview;
                          setProfilePicturePreviewUrl(nextPreview);
                          setProfilePictureError(null);

                          setIsUploadingAvatar(true);
                          try {
                            const updatedUser = await services.auth.uploadAvatar({
                              filename: file.name,
                              contentType: file.type,
                              data: new Uint8Array(await file.arrayBuffer()),
                            });
                            const nextIdentity = createCandidateIdentity(updatedUser);
                            const avatarAsset = await services.auth.getAvatar(updatedUser.id);
                            const nextAvatarUrl = avatarAsset
                              ? createProtectedAssetUrl(avatarAsset)
                              : null;
                            setEditableCandidateIdentity(nextIdentity);
                            setProfilePicturePreviewUrl(nextAvatarUrl);
                            if (profilePictureObjectUrlRef.current === nextPreview) {
                              URL.revokeObjectURL(nextPreview);
                              profilePictureObjectUrlRef.current = null;
                            }
                            profilePictureObjectUrlRef.current = nextAvatarUrl;
                            showToast("success", "Photo de profil mise à jour");
                          } catch {
                            setProfilePicturePreviewUrl(previousPreview);
                            setProfilePictureError("Impossible de mettre à jour la photo de profil.");
                            if (profilePictureObjectUrlRef.current === nextPreview) {
                              URL.revokeObjectURL(nextPreview);
                              profilePictureObjectUrlRef.current = null;
                            }
                          } finally {
                            setIsUploadingAvatar(false);
                          }
                        }}
                        ref={profilePictureInputRef}
                        type="file"
                      />
                      <div className="flex flex-col gap-2 sm:items-start">
                        <Button
                          className="inline-flex items-center cursor-pointer justify-center whitespace-nowrap font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 select-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-8 rounded-md px-3 text-xs gap-2"
                          onClick={() => profilePictureInputRef.current?.click()}
                          loading={isUploadingAvatar}
                          type="button"
                          variant="secondary"
                        >
                          <Upload className="h-4 w-4" />
                          Importer une nouvelle image
                        </Button>
                        <p className="text-xs text-muted-foreground">JPG, PNG ou WebP (max. 5 Mo)</p>
                      </div>
                      {profilePictureError ? <InlineError>{profilePictureError}</InlineError> : null}
                    </div>
                  </div>
                </ProfileSection>

                <ProfileSection
                  id="resume"
                  description="Téléchargez votre CV pour aider les chercheurs à vous proposer des opportunités pertinentes."
                  title="CV"
                >
                  <div className="rounded-xl border border-border p-3.5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          <span className="bg-muted flex size-[38px] items-center justify-center rounded-lg">
                            <FileText className="size-5 text-muted-foreground" />
                          </span>
                          <span className="absolute -right-[3px] -bottom-[3px] flex size-5 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white">
                            <svg
                              aria-hidden="true"
                              className="size-2.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M20 6 9 17l-5-5" />
                            </svg>
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold">
                            {profile?.cvUrl ? profile.cvUrl.split("/").pop() ?? "CV" : "Aucun CV téléversé"}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {profile?.cvUrl ? "Téléversé avec succès" : "En attente de téléversement"}
                          </p>
                        </div>
                      </div>

                      {hasCv ? (
                        <div className="flex items-center gap-2">
                          <Button
                            loading={isDownloadingCv}
                            onClick={async () => {
                              setIsDownloadingCv(true);
                              try {
                                const asset = await services.profile.downloadCandidateCv(candidateId);
                                if (!asset) {
                                  showToast("error", "Le CV est introuvable.");
                                  return;
                                }

                                const objectUrl = createProtectedAssetUrl(asset);
                                const link = document.createElement("a");
                                link.href = objectUrl;
                                link.download = asset.filename ?? "cv";
                                document.body.appendChild(link);
                                link.click();
                                link.remove();
                                revokeProtectedAssetUrl(objectUrl);
                              } catch (error) {
                                if (error instanceof ProfileSessionExpiredError) {
                                  redirectToLogin("/login?reason=session_expired");
                                  return;
                                }
                                if (error instanceof ProfileAccessDeniedError) {
                                  showToast("error", error.message);
                                  return;
                                }
                                showToast("error", "Impossible de télécharger le CV.");
                              } finally {
                                setIsDownloadingCv(false);
                              }
                            }}
                            variant="secondary"
                          >
                            Télécharger
                          </Button>
                          <Button loading={isUploadingCv} onClick={() => fileInputRef.current?.click()} variant="secondary">
                            <Upload className="size-4" />
                            Replace
                          </Button>
                          <Button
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
                            variant="danger"
                          >
                            <Trash2 className="size-4" />
                            Remove
                          </Button>
                        </div>
                      ) : (
                        <Button loading={isUploadingCv} onClick={() => fileInputRef.current?.click()}>
                          <Upload className="size-4" />
                          Télécharger
                        </Button>
                      )}
                    </div>
                  </div>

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
                          toProfileInput(toFormValues(baseProfile, candidateIdentity), uploadResult.url),
                        );

                        setProfile(syncedProfile);
                        reset(toFormValues(syncedProfile, candidateIdentity));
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
                </ProfileSection>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button disabled={!isDirty} loading={isSaving} type="submit">
                    Enregistrer les modifications
                  </Button>
                </div>

                <ProfileSection
                  actions={
                    <Button
                      loading={isLogoutLoading}
                      onClick={async () => {
                        setIsLogoutLoading(true);
                        try {
                          await services.auth.logout();
                          redirectToLogin("/login");
                        } catch (error) {
                          showToast("error", toProfileMessage(error));
                        } finally {
                          setIsLogoutLoading(false);
                        }
                      }}
                      variant="danger"
                    >
                      <LogOut className="h-4 w-4" />
                      Se déconnecter
                    </Button>
                  }
                  description="Cette action ferme votre session sur ce navigateur."
                  title="Déconnexion"
                />
              </form>
            </section>
              </div>
            ) : null}

            {activeTab === "#subscription" ? (
              <section id="subscription" className="space-y-6 scroll-mt-24">
                {billingError ? <p className="rounded-card border border-danger/30 bg-danger/10 p-4 text-sm text-danger">{billingError}</p> : null}
                <ProCheckoutFlow
                  billingOverview={billingOverview}
                  onOverviewChange={setBillingOverview}
                  services={services}
                />
                <div className="rounded-card border border-primary/15 bg-card p-card shadow-panel sm:p-6">
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="blue" className="h-7 px-3 text-[11px] uppercase tracking-[0.16em]">
                          Souscription
                        </Badge>
                        <StatusChip label={subscriptionSnapshot.statusLabel} status={subscriptionSnapshot.status} />
                      </div>

                      <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground">Plan actuel</p>
                        <div className="flex flex-wrap items-end gap-x-2 gap-y-1">
                          <h2 className="text-4xl font-semibold tracking-[-0.04em] text-foreground sm:text-[50px]">
                            {subscriptionSnapshot.price}
                          </h2>
                          <span className="pb-1 text-sm font-medium text-muted-foreground">{subscriptionSnapshot.cadence}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="blue">{subscriptionSnapshot.planLabel}</Badge>
                        <Badge tone={subscriptionSnapshot.autoRenew === true ? "green" : "neutral"}>
                          {subscriptionSnapshot.autoRenew === true
                            ? "Renouvellement automatique"
                            : subscriptionSnapshot.autoRenew === false
                              ? "Renouvellement manuel"
                              : "Renouvellement indisponible"}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid gap-2 sm:w-full sm:max-w-[250px]">
                      <Button
                        className="h-11 w-full"
                        disabled
                        variant="secondary"
                      >
                        <CreditCard className="h-4 w-4" />
                        Gestion de la facturation bientôt disponible
                      </Button>
                      <Button
                        className="h-11 w-full"
                        disabled
                        variant="secondary"
                      >
                        <History className="h-4 w-4" />
                        Historique affiché ci-dessous
                      </Button>
                      <Button
                        className="h-11 w-full"
                        disabled
                        variant="danger"
                      >
                        <Repeat2 className="h-4 w-4" />
                        Annulation bientôt disponible
                      </Button>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2 xl:grid-cols-3">
                    <SubscriptionMetaCard
                      icon={<CalendarClock className="h-4 w-4" />}
                      label="Prochain paiement"
                      value={subscriptionSnapshot.nextPayment}
                    />
                    <SubscriptionMetaCard
                      icon={<CreditCard className="h-4 w-4" />}
                      label="Moyen de paiement"
                      value={subscriptionSnapshot.paymentMethod}
                    />
                    <SubscriptionMetaCard
                      icon={<Repeat2 className="h-4 w-4" />}
                      label="Renouvellement"
                      value={
                        subscriptionSnapshot.autoRenew === null
                          ? "Inconnu"
                          : subscriptionSnapshot.autoRenew
                            ? "Activé"
                            : "Désactivé"
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]">
                  <ProfileSection
                    description="Vue structurée des champs de facturation reliés au compte candidat."
                    title="Table de souscription"
                  >
                    <div className="overflow-hidden rounded-2xl border border-[#e9ddff] bg-white">
                      <table className="w-full border-collapse text-left">
                        <thead className="bg-[#f7f3ff]">
                          <tr className="text-xs uppercase tracking-[0.14em] text-[#7a6f9d]">
                            <th className="px-4 py-3 font-semibold">Champ</th>
                            <th className="px-4 py-3 font-semibold">Valeur</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f0e9ff]">
                          {subscriptionSnapshot.details.map((row) => (
                            <tr key={row.label}>
                              <td className="px-4 py-3 text-sm font-medium text-[#5d5873]">{row.label}</td>
                              <td className="px-4 py-3 text-sm text-[#1f1f1f]">{row.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </ProfileSection>

                  <ProfileSection
                    description="Répartition de l’activité de facturation la plus récente."
                    title="Historique"
                  >
                    <div className="space-y-3">
                      {subscriptionSnapshot.history.length ? (
                        subscriptionSnapshot.history.map((entry) => (
                          <div
                            className="rounded-2xl border border-[#efe7ff] bg-white px-4 py-3 shadow-[0_6px_20px_rgba(111,76,255,0.04)]"
                            key={entry.label}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-1">
                                <p className="text-sm font-semibold text-[#1f1f1f]">{entry.label}</p>
                                <p className="text-xs text-[#6f6a82]">{entry.subtitle}</p>
                              </div>
                              <Badge tone={entry.tone}>{entry.amount}</Badge>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm leading-6 text-[#5b5b5b]">
                          Aucun historique de facturation n&apos;est disponible pour le moment.
                        </p>
                      )}
                    </div>
                  </ProfileSection>
                </div>
              </section>
            ) : null}

            {activeTab === "#match-profile" ? (
              <section id="match-profile" className="space-y-8 scroll-mt-24">
              <ProfileSection
                description="Le backend calcule le signal de correspondance dès que le profil est complet."
                title="Profil de correspondance"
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
                        "Le backend prépare encore le signal de correspondance."}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm leading-6 text-[#5b5b5b]">
                      {isAnalysisLoading
                        ? "Chargement des signaux de correspondance..."
                        : "Aucune analyse n’est encore disponible pour ce profil."}
                    </p>
                    {analysisError ? <InlineError>{analysisError}</InlineError> : null}
                  </div>
                )}
              </ProfileSection>

              <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_1fr]">
                <ProfileSection description="Compétences visibles dans la correspondance." title="Compétences">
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

                <ProfileSection description="Jobs calculés par le moteur de correspondance." title="Jobs suggérés">
                  <div className="space-y-3">
                    {analysisSummary?.jobMatches.length ? (
                      analysisSummary.jobMatches.map((match, index) => (
                        <SuggestionRow
                          key={match.id}
                          score={toPercent(match.similarityScore)}
                          subtitle={[getMatchCompany(match), getMatchLocation(match)].filter(Boolean).join(" · ")}
                          title={getMatchTitle(match) || `Suggestion ${index + 1}`}
                        />
                      ))
                    ) : (
                      <p className="text-sm leading-6 text-[#5b5b5b]">
                        {analysisSummary?.isIndexed
                          ? "Aucune suggestion n’est encore calculée."
                          : "Indexe le profil pour faire apparaître les suggestions d’offres."}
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

            {activeTab === "#identity-security" ? (
              <section id="identity-security" className="space-y-6 scroll-mt-24">
              <ProfileSection description="Sovrum envoie un lien de réinitialisation vers ton email." title="Réinitialiser le mot de passe">
                <ChangePasswordForm auth={services.auth} email={candidateEmail} />
              </ProfileSection>

              <ProfileSection description="Ce que la plateforme sait et protège." title="Identité et sécurité">
                <div className="mb-4 space-y-3">
                  <KeyValueRow label="Session" value="Active" />
                  <KeyValueRow label="Email" value={candidateEmail} />
                  <KeyValueRow label="Protection" value="Les données transitent par le backend Sovrum" />
                  <KeyValueRow label="CV" value={hasCv ? "Lié au profil candidat" : "Pas encore téléversé"} />
                </div>
              </ProfileSection>

              <div className="grid gap-8 lg:grid-cols-2">
                <ProfileSection description="Contrôle d’accès et confidentialité." title="Liste de sécurité">
                  <div className="space-y-3">
                    <ChecklistRow label="Compte actif" value="Prêt" />
                    <ChecklistRow label="Données backend" value="Sécurisées" />
                    <ChecklistRow label="CV synchronisé" value={hasCv ? "Oui" : "En attente"} />
                    <ChecklistRow label="Approbation utilisateur" value="Requise" />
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

            {activeTab === "#communications" ? (
              <section id="communications" className="space-y-6 scroll-mt-24">
              <ProfileSection description="Canaux visibles pour le candidat." title="Communications">
                <div className="space-y-3">
                  <KeyValueRow label="Email principal" value={candidateEmail} />
                  <KeyValueRow label="Notifications" value="Gérées par le backend" />
                  <KeyValueRow label="Alertes SearchAgent" value="Approuvées par l’utilisateur" />
                  <KeyValueRow label="Support" value="Boîte de réception Sovrum" />
                </div>
              </ProfileSection>

              <ProfileSection description="Ce que l’utilisateur voit." title="Messagerie">
                <p className="text-sm leading-6 text-[#5b5b5b]">
                  Cette zone reste légère et lisible. Le but est de confirmer où arrivent les notifications, pas de
                  multiplier les widgets.
                </p>
              </ProfileSection>
            </section>
            ) : null}

            {activeTab === "#availability" ? (
              <section id="availability" className="space-y-6 scroll-mt-24">
              <ProfileSection description="Disponibilité et contexte de recherche." title="Disponibilité">
                <div className="space-y-3">
                  <KeyValueRow label="Préférence" value={profile ? remotePreferenceLabels[profile.remotePreference] : "—"} />
                  <KeyValueRow label="Localisations" value={profile?.preferredLocations.join(", ") || "—"} />
                  <KeyValueRow label="Salaire" value={salarySummary} />
                  <KeyValueRow label="À jour" value={profile?.updatedAt ? lastUpdatedSummary : "—"} />
                </div>
              </ProfileSection>

              <ProfileSection description="Ce que le SearchAgent doit respecter." title="Contraintes de recherche">
                <p className="text-sm leading-6 text-[#5b5b5b]">
                  Les critères de disponibilité sont utilisés pour filtrer les propositions avant toute validation
                  humaine.
                </p>
              </ProfileSection>
            </section>
            ) : null}

            {activeTab === "#legal" ? (
              <section id="legal" className="space-y-6 scroll-mt-24">
              <ProfileSection description="Cadre légal et confidentialité." title="Juridique">
                <div className="space-y-3">
                  <KeyValueRow label="Traitement" value="Via le backend Sovrum" />
                  <KeyValueRow label="Suppression CV" value="Disponible" />
                  <KeyValueRow label="Contrôle utilisateur" value="Prioritaire" />
                  <KeyValueRow label="Conformité" value="nLPD / OCE alignés" />
                </div>
              </ProfileSection>

              <ProfileSection description="Ce qui est affiché publiquement." title="Visibilité">
                <p className="text-sm leading-6 text-[#5b5b5b]">
                  Le profil reste lisible, sobre et sous contrôle candidat. Les données sensibles ne doivent jamais être
                  exposées plus que nécessaire.
                </p>
              </ProfileSection>
            </section>
            ) : null}

            {activeTab === "#activity" ? (
              <section id="activity" className="space-y-6 scroll-mt-24">
              <ProfileSection
                actions={<StatusChip label={analysisSummary?.isIndexed ? "Indexé" : "Brouillon"} status={analysisSummary?.isIndexed ? "ready" : "draft"} />}
                description="Historique récent de la synchronisation."
                title="Activité"
              >
                <div className="space-y-3">
                  <KeyValueRow label="Profil mis à jour" value={lastUpdatedSummary} />
                  <KeyValueRow label="Dernier upload CV" value={lastUpload ? formatFileSummary(lastUpload) : "Aucun"} />
                  <KeyValueRow label="Analyses" value={analysisSummary?.analyses.length ? `${analysisSummary.analyses.length}` : "0"} />
                  <KeyValueRow label="Jobs suggérés" value={analysisSummary?.jobMatches.length ? `${analysisSummary.jobMatches.length}` : "0"} />
                </div>
              </ProfileSection>

              <ProfileSection description="Retour rapide sur la correspondance." title="Analyse récente">
                <div className="space-y-3">
                  {analysisSummary?.latestAnalysis ? (
                    <>
                      <KeyValueRow
                        label="Statut"
                        value={analysisSummary.latestAnalysis.status === "completed" ? "Terminée" : "En cours"}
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
                      {isAnalysisLoading ? "Chargement des analyses..." : "Aucune analyse récente n’est disponible."}
                    </p>
                  )}
                </div>
              </ProfileSection>

              {analysisError ? <InlineError>{analysisError}</InlineError> : null}
            </section>
            ) : null}
          </div>
        </Tabs>
      </div>
    </div>
  );

  async function refreshAnalysisSummary() {
    setIsAnalysisLoading(true);
    setAnalysisError(null);

    try {
      const nextSummary = await services.analysis.getCandidateAnalysisSummary(candidateId);
      setAnalysisSummary(nextSummary);
    } catch {
      setAnalysisError("Impossible de charger les signaux de correspondance pour le moment.");
    } finally {
      setIsAnalysisLoading(false);
    }
  }

  async function indexProfile() {
    setIsIndexing(true);
    try {
      await services.analysis.indexCandidateProfile(candidateId);
      await refreshAnalysisSummary();
      showToast("success", "Profil réindexé pour la correspondance");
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
  children?: ReactNode;
  title: string;
}) {
  return (
    <section className="space-y-4 rounded-card border border-border bg-card p-card shadow-panel">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="text-sm leading-6 text-muted-foreground">{children}</p>
      </div>
      <div>{action}</div>
    </section>
  );
}

function CandidateProfileHeader({
  avatarUrl,
  candidateIdentity,
  identitySummary,
  joinedSummary,
  locationSummary,
}: {
  avatarUrl?: string | null;
  candidateIdentity: CandidateIdentity;
  identitySummary: string;
  joinedSummary: string;
  locationSummary: string;
}) {
  const linkedinProfileUrl = candidateIdentity.linkedinUrl;

  return (
    <section className="pt-2 sm:pt-4">
      <div className="flex items-start gap-2.5 sm:gap-3.5">
        <span className="relative flex size-11 shrink-0 overflow-hidden rounded-full sm:size-14">
          <UserAvatar
            alt={candidateIdentity.fullName}
            className="h-full w-full rounded-full"
            name={candidateIdentity.fullName}
            src={avatarUrl}
          />
        </span>

        <div className="flex min-w-0 items-start gap-2.5 sm:gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="truncate text-xl leading-none font-semibold tracking-tight text-foreground sm:text-[40px]">
              {candidateIdentity.fullName}
            </h2>
            <p className="truncate text-sm text-muted-foreground">{candidateIdentity.email}</p>
          </div>
        </div>
      </div>

      <div className="scrollbar-hide mt-3 flex flex-nowrap items-stretch overflow-x-auto pt-1 sm:mt-3">
        <div className="shrink-0 pr-3 sm:pr-6">
          <div className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-[11px]">
            Location
          </div>
          <div className="flex items-center gap-1.5 whitespace-nowrap text-xs font-normal text-foreground sm:text-[13px]">
            {locationSummary}
            <span
              aria-hidden="true"
              className="flex size-[14px] items-center justify-center text-[14px] leading-none"
              data-testid="circle-country-flag"
            >
              🇨🇭
            </span>
          </div>
        </div>
        <div className="bg-border w-px shrink-0 self-stretch" />
        <div className="shrink-0 px-3 sm:px-6">
          <div className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-[11px]">
            Rejoint le
          </div>
          <div className="whitespace-nowrap text-xs font-normal text-foreground sm:text-[13px]">{joinedSummary}</div>
        </div>
        <div className="bg-border w-px shrink-0 self-stretch" />
        <div className="shrink-0 px-3 sm:px-6">
          <div className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-[11px]">
            Identité
          </div>
          <div className="flex items-center gap-1.5">
            <svg width="18" height="14" viewBox="0 0 24 18" fill="none" aria-hidden="true">
              <defs>
                <clipPath id="_r_a_">
                  <circle cx="5.5" cy="6" r="2.6" />
                </clipPath>
              </defs>
              <rect x="0.65" y="0.65" width="22.7" height="16.7" rx="2.5" fill="none" className="stroke-emerald-600" strokeWidth="1" />
              <g clipPath="url(#_r_a_)" className="fill-emerald-600">
                <circle cx="5.5" cy="4.9" r="1.05" />
                <ellipse cx="5.5" cy="8.8" rx="2.15" ry="2.2" />
              </g>
              <rect x="10" y="4" width="10" height="1" rx="0.4" className="fill-emerald-600" />
              <rect x="10" y="6" width="7.5" height="0.8" rx="0.4" className="fill-emerald-600/50" />
              <g className="fill-emerald-600">
                <rect x="2.8" y="11" width="0.6" height="4" />
                <rect x="3.8" y="11" width="0.4" height="4" />
                <rect x="4.6" y="11" width="0.8" height="4" />
                <rect x="5.8" y="11" width="0.4" height="4" />
                <rect x="6.6" y="11" width="0.6" height="4" />
                <rect x="7.6" y="11" width="0.4" height="4" />
                <rect x="8.4" y="11" width="1" height="4" />
                <rect x="9.8" y="11" width="0.4" height="4" />
                <rect x="10.6" y="11" width="0.6" height="4" />
                <rect x="11.6" y="11" width="0.8" height="4" />
                <rect x="12.8" y="11" width="0.4" height="4" />
                <rect x="13.6" y="11" width="0.6" height="4" />
                <rect x="14.6" y="11" width="0.8" height="4" />
                <rect x="15.8" y="11" width="0.4" height="4" />
                <rect x="16.6" y="11" width="0.6" height="4" />
                <rect x="17.6" y="11" width="1" height="4" />
                <rect x="19" y="11" width="0.4" height="4" />
                <rect x="19.8" y="11" width="0.6" height="4" />
                <rect x="20.8" y="11" width="0.4" height="4" />
              </g>
            </svg>
            <span className="whitespace-nowrap text-xs font-medium text-emerald-600 sm:text-[13px]">{identitySummary}</span>
          </div>
        </div>
        <div className="bg-border w-px shrink-0 self-stretch" />
        <div className="shrink-0 px-3 sm:px-6">
          <div className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-[11px]">
            2FA
          </div>
          <Link className="group/2fa flex items-center gap-1.5" href="/me/settings/identity#2fa">
            <span className="text-muted-foreground/40 transition-colors group-hover/2fa:text-muted-foreground/60">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M5.5 7V5C5.5 3.62 6.62 2.5 8 2.5C9.38 2.5 10.5 3.62 10.5 5V7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                <circle cx="8" cy="10.5" r="1" fill="currentColor" />
              </svg>
            </span>
            <span className="text-muted-foreground/50 group-hover/2fa:text-muted-foreground decoration-muted-foreground/20 group-hover/2fa:decoration-muted-foreground/40 text-xs font-normal whitespace-nowrap underline decoration-dashed underline-offset-2 transition-colors sm:text-[13px]">
              Disabled
            </span>
          </Link>
        </div>
        <div className="bg-border w-px shrink-0 self-stretch" />
        <div className="shrink-0 pl-3 sm:pl-6">
          <div className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-[11px]">
            Comptes
          </div>
          <div className="flex items-center">
            <div
              className="bg-muted border-background relative flex size-8 items-center justify-center rounded-full border-2 transition-all hover:z-50 hover:scale-110"
              data-state="closed"
              data-slot="tooltip-trigger"
              style={{ marginLeft: 0, zIndex: 3 }}
            >
              <span className="text-[10px] font-semibold">GH</span>
            </div>
            <div
              className="bg-muted border-background relative flex size-8 items-center justify-center rounded-full border-2 transition-all hover:z-50 hover:scale-110"
              data-state="closed"
              data-slot="tooltip-trigger"
              style={{ marginLeft: -6, zIndex: 2 }}
            >
              <span className="text-[10px] font-semibold">G</span>
            </div>
            {linkedinProfileUrl ? (
              <a
                aria-label="Ouvrir le profil LinkedIn"
                className="bg-muted border-background relative flex size-8 items-center justify-center rounded-full border-2 text-[#0077B5] transition-all hover:z-50 hover:scale-110 hover:bg-primary/10 focus-visible:z-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-focus/20"
                href={linkedinProfileUrl}
                rel="noreferrer"
                style={{ marginLeft: -6, zIndex: 1 }}
                target="_blank"
              >
                <span className="text-[10px] font-semibold">in</span>
              </a>
            ) : (
              <div
                aria-label="Profil LinkedIn non associé"
                className="bg-muted border-background relative flex size-8 items-center justify-center rounded-full border-2 text-muted-foreground/40"
                data-state="closed"
                data-slot="tooltip-trigger"
                style={{ marginLeft: -6, zIndex: 1 }}
              >
                <span className="text-[10px] font-semibold">in</span>
              </div>
            )}
            <Link
              className="text-muted-foreground/50 hover:text-muted-foreground hover:border-muted-foreground/30 relative flex size-8 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-dashed transition-colors"
              data-state="closed"
              data-slot="tooltip-trigger"
              href="/me/settings/identity"
              style={{ marginLeft: -6, zIndex: 0 }}
            >
              <span className="text-[12px] leading-none">+</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProfileSection({
  actions,
  children,
  description,
  className,
  id,
  title,
  ...props
}: {
  actions?: ReactNode;
  children?: ReactNode;
  description: string;
  className?: string;
  id?: string;
  title: string;
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={["mb-6 border-t border-border pt-6", className ?? ""].join(" ")} id={id} {...props}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          {description ?
            <p className="text-sm leading-6 text-muted-foreground">{description}</p>
          : null}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
      {children ? <div className="mt-5">{children}</div> : null}
    </section>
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

const InputWithHint = React.forwardRef<
  HTMLInputElement,
  React.ComponentPropsWithoutRef<typeof Input> & {
    hint: string;
    label: string;
  }
>(({ hint, label, className, error, id, ...props }, ref) => {
  const inputId = id ?? props.name;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1">
        <label className="text-sm font-semibold text-foreground" htmlFor={inputId}>
          {label}
        </label>
        <button
          aria-label={hint}
          className="inline-flex items-center text-muted-foreground/50 transition hover:text-muted-foreground"
          title={hint}
          type="button"
        >
          <Info aria-hidden="true" className="inline size-3.5 cursor-help" />
        </button>
      </div>
      <Input className={className} error={error} id={inputId} ref={ref} {...props} />
    </div>
  );
});

InputWithHint.displayName = "InputWithHint";

function LanguageCombobox({
  error,
  label,
  onChange,
  value,
}: {
  error?: string;
  label: string;
  onChange: (value: ProfileFormValues["language"]) => void;
  value: ProfileFormValues["language"];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const labelId = "language-combobox-label";
  const menuId = "language-combobox-menu";
  const currentOption = languageOptions.find((option) => option.value === value) ?? languageOptions[1];

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={rootRef}>
      <label
        className="text-sm font-semibold text-foreground"
        id={labelId}
      >
        {label}
      </label>
      <button
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-haspopup="menu"
        aria-labelledby={labelId}
        className="mt-2 inline-flex h-12 w-full cursor-pointer select-none items-center justify-between gap-2 whitespace-nowrap rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"
        data-slot="dropdown-menu-trigger"
        data-state={isOpen ? "open" : "closed"}
        id="language-combobox"
        role="combobox"
        type="button"
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="flex items-center gap-2.5">
          <span aria-label={currentOption.label} className="text-base leading-none" role="img">
            {currentOption.value === "en" ? "🇺🇸" : currentOption.value === "fr" ? "🇫🇷" : currentOption.value === "de" ? "🇩🇪" : "🇮🇹"}
          </span>
          <span>{currentOption.label}</span>
        </span>
        <ChevronsUpDown aria-hidden="true" className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </button>
      {isOpen ? (
        <div
          className="mt-2 rounded-md border border-input bg-background p-1 shadow-sm"
          id={menuId}
          role="menu"
          aria-labelledby="language-combobox"
        >
          {languageOptions.map((option) => (
            <button
              className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
              key={option.value}
              role="menuitem"
              type="button"
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
            >
              <span aria-hidden="true" className="text-base leading-none" role="img">
                {option.value === "en" ? "🇺🇸" : option.value === "fr" ? "🇫🇷" : option.value === "de" ? "🇩🇪" : "🇮🇹"}
              </span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      ) : null}
      <p className="text-muted-foreground/70 mt-1 text-xs">
        L&apos;IA commencera les entretiens dans cette langue et s&apos;adaptera naturellement si vous parlez différemment.
      </p>
      {error ? <p className="mt-1 text-sm font-medium text-danger">{error}</p> : null}
    </div>
  );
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

function formatJoinedSummary(createdAt?: string | null) {
  if (!createdAt) return "Non disponible";

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(createdAt));
}

function formatFileSummary(upload: CandidateCvUploadResult) {
  return `${upload.filename ?? upload.key} · ${upload.size} octets · ${upload.contentType}`;
}

function createCandidateIdentity(source: {
  avatar_url?: string | null;
  email?: string | null;
  linkedin_id?: string | null;
  linkedin_url?: string | null;
  created_at?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  name?: string | null;
  plan?: string | null;
  username?: string | null;
}): CandidateIdentity {
  const safeEmail = source.email?.trim() || "";
  const safeFirstName = source.first_name?.trim() || "";
  const safeLastName = source.last_name?.trim() || "";
  const username = source.username?.trim() || safeEmail.split("@")[0] || "candidate";
  const displayName =
    [safeFirstName, safeLastName].filter(Boolean).join(" ").trim() ||
    source.name?.trim() ||
    username ||
    "Candidate";
  const { firstName: fallbackFirstName, lastName: fallbackLastName } = splitDisplayName(displayName);

  return {
    avatarUrl: source.avatar_url ?? null,
    createdAt: source.created_at ?? null,
    email: safeEmail,
    firstName: safeFirstName || fallbackFirstName,
    fullName: displayName,
    lastName: safeLastName || fallbackLastName,
    linkedinUrl: toLinkedInProfileUrl(source.linkedin_url),
    plan: source.plan ?? null,
    username,
  };
}

export function toLinkedInProfileUrl(linkedinUrl?: string | null) {
  if (linkedinUrl) {
    try {
      const url = new URL(linkedinUrl);
      if (url.protocol === "https:" && (url.hostname === "linkedin.com" || url.hostname.endsWith(".linkedin.com"))) {
        return url.toString();
      }
    } catch {
      return null;
    }
  }

  return null;
}

function getSubscriptionSnapshot(overview: BillingOverview | null) {
  const subscription = overview?.subscription;
  const normalizedPlan = subscription?.plan?.trim().toLowerCase() || "freemium";
  const isPremiumPlan = normalizedPlan !== "freemium";
  const planLabel = normalizedPlan.charAt(0).toUpperCase() + normalizedPlan.slice(1);
  const price = subscription?.amount != null && subscription.currency
    ? `${subscription.currency.toUpperCase()} ${(subscription.amount / 100).toFixed(2)}`
    : "CHF 0";
  const nextPayment = subscription?.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString("fr-CH")
    : "Aucun prélèvement prévu";
  const history = (overview?.invoices ?? []).map((invoice) => ({
    amount: `${invoice.currency.toUpperCase()} ${(invoice.amount / 100).toFixed(2)}`,
    label: invoice.number ? `Facture ${invoice.number}` : "Facture",
    subtitle: new Date(invoice.date).toLocaleDateString("fr-CH"),
    tone: invoice.status === "paid" ? ("blue" as const) : ("neutral" as const),
  }));

  return {
    autoRenew:
      subscription?.cancelAtPeriodEnd === null || subscription == null
        ? null
        : !subscription.cancelAtPeriodEnd,
    cadence: "/mois",
    details: [
      { label: "Plan", value: planLabel },
      { label: "Statut", value: subscription?.status ?? "Non configuré" },
      {
        label: "Renouvellement",
        value:
          subscription?.cancelAtPeriodEnd === null
            ? "Inconnu"
            : subscription?.cancelAtPeriodEnd
              ? "À l'échéance"
              : subscription
                ? "Automatique"
                : "Non configuré",
      },
      { label: "Facturation", value: isPremiumPlan ? "Mensuelle" : "Gratuite" },
      { label: "Prochain paiement", value: nextPayment },
      { label: "Moyen de paiement", value: overview?.profile?.paymentMethod ?? "Aucun moyen enregistré" },
    ],
    history,
    nextPayment,
    paymentMethod: overview?.profile?.paymentMethod ?? "Aucun moyen enregistré",
    planLabel,
    price,
    status: subscription?.status === "active" ? ("secured" as const) : ("attention" as const),
    statusLabel: subscription?.status ?? "Non configuré",
  };
}

function SubscriptionMetaCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-card border border-border bg-card px-4 py-3 shadow-control">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-badge bg-primary/10 text-primary">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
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

function toFormValues(profile: CandidateProfile, candidateIdentity: CandidateIdentity): ProfileFormValues {
  const { firstName, lastName, username } = candidateIdentity;

  return {
    firstName,
    lastName,
    username,
    language: "fr",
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

function toUserInput(values: ProfileFormValues): UpdateUserInput {
  return {
    first_name: values.firstName.trim(),
    last_name: values.lastName.trim(),
    username: values.username.trim(),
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

function splitDisplayName(displayName: string) {
  const parts = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return { firstName: "", lastName: "" };
  }

  if (parts.length === 1) {
    return { firstName: parts[0], lastName: parts[0] };
  }

  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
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
