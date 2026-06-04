import React, { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./button";
import { showToast, type ToastKind } from "./toast";
import { Toaster, ToastSurface } from "./toaster";

const messages: Record<ToastKind, string> = {
  success: "Profil Sovrum synchronisé avec succès.",
  error: "Impossible de terminer l'action. Réessaie dans quelques instants.",
  warning: "Une validation humaine est requise avant de continuer.",
  info: "Analyse prête. Aucune donnée n'a été envoyée à un service externe.",
};

const meta = {
  title: "Design System/Toaster",
  component: ToastSurface,
  args: {
    kind: "success",
    message: messages.success,
  },
  argTypes: {
    kind: {
      control: "inline-radio",
      options: ["success", "error", "warning", "info"],
    },
  },
} satisfies Meta<typeof ToastSurface>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllKinds: Story = {
  render: () => (
    <div className="grid max-w-xl gap-3">
      {(["success", "error", "warning", "info"] as const).map((kind) => (
        <ToastSurface key={kind} kind={kind} message={messages[kind]} />
      ))}
    </div>
  ),
};

export const Interactive: Story = {
  render: function InteractiveToastStory() {
    const [kind, setKind] = useState<ToastKind>("success");

    return (
      <div className="min-h-56 rounded-card border border-border bg-background p-6">
        <div className="flex flex-wrap gap-3">
          {(["success", "error", "warning", "info"] as const).map((option) => (
            <Button
              key={option}
              onClick={() => {
                setKind(option);
                showToast(option, messages[option]);
              }}
              variant={option === kind ? "primary" : "secondary"}
            >
              {option}
            </Button>
          ))}
        </div>
        <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
          Déclenche une notification plateforme avec le même événement que l&apos;application.
        </p>
        <Toaster />
      </div>
    );
  },
};
