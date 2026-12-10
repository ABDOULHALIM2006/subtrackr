import { createFileRoute } from "@tanstack/react-router";
import { SubTrackr } from "@/components/subtrackr";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/parametres")({
  head: () =>
    pageHead("Paramètres", "Personnalisez votre profil et votre devise préférée dans SubTrackr."),
  component: Page,
});
function Page() {
  return <SubTrackr view="settings" />;
}
