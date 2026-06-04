import { createApplicationServices } from "@/shared/api/composition-root";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, StatusChip } from "@/shared/ui";
import { ThemeSettings } from "@/shared/theme/theme-settings";

export default async function ProfilePage() {
  const services = createApplicationServices();
  const session = await services.auth.getCurrentSession();
  const profile = await services.profile.getCandidateProfile(
    session?.user.id ?? "candidate-demo",
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <Badge tone="green">Profil</Badge>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">Profil candidat</h1>
        <p className="mt-2 text-muted-foreground">
          Squelette de profil connecté à un repository fake typé.
        </p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>{profile.fullName}</CardTitle>
          <CardDescription>{profile.location}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <ProfileField label="Rôle cible" value={profile.targetRole} />
          <ProfileField label="Séniorité" value={profile.seniority} />
          <ProfileField label="Résidence données" value={profile.dataResidency.toUpperCase()} />
          <div>
            <p className="text-sm font-semibold text-muted-foreground">CV</p>
            <div className="mt-2">
              <StatusChip label="Review required" status="attention" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Réglages</CardTitle>
          <CardDescription>Préférences locales de ton espace candidat.</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeSettings />
        </CardContent>
      </Card>
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <p className="mt-2 font-semibold text-foreground">{value}</p>
    </div>
  );
}
