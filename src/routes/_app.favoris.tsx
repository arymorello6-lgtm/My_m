import { createFileRoute } from "@tanstack/react-router";
import { Favorites } from "@/components/favorites";
export const Route = createFileRoute("/_app/favoris")({
  validateSearch: (
    s: Record<string, unknown>,
  ): { q?: string; category?: string; year?: number } => ({
    ...(typeof s["q"] === "string" ? { q: s["q"] } : {}),
    ...(typeof s["category"] === "string" ? { category: s["category"] } : {}),
    ...(Number.isFinite(Number(s["year"])) ? { year: Number(s["year"]) } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Mes favoris — my M" },
      { name: "description", content: "Retrouvez vos souvenirs préférés dans votre carnet my M." },
      { property: "og:title", content: "Mes favoris — my M" },
      { property: "og:description", content: "Les moments que l’on aime un peu plus fort." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FavoritesPage,
});
function FavoritesPage() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <Favorites
      q={s.q ?? ""}
      category={s.category ?? "Tous les souvenirs"}
      setFilters={(v) =>
        void navigate({ to: ".", search: (prev) => ({ ...prev, ...v }), replace: true })
      }
    />
  );
}
