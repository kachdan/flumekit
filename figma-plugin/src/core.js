// Token Sync core: compares Figma variables with the W3C token files in a repo
// and patches only the values that changed. Pure functions, no Figma or network,
// so the same code runs in the plugin UI and in the Node test.

/* A variable as the plugin's main thread sends it:
   { name: "color/paper", collection: "Primitives", type: "COLOR",
     modes: { Value: { kind: "color", r, g, b, a } | { kind: "alias", name } | { kind: "raw", value } } } */

function hex2(n) {
  return Math.round(Math.max(0, Math.min(1, n)) * 255).toString(16).padStart(2, "0");
}

function colorToHex(c) {
  const base = "#" + hex2(c.r) + hex2(c.g) + hex2(c.b);
  return c.a === undefined || c.a >= 0.999 ? base : base + hex2(c.a);
}

function aliasRef(name) {
  return "{" + name.split("/").join(".") + "}";
}

// Turns one mode value into what the token file would hold, given the token's $type.
function toTokenValue(v, type, current) {
  if (v.kind === "alias") return aliasRef(v.name);
  if (v.kind === "color") return colorToHex(v);
  const raw = v.value;
  if (typeof raw === "number") {
    if (type === "dimension") return round(raw) + "px";
    if (type === "duration") return round(raw) + "ms";
    if (typeof current === "string" && /px$/.test(current)) return round(raw) + "px";
    return round(raw);
  }
  if (typeof raw === "string" && type === "fontFamily" && Array.isArray(current)) {
    // Figma holds one family. Keep the fallbacks the code already lists.
    return [raw].concat(current.slice(1));
  }
  return raw;
}

function round(n) {
  return Math.round(n * 1000) / 1000;
}

// Composite typography tokens hold size and line height inside one $value.
const COMPOSITE_KEYS = { size: "fontSize", "line-height": "lineHeight", "letter-spacing": "letterSpacing", weight: "fontWeight" };

// Finds where a variable lives in the token files. Returns { file, holder, key, type } or null.
function locate(files, path) {
  for (const file of Object.keys(files)) {
    let node = files[file];
    let type = node && node.$type;
    let ok = true;
    for (let i = 0; i < path.length; i++) {
      const seg = path[i];
      if (node && node.$type) type = node.$type;
      if (node && typeof node === "object" && !seg.startsWith("$") && (seg in node || MARK + seg in node)) {
        node = seg in node ? node[seg] : node[MARK + seg];
        continue;
      }
      // type/display/size → type.display.$value.fontSize
      if (i === path.length - 1 && node && node.$value && typeof node.$value === "object" && COMPOSITE_KEYS[seg]) {
        const key = COMPOSITE_KEYS[seg];
        if (key in node.$value) return { file, holder: node.$value, key, type: key === "fontWeight" ? "fontWeight" : "dimension" };
      }
      ok = false;
      break;
    }
    if (ok && node && typeof node === "object" && "$value" in node) {
      return { file, holder: node, key: "$value", type: node.$type || type };
    }
  }
  return null;
}

function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

// Main entry. files: { "tokens/primitives.tokens.json": parsedJson, ... } (cloned before patching).
// Returns { files: patched clones, changes: [...], missing: [...], changedFiles: [...] }
function diffAndPatch(variables, filesIn) {
  const files = JSON.parse(JSON.stringify(filesIn));
  const changes = [];
  const missing = [];
  for (const v of variables) {
    const path = v.name.split("/");
    const where = locate(files, path);
    if (!where) {
      missing.push(v.name);
      continue;
    }
    const current = where.holder[where.key];
    const modeNames = Object.keys(v.modes);
    let next;
    if (modeNames.length === 1) {
      const only = v.modes[modeNames[0]];
      if (current && typeof current === "object" && !Array.isArray(current) && !("r" in current)) {
        // Code has per-mode values but Figma has one: leave it alone and report it.
        missing.push(v.name + " (one mode in Figma, several in code)");
        continue;
      }
      next = toTokenValue(only, where.type, current);
    } else {
      next = {};
      for (const m of modeNames) {
        const key = m.toLowerCase();
        next[key] = toTokenValue(v.modes[m], where.type, current && current[key]);
      }
      // Keep any extra modes the code has that Figma does not.
      if (current && typeof current === "object") for (const k of Object.keys(current)) if (!(k in next)) next[k] = current[k];
    }
    if (!same(current, next)) {
      changes.push({ name: v.name, file: where.file, from: current, to: next });
      where.holder[where.key] = next;
    }
  }
  const changedFiles = [...new Set(changes.map((c) => c.file))];
  return { files, changes, missing, changedFiles };
}

// JavaScript moves number-like keys ("0", "50") to the front of an object, which
// would reorder the file. A marker keeps them as plain strings while we work.
const MARK = "\u2063";
function parseTokens(text) {
  return JSON.parse(text.replace(/"(\d+)"(\s*):/g, '"' + MARK + '$1"$2:'));
}
function stringify(json) {
  return JSON.stringify(json, null, 2).split(MARK).join("") + "\n";
}

if (typeof module !== "undefined") module.exports = { diffAndPatch, colorToHex, stringify, parseTokens, locate };
