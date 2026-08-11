/** Oresi compact-laminate worktops (2 cm) — https://oresi.cz/vzorniky/ */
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
  "cl-chromix-stribrny";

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
  "cl-mramor-azzano": {
    id: "cl-mramor-azzano",
    label: "Mramor azzano",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-mramor-azzano.png",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-mramor-cerno-zlaty": {
    id: "cl-mramor-cerno-zlaty",
    label: "Mramor černo-zlatý",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-mramor-cerno-zlaty.png",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-keramika-italia": {
    id: "cl-keramika-italia",
    label: "Keramika Italia",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-keramika-italia.webp",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-chromix-bily": {
    id: "cl-chromix-bily",
    label: "Chromix bílý",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-chromix-bily.webp",
    roughness: 0.35,
    metalness: 0.15,
    thickness: 20,
  },
  "cl-titanit-sea-sand": {
    id: "cl-titanit-sea-sand",
    label: "Titanit sea sand",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-titanit-sea-sand.webp",
    roughness: 0.45,
    metalness: 0.15,
    thickness: 20,
  },
  "cl-titanit-grey-look": {
    id: "cl-titanit-grey-look",
    label: "Titanit grey look",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-titanit-grey-look.png",
    roughness: 0.45,
    metalness: 0.15,
    thickness: 20,
  },
  "cl-jasan-dark-exclusive": {
    id: "cl-jasan-dark-exclusive",
    label: "Jasan dark exclusive",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-jasan-dark-exclusive.webp",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-dreamy": {
    id: "cl-dreamy",
    label: "Dreamy",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-dreamy.webp",
    roughness: 0.45,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-granit-dark-nature": {
    id: "cl-granit-dark-nature",
    label: "Granit dark nature",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-granit-dark-nature.webp",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-patina-natural": {
    id: "cl-patina-natural",
    label: "Patina natural",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-patina-natural.png",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-black-rock": {
    id: "cl-black-rock",
    label: "Black rock",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-black-rock.png",
    roughness: 0.45,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-orech-dark-tobacco": {
    id: "cl-orech-dark-tobacco",
    label: "Ořech dark tobacco",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-orech-dark-tobacco.png",
    roughness: 0.45,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-dub-true-nature": {
    id: "cl-dub-true-nature",
    label: "Dub true nature",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-dub-true-nature.png",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-dub-true-tobacco": {
    id: "cl-dub-true-tobacco",
    label: "Dub true tobacco",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-dub-true-tobacco.png",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-dub-strong-way": {
    id: "cl-dub-strong-way",
    label: "Dub strong way",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-dub-strong-way.png",
    roughness: 0.55,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-beton-true-natural": {
    id: "cl-beton-true-natural",
    label: "Beton true natural",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-beton-true-natural.webp",
    roughness: 0.45,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-beton-tmavy": {
    id: "cl-beton-tmavy",
    label: "Beton tmavý",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-beton-tmavy.webp",
    roughness: 0.45,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-keramika-antracit": {
    id: "cl-keramika-antracit",
    label: "Keramika antracit",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-keramika-antracit.webp",
    roughness: 0.35,
    metalness: 0.02,
    thickness: 20,
  },
  "cl-chromix-stribrny": {
    id: "cl-chromix-stribrny",
    label: "Chromix stříbrný",
    color: "#ffffff",
    map: "/textures/oresi/countertops/cl-chromix-stribrny.png",
    roughness: 0.35,
    metalness: 0.15,
    thickness: 20,
  },
};

/** Backsplash / backwall uses the same compact-laminate decor set. */
export type BacksplashId = CountertopId;
export const BACKSPLASHES = COUNTERTOPS;
