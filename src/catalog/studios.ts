import { FEATURES } from "../features";

export type StudioId = "oresi" | "ikea";

export type StudioFamily = {
  id: string;
  label: string;
};

/** Catalog ids — typed as FinishId / CountertopId at the call site. */
export type StudioDefaults = {
  finish: string;
  wallFinish: string;
  countertop: string;
  sink: string;
};

export type StudioDef = {
  id: StudioId;
  label: string;
  families: StudioFamily[];
  defaults: StudioDefaults;
};

/** Studios shown in the UI — IKEA gated by FEATURES.ikeaStudio. */
export const STUDIO_IDS: StudioId[] = FEATURES.ikeaStudio
  ? ["oresi", "ikea"]
  : ["oresi"];

export const STUDIOS: Record<StudioId, StudioDef> = {
  oresi: {
    id: "oresi",
    label: "Oresi",
    families: [
      { id: "collection", label: "Collection" },
      { id: "dolti", label: "Dolti" },
    ],
    defaults: {
      finish: "dolti-logiq",
      wallFinish: "dc-silk-touch-light-grey",
      countertop: "cl-chromix-stribrny",
      sink: "sink-single",
    },
  },
  ikea: {
    id: "ikea",
    label: "Ikea",
    families: [
      { id: "voxtorp", label: "Voxtorp" },
      { id: "havstorp", label: "Havstorp" },
      { id: "nickebo", label: "Nickebo" },
      { id: "veddinge", label: "Veddinge" },
      { id: "vallstena", label: "Vallstena" },
      { id: "ringhult", label: "Ringhult" },
      { id: "enkoping", label: "Enköping" },
      { id: "askersund", label: "Askersund" },
      { id: "sinarp", label: "Sinarp" },
      { id: "stensund", label: "Stensund" },
      { id: "bodbyn", label: "Bodbyn" },
      { id: "lerhyttan", label: "Lerhyttan" },
      { id: "upplov", label: "Upplöv" },
      { id: "kallarp", label: "Kallarp" },
      { id: "aspudden", label: "Aspudden" },
      { id: "forsbacka", label: "Forsbacka" },
    ],
    defaults: {
      finish: "ikea-voxtorp-matt-white",
      wallFinish: "ikea-voxtorp-matt-white",
      countertop: "ikea-ekbacken-light-grey-concrete",
      sink: "ikea-hillesjon-56",
    },
  },
};

export const asStudioId = (id: unknown): StudioId =>
  id === "ikea" && FEATURES.ikeaStudio ? "ikea" : "oresi";

export const isStudioEnabled = (id: StudioId): boolean =>
  STUDIO_IDS.includes(id);
