import { useMemo } from "react";
import { Color, DoubleSide, ShaderMaterial } from "three";
import { useFrame } from "@react-three/fiber";

const vertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorld = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const fragment = /* glsl */ `
  varying vec3 vWorld;
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;

  float grid(vec2 coord, float scale) {
    vec2 grid = abs(fract(coord * scale - 0.5) - 0.5) / fwidth(coord * scale);
    return 1.0 - min(min(grid.x, grid.y), 1.0);
  }

  void main() {
    float major = grid(vWorld.xz, 0.25);
    float minor = grid(vWorld.xz, 2.0);
    float pulse = 0.5 + 0.5 * sin(uTime * 0.5 + length(vWorld.xz) * 0.1);
    vec3 color = mix(uSecondary, uPrimary, minor) * (0.5 + pulse * 0.5);
    float alpha = clamp(major * 0.7 + minor * 0.3, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`;

interface Props {
  mode: "prime" | "weed" | "inferno" | "chrome";
}

export function InfiniteGrid({ mode }: Props) {
  const material = useMemo(() => {
    const mat = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: {
        uTime: { value: 0 },
        uPrimary: { value: new Color("#00f0ff") },
        uSecondary: { value: new Color("#ff00f5") },
      },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    });
    return mat;
  }, []);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    switch (mode) {
      case "weed":
        material.uniforms.uPrimary.value.set("#5dff6c");
        material.uniforms.uSecondary.value.set("#0b3d1f");
        break;
      case "inferno":
        material.uniforms.uPrimary.value.set("#ff4d00");
        material.uniforms.uSecondary.value.set("#ffd100");
        break;
      case "chrome":
        material.uniforms.uPrimary.value.set("#d4f1ff");
        material.uniforms.uSecondary.value.set("#7a8cff");
        break;
      default:
        material.uniforms.uPrimary.value.set("#00f0ff");
        material.uniforms.uSecondary.value.set("#ff00f5");
        break;
    }
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={material}>
      <planeGeometry args={[500, 500, 1, 1]} />
    </mesh>
  );
}
