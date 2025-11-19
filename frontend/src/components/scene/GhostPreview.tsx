import { STUD_UNIT } from "@/lib/constants";
import { useBrickverseStore } from "@/state/brickverseStore";

export function GhostPreview() {
  const ghost = useBrickverseStore((state) => state.ghost);
  const selectedPart = useBrickverseStore((state) => state.selectedPart);
  const colors = useBrickverseStore((state) => state.colors);

  if (!ghost || !selectedPart) return null;

  const colorId = ghost.colorId ?? selectedPart.colors[0];
  const color = colors.find((entry) => entry.id === colorId);
  const [width, height, depth] = selectedPart.boundingBox;

  return (
    <mesh position={ghost.position} rotation={ghost.rotation}>
      <boxGeometry args={[width * STUD_UNIT, height * STUD_UNIT, depth * STUD_UNIT]} />
      <meshPhysicalMaterial
        transparent
        opacity={ghost.valid ? 0.45 : 0.2}
        color={color?.hex ?? "#ffffff"}
        roughness={0.2}
        metalness={0.05}
        emissive={ghost.valid ? color?.hex ?? "#ffffff" : "#ff0044"}
        emissiveIntensity={ghost.valid ? 0.2 : 0.5}
      />
    </mesh>
  );
}
