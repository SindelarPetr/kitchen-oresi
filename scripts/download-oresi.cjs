const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");

const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const labelFromCollectionFile = (url, fallback) => {
  const base = path.basename(url).replace(/\.(png|webp|jpg|jpeg)$/i, "");
  const m = base.match(/DoltiCollection_(.+?)_\d+$/i);
  if (!m) return fallback;
  const pretty = m[1]
    .split("-")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ")
    .replace(/^Silk Touch /i, "Silk touch – ")
    .replace(/^Tree Talk /i, "Tree talk – ")
    .replace(/^Wood Point /i, "Wood point – ")
    .replace(/^Wood Hit /i, "Wood hit – ")
    .replace(/^Glam Face /i, "Glam face – ")
    .replace(/^Steel Art /i, "Steel art – ")
    .replace(/^Velvet Star /i, "Velvet star – ")
    .replace(/^Forever Young /i, "Forever young – ")
    .replace(/^Big Picture /i, "Big picture – ")
    .replace(/^Free Idea /i, "Free idea – ")
    .replace(/^Chocolate Day /i, "Chocolate day – ")
    .replace(/^Gray Cat /i, "Gray cat – ")
    .replace(/^Art Beton /i, "Art beton – ")
    .replace(/^Fantasy /i, "Fantasy – ");
  return pretty;
};

const dolti = [
  ["Afriqa", "https://oresi.cz/soubory/AFRIQA_Dolti_Oresi_15.webp"],
  ["Antiqon", "https://oresi.cz/soubory/ANTIQON_Dolti_Oresi_14.png"],
  ["Artiqa", "https://oresi.cz/soubory/ARTIQA_Dolti_Oresi_01.png"],
  ["Caribiq", "https://oresi.cz/soubory/CARIBIQ_Dolti_Oresi_13.png"],
  ["Classiq", "https://oresi.cz/soubory/CLASSIQ_Dolti_Oresi_12.png"],
  ["Epiqa", "https://oresi.cz/soubory/EPIQA_Dolti_Oresi_11.png"],
  ["Iqony", "https://oresi.cz/soubory/IQONY_Dolti_Oresi_10.png"],
  ["Logiq", "https://oresi.cz/soubory/LOGIQ_Dolti_Oresi_09.webp"],
  ["Miqado", "https://oresi.cz/soubory/MIQADO_Dolti_Oresi_08.webp"],
  ["Narviqa", "https://oresi.cz/soubory/NARVIQA_Dolti_Oresi_07.webp"],
  ["Piqara", "https://oresi.cz/soubory/PIQARA_Dolti_Oresi_06.webp"],
  ["Piqtory", "https://oresi.cz/soubory/PIQTORY_Dolti_Oresi_05.png"],
  ["Romantiqa", "https://oresi.cz/soubory/ROMANTIQA_Dolti_Oresi_04.webp"],
  ["Tropiqa", "https://oresi.cz/soubory/TROPIQA_Dolti_Oresi_03.webp"],
  ["Viqtory", "https://oresi.cz/soubory/VIQTORY_Dolti_Oresi_02.webp"],
];

