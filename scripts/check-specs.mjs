// Spec contract, code side. Every component has specs/<name>.spec.json that says which props it has,
// in Figma and in code. This checks the code against the specs and fails the build when they drift.
// Token Sync checks the Figma side against the same files.
import fs from "node:fs";
import path from "node:path";

const root = process.env.SPEC_ROOT || path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const specs = fs.readdirSync(path.join(root, "specs")).filter((f) => f.endsWith(".spec.json")).sort();

// Fields of an interface, or members of a type alias union. Light parsing, enough for this repo.
function block(src, name) {
  const i = src.search(new RegExp(`(interface|type)\\s+${name}\\b`));
  if (i < 0) return null;
  const rest = src.slice(i);
  if (/^type/.test(rest)) return { kind: "type", body: rest.slice(rest.indexOf("=") + 1, rest.indexOf(";")) };
  let depth = 0, start = rest.indexOf("{");
  for (let j = start; j < rest.length; j++) {
    if (rest[j] === "{") depth++;
    if (rest[j] === "}" && --depth === 0) return { kind: "interface", body: rest.slice(start + 1, j) };
  }
  return null;
}
function fields(body) {
  const clean = body.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  const out = {};
  for (const m of clean.matchAll(/([A-Za-z_$][\w$]*)(\?)?\s*:\s*([^;\n]+)/g)) out[m[1]] = { optional: !!m[2], type: m[3].trim() };
  return out;
}
const literals = (t) => [...t.matchAll(/"([^"]+)"|\b(\d+)\b/g)].map((m) => m[1] ?? m[2]);
function unionOf(src, type) {
  if (/["\d]/.test(type) && type.includes("|") || /^"[^"]*"$/.test(type)) return literals(type);
  const alias = block(src, type.replace(/[^\w]/g, ""));
  return alias && alias.kind === "type" ? literals(alias.body) : null;
}

let problems = 0, checked = 0;
const report = [];
for (const f of specs) {
  const spec = JSON.parse(fs.readFileSync(path.join(root, "specs", f), "utf8"));
  const src = fs.readFileSync(path.join(root, spec.code.file), "utf8");
  const b = block(src, spec.code.type);
  const issues = [];
  if (!b) { issues.push(`${spec.code.type} not found in ${spec.code.file}`); }
  else {
    const fl = b.kind === "interface" ? fields(b.body) : {};
    const usesChildren = new RegExp(`function\\s+${spec.component.replace(/\s/g, "")}[^{]*\\bchildren\\b`).test(src) || /\bchildren\b/.test(src);
    const known = new Set(spec.codeOnly || []);
    for (const p of spec.props) {
      checked++;
      if (p.codeUnion) {
        const u = unionOf(src, p.codeUnion) || [];
        const want = Object.keys(p.values);
        const miss = want.filter((v) => !u.includes(v)), extra = u.filter((v) => !want.includes(v));
        if (miss.length) issues.push(`${p.name}: spec has ${miss.join(", ")}, code doesn't`);
        if (extra.length) issues.push(`${p.name}: code has ${extra.join(", ")}, spec doesn't`);
        continue;
      }
      if (!p.code) continue;
      known.add(p.code);
      if (p.code === "children") { if (!fl.children && !usesChildren) issues.push(`${p.name}: spec expects children, code doesn't take them`); continue; }
      const fd = fl[p.code];
      if (!fd) { issues.push(`${p.name}: spec says code has "${p.code}", it doesn't`); continue; }
      if (p.optional && !fd.optional) issues.push(`${p.name}: spec says optional, code requires it`);
      if (p.kind === "enum") {
        const u = unionOf(src, fd.type);
        if (!u) { issues.push(`${p.name}: can't read the values of ${fd.type}`); continue; }
        const want = Object.keys(p.values);
        const miss = want.filter((v) => !u.includes(v)), extra = u.filter((v) => !want.includes(v));
        if (miss.length) issues.push(`${p.name}: spec has ${miss.join(", ")}, code doesn't`);
        if (extra.length) issues.push(`${p.name}: code has ${extra.join(", ")}, spec doesn't`);
      }
      if (p.kind === "boolean" && !/boolean/.test(fd.type)) issues.push(`${p.name}: spec says yes or no, code type is ${fd.type}`);
      if (p.kind === "slot" && !/ReactNode/.test(fd.type)) issues.push(`${p.name}: spec says slot, code type is ${fd.type}`);
    }
    for (const k of Object.keys(fl)) if (!known.has(k)) issues.push(`code has "${k}", the spec doesn't list it`);
  }
  if (issues.length) { problems += issues.length; report.push(`✗ ${spec.component} (${f})\n    ` + issues.join("\n    ")); }
  else report.push(`✓ ${spec.component}`);
}
console.log(report.join("\n"));
console.log(`\nSpec check: ${specs.length} specs, ${checked} props, ${problems} problem${problems === 1 ? "" : "s"}.`);
process.exit(problems ? 1 : 0);
