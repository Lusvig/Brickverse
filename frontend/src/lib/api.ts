import { API_BASE } from "@/lib/constants";
import type { ChunkPayload, LegoColor, PaletteResponse, SaveBuildResponse, ChunkBrick } from "@/types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...init,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Request failed");
  }

  return response.json() as Promise<T>;
}

export const api = {
  colors: () => request<{ colors: LegoColor[] }>("/api/colors"),
  parts: (params: { offset?: number; limit?: number; search?: string; colorId?: string; category?: string }) => {
    const query = new URLSearchParams();
    if (typeof params.offset === "number") query.set("offset", params.offset.toString());
    if (typeof params.limit === "number") query.set("limit", params.limit.toString());
    if (params.search) query.set("search", params.search);
    if (params.colorId) query.set("colorId", params.colorId);
    if (params.category) query.set("category", params.category);
    return request<PaletteResponse>(`/api/parts?${query.toString()}`);
  },
  chunk: (cx: number, cz: number) => request<ChunkPayload>(`/api/chunks?cx=${cx}&cz=${cz}`),
  saveBuild: (payload: { name: string; bricks: ChunkBrick[] }) =>
    request<SaveBuildResponse>("/api/builds", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  loadBuild: (id: string) => request<{ name: string; bricks: ChunkBrick[] }>(`/api/builds/${id}`),
};
