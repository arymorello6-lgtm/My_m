export const CARD_LAYOUTS = [
  { id: "classique", label: "Classique" },
  { id: "coeurs", label: "Cœurs" },
  { id: "foret", label: "Forêt" },
  { id: "boheme", label: "Bohème" },
  { id: "fete", label: "Fête" },
] as const;
export type CardLayout = (typeof CARD_LAYOUTS)[number]["id"];
export const CARD_LAYOUT_IDS = CARD_LAYOUTS.map((layout) => layout.id);
// Les cartes enregistrées avec les anciens modèles reçoivent une bordure.
const OLD_LAYOUTS: Record<string, CardLayout> = { polaroid: "coeurs", affiche: "foret" };
export const toCardLayout = (value: string): CardLayout =>
  CARD_LAYOUT_IDS.find((id) => id === value) ?? OLD_LAYOUTS[value] ?? "classique";
