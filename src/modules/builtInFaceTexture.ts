import { useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

export type BuiltInFaceKind = "oven" | "microwave";

const drawRoundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
};

/** Deep black glass with soft edge highlight — contemporary built-in look. */
const paintBlackGlass = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) => {
  const base = ctx.createLinearGradient(0, 0, w * 0.2, h);
  base.addColorStop(0, "#1c1e22");
  base.addColorStop(0.35, "#0a0b0d");
  base.addColorStop(0.7, "#121418");
  base.addColorStop(1, "#050506");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Specular sweep (left)
  const gloss = ctx.createLinearGradient(0, 0, w * 0.55, h);
  gloss.addColorStop(0, "rgba(255,255,255,0.14)");
  gloss.addColorStop(0.25, "rgba(180,195,210,0.05)");
  gloss.addColorStop(0.55, "rgba(0,0,0,0)");
  ctx.fillStyle = gloss;
  ctx.fillRect(0, 0, w * 0.5, h);

  // Thin bright rim
  ctx.strokeStyle = "rgba(210,215,220,0.35)";
  ctx.lineWidth = 3;
  drawRoundRect(ctx, 2, 2, w - 4, h - 4, 6);
  ctx.stroke();
  ctx.strokeStyle = "rgba(0,0,0,0.65)";
  ctx.lineWidth = 2;
  drawRoundRect(ctx, 5, 5, w - 10, h - 10, 4);
  ctx.stroke();
};

const paintTouchStrip = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  dots: number,
) => {
  // Subtle darker glass band
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h);
  ctx.lineTo(x + w - 8, y + h);
  ctx.stroke();

  const gap = w / (dots + 1);
  for (let i = 1; i <= dots; i++) {
    const cx = x + gap * i;
    const cy = y + h * 0.45;
    // Soft LED
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, h * 0.22);
    glow.addColorStop(0, "rgba(240,244,248,0.85)");
    glow.addColorStop(0.4, "rgba(200,210,220,0.35)");
    glow.addColorStop(1, "rgba(200,210,220,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, h * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1.5, h * 0.06), 0, Math.PI * 2);
    ctx.fill();
  }
};

const paintHandleLine = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) => {
  // Slim recessed chrome handle
  const hg = ctx.createLinearGradient(x, y, x, y + h);
  hg.addColorStop(0, "#e8ecef");
  hg.addColorStop(0.4, "#9aa3ad");
  hg.addColorStop(1, "#6a727a");
  ctx.fillStyle = hg;
  drawRoundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  drawRoundRect(ctx, x + 2, y + 1, w - 4, h * 0.35, h / 3);
  ctx.fill();
};

const paintWindow = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) => {
  // Slightly lighter inset “viewport”
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "#2a2e34");
  g.addColorStop(0.45, "#14171c");
  g.addColorStop(1, "#0a0c10");
  ctx.fillStyle = g;
  drawRoundRect(ctx, x, y, w, h, 8);
  ctx.fill();

  // Faint rack lines
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const ly = y + (h * i) / 4;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.12, ly);
    ctx.lineTo(x + w * 0.88, ly);
    ctx.stroke();
  }

  const gloss = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
  gloss.addColorStop(0, "rgba(160,180,200,0.16)");
  gloss.addColorStop(0.5, "rgba(100,120,140,0.04)");
  gloss.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gloss;
  drawRoundRect(ctx, x, y, w * 0.4, h, 8);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  drawRoundRect(ctx, x + 1, y + 1, w - 2, h - 2, 7);
  ctx.stroke();
};

/** Full-glass black oven — touch controls, slim handle (no chunky knobs). */
const drawOvenFace = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  paintBlackGlass(ctx, w, h);

  const stripH = h * 0.09;
  paintTouchStrip(ctx, w * 0.08, h * 0.045, w * 0.84, stripH, 7);

  // Tiny white status text
  ctx.fillStyle = "rgba(220,230,240,0.55)";
  ctx.font = `500 ${Math.round(h * 0.028)}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText("180°", w * 0.1, h * 0.038 + stripH * 0.72);

  const winM = w * 0.1;
  const winY = stripH + h * 0.1;
  paintWindow(ctx, winM, winY, w - winM * 2, h - winY - h * 0.08);

  // Handle under the strip
  paintHandleLine(
    ctx,
    w * 0.22,
    stripH + h * 0.055,
    w * 0.56,
    Math.max(6, h * 0.018),
  );
};

/** Full-glass microwave — edge touch strip, minimal chrome pull. */
const drawMicrowaveFace = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) => {
  paintBlackGlass(ctx, w, h);

  const side = w * 0.18;
  // Vertical touch column
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  ctx.fillRect(w - side, 0, side, h);
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.moveTo(w - side, h * 0.08);
  ctx.lineTo(w - side, h * 0.92);
  ctx.stroke();

  // Clock
  ctx.fillStyle = "rgba(230,240,255,0.7)";
  ctx.font = `500 ${Math.round(h * 0.07)}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("12:00", w - side / 2, h * 0.16);

  // Minimal circular touch icons
  const icons = 6;
  for (let i = 0; i < icons; i++) {
    const cy = h * (0.28 + i * 0.1);
    const cx = w - side / 2;
    const r = h * 0.028;
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  const margin = w * 0.07;
  paintWindow(
    ctx,
    margin,
    margin,
    w - side - margin * 1.5,
    h - margin * 2,
  );

  // Vertical slim handle at glass edge
  paintHandleLine(
    ctx,
    w - side - margin * 0.55,
    h * 0.22,
    Math.max(5, w * 0.012),
    h * 0.56,
  );
};

export const useBuiltInFaceTexture = (kind: BuiltInFaceKind) =>
  useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = kind === "oven" ? 1024 : 768;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    if (kind === "oven") drawOvenFace(ctx, canvas.width, canvas.height);
    else drawMicrowaveFace(ctx, canvas.width, canvas.height);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    map.needsUpdate = true;
    return map;
  }, [kind]);