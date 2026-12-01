import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CandidateProfile } from "@/domain/profile/candidate-profile";
import type { ApplicationServices } from "@/shared/api/composition-root";
import { CandidateProfilePanel } from "./candidate-profile-page";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace,
  }),
}));

const profile: CandidateProfile = {
  id: "profile-1",
  userId: "candidate-1",
  bio: "Product leader focused on sovereign AI workflows.",
  createdAt: "2026-06-12T08:00:00.000Z",
  currentTitle: "Senior Product Manager AI",
  cvUrl: "/api/v1/candidates/me/cv",
  desiredSalaryMax: 165000,
  desiredSalaryMin: 140000,
  isComplete: true,
  preferredLocations: ["Lausanne", "Remote"],
  remotePreference: "hybrid",
  skills: ["product strategy", "ai"],
  updatedAt: "2026-06-12T09:00:00.000Z",
  yearsOfExperience: 8,
};

const profileWithoutCv: CandidateProfile = {
  ...profile,
  cvUrl: null,
};

const analysisSummary = {
  analyses: [
    {
      candidateId: "candidate-1",
      completedAt: "2026-06-12T09:31:00.000Z",
      createdAt: "2026-06-12T09:30:00.000Z",
      failureReason: null,
      id: "analysis-1",
      jobPostingId: "job-1",
      latest: true,
      matchScore: {
        explanation: "Strong match.",
        experienceScore: 0.92,
        locationScore: 0.95,
        overall: 0.91,
        salaryScore: 0.87,
        skillsScore: 0.9,
      },
      qualityTier: "balanced",
      status: "completed",
      tokensConsumed: 42,
    },
  ],
  isIndexed: true,
  jobMatches: [
    {
      id: "job-match-1",
      similarityScore: 0.96,
      metadata: {
        company: "Northwind Labs",
        location: "Lausanne, Switzerland",
        title: "Senior AI Product Manager",
      },
    },
  ],
  latestAnalysis: {
    candidateId: "candidate-1",
    completedAt: "2026-06-12T09:31:00.000Z",
    createdAt: "2026-06-12T09:30:00.000Z",
    failureReason: null,
    id: "analysis-1",
    jobPostingId: "job-1",
    matchScore: {
      explanation: "Strong match.",
      experienceScore: 0.92,
      locationScore: 0.95,
      overall: 0.91,
      salaryScore: 0.87,
      skillsScore: 0.9,
    },
    qualityTier: "balanced",
    status: "completed",
    tokensConsumed: 42,
  },
} as const;

const candidateIdentity = {
  email: "ada@sovrum.ch",
  firstName: "Ada",
  fullName: "Ada Lovelace",
  lastName: "Lovelace",
  plan: "freemium",
  username: "ada",
} as const;

function createServices(): ApplicationServices {
  return {
    auth: {
      bootSession: vi.fn(),
      getCurrentSession: vi.fn(),
      getAvatar: vi.fn().mockResolvedValue(null),
      linkedInOAuth: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      updateUser: vi.fn().mockResolvedValue({
        email: candidateIdentity.email,
        first_name: candidateIdentity.firstName,
        id: "candidate-1",
        last_name: candidateIdentity.lastName,
        name: candidateIdentity.fullName,
        role: "candidate",
        username: candidateIdentity.username,
      }),
      uploadAvatar: vi.fn().mockResolvedValue({
        avatar_url: null,
        email: candidateIdentity.email,
        first_name: candidateIdentity.firstName,
        id: "candidate-1",
        last_name: candidateIdentity.lastName,
        name: candidateIdentity.fullName,
        role: "candidate",
        username: candidateIdentity.username,
      }),
      refreshSession: vi.fn(),
      registerCandidate: vi.fn(),
      requestPasswordReset: vi.fn(),
      resetPassword: vi.fn(),
      startLinkedInOAuth: vi.fn(),
    },
    profile: {
      deleteCandidateCv: vi.fn().mockResolvedValue(undefined),
      getCandidateProfile: vi.fn().mockResolvedValue(profile),
      updateCandidateProfile: vi.fn().mockResolvedValue(profile),
      uploadCandidateCv: vi.fn().mockResolvedValue({
        contentType: "application/pdf",
        filename: "candidate.pdf",
        key: "cv/candidate.pdf",
        size: 42,
        url: "/api/v1/candidates/me/cv",
      }),
      downloadCandidateCv: vi.fn().mockResolvedValue(null),
    },
    analysis: {
      getCandidateAnalysisSummary: vi.fn().mockResolvedValue(analysisSummary),
      indexCandidateProfile: vi.fn().mockResolvedValue(undefined),
    },
    billing: {
      getOverview: vi.fn().mockResolvedValue({
        invoices: [],
        profile: { paymentMethod: null },
        subscription: {
          amount: 0,
          cancelAtPeriodEnd: false,
          currency: "chf",
          currentPeriodEnd: null,
          plan: "freemium",
          status: "active",
        },
      }),
    },
    searchAgent: {
      getActiveSearchAgent: vi.fn(),
    },
  } as unknown as ApplicationServices;
}

