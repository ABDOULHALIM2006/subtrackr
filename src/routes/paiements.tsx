import { createFileRoute } from "@tanstack/react-router";
import { SubTrackr } from "@/components/subtrackr";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/paiements")({
  head: () =>
    pageHead(
      "Paiements à venir",
      "Anticipez vos renouvellements et vos prochaines échéances avec SubTrackr.",
    ),
  component: Page,
});
function Page() {
  return <SubTrackr view="payments" />;
}
