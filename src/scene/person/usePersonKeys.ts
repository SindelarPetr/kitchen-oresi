import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Vector3 } from "three";
import { useKitchen } from "../../state/useKitchen";

const KEYS: Record<string, [forward: number, right: number]> = {
  KeyW: [1, 0],
  ArrowUp: [1, 0],
  KeyS: [-1, 0],
  ArrowDown: [-1, 0],
  KeyA: [0, -1],
  ArrowLeft: [0, -1],
  KeyD: [0, 1],
  ArrowRight: [0, 1],
};

/** Typing, sliders and the menu tabs use these keys themselves. */
const usesKeys = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.closest('input:not([type="checkbox"]), textarea, select, [role="tablist"]') !== null);

/** Direction held on WASD or the arrow keys, seen from the camera. */
export const usePersonKeys = () => {
  const { camera } = useThree();
  const held = useRef(new Set<string>());
  const view = useMemo(() => new Vector3(), []);

  useEffect(() => {
    const keys = held.current;
    const onDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || usesKeys(e.target)) return;
      if (useKitchen.getState().displayMode === "plan") return;
      if (e.key === "Shift") keys.add("Shift");
      if (!(e.code in KEYS)) return;
      // Arrow keys would scroll the menu
      e.preventDefault();
      keys.add(e.code);
    };
    const onUp = (e: KeyboardEvent) => {
      keys.delete(e.key === "Shift" ? "Shift" : e.code);
    };
    const clear = () => keys.clear();
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", clear);
    return () => {
      clear();
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", clear);
    };
  }, []);

  return (): { x: number; z: number; run: boolean } | null => {
    let forward = 0;
    let right = 0;
    for (const code of held.current) {
      const key = KEYS[code];
      if (!key) continue;
      forward += key[0];
      right += key[1];
    }
    if (forward === 0 && right === 0) return null;
    camera.getWorldDirection(view);
    // Straight down has no forward, so use the top of the picture instead
    if (Math.hypot(view.x, view.z) < 0.05) view.set(0, 1, 0).applyQuaternion(camera.quaternion);
    const length = Math.hypot(view.x, view.z) || 1;
    const fx = view.x / length;
    const fz = view.z / length;
    return {
      x: fx * forward - fz * right,
      z: fz * forward + fx * right,
      run: held.current.has("Shift"),
    };
  };
};
