import {
  CanvasTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  type Texture,
  type Wrapping,
} from "three";

const MAX_EDGE = 768;

export type DerivedPbr = {
  normalMap: CanvasTexture;
  roughnessMap: CanvasTexture;
};

const lumAt = (
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
) => {
  const ix = ((x % w) + w) % w;
  const iy = ((y % h) + h) % h;
  const i = (iy * w + ix) * 4;
  return (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
};

/**
 * IKEA ICOM bakes albedo + ORM (+ normal on veneer) per SKU.
 * We derive the same extra maps from our catalog close-ups so grain
 * catches light without using their copyrighted GLB atlases.
 */
export const mapsFromAlbedo = (
  albedo: Texture,
  opts: { roughness: number; bump?: number },
): DerivedPbr | null => {
  const img = albedo.image as
    | HTMLImageElement
    | HTMLCanvasElement
    | ImageBitmap
    | undefined;
  const srcW = img && "width" in img ? img.width : 0;
  const srcH = img && "height" in img ? img.height : 0;
  if (!srcW || !srcH) return null;

  const scale = Math.min(1, MAX_EDGE / Math.max(srcW, srcH));
  const w = Math.max(8, Math.round(srcW * scale));
  const h = Math.max(8, Math.round(srcH * scale));

  const src = document.createElement("canvas");
  src.width = w;
  src.height = h;
  const sctx = src.getContext("2d", { willReadFrequently: true });
  if (!sctx) return null;
  sctx.drawImage(img as CanvasImageSource, 0, 0, w, h);
  const pixels = sctx.getImageData(0, 0, w, h).data;

  const nrm = sctx.createImageData(w, h);
  const rgh = sctx.createImageData(w, h);
  const bump = opts.bump ?? (opts.roughness >= 0.45 ? 2.4 : 1.4);
  const center = opts.roughness;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const l = lumAt(pixels, w, h, x, y);
      const dx =
        lumAt(pixels, w, h, x + 1, y) - lumAt(pixels, w, h, x - 1, y);
      const dy =
        lumAt(pixels, w, h, x, y + 1) - lumAt(pixels, w, h, x, y - 1);
      let nx = -dx * bump;
      let ny = -dy * bump;
      let nz = 1;
      const inv = 1 / Math.hypot(nx, ny, nz);
      nx *= inv;
      ny *= inv;
      nz *= inv;

      const i = (y * w + x) * 4;
      nrm.data[i] = (nx * 0.5 + 0.5) * 255;
      nrm.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      nrm.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      nrm.data[i + 3] = 255;

      // Darker grain / pores → higher roughness (IKEA ORM green channel).
      const r = Math.min(0.95, Math.max(0.08, center + (0.5 - l) * 0.32));
      const g = r * 255;
      rgh.data[i] = g;
      rgh.data[i + 1] = g;
      rgh.data[i + 2] = g;
      rgh.data[i + 3] = 255;
    }
  }

  const nCanvas = document.createElement("canvas");
  nCanvas.width = w;
  nCanvas.height = h;
  nCanvas.getContext("2d")!.putImageData(nrm, 0, 0);
  const rCanvas = document.createElement("canvas");
  rCanvas.width = w;
  rCanvas.height = h;
  rCanvas.getContext("2d")!.putImageData(rgh, 0, 0);

  const wrap = (tex: CanvasTexture, wrapping: Wrapping) => {
    tex.colorSpace = NoColorSpace;
    tex.wrapS = tex.wrapT = wrapping;
    tex.magFilter = LinearFilter;
    tex.minFilter = LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    normalMap: wrap(new CanvasTexture(nCanvas), albedo.wrapS),
    roughnessMap: wrap(new CanvasTexture(rCanvas), albedo.wrapS),
  };
};
