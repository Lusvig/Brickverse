export type FinishType =
  | "solid"
  | "transparent"
  | "chrome"
  | "metallic"
  | "pearl"
  | "satin"
  | "glow";

export interface LegoColor {
  id: string;
  name: string;
  hex: string;
  finish: FinishType;
  roughness: number;
  metalness: number;
  transmission: number;
  emissiveHex?: string;
}

export interface LegoPart {
  id: string;
  name: string;
  category: string;
  ldrawCode: string;
  studioId: string;
  yearIntroduced: number;
  studs: number;
  boundingBox: [number, number, number];
  tags: string[];
  geometryComplexity: number;
  colors: string[];
  mass: number;
}

export interface PaletteQuery {
  offset: number;
  limit: number;
  search?: string;
  colorId?: string;
  category?: string;
}

export interface PaletteResponse {
  total: number;
  parts: LegoPart[];
}

export interface ChunkBrick {
  id: string;
  partId: string;
  colorId: string;
  position: [number, number, number];
  rotation: [number, number, number];
  velocity: [number, number, number];
  dimensions?: [number, number, number];
}

export interface ChunkPayload {
  key: string;
  bricks: ChunkBrick[];
}

export interface PlayerState {
  id: string;
  nickname: string;
  colorId: string;
  glowColor: string;
  position: [number, number, number];
  rotation: [number, number, number];
  velocity: [number, number, number];
  brickInHand?: {
    partId: string;
    colorId: string;
  };
  trailHue: number;
  lastUpdate: number;
}

export interface ChatMessage {
  id: string;
  author: string;
  colorId: string;
  text: string;
  createdAt: number;
  position: [number, number, number];
}

export interface SaveBuildRequest {
  name: string;
  bricks: ChunkBrick[];
}

export interface SaveBuildResponse {
  id: string;
  name: string;
  createdAt: number;
  sizeInBytes: number;
}
