import { PointerLockControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Euler } from "three";
import { useDevice } from "../platform/useDevice";
import { useKitchen } from "../state/useKitchen";
import { useWalkMotion } from "./walk/useWalkMotion";

type Props = {
  joy: { x: number; y: number };
};

/**
 * First-person walk:
 * - Desktop: click to lock pointer, look with mouse, WASD to move, Esc → orbit
 * - Touch: drag to look; joystick (from UI) feeds joy prop
 */
export const WalkControls = ({ joy }: Props) => {
  const { isTouch } = useDevice();
  const setCameraMode = useKitchen((s) => s.setCameraMode);
  const { camera, gl } = useThree();
  const yawPitch = useRef({ yaw: 0, pitch: 0 });
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });

  useWalkMotion(true, joy);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") setCameraMode("orbit");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setCameraMode]);

  // Touch look
  useEffect(() => {
    if (!isTouch) return;
    const el = gl.domElement;
    const euler = new Euler(0, 0, 0, "YXZ");

    const onDown = (e: PointerEvent) => {
      dragging.current = true;
      last.current = { x: e.clientX, y: e.clientY };
      yawPitch.current.yaw = camera.rotation.y;
      yawPitch.current.pitch = camera.rotation.x;
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - last.current.x;
      const dy = e.clientY - last.current.y;
      last.current = { x: e.clientX, y: e.clientY };
      yawPitch.current.yaw -= dx * 0.005;
      yawPitch.current.pitch -= dy * 0.0035;
      yawPitch.current.pitch = Math.max(
        -1.2,
        Math.min(1.2, yawPitch.current.pitch),
      );
      euler.set(yawPitch.current.pitch, yawPitch.current.yaw, 0);
      camera.quaternion.setFromEuler(euler);
    };
    const onUp = (e: PointerEvent) => {
      dragging.current = false;
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [camera, gl, isTouch]);

  if (isTouch) return null;

  return (
    <PointerLockControls
      makeDefault
      onUnlock={() => setCameraMode("orbit")}
    />
  );
};
