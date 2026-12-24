// Checks Pull from code against the real token files and a snapshot of the real Figma variables.
import fs from "node:fs";
import vm from "node:vm";
const ctx = { module: { exports: {} } };
vm.runInNewContext(fs.readFileSync(new URL("./src/core.js", import.meta.url), "utf8"), ctx);
const { planPull, parseTokens, tokenToFigma, diffAndPatch } = ctx.module.exports;
const root = new URL("..", import.meta.url).pathname;
const paths = ["tokens/primitives.tokens.json", "tokens/semantic.tokens.json", "tokens/typography.tokens.json"];
const load = () => Object.fromEntries(paths.map((p) => [p, parseTokens(fs.readFileSync(root + p, "utf8"))]));
const snap = JSON.parse(fs.readFileSync(new URL("./fixtures/figma-variables.json", import.meta.url), "utf8"));
let fail = 0;
const ok = (cond, msg) => { console.log((cond ? "pass  " : "FAIL  ") + msg); if (!cond) fail++; };
const M = "\u2063";

// 1 Figma and code match today, so nothing to update.
let plan = planPull(snap.variables, load(), snap.collections);
ok(plan.updates.length === 0, `matching files give 0 updates (got ${plan.updates.length})`);
ok(plan.creates.every((c) => ["motion/duration/color", "motion/duration/move", "font/weight/regular", "font/weight/medium", "font/weight/semibold"].includes(c.name)) && plan.creates.length === 5, `5 code-only tokens offered: ${plan.creates.map((c) => c.name).join(", ")}`);
ok(plan.skipped.some((s) => s.name === "motion/easing/standard"), "easing curve skipped, Figma can't hold it");
ok(plan.creates.find((c) => c.name === "motion/duration/move").modes.Value.value === 200, "200ms becomes 200");
ok(plan.creates.every((c) => c.collection === (c.file.includes("typography") ? "Typography" : "Primitives")), "new tokens land in the matching collection");

// 2 Someone edits a primitive hex in code.
let files = load();
files["tokens/primitives.tokens.json"].color.paper.$value = "#f7f5f0";
plan = planPull(snap.variables, files, snap.collections);
const paper = plan.updates.find((u) => u.name === "color/paper");
ok(plan.updates.length === 1 && paper && Math.abs(paper.modes.Value.r - 0xf7 / 255) < 1e-9 && paper.modes.Value.b === 0xf0 / 255, "changed paper hex becomes 1 color update");

// 3 Someone points a semantic token at another shade, dark mode only.
files = load();
files["tokens/semantic.tokens.json"].color.action.primary.$value.dark = "{color.violet.400}";
plan = planPull(snap.variables, files, snap.collections);
const ap = plan.updates.find((u) => u.name === "color/action/primary");
ok(ap && ap.modes.Dark.kind === "alias" && ap.modes.Dark.name === "color/violet/400" && ap.modes.Light.kind === "alias", "semantic alias change maps to Figma alias, both modes sent");

// 4 A size change and a font change.
files = load();
files["tokens/typography.tokens.json"].type.body.$value.fontSize = "17px";
files["tokens/typography.tokens.json"].font.family.sans.$value[0] = "Inter";
plan = planPull(snap.variables, files, snap.collections);
const names = plan.updates.map((u) => u.name).sort().join(", ");
ok(names === "font/family/sans, type/body/size", `typography updates: ${names}`);
ok(plan.updates.find((u) => u.name === "type/body/size").modes.Value.value === 17, "17px becomes 17");

// 5 A brand new primitive added in code.
files = load();
files["tokens/primitives.tokens.json"].color.violet[M + "975"] = { $value: "#1a1033" };
plan = planPull(snap.variables, files, snap.collections);
const nv = plan.creates.find((c) => c.name === "color/violet/975");
ok(nv && nv.type === "COLOR" && nv.collection === "Primitives" && nv.scopes, "new violet 975 offered as a Primitives color with scopes borrowed from its neighbors");

// 6 After the pull, Figma and code agree again.
files = load();
files["tokens/primitives.tokens.json"].color.paper.$value = "#f7f5f0";
files["tokens/semantic.tokens.json"].color.action.primary.$value.dark = "{color.violet.400}";
plan = planPull(snap.variables, files, snap.collections);
const after = JSON.parse(JSON.stringify(snap.variables));
for (const u of plan.updates) { const v = after.find((x) => x.name === u.name); for (const m of Object.keys(u.modes)) v.modes[m] = u.modes[m]; }
ok(diffAndPatch(after, files).changes.length === 0, "after applying the pull, the diff is empty");

ok(tokenToFigma("#ffffff47", "color").a > 0.27 && tokenToFigma("#ffffff47", "color").a < 0.29, "8 digit hex keeps alpha");
ok(tokenToFigma("cubic-bezier(0.2, 0, 0, 1)", "cubicBezier").kind === "unsupported", "curves are reported, not forced");
console.log(fail ? `${fail} failed` : "all passed");
process.exit(fail ? 1 : 0);
