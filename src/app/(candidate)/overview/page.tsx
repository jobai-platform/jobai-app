import { createApplicationServices } from "@/shared/api/composition-root";
import { OverviewDashboard } from "@/presentation/overview/overview-dashboard";

export default async function OverviewPage() {
  const services = createApplicationServices();
  const session = await services.auth.getCurrentSession();
  const candidateId = session?.user.id ?? null;

  const [profile, searchAgent] =
    candidateId !== null
      ? await Promise.all([
          services.profile.getCandidateProfile(candidateId).catch(() => null),
          services.searchAgent.getActiveSearchAgent(candidateId).catch(() => null),
        ])
      : [null, null];

  return (
    <OverviewDashboard
      candidateEmail={session?.user.email ?? null}
      profile={profile}
      searchAgent={searchAgent}
    />
  );
}
