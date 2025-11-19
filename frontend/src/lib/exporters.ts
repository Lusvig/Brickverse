import type { ChunkBrick, LegoColor, LegoPart } from "@/types";

function downloadFile(name: string, content: string) {
  const blob = new Blob([content], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 500);
}

export function exportStudio(bricks: ChunkBrick[], parts: LegoPart[], colors: LegoColor[]) {
  const partIndex = new Map(parts.map((part) => [part.id, part]));
  const colorIndex = new Map(colors.map((color, idx) => [color.id, idx + 1]));

  const header = [`0 FILE BRICKVERSE.io`, `0 Name: BRICKVERSE Export`, `0 Author: Desktop Master Race`];
  const body = bricks.map((brick) => {
    const part = partIndex.get(brick.partId);
    const colorCode = colorIndex.get(brick.colorId) ?? 24;
    const [x, y, z] = brick.position.map((value) => (value / 0.008).toFixed(3));
    if (!part) return `0 Unknown part ${brick.partId}`;
    return `1 ${colorCode} ${x} ${y} ${z} 1 0 0 0 1 0 0 0 1 ${part.ldrawCode || part.id}`;
  });

  downloadFile("brickverse.io", [...header, ...body].join("\n"));
}

export function exportLDraw(bricks: ChunkBrick[], parts: LegoPart[], colors: LegoColor[]) {
  const partIndex = new Map(parts.map((part) => [part.id, part]));
  const colorIndex = new Map(colors.map((color, idx) => [color.id, idx + 1]));
  const lines = [
    "0 FILE BRICKVERSE_INFINITE.ldr",
    "0 Author: Brickverse Infinite",
    "0 ROTATION CENTER 0 0 0 1 \"Custom\"",
  ];

  bricks.forEach((brick) => {
    const part = partIndex.get(brick.partId);
    if (!part) return;
    const colorCode = colorIndex.get(brick.colorId) ?? 24;
    const [x, y, z] = brick.position.map((value) => (value / 0.008).toFixed(2));
    const [rx, ry, rz] = brick.rotation.map((value) => value.toFixed(2));
    lines.push(`1 ${colorCode} ${x} ${y} ${z} ${rx} 0 0 0 ${ry} 0 0 0 ${rz} ${part.ldrawCode || part.id}`);
  });

  downloadFile("brickverse.ldr", lines.join("\n"));
}
