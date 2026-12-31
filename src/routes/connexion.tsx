import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/account-page";
export const Route = createFileRoute("/connexion")({
  head: () => ({
    meta: [
      { title: "Connexion — my M" },
      {
        name: "description",
        content: "Retrouvez votre petit espace my M avec votre nom et votre mot de passe.",
      },
      { property: "og:title", content: "Connexion — my M" },
      { property: "og:description", content: "Vos souvenirs sont toujours à la même place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <AccountPage signup={false} />,
});
