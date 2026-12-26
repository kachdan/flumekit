// Runs axe on every Storybook story, in light and in dark, and fails when anything breaks WCAG 2.1 A or AA.
// Needs a built Storybook: npm run build-storybook, then npm run a11y.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dir = path.join(root, "storybook-static");
const axeSrc = fs.readFileSync(path.join(root, "node_modules/axe-core/axe.min.js"), "utf8");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(dir, p);
  if (!f.startsWith(dir) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;
const entries = JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8")).entries;
const stories = Object.values(entries).filter((e) => e.type === "story").map((e) => e.id);
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const failures = [];
for (const theme of ["light", "dark"]) {
  for (const id of stories) {
    await page.goto(`${base}/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`);
    await page.waitForSelector("#storybook-root > *", { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(150);
    if (!(await page.evaluate(() => "axe" in window))) await page.addScriptTag({ content: axeSrc });
    // Storybook's own accessibility panel runs axe on load too, so wait our turn if it is busy.
    const v = await page.evaluate(async () => {
      for (let i = 0; i < 50; i++) {
        try {
          const r = await axe.run("#storybook-root", { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] });
          return r.violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0].target.join(" ")}`);
        } catch (e) {
          if (!/already running/.test(String(e))) throw e;
          await new Promise((r) => setTimeout(r, 100));
        }
      }
      throw new Error("axe stayed busy");
    });
    if (v.length) failures.push(`${theme}  ${id}\n    ${v.join("\n    ")}`);
  }
}
await browser.close();
server.close();
console.log(failures.length ? failures.join("\n") : "");
console.log(`Accessibility check: ${stories.length} stories, light and dark, ${failures.length} with problems.${errors.length ? ` ${errors.length} page errors.` : ""}`);
if (errors.length) console.log(errors.slice(0, 5).join("\n"));
process.exit(failures.length || errors.length ? 1 : 0);
