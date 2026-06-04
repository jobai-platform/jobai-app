import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { StatusChip } from "./status-chip";

const meta = {
  title: "Design System/Card",
  component: Card,
  args: {
    variant: "default",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "elevated", "interactive"],
    },
  },
} satisfies Meta<typeof Card>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Card {...args} className="max-w-md">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Profil candidat</CardTitle>
          <Badge tone="green">Prêt</Badge>
        </div>
        <CardDescription>
          Surface sobre pour les workflows Sovrum contrôlés par le candidat.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <StatusChip label="Aucune auto-candidature" status="secured" />
        <Button variant="secondary">Ouvrir le détail</Button>
      </CardContent>
    </Card>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="grid max-w-4xl gap-4 sm:grid-cols-3">
      {(["default", "elevated", "interactive"] as const).map((variant) => (
        <Card key={variant} variant={variant}>
          <CardHeader>
            <CardTitle className="capitalize">{variant}</CardTitle>
            <CardDescription>Token radius, border et shadow.</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  ),
};
