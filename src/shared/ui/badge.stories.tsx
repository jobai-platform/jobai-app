import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "./badge";

const meta = {
  title: "Design System/Badge",
  component: Badge,
  args: {
    children: "nLPD-ready",
    tone: "blue",
  },
  argTypes: {
    tone: {
      control: "inline-radio",
      options: ["neutral", "blue", "green", "amber", "red"],
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllTones: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Badge tone="neutral">Brouillon</Badge>
      <Badge tone="blue">Job-Room</Badge>
      <Badge tone="green">Validé</Badge>
      <Badge tone="amber">À vérifier</Badge>
      <Badge tone="red">Bloqué</Badge>
    </div>
  ),
};
