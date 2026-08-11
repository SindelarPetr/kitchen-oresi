import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { useResolvedScene } from "../../layout/useResolvedScene";
import { useKitchen } from "../../state/useKitchen";
import { mm } from "../../units";
import {
  moduleAabb,
  resolveWalkPosition,
  walkSpawn,
  type Aabb,
} from "./collision";

const SPEED = 2.2; // m/s
const SPRINT = 3.6;

type Keys = Record<string, boolean>;

/** WASD / arrow / joystick-driven walk with footprint + cabinet collision. */
export const useWalkMotion = (enabled: boolean, joy: { x: number; y: number }) => {
  const { camera } = useThree();
  const humanHeight = useKitchen((s) => s.humanHeight);
  const scene = useResolvedScene();
  const keys = useRef<Keys>({});
  const eyeY = mm(humanHeight) * 0.93;

  const obstacles = useMemo<Aabb[]>(
    () =>
      scene.modules
        .filter((m) => m.kind === "base" || m.kind === "tall")
        .map(moduleAabb),
    [scene.modules],
  );

  useEffect(() => {
    if (!enabled) return;
    const spawn = walkSpawn();
    camera.position.set(spawn.x, eyeY, spawn.z);
    camera.rotation.set(0, 0, 0);
    camera.up.set(0, 1, 0);

    const down = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      keys.current = {};
    };
  }, [enabled, camera, eyeY]);

  useFrame((_, dt) => {
    if (!enabled) return;
    camera.position.y = eyeY;

    const forward =
      (keys.current.KeyW || keys.current.ArrowUp ? 1 : 0) -
      (keys.current.KeyS || keys.current.ArrowDown ? 1 : 0) -
      joy.y;
    const strafe =
      (keys.current.KeyD || keys.current.ArrowRight ? 1 : 0) -
      (keys.current.KeyA || keys.current.ArrowLeft ? 1 : 0) +
      joy.x;

    if (forward === 0 && strafe === 0) return;

    const sprint = keys.current.ShiftLeft || keys.current.ShiftRight;
    const speed = (sprint ? SPRINT : SPEED) * Math.min(dt, 0.05);

    // Move on XZ relative to camera yaw
    const eulerY = camera.rotation.y;
    const sin = Math.sin(eulerY);
    const cos = Math.cos(eulerY);
    // Camera looks down -Z when yaw=0
    const dx = (-forward * sin + strafe * cos) * speed;
    const dz = (-forward * cos - strafe * sin) * speed;

    const from = { x: camera.position.x, z: camera.position.z };
    const next = resolveWalkPosition(
      from,
      { x: from.x + dx, z: from.z + dz },
      obstacles,
    );
    camera.position.x = next.x;
    camera.position.z = next.z;
  });
};
