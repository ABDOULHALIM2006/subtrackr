import { createFileRoute } from "@tanstack/react-router";
import { SubTrackr } from "@/components/subtrackr";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Tableau de bord",
      "Retrouvez vos dépenses, vos abonnements et vos prochains paiements dans votre tableau de bord SubTrackr.",
    ),
  component: Index,
});
function Index() {
  return <SubTrackr view="dashboard" />;
}
