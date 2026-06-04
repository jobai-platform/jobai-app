import type { Meta, StoryObj } from "@storybook/react";
import { ShieldCheck } from "lucide-react";
import { Button } from "./button";

const meta = {
  title: "Design System/Button",
  component: Button,
  args: {
    children: "Continuer",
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
