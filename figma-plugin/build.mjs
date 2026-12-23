// Builds the plugin into figma-plugin/dist: inlines core.js into ui.html.
import fs from "node:fs";
const dir = new URL(".", import.meta.url).pathname;
fs.mkdirSync(dir + "dist", { recursive: true });
const core = fs.readFileSync(dir + "src/core.js", "utf8");
const ui = fs.readFileSync(dir + "src/ui.html", "utf8").replace("/*CORE*/", () => core);
fs.writeFileSync(dir + "dist/ui.html", ui);
fs.copyFileSync(dir + "src/code.js", dir + "dist/code.js");
fs.copyFileSync(dir + "manifest.json", dir + "dist/manifest.json");
console.log("Built figma-plugin/dist");
