import type { ReactNode } from "react";
import { RequireAuth } from "@/presentation/auth/require-auth";
import { AppShell } from "@/presentation/layouts/app-shell";

export default function ProtectedAppLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <AppShell>{children}</AppShell>
    </RequireAuth>
  );
}
