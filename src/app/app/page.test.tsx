import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApplicationServices } from "@/shared/api/composition-root";
import AppHomePage from "./page";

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
  } as unknown as ReturnType<typeof createApplicationServices>);
}

describe("AppHomePage", () => {
  const originalVercelUrl = process.env.VERCEL_URL;
  const originalVercelEnv = process.env.VERCEL_ENV;

  beforeEach(() => {
    mockServices();
    delete process.env.VERCEL_URL;
    delete process.env.VERCEL_ENV;
  });

  afterEach(() => {
    restoreEnv("VERCEL_URL", originalVercelUrl);
    restoreEnv("VERCEL_ENV", originalVercelEnv);
  });

  it("shows a local fallback when no preview URL is available", async () => {
    render(await AppHomePage());

    expect(screen.getByRole("heading", { name: /preview vercel/i })).toBeInTheDocument();
    expect(
      screen.getByText(/aucun preview vercel n’est exposé en local/i),
    ).toBeInTheDocument();
  });

  it("renders the Vercel preview link when deployed on preview", async () => {
    process.env.VERCEL_URL = "jobai-app-preview.vercel.app";
    process.env.VERCEL_ENV = "preview";

    render(await AppHomePage());

    expect(screen.getByRole("link", { name: /ouvrir le preview/i })).toHaveAttribute(
      "href",
      "https://jobai-app-preview.vercel.app",
    );
    expect(screen.getByText("https://jobai-app-preview.vercel.app")).toBeInTheDocument();
  });
});

function restoreEnv(key: "VERCEL_URL" | "VERCEL_ENV", value: string | undefined) {
  if (value === undefined) {
    delete process.env[key];
    return;
  }

  process.env[key] = value;
}
