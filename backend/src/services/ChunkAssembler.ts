import seedrandom from "seedrandom";
import { legoParts } from "../data/parts";
import { legoColors } from "../data/colors";
import { ChunkPayload } from "../types";

const CHUNK_SIZE = 64; // studs per side
const BRICKS_PER_CHUNK = 96;
const STUD_SCALE = 0.008; // meters per stud for reference

export class ChunkAssembler {
  private readonly cache = new Map<string, ChunkPayload>();
  private readonly colorPool = legoColors.map((color) => color.id);

  public getChunk(cx: number, cz: number): ChunkPayload {
    const key = `${cx}:${cz}`;
    const cached = this.cache.get(key);
    if (cached) {
      return cached;
    }

    const rng = seedrandom(key);
    const bricks = Array.from({ length: BRICKS_PER_CHUNK }).map((_, index) => {
      const part = legoParts[Math.floor(rng() * legoParts.length)];
      const colorId = part.colors[Math.floor(rng() * part.colors.length)] ?? this.colorPool[index % this.colorPool.length];
      const offsetX = (rng() - 0.5) * CHUNK_SIZE;
      const offsetZ = (rng() - 0.5) * CHUNK_SIZE;
      const height = rng() * 12;

      return {
        id: `${key}-${index}`,
        partId: part.id,
        colorId,
        position: [cx * CHUNK_SIZE * STUD_SCALE + offsetX * STUD_SCALE, height * STUD_SCALE, cz * CHUNK_SIZE * STUD_SCALE + offsetZ * STUD_SCALE] as [
          number,
          number,
          number
        ],
        rotation: [rng() * Math.PI, rng() * Math.PI, rng() * Math.PI] as [number, number, number],
        velocity: [(rng() - 0.5) * 3, rng() * 4, (rng() - 0.5) * 3] as [number, number, number],
        dimensions: part.boundingBox,
      };
    });

    const payload: ChunkPayload = {
      key,
      bricks,
    };

    this.cache.set(key, payload);
    return payload;
  }
}
