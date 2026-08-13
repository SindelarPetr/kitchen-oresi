/** Worktops — Oresi compact laminate + IKEA EKBACKEN / SÄLJAN / KARLBY etc. */
import type { StudioId } from "./studios";

export type CountertopId =
  | "cl-mramor-azzano" |
  "cl-mramor-cerno-zlaty" |
  "cl-keramika-italia" |
  "cl-chromix-bily" |
  "cl-titanit-sea-sand" |
  "cl-titanit-grey-look" |
  "cl-jasan-dark-exclusive" |
  "cl-dreamy" |
  "cl-granit-dark-nature" |
  "cl-patina-natural" |
  "cl-black-rock" |
  "cl-orech-dark-tobacco" |
  "cl-dub-true-nature" |
  "cl-dub-true-tobacco" |
  "cl-dub-strong-way" |
  "cl-beton-true-natural" |
  "cl-beton-tmavy" |
  "cl-keramika-antracit" |
  "cl-chromix-stribrny" |
  "ikea-ekbacken-ash" |
  "ikea-ekbacken-light-oak" |
  "ikea-ekbacken-light-ash" |
  "ikea-ekbacken-grey-beige-stone" |
  "ikea-ekbacken-brown-walnut" |
  "ikea-ekbacken-white-marble" |
  "ikea-ekbacken-black" |
  "ikea-ekbacken-light-grey-concrete" |
  "ikea-ekbacken-plywood" |
  "ikea-ekbacken-terracotta" |
  "ikea-ekbacken-grey-terrazzo" |
  "ikea-ekbacken-white-high-gloss" |
  "ikea-saljan-oak" |
  "ikea-saljan-white-light-grey-stone" |
  "ikea-saljan-dark-grey-stone" |
  "ikea-saljan-aluminium" |
  "ikea-karlby-oak" |
  "ikea-karlby-walnut" |
  "ikea-holmared-bamboo" |
  "ikea-pinnarp-walnut" |
  "ikea-jarstorp-white";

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
  "cl-mramor-azzano": {
    id: "cl-mramor-azzano",
    label: "Mramor azzano",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-mramor-azzano.png",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-mramor-cerno-zlaty": {
    id: "cl-mramor-cerno-zlaty",
    label: "Mramor černo-zlatý",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-mramor-cerno-zlaty.png",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-keramika-italia": {
    id: "cl-keramika-italia",
    label: "Keramika Italia",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-keramika-italia.webp",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-chromix-bily": {
    id: "cl-chromix-bily",
    label: "Chromix bílý",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-chromix-bily.webp",
    roughness: 0.35,
    metalness: 0.15,
    thickness: 20,
  },
  "cl-titanit-sea-sand": {
    id: "cl-titanit-sea-sand",
    label: "Titanit sea sand",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-titanit-sea-sand.webp",
    roughness: 0.45,
    metalness: 0.15,
    thickness: 20,
  },
  "cl-titanit-grey-look": {
    id: "cl-titanit-grey-look",
    label: "Titanit grey look",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-titanit-grey-look.png",
    roughness: 0.45,
    metalness: 0.15,
    thickness: 20,
  },
  "cl-jasan-dark-exclusive": {
    id: "cl-jasan-dark-exclusive",
    label: "Jasan dark exclusive",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-jasan-dark-exclusive.webp",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-dreamy": {
    id: "cl-dreamy",
    label: "Dreamy",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-dreamy.webp",
    roughness: 0.45,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-granit-dark-nature": {
    id: "cl-granit-dark-nature",
    label: "Granit dark nature",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-granit-dark-nature.webp",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-patina-natural": {
    id: "cl-patina-natural",
    label: "Patina natural",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-patina-natural.png",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-black-rock": {
    id: "cl-black-rock",
    label: "Black rock",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-black-rock.png",
    roughness: 0.45,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-orech-dark-tobacco": {
    id: "cl-orech-dark-tobacco",
    label: "Ořech dark tobacco",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-orech-dark-tobacco.png",
    roughness: 0.45,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-dub-true-nature": {
    id: "cl-dub-true-nature",
    label: "Dub true nature",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-dub-true-nature.png",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-dub-true-tobacco": {
    id: "cl-dub-true-tobacco",
    label: "Dub true tobacco",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-dub-true-tobacco.png",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-dub-strong-way": {
    id: "cl-dub-strong-way",
    label: "Dub strong way",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-dub-strong-way.png",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-beton-true-natural": {
    id: "cl-beton-true-natural",
    label: "Beton true natural",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-beton-true-natural.webp",
    roughness: 0.45,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-beton-tmavy": {
    id: "cl-beton-tmavy",
    label: "Beton tmavý",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-beton-tmavy.webp",
    roughness: 0.45,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-keramika-antracit": {
    id: "cl-keramika-antracit",
    label: "Keramika antracit",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-keramika-antracit.webp",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-chromix-stribrny": {
    id: "cl-chromix-stribrny",
    label: "Chromix stříbrný",
    studio: "oresi",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-chromix-stribrny.png",
    roughness: 0.35,
    metalness: 0.15,
    thickness: 20,
  },
  "ikea-ekbacken-ash": {
    id: "ikea-ekbacken-ash",
    label: "EKBACKEN ash effect",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-ekbacken-ash.jpg",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-ekbacken-light-oak": {
    id: "ikea-ekbacken-light-oak",
    label: "EKBACKEN light oak effect",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-ekbacken-light-oak.jpg",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-ekbacken-light-ash": {
    id: "ikea-ekbacken-light-ash",
    label: "EKBACKEN light ash effect",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-ekbacken-light-ash.jpg",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-ekbacken-grey-beige-stone": {
    id: "ikea-ekbacken-grey-beige-stone",
    label: "EKBACKEN grey-beige stone",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-ekbacken-grey-beige-stone.jpg",
    roughness: 0.4,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-ekbacken-brown-walnut": {
    id: "ikea-ekbacken-brown-walnut",
    label: "EKBACKEN brown walnut effect",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-ekbacken-brown-walnut.jpg",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-ekbacken-white-marble": {
    id: "ikea-ekbacken-white-marble",
    label: "EKBACKEN white marble effect",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-ekbacken-white-marble.jpg",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-ekbacken-black": {
    id: "ikea-ekbacken-black",
    label: "EKBACKEN black",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-ekbacken-black.jpg",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-ekbacken-light-grey-concrete": {
    id: "ikea-ekbacken-light-grey-concrete",
    label: "EKBACKEN light grey concrete",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-ekbacken-light-grey-concrete.jpg",
    roughness: 0.45,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-ekbacken-plywood": {
    id: "ikea-ekbacken-plywood",
    label: "EKBACKEN plywood effect",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-ekbacken-plywood.jpg",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-ekbacken-terracotta": {
    id: "ikea-ekbacken-terracotta",
    label: "EKBACKEN terracotta effect",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-ekbacken-terracotta.jpg",
    roughness: 0.4,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-ekbacken-grey-terrazzo": {
    id: "ikea-ekbacken-grey-terrazzo",
    label: "EKBACKEN grey terrazzo",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-ekbacken-grey-terrazzo.jpg",
    roughness: 0.4,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-ekbacken-white-high-gloss": {
    id: "ikea-ekbacken-white-high-gloss",
    label: "EKBACKEN white high-gloss",
    studio: "ikea",
    color: "#F5F4F0",
    roughness: 0.12,
    metalness: 0.04,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-saljan-oak": {
    id: "ikea-saljan-oak",
    label: "SÄLJAN oak effect",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-saljan-oak.jpg",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 38,
  },
  "ikea-saljan-white-light-grey-stone": {
    id: "ikea-saljan-white-light-grey-stone",
    label: "SÄLJAN white/light grey stone",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-saljan-white-light-grey-stone.jpg",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 38,
  },
  "ikea-saljan-dark-grey-stone": {
    id: "ikea-saljan-dark-grey-stone",
    label: "SÄLJAN dark grey stone",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-saljan-dark-grey-stone.jpg",
    roughness: 0.4,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 38,
  },
  "ikea-saljan-aluminium": {
    id: "ikea-saljan-aluminium",
    label: "SÄLJAN aluminium effect",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-saljan-aluminium.jpg",
    roughness: 0.3,
    metalness: 0.35,
    thickness: 20,
    nominalThickness: 38,
  },
  "ikea-karlby-oak": {
    id: "ikea-karlby-oak",
    label: "KARLBY oak veneer",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-karlby-oak.jpg",
    roughness: 0.5,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 38,
  },
  "ikea-karlby-walnut": {
    id: "ikea-karlby-walnut",
    label: "KARLBY walnut veneer",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-karlby-walnut.jpg",
    roughness: 0.5,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 38,
  },
  "ikea-holmared-bamboo": {
    id: "ikea-holmared-bamboo",
    label: "HOLMARED bamboo veneer",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-holmared-bamboo.jpg",
    roughness: 0.5,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
  "ikea-pinnarp-walnut": {
    id: "ikea-pinnarp-walnut",
    label: "PINNARP walnut veneer",
    studio: "ikea",
    color: "#ffffff",
    map: "/textures/ikea/countertops/ikea-pinnarp-walnut.jpg",
    roughness: 0.5,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 38,
  },
  "ikea-jarstorp-white": {
    id: "ikea-jarstorp-white",
    label: "JÄRSTORP white",
    studio: "ikea",
    color: "#F3F2EE",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
    nominalThickness: 28,
  },
};

export const countertopsForStudio = (studio: StudioId) =>
  Object.values(COUNTERTOPS).filter((c) => c.studio === studio);

/** Backsplash / backwall uses the same decor set. */
export type BacksplashId = CountertopId;
export const BACKSPLASHES = COUNTERTOPS;
