// Token Sync, main thread. Reads the file's local variables and hands them to the UI.
// Settings and the GitHub token live in figma.clientStorage: on this computer only,
// never in the Figma file, so nobody who opens the file can see them.

figma.showUI(__html__, { width: 420, height: 600, themeColors: true });

async function readVariables() {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const out = [];
  for (const c of collections) {
    for (const id of c.variableIds) {
      const v = await figma.variables.getVariableByIdAsync(id);
      if (!v) continue;
      const modes = {};
      for (const m of c.modes) {
        const x = v.valuesByMode[m.modeId];
        if (x && typeof x === "object" && x.type === "VARIABLE_ALIAS") {
          const target = await figma.variables.getVariableByIdAsync(x.id);
          modes[m.name] = { kind: "alias", name: target ? target.name : "unknown" };
        } else if (x && typeof x === "object" && "r" in x) {
          modes[m.name] = { kind: "color", r: x.r, g: x.g, b: x.b, a: x.a };
        } else {
          modes[m.name] = { kind: "raw", value: x };
        }
      }
      out.push({ name: v.name, collection: c.name, type: v.resolvedType, modes, scopes: v.scopes });
    }
  }
  return out;
}

async function readCollections() {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  return collections.map((c) => ({ name: c.name, modes: c.modes.map((m) => m.name) }));
}

// Writes code values into Figma. creates first, so updates can point aliases at new variables.
async function applyPull({ updates, creates }) {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const all = await figma.variables.getLocalVariablesAsync();
  const byName = new Map(all.map((v) => [v.name, v]));
  const report = { updated: 0, created: 0, errors: [] };
  const write = (variable, collection, modes) => {
    for (const modeName of Object.keys(modes)) {
      const mode = collection.modes.find((m) => m.name === modeName);
      if (!mode) { report.errors.push(variable.name + ": no mode named " + modeName); continue; }
      const val = modes[modeName];
      if (val.kind === "alias") {
        const target = byName.get(val.name);
        if (!target) { report.errors.push(variable.name + ": points at " + val.name + ", which Figma doesn't have"); continue; }
        variable.setValueForMode(mode.modeId, figma.variables.createVariableAlias(target));
      } else if (val.kind === "color") {
        variable.setValueForMode(mode.modeId, { r: val.r, g: val.g, b: val.b, a: val.a });
      } else {
        variable.setValueForMode(mode.modeId, val.value);
      }
    }
  };
  for (const c of creates || []) {
    try {
      const collection = collections.find((x) => x.name === c.collection);
      if (!collection) { report.errors.push(c.name + ": no collection named " + c.collection); continue; }
      const v = figma.variables.createVariable(c.name, collection, c.type);
      if (c.scopes) v.scopes = c.scopes;
      byName.set(c.name, v);
      write(v, collection, c.modes);
      report.created++;
    } catch (e) { report.errors.push(c.name + ": " + (e && e.message ? e.message : e)); }
  }
  for (const u of updates || []) {
    try {
      const v = byName.get(u.name);
      const collection = collections.find((x) => x.name === u.collection);
      if (!v || !collection) { report.errors.push(u.name + ": not found in Figma"); continue; }
      write(v, collection, u.modes);
      report.updated++;
    } catch (e) { report.errors.push(u.name + ": " + (e && e.message ? e.message : e)); }
  }
  return report;
}

/*ADD_SLOT*/

// Every component and its properties, for the spec check.
async function readComponents() {
  await figma.loadAllPagesAsync();
  const out = [];
  for (const n of figma.root.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] })) {
    if (n.type === "COMPONENT" && n.parent && n.parent.type === "COMPONENT_SET") continue;
    let defs = {};
    try { defs = n.componentPropertyDefinitions; } catch (e) { continue; }
    out.push({ id: n.id, name: n.name, props: Object.entries(defs).map(([k, d]) => ({ key: k, name: k.split("#")[0], type: d.type, options: d.variantOptions })) });
  }
  return out;
}

const SETTINGS_KEY = "token-sync-settings";
const TOKEN_KEY = "token-sync-github-token";

figma.ui.onmessage = async (msg) => {
  if (msg.type === "load") {
    const settings = (await figma.clientStorage.getAsync(SETTINGS_KEY)) || null;
    const hasToken = !!(await figma.clientStorage.getAsync(TOKEN_KEY));
    figma.ui.postMessage({ type: "settings", settings, hasToken, fileName: figma.root.name });
  }
  if (msg.type === "save-settings") {
    await figma.clientStorage.setAsync(SETTINGS_KEY, msg.settings);
    if (msg.token) await figma.clientStorage.setAsync(TOKEN_KEY, msg.token);
    figma.ui.postMessage({ type: "saved" });
  }
  if (msg.type === "forget-token") {
    await figma.clientStorage.deleteAsync(TOKEN_KEY);
    figma.ui.postMessage({ type: "saved", forgot: true });
  }
  if (msg.type === "read") {
    try {
      const variables = await readVariables();
      const collections = await readCollections();
      const token = await figma.clientStorage.getAsync(TOKEN_KEY);
      figma.ui.postMessage({ type: "variables", variables, collections, token });
    } catch (e) {
      figma.ui.postMessage({ type: "error", message: String(e && e.message ? e.message : e) });
    }
  }
  if (msg.type === "apply") {
    try {
      const report = await applyPull(msg.plan);
      figma.ui.postMessage({ type: "applied", report });
    } catch (e) {
      figma.ui.postMessage({ type: "error", message: String(e && e.message ? e.message : e) });
    }
  }
  if (msg.type === "read-components") {
    try { figma.ui.postMessage({ type: "components", components: await readComponents() }); }
    catch (e) { figma.ui.postMessage({ type: "error", message: String(e && e.message ? e.message : e) }); }
  }
  if (msg.type === "add-slot") {
    try {
      const r = await addSlot(msg);
      figma.ui.postMessage({ type: "slot-added", result: r, components: await readComponents() });
    } catch (e) { figma.ui.postMessage({ type: "error", message: String(e && e.message ? e.message : e) }); }
  }
  if (msg.type === "close") figma.closePlugin();
};