function createServicesWithProfile(nextProfile: CandidateProfile = profile): ApplicationServices {
  const services = createServices();
  services.profile.getCandidateProfile = vi.fn().mockResolvedValue(nextProfile);
  services.profile.updateCandidateProfile = vi.fn().mockResolvedValue(nextProfile);
  return services;
}

describe("CandidateProfilePanel", () => {
  beforeEach(() => {
    replace.mockReset();
  });

  it("loads the profile and saves edits", async () => {
    const services = createServices();
    render(
      <CandidateProfilePanel
        candidateId="candidate-1"
        candidateIdentity={candidateIdentity}
        services={services}
      />,
    );

    expect(await screen.findByRole("heading", { name: "Ada Lovelace" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /^profil$/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /souscription/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /correspondance/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /identité & sécurité/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /informations de profil/i })).toBeInTheDocument();
    expect(screen.getByDisplayValue("Ada")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Lovelace")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /enregistrer les modifications/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /enregistrer les modifications/i })).toBeDisabled();
    expect(screen.getByRole("combobox", { name: /langue/i })).toHaveTextContent("Français");

    const usernameInput = screen.getByLabelText(/nom d'utilisateur/i);
    await userEvent.clear(usernameInput);
    await userEvent.type(usernameInput, "ada.lovelace");
    expect(screen.getByRole("button", { name: /enregistrer les modifications/i })).toBeEnabled();

    await userEvent.click(screen.getByRole("combobox", { name: /langue/i }));
    await userEvent.click(screen.getByRole("menuitem", { name: /english/i }));
    expect(screen.getByRole("combobox", { name: /langue/i })).toHaveTextContent("English");

    await userEvent.click(screen.getByRole("button", { name: /enregistrer les modifications/i }));

    await waitFor(() => {
      expect(services.auth.updateUser).toHaveBeenCalledWith("candidate-1", {
        first_name: "Ada",
        last_name: "Lovelace",
        username: "ada.lovelace",
      });
      expect(services.profile.updateCandidateProfile).toHaveBeenCalledWith(
        "candidate-1",
        expect.objectContaining({
          cvUrl: "/api/v1/candidates/me/cv",
          skills: ["product strategy", "ai"],
        }),
      );
    });

    await userEvent.click(screen.getByRole("tab", { name: /souscription/i }));
    expect(screen.getByRole("heading", { name: /table de souscription/i })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Freemium" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "CHF 0.00" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("tab", { name: /identité & sécurité/i }));
    expect(screen.getByRole("heading", { name: /réinitialiser le mot de passe/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /envoyer le lien de réinitialisation/i })).toBeInTheDocument();
  });

  it("requests a reset link from the dedicated security section", async () => {
    const services = createServices();
    render(
      <CandidateProfilePanel
        candidateId="candidate-1"
        candidateIdentity={candidateIdentity}
        services={services}
      />,
    );

    await screen.findByRole("heading", { name: "Ada Lovelace" });
    await userEvent.click(screen.getByRole("tab", { name: /identité & sécurité/i }));
    await userEvent.click(screen.getByRole("button", { name: /envoyer le lien de réinitialisation/i }));

    await waitFor(() => {
      expect(services.auth.requestPasswordReset).toHaveBeenCalledWith({
        email: candidateIdentity.email,
      });
    });
    expect(services.auth.updateUser).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        /un lien de réinitialisation a été envoyé/i,
      );
    });
  });

  it("deletes a CV and clears the visible link", async () => {
    const services = createServices();
    render(
      <CandidateProfilePanel
        candidateId="candidate-1"
        candidateIdentity={candidateIdentity}
        services={services}
      />,
    );

    expect(await screen.findByRole("heading", { name: "Ada Lovelace" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^cv$/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /remove/i }));

    await waitFor(() => {
      expect(services.profile.deleteCandidateCv).toHaveBeenCalledWith(
        "candidate-1",
      );
    });

    expect(screen.getByText(/aucun cv téléversé/i)).toBeInTheDocument();
  });

  it("shows only the upload button when no CV exists", async () => {
    const services = createServicesWithProfile(profileWithoutCv);
    render(
      <CandidateProfilePanel
        candidateId="candidate-1"
        candidateIdentity={candidateIdentity}
        services={services}
      />,
    );

    expect(await screen.findByRole("heading", { name: "Ada Lovelace" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^cv$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /télécharger/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /replace/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /remove/i })).not.toBeInTheDocument();
  });

  it("shows the AI analysis summary and can re-index the profile", async () => {
    const services = createServices();
    render(
      <CandidateProfilePanel
        candidateId="candidate-1"
        candidateIdentity={candidateIdentity}
        services={services}
      />,
    );

    expect(await screen.findByRole("heading", { name: "Ada Lovelace" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: /correspondance/i }));
    expect(screen.getByRole("heading", { name: /profil de correspondance/i })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /réindexer/i }));

    await waitFor(() => {
      expect(services.analysis.indexCandidateProfile).toHaveBeenCalledWith("candidate-1");
    });
  });
});
