/**
 * Three readings of the same declared kinship data around the deceased (the Cujus).
 * - arbre      : blood kindred by generation (direct line + collaterals) — historical view.
 * - lignage    : direct line only (ascendants and descendants), no collaterals, no alliances.
 * - genealogie : filiation AND alliances, each placed on its generation.
 * Nothing is inferred: a relation that the declared label does not classify is left out.
 */
import { classifyRelation, GENERATION_LABELS, type LinkStyle } from "./lineageConstants";

export type KinshipMode = "arbre" | "lignage" | "genealogie";

export interface KinshipPlacement {
  generation: number;
  linkStyle: LinkStyle;
  /** "row" = its own generation row ; "pivot" = beside the Cujus (spouses, in-laws of the same generation) */
  slot: "row" | "pivot";
}

/** Generation of an in-law relative to the Cujus (0 for spouses and siblings-in-law). */
export const allianceGeneration = (relation: string | null | undefined): number => {
  const lower = (relation || "").toLowerCase();
  if (["beau-père", "belle-mère", "bel-oncle", "belle-tante", "bel oncle", "belle tante"].some(k => lower.includes(k))) return -1;
  if (["gendre", "belle-fille", "beau-fils", "bru"].some(k => lower.split(/[\s,]+/).includes(k) || (k !== "bru" && lower.includes(k)))) return 1;
  return 0;
};

export const placeKinshipNode = (
  mode: KinshipMode,
  relation: string | null | undefined,
): KinshipPlacement | null => {
  const classified = classifyRelation(relation);

  if (classified.isLineage) {
    if (mode === "lignage" && classified.linkStyle !== "blood") return null;
    return { generation: classified.generation, linkStyle: classified.linkStyle, slot: "row" };
  }
  if (classified.linkStyle !== "alliance" || mode === "lignage") return null;
  if (mode === "arbre") return { generation: 0, linkStyle: "alliance", slot: "pivot" };

  const generation = allianceGeneration(relation);
  return { generation, linkStyle: "alliance", slot: generation === 0 ? "pivot" : "row" };
};

const LIGNAGE_LABELS: Record<number, string> = {
  [-4]: "Arrière-arrière-grands-parents",
  [-3]: "Arrière-grands-parents",
  [-2]: "Grands-parents",
  [-1]: "Parents",
  [1]: "Enfants",
  [2]: "Petits-enfants",
  [3]: "Arrière-petits-enfants",
  [4]: "Arrière-arrière-petits-enfants",
};

const GENEALOGIE_LABELS: Record<number, string> = {
  [-1]: "Parents, oncles, tantes & beaux-parents",
  [1]: "Enfants, neveux, nièces, gendres & belles-filles",
};

export const generationLabel = (mode: KinshipMode, generation: number): string => {
  if (mode === "lignage") return LIGNAGE_LABELS[generation] || "Ligne directe";
  if (mode === "genealogie" && GENEALOGIE_LABELS[generation]) return GENEALOGIE_LABELS[generation];
  return GENERATION_LABELS[generation] || "Famille";
};

export const KINSHIP_COPY: Record<KinshipMode, {
  title: string; subtitle: (name: string) => string; completeLabel: string;
  emptyTitle: string; emptyText: string;
}> = {
  arbre: {
    title: "Arbre familial",
    subtitle: name => `La famille de sang de ${name}, génération par génération`,
    completeLabel: "Famille complète",
    emptyTitle: "Aucune racine plantée",
    emptyText: "Cet arbre attend ses premières branches. Les liens de sang (parents, enfants, frères et sœurs, oncles, tantes, cousins) viendront le dessiner.",
  },
  lignage: {
    title: "Lignage",
    subtitle: name => `La ligne directe de ${name} : ses ascendants et ses descendants`,
    completeLabel: "Ligne complète",
    emptyTitle: "Aucune ligne tracée",
    emptyText: "Le lignage ne retient que la filiation directe : parents, grands-parents, enfants, petits-enfants. Aucun de ces liens n'a encore été déclaré.",
  },
  genealogie: {
    title: "Généalogie",
    subtitle: name => `Filiation et alliances autour de ${name}`,
    completeLabel: "Vue complète",
    emptyTitle: "Aucun lien déclaré",
    emptyText: "La généalogie réunit les liens de sang et les alliances (conjoints, beaux-parents, gendres, belles-filles). Aucun de ces liens n'a encore été déclaré.",
  },
};
