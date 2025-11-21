import type { EnvironmentMode } from "@/types";

export const API_BASE =
  import.meta.env.VITE_API_URL ?? (typeof window === "undefined" ? "http://localhost:7070" : `${window.location.protocol}//${window.location.hostname}:7070`);

export const STUD_UNIT = 0.008;
export const CHUNK_STUDS = 64;
export const CHUNK_WORLD_SIZE = STUD_UNIT * CHUNK_STUDS;
export const CAMERA_MAX_SPEED = 300 / 3.6; // 300 km/h converted to m/s approx
export const CAMERA_ACCELERATION = CAMERA_MAX_SPEED * 0.75;
export const CAMERA_DAMPING = 0.08;
export const GHOST_ELEVATION = STUD_UNIT * 1.5;

export const RAINBOW_COLORS = ["#FF00F5", "#FF7B00", "#F2C94C", "#00F0FF", "#00FFD1"];

export const POSTFX_INTENSITY: Record<EnvironmentMode, number> = {
  prime: 1,
  weed: 1.4,
  inferno: 1.6,
  chrome: 1.8,
};

export const SOCKET_EMIT_RATE_MS = 50;
export const CHUNK_RADIUS = 2;
export const MAX_PARTICLES = 200;
export const MAX_CHAT_BUBBLES = 24;
export const MAX_REMOTE_BRICKS = 120;
export const SAVE_NAME_DEFAULT = "Untitled Hyperbuild";
export const EASTER_EGG_TIMEOUT = 45_000;
export const PARTICLE_LIFETIME = 2400;
export const ZSTD_LEVEL = 8;
