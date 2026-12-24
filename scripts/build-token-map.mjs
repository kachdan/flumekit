// Builds dist/token-map.json: every token with its alias chain, light and dark
// values, its Figma variable, and which components use it (directly or through
// another token). Storybook's Inspect mode and Token Sync read this file.
import fs from "node:fs";

const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const flat = (obj, path = [], out = {}) => {
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith("$")) continue;
    if (v && typeof v === "object" && "$value" in v) out[[...path, k].join(".")] = v;
    else if (v && typeof v === "object") flat(v, [...path, k], out);
  }
  return out;
};
const prim = flat(read("tokens/primitives.tokens.json"));
const sem = flat(read("tokens/semantic.tokens.json"));
const typo = read("tokens/typography.tokens.json");
const cssVar = (path) => "--fk-" + path.replace(/\./g, "-");
const refOf = (v) => (typeof v === "string" && /^\{.+\}$/.test(v) ? v.slice(1, -1) : null);

const tokens = {};
for (const [path, t] of Object.entries(prim)) {
  tokens[cssVar(path)] = { path, tier: "primitive", figma: "Primitives / " + path.split(".").join("/"), light: t.$value, dark: t.$value };
}
for (const [path, t] of Object.entries(sem)) {
  const resolve = (v) => { const r = refOf(v); return r && prim[r] ? prim[r].$value : v; };
  tokens[cssVar(path)] = {
    path, tier: "semantic", figma: "Semantic / " + path.split(".").join("/"),
    description: t.$description || undefined,
    lightRef: refOf(t.$value.light) ? cssVar(refOf(t.$value.light)) : undefined,
    darkRef: refOf(t.$value.dark) ? cssVar(refOf(t.$value.dark)) : undefined,
    light: resolve(t.$value.light), dark: resolve(t.$value.dark),
  };
}
for (const [k, v] of Object.entries(typo.font.family)) if (!k.startsWith("$")) tokens["--fk-font-family-" + k] = { path: "font.family." + k, tier: "typography", figma: "Typography / font/family/" + k, light: v.$value.join(", "), dark: v.$value.join(", ") };
for (const [k, v] of Object.entries(typo.font.weight)) if (!k.startsWith("$")) tokens["--fk-font-weight-" + k] = { path: "font.weight." + k, tier: "typography", figma: "Typography / font/weight/" + k, light: String(v.$value), dark: String(v.$value) };
const tref = (r) => (typeof r === "string" ? r.replace(/^\{(.+)\}$/, "$1") : String(r));
for (const [k, v] of Object.entries(typo.type)) {
  if (k.startsWith("$")) continue;
  const fam = tref(v.$value.fontFamily), wt = tref(v.$value.fontWeight);
  tokens[`--fk-type-${k}-family`] = { path: `type.${k}.family`, tier: "typography", figma: `Typography / text style ${k}`, lightRef: "--fk-" + fam.replace(/\./g, "-"), darkRef: "--fk-" + fam.replace(/\./g, "-"), light: fam, dark: fam };
  tokens[`--fk-type-${k}-weight`] = { path: `type.${k}.weight`, tier: "typography", figma: `Typography / text style ${k}`, lightRef: "--fk-" + wt.replace(/\./g, "-"), darkRef: "--fk-" + wt.replace(/\./g, "-"), light: wt, dark: wt };
  tokens[`--fk-type-${k}-letter-spacing`] = { path: `type.${k}.letter-spacing`, tier: "typography", figma: `Typography / text style ${k}`, light: v.$value.letterSpacing, dark: v.$value.letterSpacing };
  for (const [part, key] of [["size", "fontSize"], ["line-height", "lineHeight"]]) tokens[`--fk-type-${k}-${part}`] = { path: `type.${k}.${part}`, tier: "typography", figma: `Typography / type/${k}/${part}`, light: v.$value[key], dark: v.$value[key] };
}

// Which components use which token. A component is a .tsx file in src that imports a .css file.
const comps = {};
for (const f of fs.readdirSync("src").filter((f) => f.endsWith(".tsx") && !f.includes(".stories."))) {
  const src = fs.readFileSync("src/" + f, "utf8");
  for (const m of src.matchAll(/import\s+["']\.\/([\w-]+\.css)["']/g)) (comps[m[1]] ||= new Set()).add(f.replace(".tsx", ""));
}
const direct = {};
for (const [css, names] of Object.entries(comps)) {
  const text = fs.readFileSync("src/" + css, "utf8");
  for (const m of text.matchAll(/var\((--fk-[\w-]+)/g)) for (const n of names) (direct[m[1]] ||= new Set()).add(n);
}
for (const [name, t] of Object.entries(tokens)) {
  const used = new Set(direct[name] || []);
  // a primitive is also used by every component that uses a semantic token pointing at it
  if (t.tier === "primitive") for (const [n2, t2] of Object.entries(tokens)) if (t2.lightRef === name || t2.darkRef === name) for (const c of direct[n2] || []) used.add(c);
  t.usedBy = [...used].sort();
}
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/token-map.json", JSON.stringify({ generated: "from tokens/*.tokens.json and src/*.css", tokens }, null, 1) + "\n");
const usedCount = Object.values(tokens).filter((t) => t.usedBy.length).length;
console.log(`dist/token-map.json: ${Object.keys(tokens).length} tokens, ${usedCount} used by components`);
