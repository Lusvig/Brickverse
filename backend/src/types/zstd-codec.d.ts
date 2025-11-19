declare module "zstd-codec" {
  export const ZstdCodec: {
    run: (callback: (codec: any) => void) => void;
  };
}
