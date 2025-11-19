import { useMemo, useRef } from "react";
import { Mesh } from "three";
import { EffectComposer, Bloom, ChromaticAberration, Noise, Vignette, DepthOfField, GodRays, SSR } from "@react-three/postprocessing";
import { BlendFunction, Resizer } from "postprocessing";
import type { EnvironmentMode } from "@/types";
import { POSTFX_INTENSITY } from "@/lib/constants";

interface Props {
  mode: EnvironmentMode;
}

export function PostFXRig({ mode }: Props) {
  const sunRef = useRef<Mesh>(null);
  const intensity = useMemo(() => POSTFX_INTENSITY[mode], [mode]);

  return (
    <>
      <mesh ref={sunRef} position={[0, 80, -100]} visible={false}>
        <sphereGeometry args={[4, 32, 32]} />
        <meshBasicMaterial color={mode === "inferno" ? "#ff4500" : "#ffffff"} />
      </mesh>
      <EffectComposer disableNormalPass multisampling={0} enabled>
        <Bloom
          mipmapBlur
          intensity={1.2 * intensity}
          luminanceThreshold={0.3}
          levels={5}
        />
        <ChromaticAberration offset={[0.0008 * intensity, 0.0003 * intensity]} blendFunction={BlendFunction.NORMAL} />
        <Noise premultiply opacity={0.12} />
        <Vignette eskil offset={0.4} darkness={0.8} />
        <DepthOfField
          focusDistance={0.01}
          focalLength={0.015}
          bokehScale={2.5 * intensity}
          height={720}
        />
        {sunRef.current && (
          <GodRays
            sun={sunRef.current}
            samples={80}
            density={0.9}
            decay={0.96}
            exposure={0.6 * intensity}
            weight={0.4}
            clampMax={1.2}
          />
        )}
        <SSR intensity={0.65 * intensity} exponent={1.2} fade={1} roughnessFadeOut={1} maxDistance={1.5} maxSteps={20} resolutionScale={Resizer.AUTO_SIZE} />
      </EffectComposer>
    </>
  );
}
