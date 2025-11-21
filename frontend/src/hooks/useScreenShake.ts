import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useBrickverseStore } from "@/state/brickverseStore";

export function useScreenShake(duration = 280) {
  const seed = useBrickverseStore((state) => state.screenShakeSeed);
  const [style, setStyle] = useState<CSSProperties>({ transform: "translate3d(0,0,0)" });

  useEffect(() => {
    if (!seed) return;
    let frame = 0;
    const start = performance.now();

    const tick = () => {
      const elapsed = performance.now() - start;
      const progress = Math.min(1, elapsed / duration);
      const intensity = (1 - progress) * 10;
      const x = (Math.random() - 0.5) * intensity;
      const y = (Math.random() - 0.5) * intensity;
      setStyle({ transform: `translate3d(${x}px, ${y}px, 0)` });
      frame = requestAnimationFrame(() => {
        if (progress < 1) {
          tick();
        } else {
          setStyle({ transform: "translate3d(0,0,0)" });
        }
      });
    };

    tick();

    return () => cancelAnimationFrame(frame);
  }, [seed, duration]);

  return style;
}
