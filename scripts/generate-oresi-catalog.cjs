const fs = require("fs");

const m = JSON.parse(fs.readFileSync("scripts/oresi-manifest.json", "utf8"));
const cab = m.cabinets;
const ct = m.countertops;

const finishIds = cab.map((c) => JSON.stringify(c.id)).join(" |\n  ");
const finishesBody = cab
  .map(
    (c) => `  ${JSON.stringify(c.id)}: {
    id: ${JSON.stringify(c.id)},
    label: ${JSON.stringify(c.label)},
    kind: ${JSON.stringify(c.kind)},
    color: ${JSON.stringify(c.color)},
    map: ${JSON.stringify(c.map)},
    roughness: ${c.roughness},
    clearcoat: ${c.clearcoat},
    clearcoatRoughness: ${c.clearcoatRoughness},
  }`,
  )
  .join(",\n");

const finishesTs = `/** Oresi Dolti / Dolti Collection cabinet decors — https://oresi.cz/vzorniky/ */
export type FinishId =
  | ${finishIds};

export type FinishKind = "dolti" | "collection";

export type Finish = {
  id: FinishId;
  label: string;
  kind: FinishKind;
  color: string;
  /** Albedo map under /public */
  map?: string;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
};

export const FINISHES: Record<FinishId, Finish> = {
${finishesBody},
};

export const DOLTI_FINISHES = Object.values(FINISHES).filter((f) => f.kind === "dolti");
export const COLLECTION_FINISHES = Object.values(FINISHES).filter(
  (f) => f.kind === "collection",
);
`;

const ctIds = ct.map((c) => JSON.stringify(c.id)).join(" |\n  ");
const ctBody = ct
  .map(
    (c) => `  ${JSON.stringify(c.id)}: {
    id: ${JSON.stringify(c.id)},
    label: ${JSON.stringify(c.label)},
    color: ${JSON.stringify(c.color)},
    map: ${JSON.stringify(c.map)},
    roughness: ${c.roughness},
    metalness: ${c.metalness},
    thickness: 20,
  }`,
  )
  .join(",\n");

const ctTs = `/** Oresi compact-laminate worktops (2 cm) — https://oresi.cz/vzorniky/ */
export type CountertopId =
  | ${ctIds};

export type Countertop = {
  id: CountertopId;
  label: string;
  color: string;
  map?: string;
  roughness: number;
  metalness: number;
  /** Always 20 mm compact laminate */
  thickness: number;
};

export const COUNTERTOPS: Record<CountertopId, Countertop> = {
${ctBody},
};

/** Backsplash / backwall uses the same compact-laminate decor set. */
export type BacksplashId = CountertopId;
export const BACKSPLASHES = COUNTERTOPS;
`;

fs.writeFileSync("src/catalog/finishes.ts", finishesTs);
fs.writeFileSync("src/catalog/countertops.ts", ctTs);
console.log("cabinets", cab.length, "countertops", ct.length);
console.log(
  "defaults",
  cab.find((c) => /ivory|bily|chocolate/i.test(c.id))?.id,
  ct.find((c) => /chromix-bily/i.test(c.id))?.id,
);
