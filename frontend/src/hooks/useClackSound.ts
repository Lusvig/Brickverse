import { useCallback, useRef } from "react";

export function useClackSound() {
  const ctxRef = useRef<AudioContext>();

  const ensureContext = () => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === "suspended") {
      void ctxRef.current.resume();
    }
    return ctxRef.current;
  };

  return useCallback(() => {
    const ctx = ensureContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = 280 + Math.random() * 80;
    gain.gain.value = 0.001;
    gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.08);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  }, []);
}
