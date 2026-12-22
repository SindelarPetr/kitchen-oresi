import { useProgress } from "@react-three/drei";
import { useEffect, useState } from "react";

type Props = {
  /** True once the Canvas has drawn a frame after assets resolve. */
  ready: boolean;
};

/**
 * Full-screen wait state for the 3D apartment. Tracks drei/three loading
 * progress and stays until the scene reports ready, then fades out.
 */
export const SceneLoader = ({ ready }: Props) => {
  const { progress, active } = useProgress();
  const [fadeOut, setFadeOut] = useState(false);
  const [gone, setGone] = useState(false);
  const display = Math.min(100, Math.max(progress, ready ? 100 : active ? progress : 12));

  useEffect(() => {
    if (!ready) return;
    setFadeOut(true);
    const t = window.setTimeout(() => setGone(true), 450);
    return () => window.clearTimeout(t);
  }, [ready]);

  if (gone) return null;

  return (
    <div
      className={`scene-loader${fadeOut ? " scene-loader--done" : ""}`}
      aria-busy={!ready}
      aria-live="polite"
    >
      <div className="scene-loader__card">
        <p className="scene-loader__title">Loading apartment</p>
        <div className="scene-loader__track" aria-hidden>
          <div
            className="scene-loader__bar"
            style={{ transform: `scaleX(${display / 100})` }}
          />
        </div>
        <p className="scene-loader__hint">
          {ready ? "Ready" : "Please wait while the 3D view loads…"}
        </p>
        <p className="scene-loader__pct mono">{Math.round(display)}%</p>
      </div>
    </div>
  );
};
