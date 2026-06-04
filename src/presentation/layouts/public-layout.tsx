import Link from "next/link";
import type { ReactNode } from "react";
import { Bell, ChevronDown, ChevronRight, FileText, UserCircle2 } from "lucide-react";
import { Button } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";

export function PublicLayout({
  children,
  variant = "plain",
}: {
  children: ReactNode;
  variant?: "marketing" | "plain";
}) {
  if (variant === "marketing") {
    return (
      <div className="marketing-page min-h-screen">
        <div className="announcement-bar flex h-10 items-center justify-center border-b px-4 text-center text-sm font-semibold">
          <span>Recherche d&apos;emploi par agent IA - fait en Suisse, sans partage de données</span>
          <ChevronRight aria-hidden="true" className="ml-2 h-4 w-4" />
        </div>
        <header className="absolute left-0 right-0 top-10 z-30 mx-auto flex w-full max-w-[1500px] items-center justify-between px-8 py-7 text-white sm:px-10 lg:px-12">
          <div className="flex items-center gap-10">
            <Link className="flex items-center gap-3" href="/">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/50 text-sm font-black text-white">
                S
              </span>
              <span className="text-2xl font-semibold tracking-normal">Sovrum</span>
            </Link>
            <nav aria-label="Navigation principale" className="hidden items-center gap-8 text-sm font-semibold text-white/88 md:flex">
              <Link className="inline-flex items-center gap-1 transition hover:text-white" href="/app/search-agent">
                Plateforme <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
              <Link className="transition hover:text-white" href="/app/profile">
                Candidats
              </Link>
              <Link className="inline-flex items-center gap-1 transition hover:text-white" href="/login">
                Ressources <ChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </nav>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <IconButton label="Notifications">
              <Bell aria-hidden="true" className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                1
              </span>
            </IconButton>
            <IconButton label="Documents">
              <FileText aria-hidden="true" className="h-4 w-4" />
            </IconButton>
            <Link
              aria-label="Connexion"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/15 text-white transition hover:bg-white/20"
              href="/login"
            >
              <UserCircle2 aria-hidden="true" className="h-5 w-5" />
            </Link>
          </div>
        </header>
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link className="flex items-center gap-3" href="/">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-sm font-black text-primary-foreground">
            S
          </span>
          <span className="font-mono text-sm font-semibold uppercase tracking-normal">
            Sovrum
          </span>
        </Link>
        <nav aria-label="Navigation principale" className="flex items-center gap-2">
          <Button asChild size="sm" variant="ghost">
            <Link href="/login">Connexion</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/register">Créer un compte</Link>
          </Button>
        </nav>
      </header>
      {children}
    </div>
  );
}

function IconButton({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <button
      aria-label={label}
      className={cn(
        "relative flex h-9 w-9 items-center justify-center rounded-full",
        "border border-white/15 bg-[#050507]/80 text-white transition hover:bg-[#050507]",
      )}
      type="button"
    >
      {children}
    </button>
  );
}
