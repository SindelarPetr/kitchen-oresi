import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

type Props = {
  onReady: () => void;
};

/** Fires once after the first committed frame (assets already resolved). */
export const SceneReadySignal = ({ onReady }: Props) => {
  const sent = useRef(false);
  useFrame(() => {
    if (sent.current) return;
    sent.current = true;
    // Defer so this frame finishes painting textures / shadow maps.
    queueMicrotask(onReady);
  });
  return null;
};
