import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { StatusChip } from "./status-chip";

const meta = {
  title: "Design System/StatusChip",
  component: StatusChip,
  args: {
    status: "secured",
  },
} satisfies Meta<typeof StatusChip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Secured: Story = {};

export const Attention: Story = {
  args: {
    status: "attention",
  },
};

export const AllStatuses: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <StatusChip status="secured" />
      <StatusChip status="ready" />
      <StatusChip status="draft" />
      <StatusChip status="attention" />
      <StatusChip status="blocked" />
    </div>
  ),
};
