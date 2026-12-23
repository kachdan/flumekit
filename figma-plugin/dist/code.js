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
      out.push({ name: v.name, collection: c.name, type: v.resolvedType, modes });
    }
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
      const token = await figma.clientStorage.getAsync(TOKEN_KEY);
      figma.ui.postMessage({ type: "variables", variables, token, user: figma.currentUser ? figma.currentUser.name : "" });
    } catch (e) {
      figma.ui.postMessage({ type: "error", message: String(e && e.message ? e.message : e) });
    }
  }
  if (msg.type === "close") figma.closePlugin();
};
