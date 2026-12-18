import { DashboardView } from "@/components/DashboardView";
import { DEFAULT_REGION, DEFAULT_RIOT_ID } from "@/lib/mock-dashboard";

export default function Home() {
  return (
    <DashboardView
      initialRiotId={DEFAULT_RIOT_ID}
      initialRegion={DEFAULT_REGION}
      autoLoad
      syncUrl
      showDemos
    />
  );
}
