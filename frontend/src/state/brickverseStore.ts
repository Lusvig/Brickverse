import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type {
  ChatMessage,
  ChunkBrick,
  ChunkPayload,
  EnvironmentMode,
  LegoColor,
  LegoPart,
  PlayerState,
} from "@/types";
import { MAX_CHAT_BUBBLES, MAX_PARTICLES, MAX_REMOTE_BRICKS, PARTICLE_LIFETIME } from "@/lib/constants";

export interface GhostPlacement {
  position: [number, number, number];
  rotation: [number, number, number];
  partId?: string;
  colorId?: string;
  valid: boolean;
}

export interface ParticleBurst {
  id: string;
  position: [number, number, number];
  createdAt: number;
  color: string;
}

interface PaletteState {
  parts: LegoPart[];
  total: number;
  search: string;
  colorId?: string;
  category?: string;
  offset: number;
  isLoading: boolean;
  hasMore: boolean;
}

interface MultiplayerState {
  self?: PlayerState;
  players: Record<string, PlayerState>;
}

interface HistoryState {
  undo: ChunkBrick[];
  redo: ChunkBrick[];
}

interface BrickverseState {
  colors: LegoColor[];
  palette: PaletteState;
  selectedPart?: LegoPart;
  selectedColorId?: string;
  ghost?: GhostPlacement;
  environmentMode: EnvironmentMode;
  eggTriggeredAt?: number;
  particles: ParticleBurst[];
  placedBricks: ChunkBrick[];
  remoteBricks: ChunkBrick[];
  chunks: Record<string, ChunkPayload>;
  multiplayer: MultiplayerState;
  chat: ChatMessage[];
  screenShakeSeed: number;
  ui: {
    paletteOpen: boolean;
    toolbarExpanded: boolean;
  };
  history: HistoryState;
  setColors: (colors: LegoColor[]) => void;
  setPaletteFilters: (filters: Partial<Pick<PaletteState, "search" | "colorId" | "category">>) => void;
  markPaletteLoading: (loading: boolean) => void;
  appendPalette: (parts: LegoPart[], total: number, reset?: boolean) => void;
  setSelectedPart: (part?: LegoPart) => void;
  setGhost: (ghost?: GhostPlacement) => void;
  pushParticle: (burst: Omit<ParticleBurst, "id">) => void;
  registerPlacedBrick: (brick: ChunkBrick, recordHistory?: boolean) => void;
  registerRemoteBrick: (brick: ChunkBrick) => void;
  flushRemoteBricks: () => ChunkBrick[];
  setEnvironmentMode: (mode: EnvironmentMode) => void;
  updateEggTimestamp: (timestamp: number | undefined) => void;
  setUI: (ui: Partial<BrickverseState["ui"]>) => void;
  triggerScreenShake: () => void;
  setChunk: (chunk: ChunkPayload) => void;
  pruneChunks: (keepKeys: Set<string>) => void;
  setSelf: (player: PlayerState) => void;
  upsertPlayer: (player: PlayerState) => void;
  removePlayer: (playerId: string) => void;
  addChat: (message: ChatMessage) => void;
  addPlacedBricks: (bricks: ChunkBrick[]) => void;
  undo: () => void;
  redo: () => void;
}

const initialPalette: PaletteState = {
  parts: [],
  total: 0,
  search: "",
  offset: 0,
  isLoading: false,
  hasMore: true,
};

