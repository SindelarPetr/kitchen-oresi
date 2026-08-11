import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useKitchen } from "../state/useKitchen";
import { WalkControls } from "./WalkControls";
import { VIEW_PRESETS, type ViewPresetId } from "./viewPresets";

let pendingPreset: ViewPresetId | null = null;
let orbitSeeded = false;

export const goToPreset = (id: ViewPresetId) => {
  useKitchen.getState().setCameraMode("orbit");
  pendingPreset = id;
};

type Props = {
  joy: { x: number; y: number };
};

/** Move camera + orbit target along the view ray (truck forward / back). */
const dollyAlongView = (
  camera: { position: Vector3; getWorldDirection: (v: Vector3) => Vector3 },
  controls: OrbitControlsImpl,
  distance: number,
) => {
  const dir = new Vector3();
  camera.getWorldDirection(dir);
  camera.position.addScaledVector(dir, distance);
  controls.target.addScaledVector(dir, distance);
  controls.update();
};

export const CameraRig = ({ joy }: Props) => {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera, gl } = useThree();
  const autoOrbit = useKitchen((s) => s.autoOrbit);
  const cameraMode = useKitchen((s) => s.cameraMode);
  const prevMode = useRef(cameraMode);
  const setForcedDimensions = useKitchen((s) => s.setForcedDimensions);
  const targetPos = useRef(new Vector3());
  const targetLook = useRef(new Vector3());
  const lerping = useRef(false);

  // Initial overview seed
  useEffect(() => {
    if (orbitSeeded || cameraMode !== "orbit") return;
    const preset = VIEW_PRESETS.overview;
    camera.position.set(...preset.position);
    controls.current?.target.set(...preset.target);
    orbitSeeded = true;
  }, [camera, cameraMode]);

  // Returning from walk → overview
  useEffect(() => {
    if (prevMode.current === "walk" && cameraMode === "orbit") {
      const preset = VIEW_PRESETS.overview;
      camera.position.set(...preset.position);
      camera.up.set(0, 1, 0);
      camera.lookAt(...preset.target);
      queueMicrotask(() => {
        controls.current?.target.set(...preset.target);
        controls.current?.update();
      });
    }
    prevMode.current = cameraMode;
  }, [cameraMode, camera]);

  // Wheel / pinch → move forward & backward (not orbit zoom)
  useEffect(() => {
    if (cameraMode !== "orbit") return;
    const el = gl.domElement;
    let pinchDist = 0;

    const onWheel = (e: WheelEvent) => {
      const c = controls.current;
      if (!c) return;
      e.preventDefault();
      // Scroll up / pinch-out → forward
      const step = MathUtils.clamp(-e.deltaY * 0.0035, -0.85, 0.85);
      dollyAlongView(camera, c, step);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchDist = Math.hypot(dx, dy);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;
      const c = controls.current;
      if (!c) return;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (pinchDist <= 0) {
        pinchDist = dist;
        return;
      }
      const delta = dist - pinchDist;
      pinchDist = dist;
      // Pinch out → forward
      const step = MathUtils.clamp(delta * 0.012, -0.85, 0.85);
      if (Math.abs(step) > 0.001) {
        e.preventDefault();
        dollyAlongView(camera, c, step);
      }
    };

    const onTouchEnd = () => {
      pinchDist = 0;
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [camera, cameraMode, gl]);

  useFrame((_, dt) => {
    if (cameraMode !== "orbit") return;

    if (pendingPreset) {
      const preset = VIEW_PRESETS[pendingPreset];
      targetPos.current.set(...preset.position);
      targetLook.current.set(...preset.target);
      setForcedDimensions(Boolean(preset.forceDimensions));
      lerping.current = true;
      pendingPreset = null;
    }

    if (lerping.current && controls.current) {
      camera.position.lerp(targetPos.current, 1 - Math.exp(-4 * dt));
      controls.current.target.lerp(targetLook.current, 1 - Math.exp(-4 * dt));
      controls.current.update();
      if (camera.position.distanceTo(targetPos.current) < 0.02) {
        lerping.current = false;
      }
    }

    if (autoOrbit && controls.current && !lerping.current) {
      const t = controls.current.target;
      const offset = camera.position.clone().sub(t);
      const spherical = {
        r: offset.length(),
        theta: Math.atan2(offset.x, offset.z) + dt * 0.15,
        phi: Math.acos(MathUtils.clamp(offset.y / offset.length(), -1, 1)),
      };
      camera.position.set(
        t.x + spherical.r * Math.sin(spherical.phi) * Math.sin(spherical.theta),
        t.y + spherical.r * Math.cos(spherical.phi),
        t.z + spherical.r * Math.sin(spherical.phi) * Math.cos(spherical.theta),
      );
      controls.current.update();
    }
  });

  if (cameraMode === "walk") {
    return <WalkControls joy={joy} />;
  }

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      maxPolarAngle={Math.PI / 2 - 0.05}
      minDistance={0.5}
      maxDistance={40}
      enableDamping
      dampingFactor={0.08}
      enablePan
      screenSpacePanning
      panSpeed={0.8}
      // Wheel / pinch handled above as forward–back truck
      enableZoom={false}
    />
  );
};
