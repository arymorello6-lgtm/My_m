import { describe, it, expect } from "vitest";
import {
  calendarDays,
  defaultYear,
  filterMemories,
  wishedYear,
  yearChoices,
  type Memory,
} from "@/lib/memories";
const m = (
  id: string,
  memory_date: string,
  title: string,
  category: string,
  favorite: boolean,
): Memory => ({ id, memory_date, title, category, favorite, description: "" });
const demoMemories = [
  m("demo-1", "2026-07-18", "Les Alpes", "Voyages", true),
  m("demo-2", "2026-08-09", "Un dîner", "Entre amis", false),
  m("demo-3", "2026-08-24", "L’océan", "En famille", true),
];
describe("Souvenirs annuels", () => {
  it("ne montre que les souvenirs de l’année choisie", () => {
    expect(filterMemories(demoMemories, 2026)).toHaveLength(3);
    expect(filterMemories(demoMemories, 2025)).toHaveLength(0);
  });
  it("retrouve les souvenirs par catégorie et recherche", () => {
    expect(filterMemories(demoMemories, 2026, "Voyages", "ALPES").map((m) => m.id)).toEqual([
      "demo-1",
    ]);
    expect(filterMemories(demoMemories, 2026, "En famille", "ALPES")).toHaveLength(0);
  });
  it("n’affiche que les coups de cœur dans les favoris", () => {
    expect(
      filterMemories(demoMemories, 2026, "Tous les souvenirs", "", true).map((m) => m.id),
    ).toEqual(["demo-1", "demo-3"]);
  });
  it("positionne les jours dans un calendrier commençant le lundi", () => {
    const days = calendarDays(2026, 7);
    expect(days.slice(0, 6)).toEqual([null, null, null, null, null, 1]);
    expect(days.at(-1)).toBe(31);
  });
  it("respecte les années bissextiles", () => {
    expect(calendarDays(2024, 1).filter(Boolean)).toHaveLength(29);
    expect(calendarDays(2026, 1).filter(Boolean)).toHaveLength(28);
  });
});

describe("Années", () => {
  it("souhaite l’année qui vient", () => {
    expect(wishedYear(new Date(2026, 11, 31))).toBe(2027);
    expect(wishedYear(new Date(2027, 0, 1))).toBe(2027);
  });
  it("ouvre le carnet sur la dernière année remplie", () => {
    expect(defaultYear(["2026-07-18"], new Date(2027, 0, 1))).toBe(2026);
    expect(defaultYear(["2026-07-18", "2027-01-01"], new Date(2027, 0, 2))).toBe(2027);
    expect(defaultYear([], new Date(2027, 0, 1))).toBe(2027);
  });
  it("propose les années des anciens souvenirs", () => {
    expect(yearChoices(2026, ["1998-05-02"])).toContain(1998);
  });
});
