import { useMemo } from "react";
import { BoxGeometry, CanvasTexture, PlaneGeometry, SRGBColorSpace, type BufferGeometry } from "three";
import { MONITOR } from "../../model/furniture";
import { mm } from "../../model/units";
import { loft, roundedRect } from "../fixtures/loft";
import { BLACK_PLASTIC, SILVER } from "./finishes";
import { SelectedOutline } from "./SelectedOutline";
import { softBox } from "./softBox";

const { width: W, height: H, screen, chin, curve, stand, top } = MONITOR;
const PANEL = 24;
/** Face of the panel in front of the middle of the stand. */
const FACE = 45;

/** Brings the sides forward along the screen's curve. */
const bend = <T extends BufferGeometry>(geometry: T): T => {
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, position.getZ(i) + position.getX(i) ** 2 / (2 * mm(curve)));
  }
  geometry.computeVertexNormals();
  return geometry;
};

/** Quiet desktop with an editor and a browser side by side. */
const paintDesktop = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 1536;
  canvas.height = 648;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const back = ctx.createLinearGradient(0, 0, 1536, 648);
    back.addColorStop(0, "#1d2b44");
    back.addColorStop(0.55, "#3f5f7d");
    back.addColorStop(1, "#c08a6a");
    ctx.fillStyle = back;
    ctx.fillRect(0, 0, 1536, 648);

    const pane = (x: number, w: number, fill: string, bar: string) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(x, 36, w, 560, 10);
      ctx.fill();
      ctx.fillStyle = bar;
      ctx.beginPath();
      ctx.roundRect(x, 36, w, 30, [10, 10, 0, 0]);
      ctx.fill();
    };
    pane(36, 860, "#161a22", "#222835");
    const inks = ["#7aa2f7", "#9ece6a", "#c0caf5", "#e0af68", "#bb9af7"];
    for (let row = 0; row < 24; row++) {
      let x = 80 + ((row * 7) % 4) * 26;
      for (let word = 0; word < 2 + ((row * 5) % 4); word++) {
        const length = 40 + ((row * 37 + word * 53) % 110);
        ctx.fillStyle = inks[(row + word * 2) % inks.length];
        ctx.globalAlpha = 0.8;
        ctx.fillRect(x, 88 + row * 20, length, 7);
        x += length + 14;
      }
    }
    ctx.globalAlpha = 1;
    pane(924, 576, "#f4f5f6", "#dfe2e6");
    ctx.fillStyle = "#b9c4cf";
    ctx.fillRect(956, 92, 512, 190);
    ctx.fillStyle = "#c6cad0";
    for (let row = 0; row < 11; row++) {
      ctx.fillRect(956, 312 + row * 23, 512 - ((row * 71) % 170), 8);
    }
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
};

/** Origin: middle of the stand, on the desk. */
export const Monitor = () => {
  const parts = useMemo(() => {
    const base = (inset: number) =>
      roundedRect(
        stand.width - inset * 2,
        -stand.depth / 2 + inset,
        stand.depth / 2 - 20 - inset,
        14,
      );
    return {
      panel: bend(new BoxGeometry(mm(W), mm(H), mm(PANEL), 40, 1, 1)),
      picture: bend(new PlaneGeometry(mm(screen.width), mm(screen.height), 40, 1)),
      housing: softBox({ at: [-270, -130, -62], size: [540, 260, 54], radius: 24 }),
      base: loft([
        { y: 0, outline: base(0) },
        { y: 7, outline: base(0) },
        { y: 13, outline: base(8) },
      ]),
      desktop: paintDesktop(),
    };
  }, []);
  const middle = top - H / 2;
  return (
    <group>
      <mesh geometry={parts.base} material={SILVER} />
      <mesh position={[0, mm(middle / 2), mm(-38)]} material={SILVER}>
        <boxGeometry args={[mm(64), mm(middle), mm(26)]} />
      </mesh>
      <group position={[0, mm(middle), mm(FACE)]}>
        <mesh position={[0, 0, -mm(PANEL) / 2]} geometry={parts.panel} material={BLACK_PLASTIC}>
          <SelectedOutline id="monitor" />
        </mesh>
        <mesh geometry={parts.housing} position={[0, 0, mm(-10)]} material={SILVER} />
        <mesh
          geometry={parts.picture}
          position={[0, mm((chin - (H - screen.height - chin)) / 2), 0.0008]}
        >
          <meshBasicMaterial map={parts.desktop} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};
