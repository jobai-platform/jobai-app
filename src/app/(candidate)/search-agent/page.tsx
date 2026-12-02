import { createApplicationServices } from "@/shared/api/composition-root";
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, StatusChip } from "@/shared/ui";

export default async function SearchAgentPage() {
  const services = createApplicationServices();
  const session = await services.auth.getCurrentSession();
  const agent = await services.searchAgent.getActiveSearchAgent(
    session?.user.id ?? "candidate-demo",
  );

  return (
    <div className="mx-auto min-h-full max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <header>
        <Badge tone="blue">SearchAgent</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Recherche assistée</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          MVP skeleton: recommandations et validation utilisateur, pas de mass auto-apply.
        </p>
      </header>
      <Card className="shadow-panel">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle>{agent.targetRole}</CardTitle>
              <CardDescription>{agent.location}</CardDescription>
            </div>
            <StatusChip label={agent.status} status="draft" />
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <Metric label="Seuil qualité" value={`${agent.qualityThreshold}%`} />
          <Metric label="Validation candidat" value={agent.userApprovalRequired ? "Oui" : "Non"} />
          <Metric label="Auto-apply" value="Désactivé" />
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-control border border-border bg-muted/40 p-card">
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <p className="mt-2 font-mono text-2xl font-semibold">{value}</p>
    </div>
  );
}
