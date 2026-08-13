const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const oresi = JSON.parse(
  fs.readFileSync(path.join(root, "scripts/oresi-manifest.json"), "utf8"),
);
const ikea = JSON.parse(
  fs.readFileSync(path.join(root, "scripts/ikea-manifest.json"), "utf8"),
);

const CHOCOLATE = "dc-chocolate-day-bily-hedvabny-mat";

const oresiCabs = oresi.cabinets.map((c) => ({
  ...c,
  studio: "oresi",
  family: c.kind,
}));

const cabinets = [...oresiCabs, ...ikea.cabinets];
const countertops = [
  ...oresi.countertops.map((c) => ({ ...c, studio: "oresi" })),
  ...ikea.countertops,
];

const emitFinish = (c) => {
  const omitMap = c.id === CHOCOLATE || !c.map;
  const color = c.id === CHOCOLATE ? "#f3f3f1" : c.color;
  const lines = [
    `  ${JSON.stringify(c.id)}: {`,
    `    id: ${JSON.stringify(c.id)},`,
    `    label: ${JSON.stringify(c.label)},`,
    `    studio: ${JSON.stringify(c.studio)},`,
    `    family: ${JSON.stringify(c.family)},`,
    `    color: ${JSON.stringify(color)},`,
  ];
  if (!omitMap) lines.push(`    map: ${JSON.stringify(c.map)},`);
  lines.push(`    roughness: ${c.roughness},`);
  lines.push(`    clearcoat: ${c.clearcoat},`);
  lines.push(`    clearcoatRoughness: ${c.clearcoatRoughness},`);
  lines.push(`  }`);
  return lines.join("\n");
};

const emitCt = (c) => {
  const lines = [
    `  ${JSON.stringify(c.id)}: {`,
    `    id: ${JSON.stringify(c.id)},`,
    `    label: ${JSON.stringify(c.label)},`,
    `    studio: ${JSON.stringify(c.studio)},`,
    `    color: ${JSON.stringify(c.color)},`,
  ];
  if (c.map) lines.push(`    map: ${JSON.stringify(c.map)},`);
  lines.push(`    roughness: ${c.roughness},`);
  lines.push(`    metalness: ${c.metalness},`);
  lines.push(`    thickness: 20,`);
  if (c.nominalThickness) {
    lines.push(`    nominalThickness: ${c.nominalThickness},`);
  }
  lines.push(`  }`);
  return lines.join("\n");
};

const finishIds = cabinets.map((c) => JSON.stringify(c.id)).join(" |\n  ");
const ctIds = countertops.map((c) => JSON.stringify(c.id)).join(" |\n  ");

const finishesTs = `/** Cabinet decors — Oresi Dolti / Collection + IKEA METOD fronts. */
import type { StudioId } from "./studios";

export type FinishId =
  | ${finishIds};

export type FinishFamily = string;

export type Finish = {
  id: FinishId;
  label: string;
  studio: StudioId;
  family: string;
  color: string;
  /** Albedo map under /public */
  map?: string;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
};

export const FINISHES: Record<FinishId, Finish> = {
${cabinets.map(emitFinish).join(",\n")},
};

export const finishesForStudio = (studio: StudioId) =>
  Object.values(FINISHES).filter((f) => f.studio === studio);

export const finishesForFamily = (studio: StudioId, family: string) =>
  finishesForStudio(studio).filter((f) => f.family === family);

/** @deprecated Use finishesForFamily("oresi", "dolti") */
export const DOLTI_FINISHES = finishesForFamily("oresi", "dolti");
/** @deprecated Use finishesForFamily("oresi", "collection") */
export const COLLECTION_FINISHES = finishesForFamily("oresi", "collection");
`;

const ctTs = `/** Worktops — Oresi compact laminate + IKEA EKBACKEN / SÄLJAN / KARLBY etc. */
import type { StudioId } from "./studios";

export type CountertopId =
  | ${ctIds};

export type Countertop = {
  id: CountertopId;
  label: string;
  studio: StudioId;
  color: string;
  map?: string;
  roughness: number;
  metalness: number;
  /** Layout thickness — always 20 mm so mixing studios keeps wall-cabinet heights. */
  thickness: number;
  /** Real product thickness (mm), for labels only. */
  nominalThickness?: number;
};

export const COUNTERTOPS: Record<CountertopId, Countertop> = {
${countertops.map(emitCt).join(",\n")},
};

export const countertopsForStudio = (studio: StudioId) =>
  Object.values(COUNTERTOPS).filter((c) => c.studio === studio);

/** Backsplash / backwall uses the same decor set. */
export type BacksplashId = CountertopId;
export const BACKSPLASHES = COUNTERTOPS;
`;

fs.writeFileSync(path.join(root, "src/catalog/finishes.ts"), finishesTs);
fs.writeFileSync(path.join(root, "src/catalog/countertops.ts"), ctTs);
console.log(
  "cabinets",
  cabinets.length,
  "countertops",
  countertops.length,
  "ikea doors",
  ikea.cabinets.length,
  "ikea worktops",
  ikea.countertops.length,
);
