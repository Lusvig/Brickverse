import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, InstancedMesh, Object3D, Vector3 } from "three";
import { useFrame } from "@react-three/fiber";

const temp = new Object3D();

interface Props {
  count?: number;
  palette: string[];
}

export function GalaxyBackground({ count = 240, palette }: Props) {
  const meshRef = useRef<InstancedMesh>(null);
  const seeds = useMemo(() => {
    return Array.from({ length: count }).map(() => {
      const radius = 300 + Math.random() * 600;
      const angle = Math.random() * Math.PI * 2;
      const height = (Math.random() - 0.5) * 200;
      return {
        position: new Vector3(Math.cos(angle) * radius, height, Math.sin(angle) * radius),
        scale: 20 + Math.random() * 60,
        color: new Color(palette[Math.floor(Math.random() * palette.length)]),
      };
    });
  }, [count, palette]);

  useLayoutEffect(() => {
    if (!meshRef.current) return;
    seeds.forEach((seed, idx) => {
      temp.position.copy(seed.position);
      temp.scale.setScalar(seed.scale);
      temp.updateMatrix();
      meshRef.current?.setMatrixAt(idx, temp.matrix);
      meshRef.current?.setColorAt(idx, seed.color);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [seeds]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * 0.01;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined as unknown as InstancedMesh, undefined, count]}>
      <icosahedronGeometry args={[1, 1]} />
      <meshPhysicalMaterial emissiveIntensity={0.4} roughness={0} metalness={1} envMapIntensity={2} />
    </instancedMesh>
  );
}
