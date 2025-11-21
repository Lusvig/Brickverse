import { ZstdCodec } from "zstd-codec";

let simpleInstance: Promise<any> | null = null;

async function getSimple() {
  if (!simpleInstance) {
    simpleInstance = new Promise((resolve) => {
      ZstdCodec.run((codec: any) => {
        resolve(new codec.Simple());
      });
    });
  }
  return simpleInstance;
}

export async function compressText(payload: string) {
  const encoder = new TextEncoder();
  const data = encoder.encode(payload);
  const simple = await getSimple();
  return simple.compress(data);
}

export async function decompressText(buffer: Uint8Array) {
  const decoder = new TextDecoder();
  const simple = await getSimple();
  const decompressed: Uint8Array = simple.decompress(buffer);
  return decoder.decode(decompressed);
}
