const fs = require("fs");
const path = require("path");
const https = require("https");

const root = path.resolve(__dirname, "..");
const cabDir = path.join(root, "public/textures/ikea/cabinets");
const ctDir = path.join(root, "public/textures/ikea/countertops");

const download = (url, dest) =>
  new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const file = fs.createWriteStream(dest);
    const go = (u, hops = 0) => {
      if (hops > 5) {
        reject(new Error("too many redirects"));
        return;
      }
      https
        .get(u, { headers: { "User-Agent": "kitchen-planner/1.0" } }, (res) => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            res.resume();
            go(res.headers.location, hops + 1);
            return;
          }
          if (res.statusCode !== 200) {
            file.close();
            fs.unlink(dest, () => {});
            reject(new Error(`HTTP ${res.statusCode}`));
            return;
          }
          res.pipe(file);
          file.on("finish", () => file.close(resolve));
        })
        .on("error", (err) => {
          file.close();
          fs.unlink(dest, () => {});
          reject(err);
        });
    };
    go(url);
  });

const m = JSON.parse(
  fs.readFileSync(path.join(root, "scripts/ikea-manifest.json"), "utf8"),
);

(async () => {
  const jobs = [];
  for (const c of m.countertops) {
    if (!c.source || !c.file) continue;
    jobs.push({ id: c.id, source: c.source, dest: path.join(ctDir, c.file) });
  }
  for (const c of m.cabinets) {
    if (!c.source || !c.file) continue;
    jobs.push({ id: c.id, source: c.source, dest: path.join(cabDir, c.file) });
  }
  console.log(`Downloading ${jobs.length} IKEA textures...`);
  let ok = 0;
  let fail = 0;
  for (const j of jobs) {
    try {
      await download(j.source, j.dest);
      ok++;
      process.stdout.write(".");
    } catch (e) {
      fail++;
      console.error("\nFAIL", j.id, e.message);
    }
  }
  console.log(`\nDone ok=${ok} fail=${fail}`);
})();
