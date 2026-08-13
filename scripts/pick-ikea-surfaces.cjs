/** Dump IKEA QUALITY image candidates so we can pick fill-frame surface close-ups. */
const fs = require("fs");
const https = require("https");
const path = require("path");

const root = path.resolve(__dirname, "..");
const manifestPath = path.join(root, "scripts/ikea-manifest.json");
const outPath = path.join(root, "scripts/ikea-texture-candidates.json");

const getJson = (url) =>
  new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": "kitchen-planner/1.0" } }, (res) => {
        let d = "";
        res.on("data", (c) => (d += c));
        res.on("end", () => {
          try {
            resolve(JSON.parse(d));
          } catch (e) {
            reject(new Error(`bad json ${url}: ${e.message}`));
          }
        });
      })
      .on("error", reject);
  });

const slugFromSource = (url) => {
  const name = url.split("/").pop().replace(/\?.*$/, "");
  return name.split("__")[0];
};

const xxl = (url) => `${url.split("?")[0]}?f=xxl`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const m = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const candidates = {};

  for (const c of m.countertops) {
    const slug = slugFromSource(c.source);
    const q = slug.replace(/-/g, " ");
    const url =
      "https://sik.search.blue.cdtapps.com/cz/en/search-result-page?q=" +
      encodeURIComponent(q) +
      "&size=8";
    let items = [];
    try {
      const j = await getJson(url);
      items = j.searchResultPage?.products?.main?.items ?? [];
    } catch (e) {
      console.error("SEARCH FAIL", c.id, e.message);
      continue;
    }

    const match = items
      .map((it) => it.product)
      .find((pr) =>
        (pr.allProductImage || []).some((img) =>
          (img.url || "").includes(slug + "__"),
        ),
      );

    if (!match) {
      console.error("NO MATCH", c.id, slug);
      candidates[c.id] = {
        file: c.file,
        urls: [xxl(c.source)],
      };
      await sleep(180);
      continue;
    }

    const quality = (match.allProductImage || []).filter(
      (img) => img.type === "QUALITY_PRODUCT_IMAGE" && img.url,
    );
    const mains = (match.allProductImage || []).filter(
      (img) => img.type === "MAIN_PRODUCT_IMAGE" && img.url,
    );
    const urls = [...quality, ...mains].map((img) => xxl(img.url));
    const unique = [...new Set(urls)];
    candidates[c.id] = { file: c.file, slug, urls: unique };
    console.log(`${c.id}  ${unique.length} candidates`);
    await sleep(180);
  }

  fs.writeFileSync(outPath, JSON.stringify(candidates, null, 2) + "\n");
  console.log("Wrote", outPath);
})();
