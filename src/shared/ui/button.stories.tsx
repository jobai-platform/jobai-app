import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { ShieldCheck } from "lucide-react";
import { Button } from "./button";

const meta = {
  title: "Design System/Button",
  component: Button,
  args: {
    children: "Continuer",
  },
  argTypes: {
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
    },
    variant: {
      control: "inline-radio",
      options: ["primary", "secondary", "ghost"],
    },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = {
  args: {
    variant: "secondary",
    children: "Vérifier le profil",
  },
};

export const WithIcon: Story = {
  args: {
    children: (
      <>
        <ShieldCheck aria-hidden="true" className="h-4 w-4" />
        Sécuriser
      </>
    ),
  },
};

export const Loading: Story = {
  args: {
    children: "Analyse en cours",
    loading: true,
  },
};

export const Disabled: Story = {
  args: {
    children: "Indisponible",
    disabled: true,
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Primaire</Button>
      <Button variant="secondary">Secondaire</Button>
      <Button variant="ghost">Ghost</Button>
      <Button loading>Loading</Button>
      <Button disabled variant="secondary">
        Disabled
      </Button>
    </div>
  ),
};