const collection = [
  ["Wood point", "https://oresi.cz/soubory/Oresi_DoltiCollection_WOOD-POINT-DUB-TRUE-NATURE_46.png"],
  ["Glam face – hawlit", "https://oresi.cz/soubory/Oresi_DoltiCollection_GLAM-FACE-HAWLIT_01.png"],
  ["Big picture", "https://oresi.cz/soubory/Oresi_DoltiCollection_BIG-PICTURE-BOROVICE-PROVENCE_02.png"],
  ["Silk touch – city", "https://oresi.cz/soubory/Oresi_DoltiCollection_SILK-TOUCH-CITY_03.png"],
  ["Silk touch", "https://oresi.cz/soubory/Oresi_DoltiCollection_SILK-TOUCH-SUMMER-CLOUD_04.png"],
  ["Free idea – dub mara", "https://oresi.cz/soubory/Oresi_DoltiCollection_FREE-IDEA-DUB-MARA_05.png"],
  ["Silk touch", "https://oresi.cz/soubory/Oresi_DoltiCollection_SILK-TOUCH-LIGHT-GREY_06.png"],
  ["Silk touch", "https://oresi.cz/soubory/Oresi_DoltiCollection_SILK-TOUCH-DARK-OCEAN_07.png"],
  ["Silk touch – moss", "https://oresi.cz/soubory/Oresi_DoltiCollection_SILK-TOUCH-MOSS_08.png"],
  ["Steel art", "https://oresi.cz/soubory/Oresi_DoltiCollection_STEEL-ART-SILVER-METAL_09.png"],
  ["Silk touch – sakura", "https://oresi.cz/soubory/Oresi_DoltiCollection_SILK-TOUCH-SAKURA_10.webp"],
  ["Silk touch – bonsai", "https://oresi.cz/soubory/Oresi_DoltiCollection_SILK-TOUCH-BONSAI_11.webp"],
  ["Silk touch – neapol", "https://oresi.cz/soubory/Oresi_DoltiCollection_SILK-TOUCH-NEAPOL_12.webp"],
  ["Silk touch – ivory", "https://oresi.cz/soubory/Oresi_DoltiCollection_SILK-TOUCH-IVORY_13.webp"],
  ["Tree talk", "https://oresi.cz/soubory/Oresi_DoltiCollection_TREE-TALK-DUB-STRONG-WAY_14.webp"],
  ["Tree talk", "https://oresi.cz/soubory/Oresi_DoltiCollection_TREE-TALK-BOROVICE-PATINOVANA_15.png"],
  ["Glam face – jaspis", "https://oresi.cz/soubory/Oresi_DoltiCollection_GLAM-FACE-JASPIS_17.png"],
  ["Wood point – jedle", "https://oresi.cz/soubory/Oresi_DoltiCollection_WOOD-POINT-JEDLE-KONTRAST_18.png"],
  ["Wood hit", "https://oresi.cz/soubory/Oresi_DoltiCollection_WOOD-HIT-CINSKY-CISARSKY-STROM-SVETLY_19.png"],
  ["Wood hit", "https://oresi.cz/soubory/Oresi_DoltiCollection_WOOD-HIT-CINSKY-CISARSKY-STROM-TMAVY_20.png"],
  ["Wood hit", "https://oresi.cz/soubory/Oresi_DoltiCollection_WOOD-HIT-DUB-PADANA-BELOSTNY_21.png"],
  ["Wood hit", "https://oresi.cz/soubory/Oresi_DoltiCollection_WOOD-HIT-DUB-PADANA-OPALOVANY_22.png"],
  ["Velvet star", "https://oresi.cz/soubory/Oresi_DoltiCollection_VELVET-STAR-SEDY-SUPERMAT_23.png"],
  ["Velvet star", "https://oresi.cz/soubory/Oresi_DoltiCollection_VELVET-STAR-CERNY-SUPERMAT_24.png"],
  ["Tree talk", "https://oresi.cz/soubory/Oresi_DoltiCollection_TREE-TALK-DUB-CORTONA_25.png"],
  ["Magiq", "https://oresi.cz/soubory/Oresi_DoltiCollection_MAGIQ-CAPPUCCINO_26.png"],
  ["Steel art – art dekor", "https://oresi.cz/soubory/Oresi_DoltiCollection_STEEL-ART-ART-DEKOR-STRUKTUR_27.png"],
  ["Magiq", "https://oresi.cz/soubory/Oresi_DoltiCollection_MAGIQ-ARCTIC_28.png"],
  ["Tree talk – anitk", "https://oresi.cz/soubory/Oresi_DoltiCollection_TREE-TALK-DUB-ANTIK_29.png"],
  ["Tree talk – akát", "https://oresi.cz/soubory/Oresi_DoltiCollection_TREE-TALK-AKAT-GLAMOUR_30.png"],
  ["Steel art", "https://oresi.cz/soubory/Oresi_DoltiCollection_STEEL-ART-ART-DEKOR-RELIEF_31.png"],
  ["Steel art", "https://oresi.cz/soubory/Oresi_DoltiCollection_STEEL-ART-ART-DEKOR-CORTEN_32.png"],
  ["Silk touch", "https://oresi.cz/soubory/Oresi_DoltiCollection_SILK-TOUCH-HEDVABNY-MAT-CAPPUCCINO_33.webp"],
  ["Silk touch", "https://oresi.cz/soubory/Oresi_DoltiCollection_SILK-TOUCH-HEDVABNY-MAT-SEDY_34.webp"],
  ["Tree talk", "https://oresi.cz/soubory/Oresi_DoltiCollection_TREE-TALK-DUB-CRAFT-SEDY_35.webp"],
  ["Chocolate day", "https://oresi.cz/soubory/Oresi_DoltiCollection_CHOCOLATE-DAY-BILY-HEDVABNY-MAT_36.png"],
  ["Wood point", "https://oresi.cz/soubory/Oresi_DoltiCollection_WOOD-POINT-BOROVICE-AKCENT_37.png"],
  ["Forever young", "https://oresi.cz/soubory/Oresi_DoltiCollection_FOREVER-YOUNG-VYSOKY-LESK-LEMON_38.png"],
  ["Gray cat – šedý lesk", "https://oresi.cz/soubory/Oresi_DoltiCollection_GRAY-CAT-SEDY-LESK_39.webp"],
  ["Art beton", "https://oresi.cz/soubory/Oresi_DoltiCollection_ART-BETON-CHROMIX-STRIBRNY_40.webp"],
  ["Magiq", "https://oresi.cz/soubory/Oresi_DoltiCollection_MAGIQ-MAGNOLIE_41.png"],
  ["Forever young", "https://oresi.cz/soubory/Oresi_DoltiCollection_FOREVER-YOUNG-VYSOKY-LESK-PORTO_42.png"],
  ["Fantasy – jilm", "https://oresi.cz/soubory/Oresi_DoltiCollection_FANTASY-JILM-EXPRESSIVE_43.png"],
  ["Big picture", "https://oresi.cz/soubory/Oresi_DoltiCollection_BIG-PICTURE-DUB-COUNTRY_44.png"],
  ["Piqtory", "https://oresi.cz/soubory/Oresi_DoltiCollection_PIQTORY-LAVA_45.png"],
];

