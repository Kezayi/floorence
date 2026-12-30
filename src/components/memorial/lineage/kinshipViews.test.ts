import { describe, it, expect } from "vitest";
import { placeKinshipNode, allianceGeneration, generationLabel } from "./kinshipViews";
import { classifyRelation } from "./lineageConstants";

describe("kinship views", () => {
  it("lignage keeps only the direct line", () => {
    expect(placeKinshipNode("lignage", "Sa Petite-fille")).toMatchObject({ generation: 2, slot: "row" });
    expect(placeKinshipNode("lignage", "Son Grand-père")).toMatchObject({ generation: -2 });
    expect(placeKinshipNode("lignage", "Son Frère")).toBeNull();
    expect(placeKinshipNode("lignage", "Son Oncle")).toBeNull();
    expect(placeKinshipNode("lignage", "Son Épouse")).toBeNull();
    expect(placeKinshipNode("lignage", "Son Ami")).toBeNull();
  });

  it("arbre keeps blood kindred and its historical alliance placement", () => {
    expect(placeKinshipNode("arbre", "Son Frère")).toMatchObject({ generation: 0, linkStyle: "sibling", slot: "row" });
    expect(placeKinshipNode("arbre", "Sa Nièce")).toMatchObject({ generation: 1, linkStyle: "extended" });
    expect(placeKinshipNode("arbre", "Sa Belle-mère")).toMatchObject({ generation: 0, slot: "pivot" });
  });

  it("genealogie places alliances on their generation", () => {
    expect(placeKinshipNode("genealogie", "Son Épouse")).toMatchObject({ generation: 0, linkStyle: "alliance", slot: "pivot" });
    expect(placeKinshipNode("genealogie", "Sa Belle-mère")).toMatchObject({ generation: -1, linkStyle: "alliance", slot: "row" });
    expect(placeKinshipNode("genealogie", "Son Gendre")).toMatchObject({ generation: 1, slot: "row" });
    expect(placeKinshipNode("genealogie", "Son Beau-frère")).toMatchObject({ generation: 0, slot: "pivot" });
    expect(placeKinshipNode("genealogie", "Son Cousin")).toMatchObject({ generation: 0, linkStyle: "extended" });
    expect(placeKinshipNode("genealogie", "Son Collègue")).toBeNull();
    expect(placeKinshipNode("genealogie", null)).toBeNull();
  });

  it("a stepson is an alliance, never a blood child", () => {
    expect(classifyRelation("Son Beau-fils")).toMatchObject({ isLineage: false, linkStyle: "alliance" });
    expect(placeKinshipNode("lignage", "Son Beau-fils")).toBeNull();
    expect(allianceGeneration("Son Beau-fils")).toBe(1);
    expect(allianceGeneration("Sa Belle-fille")).toBe(1);
    expect(allianceGeneration("Son Époux")).toBe(0);
  });

  it("labels each generation per view", () => {
    expect(generationLabel("lignage", -1)).toBe("Parents");
    expect(generationLabel("genealogie", -1)).toContain("beaux-parents");
    expect(generationLabel("arbre", -1)).toContain("Oncles");
  });
});
