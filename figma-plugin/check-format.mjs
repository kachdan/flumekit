// Fails if a token file is not valid JSON or would be reformatted by Token Sync.
import fs from "node:fs";
import vm from "node:vm";
const ctx = { module: { exports: {} } };
vm.runInNewContext(fs.readFileSync(new URL("./src/core.js", import.meta.url), "utf8"), ctx);
const { parseTokens, stringify } = ctx.module.exports;
let bad = 0;
for (const f of fs.readdirSync("tokens").filter((n) => n.endsWith(".tokens.json"))) {
  const text = fs.readFileSync("tokens/" + f, "utf8");
  try {
    if (stringify(parseTokens(text)) !== text) { console.error(`${f}: formatting differs from 2-space JSON`); bad++; }
    else console.log(`${f}: ok`);
  } catch (e) { console.error(`${f}: not valid JSON, ${e.message}`); bad++; }
}
process.exit(bad ? 1 : 0);
