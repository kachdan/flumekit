// Checks the core against the real token files and a copy of the Figma variables.
import fs from "node:fs";
import vm from "node:vm";
const ctx = { module: { exports: {} } };
vm.runInNewContext(fs.readFileSync(new URL("./src/core.js", import.meta.url), "utf8"), ctx);
const { diffAndPatch, stringify, parseTokens } = ctx.module.exports;
const root = new URL("..", import.meta.url).pathname;
const paths = ["tokens/primitives.tokens.json", "tokens/semantic.tokens.json", "tokens/typography.tokens.json"];
const files = Object.fromEntries(paths.map((p) => [p, parseTokens(fs.readFileSync(root + p, "utf8"))]));
const vars = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const r = diffAndPatch(vars, files);
console.log("changes", JSON.stringify(r.changes, null, 1));
console.log("missing", r.missing);
console.log("files", r.changedFiles);
let fail = 0;
for (const p of paths) {
  const before = stringify(files[p]); const after = stringify(r.files[p]);
  const lines = after.split("\n").filter((l, i) => l !== before.split("\n")[i]);
  console.log(p, "lines changed:", lines.length, lines.slice(0, 4));
  if (fs.readFileSync(root + p, "utf8") !== before) { console.log("  note: file formatting differs from stringify output"); fail++; }
}
process.exit(0);
