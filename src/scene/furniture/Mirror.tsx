import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Color, LinearSRGBColorSpace, PlaneGeometry } from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mm } from "../../model/units";
import { useDevice } from "../../ui/useDevice";

/** Glass takes a little of the light; 0.5 would give it all back. */
const TINT = new Color().setRGB(0.47, 0.48, 0.475, LinearSRGBColorSpace);

/**
 * Real reflection on panes of one size facing +z, at `xs` across. It draws the
 * room once more for all of them together; `live` tells which ones are needed.
 */
export const Mirror = ({
  xs,
  y,
  z,
  width,
  height,
  live,
}: {
  /** Middles of the panes, mm. */
  xs: number[];
  y: number;
  z: number;
  width: number;
  height: number;
  live: (pane: number) => boolean;
}) => {
  const { isMobileShell } = useDevice();
  const resolution = isMobileShell ? 512 : 1024;
  const across = xs.join();
  const glass = useMemo(() => {
    const panes = across
      .split(",")
      .map((x) => new PlaneGeometry(mm(width), mm(height)).translate(mm(Number(x)), 0, 0));
    const geometry = mergeGeometries(panes);
    panes.forEach((pane) => pane.dispose());
    return new Reflector(geometry, {
      color: TINT,
      textureWidth: resolution,
      textureHeight: resolution,
    });
  }, [across, width, height, resolution]);
  useEffect(
    () => () => {
      glass.geometry.dispose();
      glass.dispose();
    },
    [glass],
  );
  useFrame(() => {
    const { position } = glass.geometry.attributes;
    let any = false;
    for (let pane = 0; pane < position.count / 4; pane++) {
      const on = live(pane);
      any ||= on;
      // A pane that is not needed folds flat: four corners, the upper two first
      const reach = on ? mm(height) / 2 : 0;
      if (position.getY(pane * 4) === Math.fround(reach)) continue;
      [reach, reach, -reach, -reach].forEach((v, corner) => position.setY(pane * 4 + corner, v));
      position.needsUpdate = true;
    }
    glass.visible = any;
  });
  return <primitive object={glass} position={[0, mm(y), mm(z)]} />;
};
