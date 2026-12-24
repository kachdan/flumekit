// Spec contract, Figma side. Pure functions shared by the plugin and the Node tests.
// A spec (specs/<name>.spec.json) says which props a component has in Figma and in code.
// comp: { name, props: [{ name, type: "VARIANT" | "TEXT" | "BOOLEAN" | "INSTANCE_SWAP", options? }] }

const EXPECT = { text: "TEXT", enum: "VARIANT", slot: "INSTANCE_SWAP", number: "VARIANT" };
function expectedType(p) { return p.values ? "VARIANT" : p.kind === "boolean" ? "VARIANT" : EXPECT[p.kind]; }
const lc = (s) => String(s).toLowerCase();

// Returns a list of findings. Each: { component, prop, issue, fix } where fix is
// "add-slot" or "add-toggle" (Token Sync can do it), "to-spec" (send Figma's version to the spec),
// or "design" (needs a designer, like a new variant).
function checkFigma(spec, comp) {
  const out = [];
  const add = (prop, issue, fix) => out.push({ component: spec.component, figma: spec.figma, prop, issue, fix });
  if (!comp) { add(null, `No component named "${spec.figma}" in this file`, "design"); return out; }
  const byName = new Map(comp.props.map((p) => [lc(p.name), p]));
  const used = new Set((spec.figmaOnly || []).map(lc));
  for (const p of spec.props) {
    if (p.toggle) used.add(lc(p.toggle));
    if (p.state) {
      used.add(lc(p.state.figma));
      const st = byName.get(lc(p.state.figma));
      if (!st || !(st.options || []).map(lc).includes(lc(p.state.option))) add(p.name, `Figma ${p.state.figma} has no ${p.state.option} option`, "design");
    }
    if (!p.figma) continue;
    used.add(lc(p.figma));
    const f = byName.get(lc(p.figma));
    const want = expectedType(p);
    if (!f) {
      if (p.kind === "slot") add(p.name, `Code has ${p.name}, Figma has no ${p.figma}${p.toggle ? " or " + p.toggle : ""}`, "add-slot");
      else add(p.name, `Code has ${p.name}, Figma has no ${p.figma}`, "design");
      continue;
    }
    if (p.kind === "number" && (f.type === "VARIANT" || f.type === "TEXT")) continue;
    if (f.type !== want) { add(p.name, `Figma ${p.figma} is ${f.type.toLowerCase().replace("_", " ")}, spec expects ${want.toLowerCase().replace("_", " ")}`, "design"); continue; }
    if (want === "VARIANT" && p.values) {
      const expected = Object.values(p.values).concat(p.figmaExtra || []).map(lc);
      const have = (f.options || []).map(lc);
      const miss = Object.values(p.values).filter((v) => !have.includes(lc(v)));
      const extra = (f.options || []).filter((o) => !expected.includes(lc(o)));
      if (miss.length) add(p.name, `Figma ${p.figma} is missing ${miss.join(", ")}`, "design");
      if (extra.length) add(p.name, `Figma ${p.figma} has ${extra.join(", ")}, the spec doesn't`, "to-spec");
    }
    if (p.toggle && !byName.has(lc(p.toggle))) add(p.name, `Figma has no ${p.toggle} switch for ${p.figma}`, p.kind === "slot" ? "add-toggle" : "design");
  }
  for (const f of comp.props) if (!used.has(lc(f.name))) add(f.name, `Figma has ${f.name}, the spec doesn't`, "to-spec");
  return out;
}

const camel = (s) => s.replace(/^show\s+/i, "").split(/[\s-]+/).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w.toLowerCase())).join("");

// Figma is newer: fold what Figma has into the spec. Returns { spec, changes: [text] }.
function specFromFigma(specIn, comp) {
  const spec = JSON.parse(JSON.stringify(specIn));
  const changes = [];
  const findings = checkFigma(spec, comp).filter((x) => x.fix === "to-spec");
  for (const x of findings) {
    const f = comp.props.find((p) => lc(p.name) === lc(x.prop) || (x.prop && spec.props.find((s) => s.name === x.prop && lc(s.figma) === lc(p.name))));
    const existing = spec.props.find((s) => s.name === x.prop);
    if (existing && existing.values && f && f.options) {
      // New variant options: add them, the code check will then ask for them in code.
      for (const o of f.options) if (!Object.values(existing.values).map(lc).includes(lc(o)) && !(existing.figmaExtra || []).map(lc).includes(lc(o))) {
        existing.values[lc(o)] = o; changes.push(`${spec.component}: ${existing.name} gets ${lc(o)}`);
      }
      continue;
    }
    if (!f) continue;
    if (f.type === "BOOLEAN" && /^show\s+/i.test(f.name)) {
      // "Show icon" belongs to the Icon slot if there is one, else it's a yes or no.
      const target = comp.props.find((p) => p.type === "INSTANCE_SWAP" && lc(p.name) === lc(f.name.replace(/^show\s+/i, "")));
      const slot = spec.props.find((s) => target && lc(s.figma) === lc(target.name));
      if (slot) { slot.toggle = f.name; slot.optional = true; changes.push(`${spec.component}: ${slot.name} can be hidden`); continue; }
      if (target) continue; // the slot itself is added below, with this toggle
    }
    const name = camel(f.name);
    const p = { name, kind: f.type === "INSTANCE_SWAP" ? "slot" : f.type === "TEXT" ? "text" : f.type === "BOOLEAN" ? "boolean" : "enum", code: name, figma: f.name };
    if (f.type === "VARIANT") p.values = Object.fromEntries((f.options || []).map((o) => [lc(o), o]));
    if (f.type === "INSTANCE_SWAP") {
      const t = comp.props.find((q) => q.type === "BOOLEAN" && lc(q.name) === "show " + lc(f.name));
      if (t) { p.toggle = t.name; p.optional = true; }
    }
    if (spec.props.some((s) => s.name === name)) continue;
    spec.props.push(p);
    changes.push(`${spec.component}: new ${p.kind} ${name}${p.values ? " (" + Object.keys(p.values).join(", ") + ")" : ""}`);
  }
  return { spec, changes };
}

if (typeof module !== "undefined") module.exports = { checkFigma, specFromFigma };
