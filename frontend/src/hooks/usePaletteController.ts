import { useCallback, useEffect, useRef } from "react";
import { api } from "@/lib/api";
import { useBrickverseStore } from "@/state/brickverseStore";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

export function usePaletteController() {
  const palette = useBrickverseStore((state) => state.palette);
  const setColors = useBrickverseStore((state) => state.setColors);
  const setPaletteFilters = useBrickverseStore((state) => state.setPaletteFilters);
  const markPaletteLoading = useBrickverseStore((state) => state.markPaletteLoading);
  const appendPalette = useBrickverseStore((state) => state.appendPalette);
  const debouncedSearch = useDebouncedValue(palette.search, 240);
  const bootstrapRef = useRef(false);

  useEffect(() => {
    if (bootstrapRef.current) return;
    bootstrapRef.current = true;
    api
      .colors()
      .then(({ colors }) => setColors(colors))
      .catch((error) => console.error("Failed to load colors", error));
  }, [setColors]);

  useEffect(() => {
    let cancelled = false;
    markPaletteLoading(true);
    api
      .parts({
        offset: 0,
        limit: 240,
        search: debouncedSearch || undefined,
        colorId: palette.colorId,
        category: palette.category,
      })
      .then((result) => {
        if (cancelled) return;
        appendPalette(result.parts, result.total, true);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error(error);
          markPaletteLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, palette.colorId, palette.category, appendPalette, markPaletteLoading]);

  const loadMore = useCallback(async () => {
    if (!palette.hasMore || palette.isLoading) return;
    markPaletteLoading(true);
    try {
      const result = await api.parts({
        offset: palette.offset,
        limit: 160,
        search: palette.search || undefined,
        colorId: palette.colorId,
        category: palette.category,
      });
      appendPalette(result.parts, result.total, false);
    } catch (error) {
      console.error(error);
      markPaletteLoading(false);
    }
  }, [palette, markPaletteLoading, appendPalette]);

  return {
    palette,
    setSearch: (search: string) => setPaletteFilters({ search }),
    setColorId: (colorId?: string) => setPaletteFilters({ colorId }),
    setCategory: (category?: string) => setPaletteFilters({ category }),
    loadMore,
  };
}
