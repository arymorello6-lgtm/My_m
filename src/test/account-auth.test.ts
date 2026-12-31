import { describe, expect, it } from "vitest";
import { normalizeUsername } from "@/lib/username";
import { hashPassword, verifyPassword } from "@/lib/server/password.server";

describe("Comptes nom et mot de passe", () => {
  it("normalise le nom", () => {
    expect(normalizeUsername("  Mon_Nom  ")).toBe("mon_nom");
  });
  it("refuse un nom non compatible", () => {
    expect(() => normalizeUsername("élo die")).toThrow("Choisissez un nom");
  });
  it("hache le mot de passe avec un sel et le vérifie", async () => {
    const password = crypto.randomUUID();
    const first = await hashPassword(password);
    expect(first).not.toContain(password);
    expect(await hashPassword(password)).not.toBe(first);
    expect(await verifyPassword(password, first)).toBe(true);
    expect(await verifyPassword(password + "x", first)).toBe(false);
  });
});
