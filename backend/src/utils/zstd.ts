// Minimal zstd helper leveraging the zstd-codec WASM build
import { ZstdCodec } from "zstd-codec";

let simpleInstance: Promise<any> | null = null;

async function getSimple() {
  if (!simpleInstance) {
    simpleInstance = new Promise((resolve) => {
      ZstdCodec.run((zstd: any) => {
        resolve(new zstd.Simple());
      });
    });
  }
  return simpleInstance;
}

export async function zstdCompress(payload: Uint8Array): Promise<Uint8Array> {
  const simple = await getSimple();
  return simple.compress(payload);
}

export async function zstdDecompress(payload: Uint8Array): Promise<Uint8Array> {
  const simple = await getSimple();
  return simple.decompress(payload);
}
