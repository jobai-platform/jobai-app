import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/shared/theme/theme-provider";

export const metadata: Metadata = {
  title: "JobAI | Agent carrière IA souverain suisse",
  description:
    "Un agent carrière IA suisse, priorité sécurité, pour des parcours contrôlés et de haute qualité.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
