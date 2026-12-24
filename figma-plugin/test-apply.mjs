// Runs the plugin's main thread against a fake Figma and checks that Pull from code writes the right values.
import fs from "node:fs";
import vm from "node:vm";
let fail = 0;
const ok = (c, m) => { console.log((c ? "pass  " : "FAIL  ") + m); if (!c) fail++; };
const cols = [
  { id: "c1", name: "Primitives", modes: [{ modeId: "m1", name: "Value" }], variableIds: [] },
  { id: "c2", name: "Semantic", modes: [{ modeId: "l", name: "Light" }, { modeId: "d", name: "Dark" }], variableIds: [] },
];
const vars = [];
const mk = (name, col, type, valuesByMode, scopes = ["ALL_SCOPES"]) => {
  const v = { id: "v" + vars.length, name, resolvedType: type, valuesByMode, scopes, variableCollectionId: col.id,
    setValueForMode(m, x) { this.valuesByMode[m] = x; } };
  vars.push(v); col.variableIds.push(v.id); return v;
};
mk("color/paper", cols[0], "COLOR", { m1: { r: 1, g: 1, b: 1, a: 1 } });
mk("color/violet/300", cols[0], "COLOR", { m1: { r: 0.6, g: 0.5, b: 0.9, a: 1 } });
const ap = mk("color/action/primary", cols[1], "COLOR", { l: { type: "VARIABLE_ALIAS", id: "v1" }, d: { type: "VARIABLE_ALIAS", id: "v1" } });
let sent = null;
const figma = {
  showUI() {}, root: { name: "Test" }, closePlugin() {},
  clientStorage: { async getAsync() { return null; }, async setAsync() {}, async deleteAsync() {} },
  ui: { postMessage(m) { sent = m; }, onmessage: null },
  variables: {
    async getLocalVariableCollectionsAsync() { return cols; },
    async getLocalVariablesAsync() { return vars; },
    async getVariableByIdAsync(id) { return vars.find((v) => v.id === id) || null; },
    createVariableAlias(v) { return { type: "VARIABLE_ALIAS", id: v.id }; },
    createVariable(name, col, type) { return mk(name, col, type, {}); },
  },
};
vm.runInNewContext(fs.readFileSync(new URL("./src/code.js", import.meta.url), "utf8"), { figma, __html__: "", console });
await figma.ui.onmessage({ type: "apply", plan: {
  creates: [{ name: "color/violet/975", collection: "Primitives", type: "COLOR", scopes: ["FRAME_FILL"], modes: { Value: { kind: "color", r: 0.1, g: 0.06, b: 0.2, a: 1 } } },
            { name: "motion/duration/move", collection: "Primitives", type: "FLOAT", scopes: null, modes: { Value: { kind: "raw", value: 200 } } }],
  updates: [{ name: "color/paper", collection: "Primitives", modes: { Value: { kind: "color", r: 0.97, g: 0.96, b: 0.94, a: 1 } } },
            { name: "color/action/primary", collection: "Semantic", modes: { Light: { kind: "alias", name: "color/violet/300" }, Dark: { kind: "alias", name: "color/violet/975" } } },
            { name: "color/ghost", collection: "Primitives", modes: { Value: { kind: "raw", value: 1 } } }],
} });
ok(sent && sent.type === "applied", "plugin answers with a report");
ok(sent.report.updated === 2 && sent.report.created === 2, `2 updated, 2 created (got ${sent.report.updated}, ${sent.report.created})`);
ok(sent.report.errors.length === 1 && /color\/ghost/.test(sent.report.errors[0]), "missing variable reported, not thrown");
ok(vars[0].valuesByMode.m1.r === 0.97, "paper color written");
const v975 = vars.find((v) => v.name === "color/violet/975");
ok(v975 && v975.scopes[0] === "FRAME_FILL", "new variable created with borrowed scopes");
ok(ap.valuesByMode.d.id === v975.id && ap.valuesByMode.l.id === "v1", "dark mode now points at the new 975, light unchanged");
ok(vars.find((v) => v.name === "motion/duration/move").valuesByMode.m1 === 200, "number written");
await figma.ui.onmessage({ type: "read" });
ok(sent.type === "variables" && sent.collections.length === 2 && sent.collections[1].modes.join() === "Light,Dark", "read sends collections and their modes");
console.log(fail ? fail + " failed" : "all passed");
process.exit(fail ? 1 : 0);