const countertops = [
  ["Mramor azzano", "https://oresi.cz/soubory/Pracovni-deska-Oresi-MRAMOR-AZZANO-2.png"],
  ["Mramor černo-zlatý", "https://oresi.cz/soubory/Pracovni-deska-Oresi-MRAMOR-CERNO-ZLATY-2.png"],
  ["Keramika Italia", "https://oresi.cz/soubory/Pracovni-deska-Oresi-KERAMIKA-ITALIA-BEZOVA-velke-dekory-17.webp"],
  ["Chromix bílý", "https://oresi.cz/soubory/Pracovni-deska-Oresi-CHROMIX-BILY-velke-dekory-16.webp"],
  ["Titanit sea sand", "https://oresi.cz/soubory/Pracovni-deska-Oresi-TITANIT-SEA-SAND-velke-dekory-15.webp"],
  ["Titanit grey look", "https://oresi.cz/soubory/Pracovni-deska-Oresi-TITANIT-GREY-LOOK-velke-dekory-14.png"],
  ["Jasan dark exclusive", "https://oresi.cz/soubory/Pracovni-deska-Oresi-JASAN-DARK-EXCLUSIVE-velke-dekory-13.webp"],
  ["Dreamy", "https://oresi.cz/soubory/Pracovni-deska-Oresi-DREAMY-velke-dekory-12.webp"],
  ["Granit dark nature", "https://oresi.cz/soubory/Pracovni-deska-Oresi-GRANIT-DARK-NATURE-velke-dekory-11.webp"],
  ["Patina natural", "https://oresi.cz/soubory/Pracovni-deska-Oresi-PATINA-NATURAL-velke-dekory-10.png"],
  ["Black rock", "https://oresi.cz/soubory/Pracovni-deska-Oresi-BLACK-ROCK-velke-dekory-09.png"],
  ["Ořech dark tobacco", "https://oresi.cz/soubory/Pracovni-deska-Oresi-ORECH-DARK-TOBACCO-velke-dekory-08.png"],
  ["Dub true nature", "https://oresi.cz/soubory/Pracovni-deska-Oresi-DUB-TRUE-NATURE-velke-dekory-07.png"],
  ["Dub true tobacco", "https://oresi.cz/soubory/Pracovni-deska-Oresi-DUB-TRUE-TOBACCO-velke-dekory-06.png"],
  ["Dub strong way", "https://oresi.cz/soubory/Pracovni-deska-Oresi-DUB-STRONG-WAY-velke-dekory-05.png"],
  ["Beton true natural", "https://oresi.cz/soubory/Pracovni-deska-Oresi-BETON-TRUE-NATURAL-velke-dekory-04.webp"],
  ["Beton tmavý", "https://oresi.cz/soubory/Pracovni-deska-Oresi-BETON-TMAVY-velke-dekory-03.webp"],
  ["Keramika antracit", "https://oresi.cz/soubory/Pracovni-deska-Oresi-KERAMIKA-ANTRACITOVA-velke-dekory-02.webp"],
  ["Chromix stříbrný", "https://oresi.cz/soubory/Pracovni-deska-Oresi-CHROMIX-STRIBRNY-velke-dekory-01.png"],
];

