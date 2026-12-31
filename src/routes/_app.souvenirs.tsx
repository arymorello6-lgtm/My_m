import { createFileRoute } from "@tanstack/react-router";
import { Journal } from "@/components/journal";
export const Route = createFileRoute("/_app/souvenirs")({
  validateSearch: (
    s: Record<string, unknown>,
  ): { q?: string; category?: string; year?: number } => ({
    ...(typeof s["q"] === "string" ? { q: s["q"] } : {}),
    ...(typeof s["category"] === "string" ? { category: s["category"] } : {}),
    ...(Number.isFinite(Number(s["year"])) ? { year: Number(s["year"]) } : {}),
  }),
  head: () => ({
    meta: [
      { title: "my M — Les belles choses restent." },
      {
        name: "description",
        content:
          "Gardez les souvenirs de votre année, retrouvez-les dans votre calendrier et créez des cartes de vœux personnalisées.",
      },
      { property: "og:title", content: "my M — Votre carnet de souvenirs" },
      { property: "og:description", content: "Les moments passent. Les souvenirs restent." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
function Index() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <Journal
      q={s.q ?? ""}
      category={s.category ?? "Tous les souvenirs"}
      year={s.year}
      setFilters={(v) =>
        void navigate({ to: ".", search: (prev) => ({ ...prev, ...v }), replace: true })
      }
    />
  );
}
