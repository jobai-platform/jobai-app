import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AthenaPrototypePanel } from "./candidate-athena-prototypes";

describe("AthenaPrototypePanel", () => {
  it("renders the future candidate profile sections as a read-only prototype", () => {
    render(
      <AthenaPrototypePanel
        candidateDisplayName="Ada Lovelace"
        candidateEmail="ada@sovrum.ch"
        profile={{
          bio: "Sovereign product leader.",
          createdAt: "2026-06-12T08:00:00.000Z",
          currentTitle: "Senior Product Manager AI",
          cvUrl: null,
          desiredSalaryMax: 165000,
          desiredSalaryMin: 140000,
          id: "profile-1",
          isComplete: true,
          preferredLocations: ["Lausanne"],
          remotePreference: "hybrid",
          skills: ["product strategy", "ai"],
          updatedAt: "2026-06-12T09:00:00.000Z",
          userId: "candidate-1",
          yearsOfExperience: 8,
        }}
      />,
    );

    expect(screen.getByRole("heading", { name: /sections candidates à brancher/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Nom affiché")).toHaveValue("Ada Lovelace");
    expect(screen.getByLabelText("Télétravail")).toHaveValue("Hybride");
    expect(screen.getByText("Privé par défaut")).toBeInTheDocument();
  });
});
