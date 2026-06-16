import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApplicationServices } from "@/shared/api/composition-root";
import OverviewPage from "./page";

vi.mock("@/shared/api/composition-root", () => ({
  createApplicationServices: vi.fn(),
}));

function mockServices() {
  vi.mocked(createApplicationServices).mockReturnValue({
    auth: {
      getCurrentSession: vi.fn().mockResolvedValue({
        accessToken: "access-token",
        refreshToken: "refresh-token",
        user: {
          email: "candidate@sovrum.ch",
          id: "candidate-1",
          name: "Candidate Demo",
          plan: "freemium",
          role: "candidate",
        },
      }),
    },
    profile: {
      getCandidateProfile: vi.fn().mockResolvedValue({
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
      }),
    },
    searchAgent: {
      getActiveSearchAgent: vi.fn().mockResolvedValue({
        id: "search-agent-1",
        location: "Switzerland remote-first",
        qualityThreshold: 82,
        status: "draft",
        targetRole: "AI Product Lead",
        userApprovalRequired: true,
      }),
    },
  } as unknown as ReturnType<typeof createApplicationServices>);
}

describe("OverviewPage", () => {
  beforeEach(() => {
    mockServices();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders the onboarding links and job tabs", async () => {
    render(await OverviewPage());

    expect(screen.getByRole("heading", { name: /opportunités actives, invitations et soumissions/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /profil candidat/i })).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("link", { name: /searchagent/i })).toHaveAttribute("href", "/search-agent");
    expect(screen.getByRole("link", { name: /sécurité/i })).toHaveAttribute("href", "/profile");

    expect(screen.getByRole("tab", { name: /opportunities/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /applied/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /awaiting review/i })).toBeInTheDocument();
    expect(screen.getByText(/northwind labs/i)).toBeInTheDocument();
  });

  it("shows empty states for tabs without jobs", async () => {
    const user = userEvent.setup();
    render(await OverviewPage());

    await user.click(screen.getByRole("tab", { name: /applied/i }));
    expect(screen.getByText(/aucune opportunité dans applied/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /awaiting review/i }));
    expect(screen.getByText(/aucune opportunité dans awaiting review/i)).toBeInTheDocument();
  });
});
