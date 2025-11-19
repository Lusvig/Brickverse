import { Billboard, Text } from "@react-three/drei";
import { useBrickverseStore } from "@/state/brickverseStore";
import { useMemo } from "react";

export function ChatBubbles() {
  const messages = useBrickverseStore((state) => state.chat);

  const bubbles = useMemo(() => messages.slice(-24), [messages]);

  return (
    <group>
      {bubbles.map((msg) => (
        <Billboard key={msg.id} position={msg.position} follow depthTest={false}>
          <mesh>
            <planeGeometry args={[msg.text.length * 0.15 + 0.6, 0.7]} />
            <meshBasicMaterial color="rgba(0,0,0,0.6)" transparent />
          </mesh>
          <Text fontSize={0.28} position={[0, 0, 0.01]} color="white" maxWidth={4} textAlign="center">
            {msg.text}
          </Text>
        </Billboard>
      ))}
    </group>
  );
}
