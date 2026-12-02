"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import {
  Bell,
  Book,
  BookOpen,
  Compass,
  ChevronRight,
  CircleQuestionMark,
  Home,
  LogOut,
  Monitor,
  Sun,
  Moon,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { createApplicationServices } from "@/shared/api/composition-root";
import type { AuthUser } from "@/domain/auth/auth-session";
import { SessionExpiredError } from "@/domain/auth/auth-errors";
import { createProtectedAssetUrl, revokeProtectedAssetUrl } from "@/presentation/auth/protected-asset-url";
import { useTheme } from "@/shared/theme/theme-provider";
import { UserAvatar } from "@/shared/ui/user-avatar";
import { isRemoteAvatarUrl } from "@/shared/auth/avatar-url";

type SessionUser = {
  name: string;
  email: string;
  avatarUrl?: string | null;
};

type NavItem = {
  href?: string;
  label: string;
  icon: LucideIcon;
  activeMatch?: (pathname: string) => boolean;
  disabled?: boolean;
};

const navItems: NavItem[] = [
  {
    href: "/overview",
    label: "Overview",
    icon: Home,
    activeMatch: (pathname) => pathname.startsWith("/overview"),
  },
  {
    href: "/search-agent",
    label: "Explore",
    icon: Compass,
    activeMatch: (pathname) => pathname.startsWith("/search-agent"),
  },
  {
    href: "/profile",
    label: "Profil",
    icon: UserRound,
    activeMatch: (pathname) => pathname.startsWith("/profile"),
  },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { mode, setMode } = useTheme();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  const avatarObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    const services = createApplicationServices();

    async function applyUser(user: AuthUser) {
      revokeProtectedAssetUrl(avatarObjectUrlRef.current);
      avatarObjectUrlRef.current = null;

      const nextUser = {
        email: user.email,
        name:
          [user.first_name, user.last_name].filter(Boolean).join(" ") ||
          user.name ||
          user.username ||
          user.email,
        avatarUrl: isRemoteAvatarUrl(user.avatar_url) ? user.avatar_url : null,
      };

      if (!user.avatar_url) {
        if (active) setSessionUser(nextUser);
        return;
      }

      // LinkedIn avatars are public remote URLs returned by /users/me. Use them
      // directly; only locally uploaded avatars need the authenticated binary
      // endpoint below.
      if (isRemoteAvatarUrl(user.avatar_url)) {
        if (active) setSessionUser(nextUser);
        return;
      }

      try {
        const asset = await services.auth.getAvatar(user.id);
        if (!active || !asset) {
          if (asset) revokeProtectedAssetUrl(createProtectedAssetUrl(asset));
          if (active) setSessionUser(nextUser);
          return;
        }

        const objectUrl = createProtectedAssetUrl(asset);
        avatarObjectUrlRef.current = objectUrl;
        setSessionUser({ ...nextUser, avatarUrl: objectUrl });
      } catch (error) {
        if (error instanceof SessionExpiredError) {
          router.replace("/login?reason=session_expired");
          return;
        }
        if (active) setSessionUser(nextUser);
      }
    }

    function handleUserUpdated(event: Event) {
      const user = (event as CustomEvent<AuthUser>).detail;
      if (!user) return;
      void applyUser(user);
    }

    window.addEventListener("sovrum:user-updated", handleUserUpdated);

    void services.auth
      .bootSession()
      .then((user) => {
        if (!active || !user) return;
        return applyUser(user);
      })
      .catch(() => {
        if (active) {
          setSessionUser(null);
        }
      });

    return () => {
      active = false;
      revokeProtectedAssetUrl(avatarObjectUrlRef.current);
      avatarObjectUrlRef.current = null;
      window.removeEventListener("sovrum:user-updated", handleUserUpdated);
    };
  }, [router]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
        setDocsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  async function handleLogout() {
    await createApplicationServices().auth.logout();
    setMenuOpen(false);
    setDocsOpen(false);
    router.replace("/login?reason=logged_out");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside
        className="fixed inset-x-0 bottom-0 z-20 flex h-auto min-w-[88px] flex-col items-center bg-[#0d0d0d] text-[#fafafa] backdrop-blur-xl lg:inset-y-0 lg:left-0 lg:right-auto lg:top-0 lg:h-auto lg:min-h-screen lg:w-[88px] lg:min-w-[88px] lg:border-r lg:border-r-transparent lg:border-t-0 lg:border-b-0 lg:border-l-0"
        data-sidebar="sidebar"
        style={{ fontFamily: 'GeistSans, "GeistSans Fallback", ui-sans-serif, system-ui, sans-serif' }}
      >
        <div className="flex w-full flex-col items-center justify-center gap-2 p-2 md:pt-3.5" data-sidebar="header">
          <Link className="flex items-center" href="/overview" aria-label="Sovrum">
            <span className="flex h-8 w-8 items-center justify-center">
              <svg aria-hidden="true" className="h-8 w-8 text-white" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="11.5" stroke="currentColor" strokeOpacity="0.95" strokeWidth="1.4" />
                <path d="M8.5 13.2c2.1-4 6-6.4 10.2-6.4 4 0 6.9 2.3 6.9 5.3 0 4.8-5.6 7-8.8 8.7-2.6 1.3-4.9 2.7-5.8 4.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M23.2 18.2c-2 3.8-5.7 6.2-9.7 6.2-4.1 0-7.1-2.4-7.1-5.6 0-4.3 4.8-6.9 8.5-8.7 2.9-1.4 5.7-2.9 6.5-4.9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="21.6" cy="10.2" r="1.05" fill="currentColor" />
                <circle cx="10.2" cy="21.8" r="1.05" fill="currentColor" />
                <circle cx="16" cy="16" r="1.1" fill="currentColor" />
              </svg>
            </span>
          </Link>
        </div>

        <div
          className="flex min-h-0 w-full flex-1 flex-col items-center gap-3 overflow-auto px-2 pb-4 pt-5"
          data-sidebar="content"
        >
          <ul className="flex w-full min-w-0 flex-col gap-0.5 items-center" data-sidebar="menu">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.activeMatch?.(pathname) ?? false;

              if (item.disabled) {
                return (
                  <li className="group/menu-item relative w-full" data-sidebar="menu-item" key={item.label}>
                    <button
                      aria-disabled="true"
                      className="group/nav relative flex w-full items-center justify-center gap-3 rounded-lg px-3 py-2 text-sm leading-tight select-none transition-colors md:flex-col md:justify-center md:gap-1.5 md:px-1 md:py-3 md:text-center md:text-[11px] font-normal text-[#a1a1a1] hover:bg-[#171717]/50 hover:text-[#fafafa]"
                      type="button"
                    >
                      <span className="shrink-0 transition-transform duration-200 ease-out group-hover/nav:scale-110">
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <span className="block flex-1 truncate md:w-full md:flex-none">{item.label}</span>
                    </button>
                  </li>
                );
              }

              return (
                <li className="group/menu-item relative w-full" data-sidebar="menu-item" key={item.label}>
                  <Link
                    aria-current={active ? "page" : undefined}
                    className={[
                      "group/nav relative flex w-full items-center justify-center gap-3 rounded-lg px-3 py-2 text-sm leading-tight select-none transition-colors md:flex-col md:justify-center md:gap-1.5 md:px-1 md:py-3 md:text-center md:text-[11px]",
                      active
                        ? "bg-[#171717] font-medium text-[#fafafa]"
                        : "font-normal text-[#a1a1a1] hover:bg-[#171717]/50 hover:text-[#fafafa]",
                    ].join(" ")}
                    href={item.href ?? "#"}
                  >
                    <span className={["shrink-0 transition-transform duration-200 ease-out group-hover/nav:scale-110", active ? "scale-105" : ""].join(" ")}>
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <span className="block flex-1 truncate md:w-full md:flex-none">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative flex w-full flex-col items-center gap-2 p-2 pb-4" data-sidebar="footer">
          <div className="flex items-center justify-center gap-2.5 md:flex-col md:gap-2">
            <button
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent bg-transparent text-[#a1a1a1] shadow-none transition-colors hover:border-transparent hover:bg-[#171717] hover:text-[#fafafa]"
              type="button"
              onClick={() => setMenuOpen((current) => !current)}
            >
              <Bell aria-hidden="true" className="h-4 w-4" />
            </button>

            <button
              aria-label="Candidate avatar"
              className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-transparent bg-transparent p-0 text-[#a1a1a1] shadow-none transition-colors hover:border-primary hover:bg-accent"
              type="button"
              onClick={() => setMenuOpen((current) => !current)}
            >
              <UserAvatar alt="Candidate avatar" name={sessionUser?.name ?? "Candidate Sovrum"} size="sm" src={sessionUser?.avatarUrl} />
            </button>
          </div>

          <div className="relative w-full" ref={menuRef}>
            {menuOpen ? (
              <div className="absolute bottom-10 left-[calc(100%+4px)] z-50 max-h-[430px] w-[278px] overflow-y-auto rounded-lg border border-[rgb(var(--marketing-card-border)/0.62)] bg-[rgb(var(--marketing-background))] p-1 text-[rgb(var(--marketing-foreground))]">
                <Link
                  className="relative flex cursor-pointer items-center gap-2 rounded-sm px-3 py-2 font-normal transition-colors hover:bg-[rgb(var(--marketing-soft)/0.44)]"
                  href="/overview"
                >
                  <div className="flex items-center space-x-3">
                    <span className="relative flex h-8 w-8 shrink-0 overflow-hidden rounded-full">
                      <UserAvatar
                        alt={`${sessionUser?.name ?? "Candidate Sovrum"} avatar`}
                        name={sessionUser?.name ?? "Candidate Sovrum"}
                        size="sm"
                        src={sessionUser?.avatarUrl}
                      />
                    </span>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm leading-none font-medium">{sessionUser?.name ?? "Candidate Sovrum"}</p>
                      <p className="text-muted-foreground text-xs leading-none">{sessionUser?.email ?? "candidate@sovrum.ch"}</p>
                    </div>
                  </div>
                </Link>

                <div role="separator" aria-orientation="horizontal" className="-mx-1 my-1 h-px bg-[rgb(var(--marketing-card-border)/0.52)]" />

                <Link
                  className="relative flex cursor-pointer items-center gap-3 px-3 py-1.5 text-sm font-normal transition-colors hover:bg-[rgb(var(--marketing-soft)/0.44)]"
                  href="/overview"
                >
                  <Bell aria-hidden="true" className="size-4 shrink-0 text-[rgb(var(--marketing-muted))]" />
                  <div className="flex-1">
                    <div className="font-medium">Notification Preferences</div>
                  </div>
                </Link>

                <div className="relative">
                  <button
                    className="relative flex w-full cursor-pointer items-center gap-3 px-3 py-1.5 text-left text-sm font-normal transition-colors hover:bg-[rgb(var(--marketing-soft)/0.44)]"
                    type="button"
                    onClick={() => setDocsOpen((current) => !current)}
                  >
                    <Book aria-hidden="true" className="size-4 shrink-0 text-[rgb(var(--marketing-muted))]" />
                    <div className="flex-1 font-medium">Docs</div>
                    <ChevronRight aria-hidden="true" className="ml-auto size-4 text-[rgb(var(--marketing-muted))]" />
                  </button>

                  {docsOpen ? (
                    <div className="absolute left-[calc(100%+4px)] top-0 w-[278px] rounded-lg border border-[rgb(var(--marketing-card-border)/0.62)] bg-[rgb(var(--marketing-background))] p-1 text-[rgb(var(--marketing-foreground))]">
                      <Link
                        className="relative flex cursor-pointer items-center gap-3 rounded-sm px-2 py-1.5 text-sm transition-colors hover:bg-[rgb(var(--marketing-soft)/0.44)]"
                        href="/docs/experts"
                      >
                        <BookOpen aria-hidden="true" className="size-4 shrink-0 text-[rgb(var(--marketing-muted))]" />
                        <div className="flex-1">
                          <div className="font-medium">Expert Docs</div>
                          <div className="text-muted-foreground text-xs">Guides for experts and panelists</div>
                        </div>
                      </Link>

                      <Link
                        className="relative flex cursor-pointer items-center gap-3 rounded-sm px-2 py-1.5 text-sm transition-colors hover:bg-[rgb(var(--marketing-soft)/0.44)]"
                        href="/help"
                      >
                        <CircleQuestionMark aria-hidden="true" className="size-4 shrink-0 text-[rgb(var(--marketing-muted))]" />
                        <div className="flex-1">
                          <div className="font-medium">Help Center</div>
                          <div className="text-muted-foreground text-xs">Communities and direct support</div>
                        </div>
                      </Link>
                    </div>
                  ) : null}
                </div>

                <div role="separator" aria-orientation="horizontal" className="-mx-1 my-1 h-px bg-border" />

                <div className="flex h-11 items-center justify-between px-3 py-1.5">
                  <div className="text-sm font-medium">Theme</div>
                  <div className="border-border bg-background flex w-fit items-center gap-0.5 rounded-full border p-0.5">
                    <ThemeDot
                      active={mode === "system"}
                      icon={Monitor}
                      label="System theme"
                      onClick={() => setMode("system")}
                    />
                    <ThemeDot
                      active={mode === "light"}
                      icon={Sun}
                      label="Light theme"
                      onClick={() => setMode("light")}
                    />
                    <ThemeDot
                      active={mode === "dark"}
                      icon={Moon}
                      label="Dark theme"
                      onClick={() => setMode("dark")}
                    />
                  </div>
                </div>

                <div role="separator" aria-orientation="horizontal" className="-mx-1 my-1 h-px bg-border" />

                <div className="px-3 py-1.5">
                  <a
                    aria-label="System status: All systems normal. Click to view status page."
                    className="block w-fit transition-opacity hover:opacity-80"
                    href="https://status.terac.com"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <div className="flex items-center gap-2">
                      <div className="rounded-full" aria-hidden="true" style={{ width: 8, height: 8, backgroundColor: "rgb(0, 107, 255)" }} />
                      <span className="text-sm" style={{ color: "rgb(0, 107, 255)" }}>
                        All systems normal
                      </span>
                    </div>
                  </a>
                </div>

                <div role="separator" aria-orientation="horizontal" className="-mx-1 my-1 h-px bg-[rgb(var(--marketing-card-border)/0.52)]" />

                <button
                  className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-left text-sm font-normal transition-colors hover:bg-[rgb(var(--marketing-soft)/0.44)]"
                  type="button"
                  onClick={() => void handleLogout()}
                >
                  <LogOut aria-hidden="true" className="size-4 shrink-0 text-[rgb(var(--marketing-muted))]" />
                  <span className="font-medium text-[rgb(var(--marketing-foreground))]">Déconnexion</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </aside>

      <main className="px-4 pb-28 pt-6 sm:px-6 lg:ml-[88px] lg:px-0 lg:pb-12 lg:pt-0">{children}</main>
    </div>
  );
}

function ThemeDot({
  active = false,
  icon: Icon,
  label,
  onClick,
}: {
  active?: boolean;
  icon: typeof Monitor;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-pressed={active}
      className={
        active
          ? "rounded-full bg-muted p-1.5 text-foreground transition-colors"
          : "rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
      }
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
    </button>
  );
}
