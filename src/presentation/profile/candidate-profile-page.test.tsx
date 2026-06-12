import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ApplicationServices } from "@/shared/api/composition-root";
import { CandidateProfilePanel } from "./candidate-profile-page";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace,
  }),
}));

const profile = {
  bio: "Product leader focused on sovereign AI workflows.",
  createdAt: "2026-06-12T08:00:00.000Z",
  currentTitle: "Senior Product Manager AI",
  cvUrl: "https://cdn.sovrum.ch/cv/candidate.pdf",
  desiredSalaryMax: 165000,
  desiredSalaryMin: 140000,
  id: "profile-1",
  isComplete: true,
  preferredLocations: ["Lausanne", "Remote"],
  remotePreference: "hybrid",
  skills: ["product strategy", "ai"],
  updatedAt: "2026-06-12T09:00:00.000Z",
  userId: "candidate-1",
  yearsOfExperience: 8,
} as const;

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

function createServices(): ApplicationServices {
  return {
    auth: {
      bootSession: vi.fn(),
      getCurrentSession: vi.fn(),
      linkedInOAuth: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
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
        url: "https://cdn.sovrum.ch/cv/candidate.pdf",
      }),
    },
    analysis: {
      getCandidateAnalysisSummary: vi.fn().mockResolvedValue(analysisSummary),
      indexCandidateProfile: vi.fn().mockResolvedValue(undefined),
    },
    searchAgent: {
      getActiveSearchAgent: vi.fn(),
    },
  } as unknown as ApplicationServices;
}

describe("CandidateProfilePanel", () => {
  beforeEach(() => {
    replace.mockReset();
  });

  it("loads the profile and saves edits", async () => {
    const services = createServices();
    render(
      <CandidateProfilePanel
        candidateDisplayName="Ada Lovelace"
        candidateEmail="ada@sovrum.ch"
        candidateId="candidate-1"
        services={services}
      />,
    );

    expect(await screen.findByRole("heading", { name: "Ada Lovelace" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /^profile$/i })).toBeInTheDocument();

    const titleInput = screen.getByLabelText(/titre actuel/i);
    await userEvent.clear(titleInput);
    await userEvent.type(titleInput, "Lead AI Product Manager");

    await userEvent.click(screen.getByRole("button", { name: /enregistrer le profil/i }));

    await waitFor(() => {
      expect(services.profile.updateCandidateProfile).toHaveBeenCalledWith(
        "candidate-1",
        expect.objectContaining({
          currentTitle: "Lead AI Product Manager",
          cvUrl: "https://cdn.sovrum.ch/cv/candidate.pdf",
          skills: ["product strategy", "ai"],
        }),
      );
    });
  });

  it("deletes a CV and clears the visible link", async () => {
    const services = createServices();
    render(
      <CandidateProfilePanel
        candidateDisplayName="Ada Lovelace"
        candidateEmail="ada@sovrum.ch"
        candidateId="candidate-1"
        services={services}
      />,
    );

    expect(await screen.findByRole("heading", { name: "Ada Lovelace" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("tab", { name: /cv/i }));
    await userEvent.click(screen.getByRole("button", { name: /supprimer/i }));

    await waitFor(() => {
      expect(services.profile.deleteCandidateCv).toHaveBeenCalledWith(
        "candidate-1",
      );
    });

    expect(screen.getByText(/aucun cv n’est encore lié/i)).toBeInTheDocument();
  });

  it("shows the AI analysis summary and can re-index the profile", async () => {
    const services = createServices();
    render(
      <CandidateProfilePanel
        candidateDisplayName="Ada Lovelace"
        candidateEmail="ada@sovrum.ch"
        candidateId="candidate-1"
        services={services}
      />,
    );

    expect(await screen.findByRole("heading", { name: "Ada Lovelace" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: /match profile/i }));
    expect(await screen.findByRole("heading", { name: /signaux de matching/i })).toBeInTheDocument();
    expect(screen.getByText("96%")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /réindexer/i }));

    await waitFor(() => {
      expect(services.analysis.indexCandidateProfile).toHaveBeenCalledWith("candidate-1");
    });
  });
});
