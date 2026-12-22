import { useLoader, useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  BackSide,
  CanvasTexture,
  Color,
  MathUtils,
  MirroredRepeatWrapping,
  PerspectiveCamera,
  SRGBColorSpace,
  TextureLoader,
  type Group,
  type Mesh,
} from "three";
import { LOGGIA } from "../../model/loggia";
import { ROOM } from "../../model/room";
import { mm } from "../../model/units";
import { PAPER, SKY } from "./look";

const { minX, maxX, minZ, maxZ } = ROOM.bounds;
const CX = mm((minX + maxX) / 2);
const CZ = mm((minZ + maxZ) / 2);

/** Outside views keep the lens they are framed for; indoors it is a wide one. */
const FOV_OUTSIDE = 45;
const FOV_INSIDE = 58;

/** The panorama photo spans a third of a turn; mirrored copies fill the rest. */
const VIEW_RADIUS = 32;
const VIEW_TURNS = 3;
const VIEW_HEIGHT = ((2 * Math.PI * VIEW_RADIUS) / VIEW_TURNS) * (1170 / 2048);
/** Share of the picture above its horizon. */
const HORIZON = 710 / 1170;
const EYE = 1.6;
/** As in the photos: the yellow building to the east, the crane to the south. */
const VIEW_TURN = MathUtils.degToRad(-130);

/** Soft shadow under the flat, so it stands on something. */
const useGroundShadow = () =>
  useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext("2d")!;
    ctx.filter = "blur(26px)";
    ctx.fillStyle = "rgba(58, 50, 42, 0.5)";
    ctx.fillRect(116, 116, 280, 280);
    return new CanvasTexture(canvas);
  }, []);

const isInside = ({ x, y, z }: { x: number; y: number; z: number }) =>
  y < mm(ROOM.height) &&
  x > mm(minX) &&
  x < mm(Math.max(maxX, LOGGIA.x1)) &&
  z > mm(minZ) &&
  z < mm(Math.max(maxZ, LOGGIA.z1));

/**
 * Plain paper around the flat seen from outside; from inside, the real view
 * from the loggia behind the windows.
 */
export const Surroundings = () => {
  const view = useLoader(TextureLoader, `${import.meta.env.BASE_URL}textures/view.jpg`);
  const shadow = useGroundShadow();
  const scene = useThree((s) => s.scene);
  const city = useRef<Mesh>(null);
  const ground = useRef<Group>(null);
  const colors = useMemo(() => ({ paper: new Color(PAPER), sky: new Color(SKY) }), []);

  useLayoutEffect(() => {
    view.colorSpace = SRGBColorSpace;
    view.wrapS = MirroredRepeatWrapping;
    view.repeat.set(VIEW_TURNS, 1);
    view.anisotropy = 8;
    view.needsUpdate = true;
  }, [view]);

  useFrame(({ camera }, dt) => {
    const inside = isInside(camera.position);
    if (city.current) city.current.visible = inside;
    if (ground.current) ground.current.visible = !inside;
    scene.background = inside ? colors.sky : colors.paper;
    if (!(camera instanceof PerspectiveCamera)) return;
    const fov = inside ? FOV_INSIDE : FOV_OUTSIDE;
    if (Math.abs(camera.fov - fov) < 0.01) return;
    camera.fov = MathUtils.damp(camera.fov, fov, 5, dt);
    camera.updateProjectionMatrix();
  });

  const w = mm(maxX - minX);
  const d = mm(maxZ - minZ);
  return (
    <>
      <mesh
        ref={city}
        visible={false}
        position={[CX, EYE + VIEW_HEIGHT * (HORIZON - 0.5), CZ]}
        rotation={[0, VIEW_TURN, 0]}
        raycast={() => null}
      >
        <cylinderGeometry args={[VIEW_RADIUS, VIEW_RADIUS, VIEW_HEIGHT, 64, 1, true]} />
        {/* Brighter than the room, like any window in a photo */}
        <meshBasicMaterial map={view} color={[1.7, 1.7, 1.7]} side={BackSide} />
      </mesh>
      <group ref={ground}>
        <mesh position={[CX, -0.12, CZ]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <planeGeometry args={[w * 1.83, d * 1.83]} />
          <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </>
  );
};
