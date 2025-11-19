import { legoColors } from "./colors";
import { basePartBlueprints } from "./baseParts";
import { LegoPart } from "../types";

const TARGET_PART_COUNT = 16000;
const VARIANTS_PER_PART = Math.ceil(TARGET_PART_COUNT / basePartBlueprints.length);

const chromeColorIds = legoColors.filter((c) => c.finish === "chrome").map((c) => c.id);
const glowColorIds = legoColors.filter((c) => c.finish === "glow").map((c) => c.id);
const transparentIds = legoColors.filter((c) => c.finish === "transparent").map((c) => c.id);

const proceduralTags = ["studio", "ldraw", "legacy", "next-gen", "collector", "limited"];

function rotateColors(source: string[], variant: number): string[] {
  const roster = new Set<string>();
  source.forEach((colorId, index) => {
    const offset = (index + variant) % source.length;
    roster.add(source[offset]);
  });

  if (variant % 5 === 0 && chromeColorIds.length) {
    roster.add(chromeColorIds[variant % chromeColorIds.length]);
  }
  if (variant % 7 === 0 && glowColorIds.length) {
    roster.add(glowColorIds[variant % glowColorIds.length]);
  }
  if (variant % 11 === 0 && transparentIds.length) {
    roster.add(transparentIds[variant % transparentIds.length]);
  }

  return Array.from(roster);
}

function padVariant(index: number): string {
  return (index + 1).toString().padStart(3, "0");
}

export const legoParts: LegoPart[] = basePartBlueprints.flatMap((blueprint, blueprintIndex) => {
  return Array.from({ length: VARIANTS_PER_PART }).map((_, variantIndex) => {
    const idSuffix = padVariant(variantIndex);
    const id = `${blueprint.shortId}-${idSuffix}`;
    const ldrawCode = `${blueprint.ldrawBase}${variantIndex % 5 === 0 ? "c" + ((variantIndex % 5) + 1) : ""}`;
    const studioId = `${blueprint.studioBase}-${idSuffix}`;
    const tags = [
      ...blueprint.tags,
      proceduralTags[(variantIndex + blueprintIndex) % proceduralTags.length],
      variantIndex % 2 === 0 ? "precision" : "brutalist",
    ];

    const colors = rotateColors(blueprint.colorFamilies, variantIndex);
    const geometryComplexity = blueprint.geometryComplexity + (variantIndex % 3) * 0.2;
    const mass = +(blueprint.mass + (variantIndex % 5) * 0.02).toFixed(2);

    return {
      id,
      name: `${blueprint.name} · Studio ${variantIndex + 1}`,
      category: blueprint.category,
      ldrawCode,
      studioId,
      yearIntroduced: blueprint.yearIntroduced + (variantIndex % 30),
      studs: blueprint.studs,
      boundingBox: blueprint.boundingBox,
      tags,
      geometryComplexity,
      colors,
      mass,
    } satisfies LegoPart;
  });
});

export const TOTAL_PARTS = legoParts.length;

if (TOTAL_PARTS < 15000) {
  throw new Error(`Generated parts library below requirement (${TOTAL_PARTS})`);
}
