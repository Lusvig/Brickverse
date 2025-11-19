import { useMemo, useReducer, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useBrickverseStore } from "@/state/brickverseStore";
import { PARTICLE_LIFETIME } from "@/lib/constants";

export function PlacementBursts() {
  const particles = useBrickverseStore((state) => state.particles);
  const [tick, forceTick] = useReducer((value) => (value + 1) % 10_000, 0);
  const accumulator = useRef(0);

  useFrame((_, delta) => {
    accumulator.current += delta;
    if (accumulator.current > 0.05) {
      accumulator.current = 0;
      forceTick();
    }
  });

  const now = useMemo(() => performance.now(), [tick]);

  const visible = useMemo(
    () => particles.filter((particle) => now - particle.createdAt < PARTICLE_LIFETIME),
    [particles, now]
  );

  return (
    <group>
      {visible.map((particle) => {
        const age = Math.min(1, (now - particle.createdAt) / PARTICLE_LIFETIME);
        const opacity = Math.max(0, 1 - age);
        const scale = 0.15 + (1 - age) * 0.4;
        return (
          <mesh key={particle.id} position={particle.position} scale={scale}>
            <icosahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color={particle.color} transparent opacity={opacity} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
}
