// Checks the spec contract against a snapshot of the real Figma components.
import fs from "node:fs";
import vm from "node:vm";
const ctx = { module: { exports: {} } };
vm.runInNewContext(fs.readFileSync(new URL("./src/spec-core.js", import.meta.url), "utf8"), ctx);
const { checkFigma, specFromFigma } = ctx.module.exports;
const root = new URL("..", import.meta.url).pathname;
let raw = JSON.parse(fs.readFileSync(new URL("./fixtures/figma-components.json", import.meta.url), "utf8"));
if (typeof raw === "string") raw = JSON.parse(raw);
const comps = new Map(raw.map((c) => [c.name, c]));
const specs = fs.readdirSync(root + "specs").filter((f) => f.endsWith(".spec.json")).map((f) => JSON.parse(fs.readFileSync(root + "specs/" + f, "utf8")));
let fail = 0;
const ok = (c, m) => { console.log((c ? "pass  " : "FAIL  ") + m); if (!c) fail++; };
const all = specs.flatMap((s) => checkFigma(s, comps.get(s.figma)));
console.log("Today's findings:\n  " + all.map((x) => `${x.component} / ${x.prop}: ${x.issue} [${x.fix}]`).join("\n  "));
ok(all.some((x) => x.component === "Button" && x.prop === "icon" && x.fix === "add-slot"), "Button icon gap found, and Token Sync can add it");
ok(!all.some((x) => ["Nav item", "Stat card", "Dialog", "Segmented control"].includes(x.component)), "the 4 gaps drawn in Figma on Dec 27 are closed");
const nav = JSON.parse(JSON.stringify(comps.get("Nav item")));
nav.props = nav.props.filter((p) => p.name !== "Count" && p.name !== "Show count");
ok(checkFigma(specs.find((s) => s.component === "Nav item"), nav).some((x) => x.prop === "count"), "a missing count is still caught");
ok(!all.some((x) => x.component === "Badge" || x.component === "Status" || x.component === "Tab"), "components that match report nothing");

// Designer adds Show icon and Icon to the Button in Figma: no gap left, spec unchanged.
const btn = JSON.parse(JSON.stringify(comps.get("Button")));
btn.props.push({ name: "Show icon", type: "BOOLEAN" }, { name: "Icon", type: "INSTANCE_SWAP" });
const bspec = specs.find((s) => s.component === "Button");
ok(checkFigma(bspec, btn).length === 0, "after Show icon and Icon are added in Figma, Button matches its spec");

// Figma is newer: a designer adds a new variant option and a new slot on Badge.
const badge = JSON.parse(JSON.stringify(comps.get("Severity badge")));
badge.props.find((p) => p.name === "Severity").options.push("Info");
badge.props.push({ name: "Show icon", type: "BOOLEAN" }, { name: "Icon", type: "INSTANCE_SWAP" });
const bs = specs.find((s) => s.component === "Badge");
const f1 = checkFigma(bs, badge);
ok(f1.length === 3 && f1.every((x) => x.fix === "to-spec"), `new option and slot in Figma show as 3 send-to-spec findings (got ${f1.length})`);
const r = specFromFigma(bs, badge);
ok(r.spec.props.find((p) => p.name === "severity").values.info === "Info", "spec gets severity info");
const slot = r.spec.props.find((p) => p.name === "icon");
ok(slot && slot.kind === "slot" && slot.toggle === "Show icon" && slot.optional, "spec gets an optional icon slot with its Show icon switch");
ok(checkFigma(r.spec, badge).length === 0, "after the spec update, Figma and spec agree");
console.log("  changes:", r.changes.join("; "));
console.log(fail ? fail + " failed" : "all passed");
process.exit(fail ? 1 : 0);