export const useBrickverseStore = create<BrickverseState>()(
  devtools((set, get) => ({
    colors: [],
    palette: initialPalette,
    particles: [],
    placedBricks: [],
    remoteBricks: [],
    chunks: {},
    selectedPart: undefined,
    selectedColorId: undefined,
    ghost: undefined,
    environmentMode: "prime",
    ui: {
      paletteOpen: true,
      toolbarExpanded: true,
    },
    multiplayer: {
      players: {},
    },
    chat: [],
    screenShakeSeed: 0,
    history: {
      undo: [],
      redo: [],
    },
    setColors: (colors) => set({ colors }),
    setPaletteFilters: (filters) =>
      set((state) => ({
        palette: {
          ...state.palette,
          ...filters,
          offset: 0,
          hasMore: true,
        },
      })),
    markPaletteLoading: (isLoading) =>
      set((state) => ({
        palette: {
          ...state.palette,
          isLoading,
        },
      })),
    appendPalette: (parts, total, reset) =>
      set((state) => {
        const combined = reset ? parts : [...state.palette.parts, ...parts];
        return {
          palette: {
            ...state.palette,
            parts: combined,
            total,
            offset: combined.length,
            hasMore: combined.length < total,
            isLoading: false,
          },
        };
      }),
    setSelectedPart: (part) =>
      set({
        selectedPart: part,
        selectedColorId: part?.colors[0],
      }),
    setGhost: (ghost) => set({ ghost }),
    pushParticle: (burst) =>
      set((state) => {
        const now = Date.now();
        const filtered = state.particles.filter((particle) => now - particle.createdAt < PARTICLE_LIFETIME);
        const particle: ParticleBurst = {
          id: `${now}-${state.particles.length}`,
          ...burst,
        };
        const particles = [...filtered, particle].slice(-MAX_PARTICLES);
        return { particles };
      }),
    registerPlacedBrick: (brick, recordHistory = true) =>
      set((state) => {
        const placedBricks = [...state.placedBricks, brick];
        const history = { ...state.history };
        if (recordHistory) {
          history.undo = [...history.undo, brick];
          history.redo = [];
        }
        return { placedBricks, history };
      }),
    addPlacedBricks: (bricks) =>
      set((state) => ({
        placedBricks: [...state.placedBricks, ...bricks],
      })),
    registerRemoteBrick: (brick) =>
      set((state) => {
        const remote = [...state.remoteBricks, brick];
        return {
          remoteBricks: remote.slice(-MAX_REMOTE_BRICKS),
        };
      }),
    flushRemoteBricks: () => {
      const bricks = get().remoteBricks;
      set({ remoteBricks: [] });
      return bricks;
    },
    setEnvironmentMode: (mode) => set({ environmentMode: mode }),
    updateEggTimestamp: (timestamp) => set({ eggTriggeredAt: timestamp }),
    setUI: (ui) =>
      set((state) => ({
        ui: {
          ...state.ui,
          ...ui,
        },
      })),
    triggerScreenShake: () =>
      set((state) => ({ screenShakeSeed: state.screenShakeSeed + 1 })),
    setChunk: (chunk) =>
      set((state) => ({
        chunks: {
          ...state.chunks,
          [chunk.key]: chunk,
        },
      })),
    pruneChunks: (keepKeys) =>
      set((state) => {
        const next: Record<string, ChunkPayload> = {};
        Object.entries(state.chunks).forEach(([key, chunk]) => {
          if (keepKeys.has(key)) {
            next[key] = chunk;
          }
        });
        return { chunks: next };
      }),
    setSelf: (player) =>
      set((state) => ({
        multiplayer: {
          ...state.multiplayer,
          self: player,
          players: {
            ...state.multiplayer.players,
            [player.id]: player,
          },
        },
      })),
    upsertPlayer: (player) =>
      set((state) => ({
        multiplayer: {
          ...state.multiplayer,
          players: {
            ...state.multiplayer.players,
            [player.id]: player,
          },
        },
      })),
    removePlayer: (playerId) =>
      set((state) => {
        const nextPlayers = { ...state.multiplayer.players };
        delete nextPlayers[playerId];
        return {
          multiplayer: {
            ...state.multiplayer,
            players: nextPlayers,
          },
        };
      }),
    addChat: (message) =>
      set((state) => ({
        chat: [...state.chat, message].slice(-MAX_CHAT_BUBBLES),
      })),
    undo: () =>
      set((state) => {
        if (!state.history.undo.length) return state;
        const last = state.history.undo[state.history.undo.length - 1];
        return {
          placedBricks: state.placedBricks.filter((brick) => brick.id !== last.id),
          history: {
            undo: state.history.undo.slice(0, -1),
            redo: [...state.history.redo, last],
          },
        };
      }),
    redo: () =>
      set((state) => {
        if (!state.history.redo.length) return state;
        const next = state.history.redo[state.history.redo.length - 1];
        return {
          placedBricks: [...state.placedBricks, next],
          history: {
            undo: [...state.history.undo, next],
            redo: state.history.redo.slice(0, -1),
          },
        };
      }),
  }))
);
