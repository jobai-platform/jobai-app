import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "./input";

const meta = {
  title: "Design System/Input",
  component: Input,
  args: {
    label: "Rôle cible",
    name: "targetRole",
    placeholder: "Product Manager AI",
  },
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = {
  args: {
    description: "Utilisé pour filtrer les recommandations avant validation humaine.",
    requiredLabel: true,
  },
};

export const Error: Story = {
  args: {
    error: "Indique un rôle cible avant de continuer.",
    requiredLabel: true,
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    value: "Synchronisation en cours",
  },
};

export const States: Story = {
  render: () => (
    <div className="grid max-w-xl gap-5">
      <Input label="Rôle cible" name="role" placeholder="Product Manager AI" />
      <Input
        description="Le candidat garde le contrôle avant toute candidature."
        label="Source"
        name="source"
        value="Job-Room"
        readOnly
      />
      <Input error="Le canton est requis." label="Canton" name="canton" requiredLabel />
      <Input disabled label="Statut" name="status" value="Analyse en cours" />
    </div>
  ),
};
