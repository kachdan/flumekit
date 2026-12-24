// Drift check. Fails when a component's CSS uses a raw color instead of a token,
// and lists raw sizes as warnings. Known exceptions live in tokens/drift-allowlist.json,
// each with a reason, so an exception is a decision someone wrote down, not an accident.
import fs from "node:fs";

const allow = JSON.parse(fs.readFileSync("tokens/drift-allowlist.json", "utf8")).allow;
const isAllowed = (file, text) => allow.some((a) => a.file === file && text.includes(a.match));
const COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|lab|lch)\([^)]*\)|\b(?:white|black|red|blue|green|orange|purple|gray|grey)\b(?!-)/g;
const SIZE = /(?<![\w(-])(?!0px)\d*\.?\d+(?:px|rem)\b/g;

const errors = [], warnings = [];
for (const file of fs.readdirSync("src").filter((f) => f.endsWith(".css"))) {
  const lines = fs.readFileSync("src/" + file, "utf8").split("\n");
  let inComment = false;
  lines.forEach((raw, i) => {
    let line = raw;
    if (inComment) { const end = line.indexOf("*/"); if (end < 0) return; line = line.slice(end + 2); inComment = false; }
    line = line.replace(/\/\*.*?\*\//g, "");
    const open = line.indexOf("/*"); if (open >= 0) { line = line.slice(0, open); inComment = true; }
    const decl = line.trim();
    if (!decl || /^[.@:\[\w-][^:]*\{\s*$/.test(decl)) return;
    for (const m of decl.matchAll(COLOR)) if (!isAllowed(file, decl)) errors.push(`${file}:${i + 1}  raw color ${m[0]}  →  ${decl}`);
    for (const m of decl.matchAll(SIZE)) if (!isAllowed(file, decl)) warnings.push(`${file}:${i + 1}  raw size ${m[0]}`);
  });
}
const byFile = {};
for (const w of warnings) { const f = w.split(":")[0]; byFile[f] = (byFile[f] || 0) + 1; }
console.log(`Drift check: ${errors.length} raw colors, ${warnings.length} raw sizes, ${allow.length} written exceptions.`);
if (warnings.length) console.log("Raw sizes by file (warning only): " + Object.entries(byFile).map(([f, n]) => `${f} ${n}`).join(", "));
if (errors.length) { console.error("Raw colors must use a token, or be added to tokens/drift-allowlist.json with a reason:\n" + errors.join("\n")); process.exit(1); }
