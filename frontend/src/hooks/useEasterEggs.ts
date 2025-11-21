import { useEffect, useRef } from "react";
import { useBrickverseStore } from "@/state/brickverseStore";
import { EASTER_EGG_TIMEOUT } from "@/lib/constants";

const CODE_TO_MODE = {
  "420": "weed",
  "666": "inferno",
  "999": "chrome",
} as const;

type EggCode = keyof typeof CODE_TO_MODE;

export function useEasterEggs() {
  const setEnvironmentMode = useBrickverseStore((state) => state.setEnvironmentMode);
  const updateEggTimestamp = useBrickverseStore((state) => state.updateEggTimestamp);
  const environmentMode = useBrickverseStore((state) => state.environmentMode);
  const eggTriggeredAt = useBrickverseStore((state) => state.eggTriggeredAt);
  const bufferRef = useRef<string>("");

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (!/^[0-9]$/.test(event.key)) {
        bufferRef.current = "";
        return;
      }
      bufferRef.current = (bufferRef.current + event.key).slice(-3);
      const code = bufferRef.current as EggCode;
      if (CODE_TO_MODE[code]) {
        setEnvironmentMode(CODE_TO_MODE[code]);
        updateEggTimestamp(Date.now());
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [setEnvironmentMode, updateEggTimestamp]);

  useEffect(() => {
    if (!eggTriggeredAt) return;
    const timer = window.setTimeout(() => {
      setEnvironmentMode("prime");
      updateEggTimestamp(undefined);
    }, EASTER_EGG_TIMEOUT);
    return () => window.clearTimeout(timer);
  }, [eggTriggeredAt, setEnvironmentMode, updateEggTimestamp]);

  useEffect(() => {
    if (environmentMode === "prime") {
      updateEggTimestamp(undefined);
    }
  }, [environmentMode, updateEggTimestamp]);
}
