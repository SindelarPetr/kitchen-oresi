import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { person } from "../person/motion";
import { useDevice } from "../../ui/useDevice";
import { useKitchen } from "../../state/useKitchen";
import { takePendingPreset } from "./goToPreset";
import { VIEW_PRESETS, presetPosition } from "./viewPresets";

let orbitSeeded = false;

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

const TABBAR_H = 64;

/** Centre the picture in the part of the screen the phone menu leaves free. */
const useMenuOffset = () => {
  const { camera, size } = useThree();
  const { isMobileShell } = useDevice();
  const sheetOpen = useKitchen((s) => s.sheetOpen);
  const presentation = useKitchen((s) => s.presentation);
  const { width, height } = size;
  // On a short landscape screen the menu sits at the side instead
  const menuBelow = isMobileShell && !(width > height && height <= 500);
  const sheet = sheetOpen ? Math.min(height * 0.46, 420) : 0;
  const covered = menuBelow && !presentation ? TABBAR_H + sheet : 0;

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera) || covered === 0) return;
    camera.setViewOffset(width, height, 0, covered / 2, width, height);
    return () => camera.clearViewOffset();
  }, [camera, width, height, covered]);
};

/** Camera distance (m) while following: where it settles, and its limits. */
const FOLLOW_FAR = 5.5;
const FOLLOW_MIN = 1.6;
const FOLLOW_MAX = 16;
/** Height the camera looks at while following. */
const FOLLOW_Y = 0.95;

export const CameraRig = () => {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera, gl, size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  useMenuOffset();
  const autoOrbit = useKitchen((s) => s.autoOrbit);
  const following = useKitchen((s) => s.followPerson && s.show.human);
  const setForcedDimensions = useKitchen((s) => s.setForcedDimensions);
  const targetPos = useRef(new Vector3());
  const targetLook = useRef(new Vector3());
  const lerping = useRef(false);
  const followDistance = useRef<number | null>(null);

  // Initial overview seed
  useEffect(() => {
    if (orbitSeeded) return;
    const preset = VIEW_PRESETS.overview;
    camera.position.set(...presetPosition(preset, aspect));
    controls.current?.target.set(...preset.target);
    orbitSeeded = true;
  }, [camera, aspect]);

  useEffect(() => {
    if (!following || !controls.current) {
      followDistance.current = null;
      return;
    }
    lerping.current = false;
    followDistance.current = MathUtils.clamp(
      camera.position.distanceTo(controls.current.target),
      FOLLOW_MIN,
      FOLLOW_FAR,
    );
  }, [following, camera]);

  // Wheel / pinch → move forward & backward (not orbit zoom)
  useEffect(() => {
    const el = gl.domElement;
    let pinchDist = 0;

    /** `step` metres forward; towards the person while following. */
    const advance = (step: number) => {
      const c = controls.current;
      if (!c) return;
      if (followDistance.current !== null) {
        followDistance.current = MathUtils.clamp(
          followDistance.current - step,
          FOLLOW_MIN,
          FOLLOW_MAX,
        );
        return;
      }
      dollyAlongView(camera, c, step);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      // Scroll up / pinch-out → forward
      advance(MathUtils.clamp(-e.deltaY * 0.0035, -0.85, 0.85));
    };

    const spread = (e: TouchEvent) =>
      Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) pinchDist = spread(e);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;
      const dist = spread(e);
      const delta = pinchDist > 0 ? dist - pinchDist : 0;
      pinchDist = dist;
      const step = MathUtils.clamp(delta * 0.012, -0.85, 0.85);
      if (Math.abs(step) > 0.001) {
        e.preventDefault();
        advance(step);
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
  }, [camera, gl]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;

    const asked = takePendingPreset();
    if (asked) {
      const preset = VIEW_PRESETS[asked];
      targetPos.current.set(...presetPosition(preset, aspect));
      targetLook.current.set(...preset.target);
      setForcedDimensions(Boolean(preset.forceDimensions));
      lerping.current = true;
    }

    if (lerping.current) {
      camera.position.lerp(targetPos.current, 1 - Math.exp(-4 * dt));
      c.target.lerp(targetLook.current, 1 - Math.exp(-4 * dt));
      c.update();
      if (camera.position.distanceTo(targetPos.current) < 0.02) {
        lerping.current = false;
      }
    }

    // The target glides to the person and the camera keeps its angle to it
    if (following && followDistance.current !== null) {
      const offset = camera.position.clone().sub(c.target);
      const k = 1 - Math.exp(-5 * dt);
      c.target.lerp(targetLook.current.set(person.x, FOLLOW_Y, person.z), k);
      offset.setLength(MathUtils.lerp(offset.length(), followDistance.current, k));
      camera.position.copy(c.target).add(offset);
      c.update();
    }

    if (autoOrbit && !lerping.current) {
      const t = c.target;
      const offset = camera.position.clone().sub(t);
      const r = offset.length();
      const theta = Math.atan2(offset.x, offset.z) + dt * 0.15;
      const phi = Math.acos(MathUtils.clamp(offset.y / r, -1, 1));
      camera.position.set(
        t.x + r * Math.sin(phi) * Math.sin(theta),
        t.y + r * Math.cos(phi),
        t.z + r * Math.sin(phi) * Math.cos(theta),
      );
      c.update();
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      maxPolarAngle={Math.PI / 2 - 0.05}
      minDistance={0.5}
      maxDistance={40}
      enableDamping
      dampingFactor={0.08}
      // Panning would fight the person for the target
      enablePan={!following}
      screenSpacePanning
      panSpeed={0.8}
      // Wheel / pinch handled above as forward–back truck
      enableZoom={false}
    />
  );
};
