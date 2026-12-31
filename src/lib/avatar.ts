import { Avatar, Style } from "@dicebear/core";
import lorelei from "@dicebear/styles/lorelei.json";

// Les dessins sont générés ici, sans aucun appel à un service externe.
// Style « Lorelei » de Lisa Wischofsky, licence CC0 1.0.
const style = new Style(lorelei);

export const AVATAR_COLORS = [
  { value: "#e9e1f7", label: "Lilas" },
  { value: "#fbe0e2", label: "Rose" },
  { value: "#dcecdc", label: "Sauge" },
  { value: "#fbefd5", label: "Crème" },
  { value: "#dde7fa", label: "Ciel" },
  { value: "#fde2d2", label: "Pêche" },
] as const;

export type AvatarColor = (typeof AVATAR_COLORS)[number]["value"];
export type AvatarChoice = { seed: string; color: string };

export const AVATAR_SEED_PATTERN = /^[a-z0-9]{1,32}$/;

export function avatarDataUri({ seed, color }: AvatarChoice) {
  return new Avatar(style, { seed, backgroundColor: [color] }).toDataUri();
}

// getRandomValues fonctionne aussi en HTTP sur un réseau local, contrairement à randomUUID.
export function randomSeeds(count: number) {
  return Array.from(crypto.getRandomValues(new Uint32Array(count * 2))).reduce<string[]>(
    (seeds, value, index, all) =>
      index % 2 ? seeds : [...seeds, value.toString(36) + (all[index + 1] ?? 0).toString(36)],
    [],
  );
}
