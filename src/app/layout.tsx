import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/shared/theme/theme-provider";
import { RouteProgress } from "@/shared/ui/route-progress";
import { Toaster } from "@/shared/ui/toaster";
import { MultiTabAuthSyncListener } from "@/presentation/auth/multi-tab-auth-sync-listener";

export const metadata: Metadata = {
  metadataBase: new URL("https://sovrum.ch"),
  title: "Sovrum | Agent carrière IA souverain suisse",
  description:
    "Sovrum est la plateforme IA souveraine de recherche d'emploi en Suisse. Inférence 100% sur notre infrastructure suisse, conforme nLPD, conçue pour les candidats romands et les conseillers OCE.",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Sovrum",
    "agent IA emploi Suisse",
    "recherche emploi Romandie",
    "IA souveraine suisse",
    "nLPD",
    "OCE",
  ],
  openGraph: {
    title: "Sovrum | Agent carrière IA souverain suisse",
    description:
      "Ton agent IA cherche ton prochain job sans partager tes données avec des fournisseurs LLM tiers.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Sovrum - agent carrière IA souverain suisse",
      },
    ],
    locale: "fr_CH",
    siteName: "Sovrum",
    type: "website",
    url: "https://sovrum.ch/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sovrum | Agent carrière IA souverain suisse",
    description:
      "Recherche d'emploi par agent IA, inférence en Suisse, conforme nLPD.",
    images: ["/opengraph-image"],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Sovrum",
  url: "https://sovrum.ch",
  email: "support@sovrum.ch",
  areaServed: "CH",
  description:
    "Plateforme IA souveraine de recherche d'emploi en Suisse, conforme nLPD.",
};

const themeInitScript = `
(function() {
  try {
    var mode = window.localStorage.getItem('jobai-theme-mode') || 'system';
    if (mode !== 'light' && mode !== 'dark' && mode !== 'system') mode = 'system';
    var resolved = mode === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : mode;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
  } catch (_) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr-CH" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
          type="application/ld+json"
        />
        <RouteProgress />
        <MultiTabAuthSyncListener />
        <Toaster />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
