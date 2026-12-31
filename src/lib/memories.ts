export const photos = { alps: "/images/souvenir-lac.jpg", beach: "/images/souvenir-plage.jpg" };
export const categories = [
  "Tous les souvenirs",
  "Voyages",
  "En famille",
  "Entre amis",
  "Petits bonheurs",
];
export type Memory = {
  id: string;
  title: string;
  memory_date: string;
  description: string;
  category: string;
  favorite: boolean;
  image?: string;
};
export function filterMemories(
  memories: Memory[],
  year: number,
  category = "Tous les souvenirs",
  q = "",
  favorites = false,
) {
  return memories.filter(
    (m) =>
      m.memory_date.startsWith(`${year}-`) &&
      (category === "Tous les souvenirs" || m.category === category) &&
      (!favorites || m.favorite) &&
      `${m.title} ${m.description}`.toLocaleLowerCase("fr").includes(q.toLocaleLowerCase("fr")),
  );
}
export function calendarDays(year: number, month: number): (number | null)[] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: count }, (_, i) => i + 1),
  ];
}
export function dateLabel(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
// Les six dernières années, l'année affichée et toutes celles qui contiennent un souvenir.
export function yearChoices(selected: number, dates: string[] = []) {
  const last = new Date().getFullYear() + 1;
  const recent = Array.from({ length: 6 }, (_, i) => last - i);
  return [...new Set([selected, ...recent, ...dates.map((d) => Number(d.slice(0, 4)))])].sort(
    (a, b) => b - a,
  );
}
// Sans année demandée : l'année en cours, ou la dernière qui contient des souvenirs.
export function defaultYear(dates: string[], now = new Date()) {
  const current = now.getFullYear();
  const past = dates.map((d) => Number(d.slice(0, 4))).filter((year) => year <= current);
  return past.length ? Math.max(...past) : current;
}
// Année souhaitée sur une carte : la suivante à partir de juillet, sinon celle qui vient de commencer.
export function wishedYear(now = new Date()) {
  return now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
}
// Les favoris ne dépendent pas de l'année choisie.
export function filterFavorites(memories: Memory[], category = "Tous les souvenirs", q = "") {
  return memories.filter(
    (m) =>
      m.favorite &&
      (category === "Tous les souvenirs" || m.category === category) &&
      `${m.title} ${m.description}`.toLocaleLowerCase("fr").includes(q.toLocaleLowerCase("fr")),
  );
}
