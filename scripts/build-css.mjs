// Builds dist/tokens.css from the token files. No dependencies.
import fs from "node:fs";
const prim = JSON.parse(fs.readFileSync("tokens/primitives.tokens.json", "utf8"));
const sem = JSON.parse(fs.readFileSync("tokens/semantic.tokens.json", "utf8"));
const flat = (obj, path = [], out = {}) => {
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith("$")) continue;
    if (v && typeof v === "object" && "$value" in v) out[[...path, k].join(".")] = v.$value;
    else if (v && typeof v === "object") flat(v, [...path, k], out);
  }
  return out;
};
const p = flat(prim), s = flat(sem);
const name = (path) => "--fk-" + path.replace(/\./g, "-");
const ref = (v) => v.replace(/^\{(.+)\}$/, (_, r) => { if (!(r in p)) throw new Error("Unknown token " + r); return `var(${name(r)})`; });
const lines = [":root {"];
for (const [k, v] of Object.entries(p)) lines.push(`  ${name(k)}: ${v};`);
for (const [k, v] of Object.entries(s)) lines.push(`  ${name(k)}: ${ref(v.light)};`);
lines.push("}", "", '[data-theme="dark"] {');
for (const [k, v] of Object.entries(s)) lines.push(`  ${name(k)}: ${ref(v.dark)};`);
lines.push("}", "");
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/tokens.css", lines.join("\n"));
console.log(`dist/tokens.css: ${Object.keys(p).length} primitives, ${Object.keys(s).length} semantic tokens`);
