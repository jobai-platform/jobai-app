import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PasswordPolicyHint } from "./password-policy-hint";

describe("PasswordPolicyHint", () => {
  it("renders four dynamic password rules", () => {
    render(<PasswordPolicyHint password="short" />);

    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText("12 caractères ou plus.").closest("li")).toHaveClass(
      "text-[#606060]",
    );
    expect(screen.getByText("Au moins une majuscule.").closest("li")).toHaveClass(
      "text-[#606060]",
    );
    expect(screen.getByText("Au moins un chiffre.").closest("li")).toHaveClass(
      "text-[#606060]",
    );
    expect(
      screen.getByText("Au moins un caractère spécial.").closest("li"),
    ).toHaveClass("text-[#606060]");
  });

  it("marks every rule as valid when the password satisfies the policy", () => {
    render(<PasswordPolicyHint password="SecurePass1!" />);

    expect(screen.getByText("12 caractères ou plus.").closest("li")).toHaveClass(
      "text-primary",
    );
    expect(screen.getByText("Au moins une majuscule.").closest("li")).toHaveClass(
      "text-primary",
    );
    expect(screen.getByText("Au moins un chiffre.").closest("li")).toHaveClass(
      "text-primary",
    );
    expect(
      screen.getByText("Au moins un caractère spécial.").closest("li"),
    ).toHaveClass("text-primary");
  });
});
