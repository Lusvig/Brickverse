import { nanoid } from "nanoid";
import { ChatMessage, ChunkBrick, SaveBuildRequest, SaveBuildResponse } from "../types";
import { zstdCompress, zstdDecompress } from "../utils/zstd";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

interface BuildRecord {
  id: string;
  name: string;
  createdAt: number;
  compressed: Uint8Array;
  sizeInBytes: number;
}

export class BuildVault {
  private readonly builds = new Map<string, BuildRecord>();
  private readonly chats: ChatMessage[] = [];

  public async save(request: SaveBuildRequest): Promise<SaveBuildResponse> {
    const sanitizedName = request.name?.trim().slice(0, 140) || "Untitled Mega Build";
    const id = nanoid(12);
    const createdAt = Date.now();
    const payload = encoder.encode(JSON.stringify({
      version: 1,
      meta: {
        name: sanitizedName,
        createdAt,
        brickCount: request.bricks.length,
      },
      bricks: request.bricks,
    }));

    const compressed = await zstdCompress(payload);
    const record: BuildRecord = {
      id,
      name: sanitizedName,
      createdAt,
      compressed,
      sizeInBytes: compressed.byteLength,
    };

    this.builds.set(id, record);

    return {
      id,
      name: sanitizedName,
      createdAt,
      sizeInBytes: record.sizeInBytes,
    };
  }

  public async load(id: string): Promise<{ name: string; bricks: ChunkBrick[] } | null> {
    const record = this.builds.get(id);
    if (!record) {
      return null;
    }

    const decompressed = await zstdDecompress(record.compressed);
    const parsed = JSON.parse(decoder.decode(decompressed));
    return {
      name: parsed.meta.name,
      bricks: parsed.bricks,
    };
  }

  public rememberChat(message: ChatMessage) {
    this.chats.push(message);
    if (this.chats.length > 120) {
      this.chats.shift();
    }
  }

  public recentChats() {
    return this.chats.slice(-60);
  }
}
