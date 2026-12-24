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


// ---- Pull from code: the other direction, code values written back into Figma ----

function hexToColor(hex) {
  let h = hex.slice(1);
  if (h.length === 3 || h.length === 4) h = h.split("").map((c) => c + c).join("");
  const n = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
  return { kind: "color", r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) : 1 };
}

// One token value as Figma would hold it, or { kind: "unsupported", why }.
function tokenToFigma(value, type) {
  if (Array.isArray(value)) return { kind: "raw", value: String(value[0]) }; // font family: Figma keeps the first
  if (typeof value === "number") return { kind: "raw", value };
  if (typeof value === "string") {
    const ref = value.match(/^\{([^}]+)\}$/);
    if (ref) return { kind: "alias", name: ref[1].split(".").join("/") };
    if (/^#[0-9a-f]{3,8}$/i.test(value)) return hexToColor(value);
    const unit = value.match(/^(-?\d*\.?\d+)(px|ms)?$/);
    if (unit) return { kind: "raw", value: Number(unit[1]) };
    if (type === "color" || type === "cubicBezier" || type === "shadow") return { kind: "unsupported", why: "Figma variables can't hold " + value };
    return { kind: "raw", value };
  }
  return { kind: "unsupported", why: "Figma variables can't hold this value" };
}

const FIGMA_TYPE = { color: "COLOR", dimension: "FLOAT", number: "FLOAT", duration: "FLOAT", fontWeight: "FLOAT", fontFamily: "STRING", string: "STRING" };

// Every plain token in the files: { name, file, type, value }. Composite typography is left out,
// Figma holds those as separate size and line height variables that the diff already covers.
function tokenLeaves(files) {
  const out = [];
  const walk = (node, path, type, file) => {
    if (!node || typeof node !== "object") return;
    if (node.$type) type = node.$type;
    if ("$value" in node) { out.push({ name: path.join("/"), file, type, value: node.$value }); return; }
    for (const k of Object.keys(node)) if (!k.startsWith("$")) walk(node[k], path.concat(k.split(MARK).join("")), type, file);
  };
  for (const f of Object.keys(files)) walk(files[f], [], undefined, f);
  return out;
}

// Per-mode Figma values for one code value. modes: the collection's mode names.
function modesFor(value, type, modes) {
  const out = {};
  const perMode = value && typeof value === "object" && !Array.isArray(value);
  for (const m of modes) {
    const v = perMode ? value[m.toLowerCase()] : value;
    if (v === undefined) continue;
    out[m] = tokenToFigma(v, type);
  }
  return out;
}

// Plans the pull. variables: what Figma has now. collections: [{ name, modes: [names] }].
// Returns { updates, creates, skipped }. Updates fix values that differ. Creates are tokens
// that exist only in code, offered but not ticked by default.
function planPull(variables, filesIn, collections) {
  const { changes } = diffAndPatch(variables, filesIn);
  const byName = new Map(variables.map((v) => [v.name, v]));
  const modesOf = new Map((collections || []).map((c) => [c.name, c.modes]));
  const updates = [], creates = [], skipped = [];
  for (const c of changes) {
    const v = byName.get(c.name);
    const where = locate(filesIn, c.name.split("/"));
    const modes = modesFor(c.from, where && where.type, Object.keys(v.modes));
    const bad = Object.values(modes).find((x) => x.kind === "unsupported");
    if (bad) { skipped.push({ name: c.name, why: bad.why }); continue; }
    updates.push({ name: c.name, collection: v.collection, modes, code: c.from, figma: c.to, file: c.file });
  }
  // Which collection each token file feeds, from the variables already matched to it.
  const votes = {};
  for (const v of variables) {
    const w = locate(filesIn, v.name.split("/"));
    if (!w) continue;
    votes[w.file] = votes[w.file] || {};
    votes[w.file][v.collection] = (votes[w.file][v.collection] || 0) + 1;
  }
  const collectionFor = (file) => { const t = votes[file]; return t ? Object.keys(t).sort((a, b) => t[b] - t[a])[0] : null; };
  for (const leaf of tokenLeaves(filesIn)) {
    if (byName.has(leaf.name)) continue;
    const isComposite = leaf.value && typeof leaf.value === "object" && !Array.isArray(leaf.value) && !("light" in leaf.value || "dark" in leaf.value);
    if (isComposite) continue;
    const ftype = FIGMA_TYPE[leaf.type];
    const collection = collectionFor(leaf.file);
    if (!ftype) { skipped.push({ name: leaf.name, why: "Figma has no variable type for " + (leaf.type || "this token") }); continue; }
    if (!collection) { skipped.push({ name: leaf.name, why: "No Figma collection matches " + leaf.file }); continue; }
    const modes = modesFor(leaf.value, leaf.type, modesOf.get(collection) || ["Value"]);
    const bad = Object.values(modes).find((x) => x.kind === "unsupported");
    if (bad) { skipped.push({ name: leaf.name, why: bad.why }); continue; }
    // Borrow scopes from the closest relative already in Figma, so the new one shows up in the same pickers.
    let best = null, bestLen = -1;
    for (const v of variables) {
      if (v.collection !== collection || v.type !== ftype) continue;
      const a = v.name.split("/"), b = leaf.name.split("/");
      let n = 0; while (n < a.length && n < b.length && a[n] === b[n]) n++;
      if (n > bestLen) { best = v; bestLen = n; }
    }
    creates.push({ name: leaf.name, collection, type: ftype, modes, code: leaf.value, file: leaf.file, scopes: best && best.scopes ? best.scopes : null });
  }
  return { updates, creates, skipped };
}

if (typeof module !== "undefined") module.exports = { diffAndPatch, colorToHex, stringify, parseTokens, locate, planPull, tokenToFigma, tokenLeaves };