const download = (url, dest) =>
  new Promise((resolve, reject) => {
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) return resolve("skip");
    const file = fs.createWriteStream(dest);
    const lib = url.startsWith("https") ? https : http;
    const req = lib.get(url, { headers: { "User-Agent": "KitchenPlanner/1.0" } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        file.close();
        fs.unlinkSync(dest);
        return download(res.headers.location, dest).then(resolve, reject);
      }
      if (res.statusCode !== 200) {
        file.close();
        fs.unlinkSync(dest);
        return reject(new Error(`${res.statusCode} ${url}`));
      }
      res.pipe(file);
      file.on("finish", () => file.close(() => resolve("ok")));
    });
    req.on("error", (e) => {
      try { fs.unlinkSync(dest); } catch {}
      reject(e);
    });
  });

const root = process.cwd();
const cabDir = path.join(root, "public/textures/oresi/cabinets");
const ctDir = path.join(root, "public/textures/oresi/countertops");

const buildCabinet = (kind, label, url) => {
  const nice = kind === "collection" ? labelFromCollectionFile(url, label) : label;
  const id = `${kind === "dolti" ? "dolti" : "dc"}-${slug(nice)}`;
  const ext = path.extname(url).toLowerCase() || ".png";
  const file = `${id}${ext}`;
  return {
    id,
    label: nice,
    kind,
    map: `/textures/oresi/cabinets/${file}`,
    source: url,
    file,
    roughness: /lesk|forever-young|gray-cat/i.test(nice) ? 0.12 : /velvet|silk|chocolate|magiq/i.test(nice) ? 0.72 : 0.45,
    clearcoat: /lesk|forever-young|gray-cat/i.test(nice) ? 1 : 0,
    clearcoatRoughness: /lesk|forever-young|gray-cat/i.test(nice) ? 0.05 : 1,
    color: "#ffffff",
  };
};

const buildCt = (label, url) => {
  const id = `cl-${slug(label)}`;
  const ext = path.extname(url).toLowerCase() || ".png";
  const file = `${id}${ext}`;
  return {
    id,
    label,
    map: `/textures/oresi/countertops/${file}`,
    source: url,
    file,
    thickness: 20,
    roughness: /chromix|mramor|granit|keramik/i.test(label) ? 0.35 : /dub|orech|jasan|patina/i.test(label) ? 0.55 : 0.45,
    metalness: /chromix|steel|titanit/i.test(label) ? 0.15 : 0.02,
    color: "#ffffff",
  };
};

(async () => {
  const cabinets = [
    ...dolti.map(([l, u]) => buildCabinet("dolti", l, u)),
    ...collection.map(([l, u]) => buildCabinet("collection", l, u)),
  ];
  // ensure unique ids
  const seen = new Map();
  for (const c of cabinets) {
    if (seen.has(c.id)) {
      let i = 2;
      while (seen.has(`${c.id}-${i}`)) i++;
      c.id = `${c.id}-${i}`;
      const ext = path.extname(c.file);
      c.file = `${c.id}${ext}`;
      c.map = `/textures/oresi/cabinets/${c.file}`;
    }
    seen.set(c.id, true);
  }

  const cts = countertops.map(([l, u]) => buildCt(l, u));

  console.log(`Downloading ${cabinets.length} cabinets + ${cts.length} countertops...`);
  let ok = 0, fail = 0;
  for (const c of cabinets) {
    try {
      await download(c.source, path.join(cabDir, c.file));
      ok++;
      process.stdout.write(".");
    } catch (e) {
      fail++;
      console.error("\nFAIL", c.id, e.message);
    }
  }
  for (const c of cts) {
    try {
      await download(c.source, path.join(ctDir, c.file));
      ok++;
      process.stdout.write(".");
    } catch (e) {
      fail++;
      console.error("\nFAIL", c.id, e.message);
    }
  }
  console.log(`\nDone ok=${ok} fail=${fail}`);

  fs.writeFileSync(
    path.join(root, "scripts/oresi-manifest.json"),
    JSON.stringify({ cabinets, countertops: cts, source: "https://oresi.cz/vzorniky/" }, null, 2),
  );
  console.log("Wrote scripts/oresi-manifest.json");
})();
