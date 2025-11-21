import { legoParts, TOTAL_PARTS } from "../data/parts";
import { PaletteQuery, PaletteResponse, LegoPart } from "../types";

const DEFAULT_LIMIT = 120;

export class PartCatalog {
  private readonly parts: LegoPart[] = legoParts;
  private readonly index: Map<string, LegoPart> = new Map(
    legoParts.map((part) => [part.id, part])
  );

  public stats() {
    return {
      total: TOTAL_PARTS,
      categories: this.parts.reduce<Record<string, number>>((acc, part) => {
        acc[part.category] = (acc[part.category] ?? 0) + 1;
        return acc;
      }, {}),
    };
  }

  public query(query: Partial<PaletteQuery>): PaletteResponse {
    const offset = Math.max(0, query.offset ?? 0);
    const limit = Math.min(600, query.limit ?? DEFAULT_LIMIT);
    const search = query.search?.toLowerCase().trim();
    const colorId = query.colorId;
    const category = query.category;

    const filtered = this.parts.filter((part) => {
      if (search) {
        const haystack = `${part.name} ${part.category} ${part.tags.join(" ")}`.toLowerCase();
        if (!haystack.includes(search)) {
          return false;
        }
      }

      if (colorId && !part.colors.includes(colorId)) {
        return false;
      }

      if (category && part.category !== category) {
        return false;
      }

      return true;
    });

    return {
      total: filtered.length,
      parts: filtered.slice(offset, offset + limit),
    };
  }

  public getPart(partId: string) {
    return this.index.get(partId);
  }
}
