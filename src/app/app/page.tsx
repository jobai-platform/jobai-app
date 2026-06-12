import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { createApplicationServices } from "@/shared/api/composition-root";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, StatusChip } from "@/shared/ui";

export default async function AppHomePage() {
  const services = createApplicationServices();
  const session = await services.auth.getCurrentSession();
  const previewUrl = getVercelPreviewUrl();
  const isPreviewDeployment = Boolean(process.env.VERCEL_ENV === "preview" && previewUrl);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge tone="blue">Espace candidat</Badge>
          <h1 className="mt-3 text-3xl font-black tracking-normal sm:text-4xl">
            Tableau de bord
          </h1>
          <p className="mt-2 text-muted-foreground">
            Vue de contrôle MVP pour {session?.user.name ?? "candidat"}.
          </p>
        </div>
        <StatusChip label="Aucune auto-candidature" status="secured" />
      </header>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Profil candidat</CardTitle>
            <CardDescription>Compléter les données avant recommandations.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="secondary">
              <Link href="/app/profile">
                Ouvrir <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>SearchAgent</CardTitle>
            <CardDescription>Configuration contrôlée par le candidat.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="secondary">
              <Link href="/app/search-agent">
                Configurer <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck aria-hidden="true" className="h-5 w-5 text-primary" />
              Sécurité
            </CardTitle>
            <CardDescription>Base frontend prête pour intégration auditée.</CardDescription>
          </CardHeader>
          <CardContent>
            <StatusChip label="Fake API only" status="attention" />
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Preview Vercel</CardTitle>
            <CardDescription>
              Accès direct à la dernière prévisualisation déployée pour cette branche.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="text-sm leading-6 text-muted-foreground">
                {isPreviewDeployment
                  ? "Cette instance est servie par Vercel. Ouvre le preview courant pour vérifier le rendu en contexte réel."
                  : "Aucun preview Vercel n’est exposé en local. Cette carte affichera le lien automatiquement sur les déploiements preview."}
              </p>
              {previewUrl ? (
                <p className="font-mono text-xs text-muted-foreground">{previewUrl}</p>
              ) : null}
            </div>
            {previewUrl ? (
              <Button asChild variant="secondary">
                <a href={previewUrl} rel="noreferrer" target="_blank">
                  Ouvrir le preview
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
              </Button>
            ) : (
              <StatusChip label="Local only" status="draft" />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function getVercelPreviewUrl() {
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (!vercelUrl) {
    return null;
  }

  return vercelUrl.startsWith("http://") || vercelUrl.startsWith("https://")
    ? vercelUrl
    : `https://${vercelUrl}`;
}
