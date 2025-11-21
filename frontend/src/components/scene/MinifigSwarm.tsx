import { Trail, Text } from "@react-three/drei";
import { useMemo } from "react";
import { Color } from "three";
import { useBrickverseStore } from "@/state/brickverseStore";

export function MinifigSwarm() {
  const players = useBrickverseStore((state) => state.multiplayer.players);
  const self = useBrickverseStore((state) => state.multiplayer.self);

  const list = useMemo(() => Object.values(players), [players]);

  return (
    <group>
      {list.map((player) => (
        <RainbowMinifig key={player.id} player={player} isSelf={player.id === self?.id} />
      ))}
    </group>
  );
}

function RainbowMinifig({
  player,
  isSelf,
}: {
  player: {
    id: string;
    nickname: string;
    colorId: string;
    glowColor: string;
    position: [number, number, number];
    rotation: [number, number, number];
    trailHue: number;
  };
  isSelf?: boolean;
}) {
  const glow = useMemo(() => new Color(player.glowColor ?? "#00f0ff"), [player.glowColor]);

  return (
    <group position={player.position} rotation={player.rotation}>
      <Trail
        width={4}
        length={16}
        color={new Color(`hsl(${player.trailHue}, 80%, 60%)`)}
        attenuation={(t) => t}
      >
        <mesh position={[0, 1.5, 0]}>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshBasicMaterial color={glow} />
        </mesh>
      </Trail>
      <mesh position={[0, 1.2, 0]}>
        <capsuleGeometry args={[0.25, 0.9, 8, 16]} />
        <meshPhysicalMaterial
          color={glow}
          emissive={isSelf ? glow : undefined}
          emissiveIntensity={isSelf ? 1.2 : 0.4}
          roughness={0.2}
          metalness={0.6}
        />
      </mesh>
      <Text position={[0, 2.2, 0]} fontSize={0.4} color="white" outlineWidth={0.004}>
        {player.nickname}
      </Text>
    </group>
  );
}
