"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { BriefcaseBusiness, LogOut, Search, ShieldCheck, UserRound } from "lucide-react";
import { createApplicationServices } from "@/shared/api/composition-root";
import { Button, StatusChip } from "@/shared/ui";

const navItems = [
  { href: "/app", label: "Overview", icon: BriefcaseBusiness },
  { href: "/app/profile", label: "Profil", icon: UserRound },
  { href: "/app/search-agent", label: "SearchAgent", icon: Search },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await createApplicationServices().auth.logout();
    router.replace("/login?reason=logged_out");
  }

  return (
    <div className="min-h-screen bg-background/90">
      <aside className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 px-3 py-2 backdrop-blur lg:inset-y-0 lg:left-0 lg:right-auto lg:w-72 lg:border-r lg:border-t-0 lg:px-5 lg:py-6">
        <div className="hidden items-center gap-3 lg:flex">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-sm font-black text-primary-foreground">
            S
          </span>
          <div>
            <p className="font-mono text-sm font-semibold uppercase">Sovrum</p>
            <p className="text-xs text-muted-foreground">Swiss Sovereign AI</p>
          </div>
        </div>
        <nav
          aria-label="Navigation application"
          className="grid grid-cols-3 gap-1 lg:mt-10 lg:grid-cols-1 lg:gap-2"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
                className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-md px-3 py-2 text-xs font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary lg:flex-row lg:justify-start lg:text-sm"
                href={item.href}
                key={item.href}
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-10 hidden rounded-lg border border-border bg-muted/50 p-4 lg:block">
          <div className="flex items-center gap-2">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-primary" />
            <p className="text-sm font-semibold">Security posture</p>
          </div>
          <div className="mt-3">
            <StatusChip label="LPD-ready skeleton" status="secured" />
          </div>
        </div>
        <Button
          className="mt-6 hidden w-full justify-start lg:flex"
          onClick={() => void handleLogout()}
          variant="ghost"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" />
          Déconnexion
        </Button>
      </aside>
      <main className="px-4 pb-28 pt-6 sm:px-6 lg:ml-72 lg:px-10 lg:pb-12">
        {children}
      </main>
    </div>
  );
}

function isActivePath(pathname: string, href: string) {
  if (href === "/app") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
