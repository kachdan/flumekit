// Builds the plugin into figma-plugin/dist: inlines core.js into ui.html.
import fs from "node:fs";
const dir = new URL(".", import.meta.url).pathname;
fs.mkdirSync(dir + "dist", { recursive: true });
const core = fs.readFileSync(dir + "src/core.js", "utf8");
const ui = fs.readFileSync(dir + "src/ui.html", "utf8").replace("/*CORE*/", () => core);
fs.writeFileSync(dir + "dist/ui.html", ui);
const spec = fs.readFileSync(dir + "src/spec-core.js", "utf8");
const addSlot = fs.readFileSync(dir + "src/add-slot.js", "utf8");
fs.writeFileSync(dir + "dist/ui.html", ui.replace("/*SPEC*/", () => spec));
fs.writeFileSync(dir + "dist/code.js", fs.readFileSync(dir + "src/code.js", "utf8").replace("/*ADD_SLOT*/", () => addSlot));
fs.copyFileSync(dir + "manifest.json", dir + "dist/manifest.json");
console.log("Built figma-plugin/dist");
