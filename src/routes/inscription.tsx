import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/account-page";
export const Route = createFileRoute("/inscription")({
  head: () => ({
    meta: [
      { title: "Créer mon espace — my M" },
      {
        name: "description",
        content: "Commencez votre carnet de souvenirs my M avec un nom et un mot de passe.",
      },
      { property: "og:title", content: "Créer mon espace — my M" },
      { property: "og:description", content: "Le début d’une jolie histoire." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AccountPage signup />,
});
