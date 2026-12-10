import { createFileRoute } from "@tanstack/react-router";
import { SubTrackr } from "@/components/subtrackr";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/abonnements")({
  head: () =>
    pageHead(
      "Mes abonnements",
      "Ajoutez, modifiez et organisez tous vos abonnements avec SubTrackr.",
    ),
  component: Page,
});
function Page() {
  return <SubTrackr view="subscriptions" />;
}
