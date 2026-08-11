/** Oresi Dolti / Dolti Collection cabinet decors — https://oresi.cz/vzorniky/ */
export type FinishId =
  | "dolti-afriqa" |
  "dolti-antiqon" |
  "dolti-artiqa" |
  "dolti-caribiq" |
  "dolti-classiq" |
  "dolti-epiqa" |
  "dolti-iqony" |
  "dolti-logiq" |
  "dolti-miqado" |
  "dolti-narviqa" |
  "dolti-piqara" |
  "dolti-piqtory" |
  "dolti-romantiqa" |
  "dolti-tropiqa" |
  "dolti-viqtory" |
  "dc-wood-point-dub-true-nature" |
  "dc-glam-face-hawlit" |
  "dc-big-picture-borovice-provence" |
  "dc-silk-touch-city" |
  "dc-silk-touch-summer-cloud" |
  "dc-free-idea-dub-mara" |
  "dc-silk-touch-light-grey" |
  "dc-silk-touch-dark-ocean" |
  "dc-silk-touch-moss" |
  "dc-steel-art-silver-metal" |
  "dc-silk-touch-sakura" |
  "dc-silk-touch-bonsai" |
  "dc-silk-touch-neapol" |
  "dc-silk-touch-ivory" |
  "dc-tree-talk-dub-strong-way" |
  "dc-tree-talk-borovice-patinovana" |
  "dc-glam-face-jaspis" |
  "dc-wood-point-jedle-kontrast" |
  "dc-wood-hit-cinsky-cisarsky-strom-svetly" |
  "dc-wood-hit-cinsky-cisarsky-strom-tmavy" |
  "dc-wood-hit-dub-padana-belostny" |
  "dc-wood-hit-dub-padana-opalovany" |
  "dc-velvet-star-sedy-supermat" |
  "dc-velvet-star-cerny-supermat" |
  "dc-tree-talk-dub-cortona" |
  "dc-magiq-cappuccino" |
  "dc-steel-art-art-dekor-struktur" |
  "dc-magiq-arctic" |
  "dc-tree-talk-dub-antik" |
  "dc-tree-talk-akat-glamour" |
  "dc-steel-art-art-dekor-relief" |
  "dc-steel-art-art-dekor-corten" |
  "dc-silk-touch-hedvabny-mat-cappuccino" |
  "dc-silk-touch-hedvabny-mat-sedy" |
  "dc-tree-talk-dub-craft-sedy" |
  "dc-chocolate-day-bily-hedvabny-mat" |
  "dc-wood-point-borovice-akcent" |
  "dc-forever-young-vysoky-lesk-lemon" |
  "dc-gray-cat-sedy-lesk" |
  "dc-art-beton-chromix-stribrny" |
  "dc-magiq-magnolie" |
  "dc-forever-young-vysoky-lesk-porto" |
  "dc-fantasy-jilm-expressive" |
  "dc-big-picture-dub-country" |
  "dc-piqtory-lava";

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
  "dolti-afriqa": {
    id: "dolti-afriqa",
    label: "Afriqa",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-afriqa.webp",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-antiqon": {
    id: "dolti-antiqon",
    label: "Antiqon",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-antiqon.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-artiqa": {
    id: "dolti-artiqa",
    label: "Artiqa",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-artiqa.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-caribiq": {
    id: "dolti-caribiq",
    label: "Caribiq",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-caribiq.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-classiq": {
    id: "dolti-classiq",
    label: "Classiq",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-classiq.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-epiqa": {
    id: "dolti-epiqa",
    label: "Epiqa",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-epiqa.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-iqony": {
    id: "dolti-iqony",
    label: "Iqony",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-iqony.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-logiq": {
    id: "dolti-logiq",
    label: "Logiq",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-logiq.webp",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-miqado": {
    id: "dolti-miqado",
    label: "Miqado",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-miqado.webp",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-narviqa": {
    id: "dolti-narviqa",
    label: "Narviqa",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-narviqa.webp",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-piqara": {
    id: "dolti-piqara",
    label: "Piqara",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-piqara.webp",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-piqtory": {
    id: "dolti-piqtory",
    label: "Piqtory",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-piqtory.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-romantiqa": {
    id: "dolti-romantiqa",
    label: "Romantiqa",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-romantiqa.webp",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-tropiqa": {
    id: "dolti-tropiqa",
    label: "Tropiqa",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-tropiqa.webp",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dolti-viqtory": {
    id: "dolti-viqtory",
    label: "Viqtory",
    kind: "dolti",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dolti-viqtory.webp",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-wood-point-dub-true-nature": {
    id: "dc-wood-point-dub-true-nature",
    label: "Wood point – Dub True Nature",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-wood-point-dub-true-nature.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-glam-face-hawlit": {
    id: "dc-glam-face-hawlit",
    label: "Glam face – Hawlit",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-glam-face-hawlit.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-big-picture-borovice-provence": {
    id: "dc-big-picture-borovice-provence",
    label: "Big picture – Borovice Provence",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-big-picture-borovice-provence.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-silk-touch-city": {
    id: "dc-silk-touch-city",
    label: "Silk touch – City",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-silk-touch-city.png",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-silk-touch-summer-cloud": {
    id: "dc-silk-touch-summer-cloud",
    label: "Silk touch – Summer Cloud",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-silk-touch-summer-cloud.png",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-free-idea-dub-mara": {
    id: "dc-free-idea-dub-mara",
    label: "Free idea – Dub Mara",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-free-idea-dub-mara.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-silk-touch-light-grey": {
    id: "dc-silk-touch-light-grey",
    label: "Silk touch – Light Grey",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-silk-touch-light-grey.png",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-silk-touch-dark-ocean": {
    id: "dc-silk-touch-dark-ocean",
    label: "Silk touch – Dark Ocean",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-silk-touch-dark-ocean.png",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-silk-touch-moss": {
    id: "dc-silk-touch-moss",
    label: "Silk touch – Moss",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-silk-touch-moss.png",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-steel-art-silver-metal": {
    id: "dc-steel-art-silver-metal",
    label: "Steel art – Silver Metal",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-steel-art-silver-metal.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-silk-touch-sakura": {
    id: "dc-silk-touch-sakura",
    label: "Silk touch – Sakura",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-silk-touch-sakura.webp",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-silk-touch-bonsai": {
    id: "dc-silk-touch-bonsai",
    label: "Silk touch – Bonsai",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-silk-touch-bonsai.webp",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-silk-touch-neapol": {
    id: "dc-silk-touch-neapol",
    label: "Silk touch – Neapol",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-silk-touch-neapol.webp",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-silk-touch-ivory": {
    id: "dc-silk-touch-ivory",
    label: "Silk touch – Ivory",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-silk-touch-ivory.webp",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-tree-talk-dub-strong-way": {
    id: "dc-tree-talk-dub-strong-way",
    label: "Tree talk – Dub Strong Way",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-tree-talk-dub-strong-way.webp",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-tree-talk-borovice-patinovana": {
    id: "dc-tree-talk-borovice-patinovana",
    label: "Tree talk – Borovice Patinovana",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-tree-talk-borovice-patinovana.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-glam-face-jaspis": {
    id: "dc-glam-face-jaspis",
    label: "Glam face – Jaspis",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-glam-face-jaspis.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-wood-point-jedle-kontrast": {
    id: "dc-wood-point-jedle-kontrast",
    label: "Wood point – Jedle Kontrast",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-wood-point-jedle-kontrast.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-wood-hit-cinsky-cisarsky-strom-svetly": {
    id: "dc-wood-hit-cinsky-cisarsky-strom-svetly",
    label: "Wood hit – Cinsky Cisarsky Strom Svetly",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-wood-hit-cinsky-cisarsky-strom-svetly.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-wood-hit-cinsky-cisarsky-strom-tmavy": {
    id: "dc-wood-hit-cinsky-cisarsky-strom-tmavy",
    label: "Wood hit – Cinsky Cisarsky Strom Tmavy",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-wood-hit-cinsky-cisarsky-strom-tmavy.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-wood-hit-dub-padana-belostny": {
    id: "dc-wood-hit-dub-padana-belostny",
    label: "Wood hit – Dub Padana Belostny",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-wood-hit-dub-padana-belostny.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-wood-hit-dub-padana-opalovany": {
    id: "dc-wood-hit-dub-padana-opalovany",
    label: "Wood hit – Dub Padana Opalovany",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-wood-hit-dub-padana-opalovany.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-velvet-star-sedy-supermat": {
    id: "dc-velvet-star-sedy-supermat",
    label: "Velvet star – Sedy Supermat",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-velvet-star-sedy-supermat.png",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-velvet-star-cerny-supermat": {
    id: "dc-velvet-star-cerny-supermat",
    label: "Velvet star – Cerny Supermat",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-velvet-star-cerny-supermat.png",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-tree-talk-dub-cortona": {
    id: "dc-tree-talk-dub-cortona",
    label: "Tree talk – Dub Cortona",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-tree-talk-dub-cortona.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-magiq-cappuccino": {
    id: "dc-magiq-cappuccino",
    label: "Magiq Cappuccino",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-magiq-cappuccino.png",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-steel-art-art-dekor-struktur": {
    id: "dc-steel-art-art-dekor-struktur",
    label: "Steel art – Art Dekor Struktur",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-steel-art-art-dekor-struktur.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-magiq-arctic": {
    id: "dc-magiq-arctic",
    label: "Magiq Arctic",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-magiq-arctic.png",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-tree-talk-dub-antik": {
    id: "dc-tree-talk-dub-antik",
    label: "Tree talk – Dub Antik",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-tree-talk-dub-antik.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-tree-talk-akat-glamour": {
    id: "dc-tree-talk-akat-glamour",
    label: "Tree talk – Akat Glamour",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-tree-talk-akat-glamour.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-steel-art-art-dekor-relief": {
    id: "dc-steel-art-art-dekor-relief",
    label: "Steel art – Art Dekor Relief",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-steel-art-art-dekor-relief.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-steel-art-art-dekor-corten": {
    id: "dc-steel-art-art-dekor-corten",
    label: "Steel art – Art Dekor Corten",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-steel-art-art-dekor-corten.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-silk-touch-hedvabny-mat-cappuccino": {
    id: "dc-silk-touch-hedvabny-mat-cappuccino",
    label: "Silk touch – Hedvabny Mat Cappuccino",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-silk-touch-hedvabny-mat-cappuccino.webp",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-silk-touch-hedvabny-mat-sedy": {
    id: "dc-silk-touch-hedvabny-mat-sedy",
    label: "Silk touch – Hedvabny Mat Sedy",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-silk-touch-hedvabny-mat-sedy.webp",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-tree-talk-dub-craft-sedy": {
    id: "dc-tree-talk-dub-craft-sedy",
    label: "Tree talk – Dub Craft Sedy",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-tree-talk-dub-craft-sedy.webp",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-chocolate-day-bily-hedvabny-mat": {
    id: "dc-chocolate-day-bily-hedvabny-mat",
    label: "Chocolate day – Bily Hedvabny Mat",
    kind: "collection",
    // Swatch photo is a routed frame door, so it would bake a fake panel into
    // every front — this decor is a plain white, rendered from colour instead.
    color: "#f3f3f1",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-wood-point-borovice-akcent": {
    id: "dc-wood-point-borovice-akcent",
    label: "Wood point – Borovice Akcent",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-wood-point-borovice-akcent.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-forever-young-vysoky-lesk-lemon": {
    id: "dc-forever-young-vysoky-lesk-lemon",
    label: "Forever young – Vysoky Lesk Lemon",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-forever-young-vysoky-lesk-lemon.png",
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  },
  "dc-gray-cat-sedy-lesk": {
    id: "dc-gray-cat-sedy-lesk",
    label: "Gray cat – Sedy Lesk",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-gray-cat-sedy-lesk.webp",
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  },
  "dc-art-beton-chromix-stribrny": {
    id: "dc-art-beton-chromix-stribrny",
    label: "Art beton – Chromix Stribrny",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-art-beton-chromix-stribrny.webp",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-magiq-magnolie": {
    id: "dc-magiq-magnolie",
    label: "Magiq Magnolie",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-magiq-magnolie.png",
    roughness: 0.72,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-forever-young-vysoky-lesk-porto": {
    id: "dc-forever-young-vysoky-lesk-porto",
    label: "Forever young – Vysoky Lesk Porto",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-forever-young-vysoky-lesk-porto.png",
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  },
  "dc-fantasy-jilm-expressive": {
    id: "dc-fantasy-jilm-expressive",
    label: "Fantasy – Jilm Expressive",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-fantasy-jilm-expressive.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-big-picture-dub-country": {
    id: "dc-big-picture-dub-country",
    label: "Big picture – Dub Country",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-big-picture-dub-country.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
  "dc-piqtory-lava": {
    id: "dc-piqtory-lava",
    label: "Piqtory Lava",
    kind: "collection",
    color: "#ffffff",
    map: "/textures/oresi/cabinets/dc-piqtory-lava.png",
    roughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 1,
  },
};

export const DOLTI_FINISHES = Object.values(FINISHES).filter((f) => f.kind === "dolti");
export const COLLECTION_FINISHES = Object.values(FINISHES).filter(
  (f) => f.kind === "collection",
);
