import {
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from "three";
import { LOGGIA_FOOTPRINT, LOGGIA_TILES } from "../../model/loggia";

/** Repeatable pseudo-random numbers, so the tiles look the same every load. */
const seeded = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};

const paint = (
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): Texture => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = RepeatWrapping;
  map.wrapT = RepeatWrapping;
  map.anisotropy = 8;
  return map;
};

/** One texture repeat covers this many metres of tiles, both ways. */
export const TILE_REPEAT_M = 1.2;

/** One stone-look tile with soft clouds; `hue` is its hue and saturation. */
const stoneTile = (
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  [left, top, w, h]: [number, number, number, number],
  hue: string,
  light: number,
) => {
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, w, h);
  ctx.clip();
  ctx.fillStyle = `hsl(${hue} ${light + (rand() - 0.5) * 3}%)`;
  ctx.fillRect(left, top, w, h);
  for (let i = 0; i < 60; i++) {
    const x = left + rand() * w;
    const y = top + rand() * h;
    const radius = 30 + rand() * 110;
    const spot = ctx.createRadialGradient(x, y, 0, x, y, radius);
    const tone = rand() > 0.5 ? "255 250 240" : "70 60 50";
    spot.addColorStop(0, `rgb(${tone} / 0.022)`);
    spot.addColorStop(1, `rgb(${tone} / 0)`);
    ctx.fillStyle = spot;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  ctx.restore();
};

/** Beige-grey stone-look tiles with light joints. */
const tiles = (cols: number, rows: number, light: number) =>
  paint(1024, 1024, (ctx) => {
    const rand = seeded(cols * 31 + rows);
    const w = 1024 / cols;
    const h = 1024 / rows;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        stoneTile(ctx, rand, [c * w, r * h, w, h], "33 9%", light);
      }
    }
    // Joints straddle the tile edges, so they also meet across the repeat
    ctx.strokeStyle = "#ddd7cc";
    ctx.lineWidth = 3;
    for (let c = 0; c <= cols; c++) {
      ctx.strokeRect(c * w, -10, 0, 1044);
    }
    for (let r = 0; r <= rows; r++) {
      ctx.strokeRect(-10, r * h, 1044, 0);
    }
  });

/** The loggia's whole floor, north at the top: grey tiles with open dark joints. */
const loggiaFloor = () => {
  const [[west, north], , [east, south]] = LOGGIA_FOOTPRINT;
  const { gap, xs, zs } = LOGGIA_TILES;
  /** Pixels per mm. */
  const k = 0.5;
  return paint((east - west) * k, (south - north) * k, (ctx) => {
    const rand = seeded(47);
    ctx.fillStyle = "#262625";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    const columns = [west, ...xs, east];
    const rows = [north, ...zs, south];
    for (let c = 1; c < columns.length; c++) {
      for (let r = 1; r < rows.length; r++) {
        const [x, z] = [columns[c - 1] + gap / 2, rows[r - 1] + gap / 2];
        stoneTile(
          ctx,
          rand,
          [(x - west) * k, (z - north) * k, (columns[c] - x - gap / 2) * k, (rows[r] - z - gap / 2) * k],
          "30 2%",
          48,
        );
      }
    }
  });
};

/** Pressed vertical channels of a panel radiator; one repeat is one channel. */
const channels = () =>
  paint(64, 8, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, "#c9cccf");
    g.addColorStop(0.18, "#ffffff");
    g.addColorStop(0.62, "#f6f7f8");
    g.addColorStop(0.85, "#dde0e2");
    g.addColorStop(1, "#c9cccf");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 8);
  });

/** Slotted top grille; one repeat is one slot. */
const slots = () =>
  paint(32, 64, (ctx) => {
    ctx.fillStyle = "#f2f3f4";
    ctx.fillRect(0, 0, 32, 64);
    ctx.fillStyle = "#5b6066";
    ctx.fillRect(9, 6, 14, 52);
  });

/** Painted on first use and then shared. */
const once = <T>(make: () => T) => {
  let value: T | undefined;
  return () => (value ??= make());
};

export const wallTileMap = once(() => tiles(2, 4, 71));
export const floorTileMap = once(() => {
  const map = tiles(2, 2, 66);
  // Floor geometry carries world metres; start the joints at the shaft corner
  map.repeat.set(1 / TILE_REPEAT_M, 1 / TILE_REPEAT_M);
  map.offset.set(-0.94 / TILE_REPEAT_M, -0.195 / TILE_REPEAT_M);
  return map;
});
export const loggiaFloorMap = once(loggiaFloor);
export const channelMap = once(channels);
export const slotMap = once(slots);
