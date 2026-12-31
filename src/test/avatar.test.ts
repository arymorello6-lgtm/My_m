import { describe, expect, it } from "vitest";
import { AVATAR_COLORS, AVATAR_SEED_PATTERN, avatarDataUri, randomSeeds } from "@/lib/avatar";

describe("Avatars", () => {
  const color = AVATAR_COLORS[0].value;

  it("redessine le même avatar à partir du seed et de la couleur", () => {
    const uri = avatarDataUri({ seed: "abc", color });
    expect(uri).toBe(avatarDataUri({ seed: "abc", color }));
    expect(uri).toContain("data:image/svg+xml");
    expect(uri).not.toBe(avatarDataUri({ seed: "xyz", color }));
    expect(uri).not.toBe(avatarDataUri({ seed: "abc", color: AVATAR_COLORS[1].value }));
  });

  it("tire des seeds distincts et acceptés par le serveur", () => {
    const seeds = randomSeeds(8);
    expect(new Set(seeds).size).toBe(8);
    for (const seed of seeds) expect(seed).toMatch(AVATAR_SEED_PATTERN);
  });
});
