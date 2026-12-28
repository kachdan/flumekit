// The design system page shows Outpost inside a frame and changes its tokens from the outside.
// Open Outpost with ?demo and it holds still, and listens for a brand color, a corner size and a theme.

const params = new URLSearchParams(window.location.search);
export const isDemo = params.has("demo");
export const demoTheme: "dark" | "light" = isDemo && params.get("theme") === "light" ? "light" : "dark";

const brands = ["violet", "blue", "green", "orange"];
const corners = [2, 6, 12];

/** Points every violet step at the same step of another color. Text on the button stays readable, so light mode starts at 600. */
function setBrand(brand: string) {
  const root = document.documentElement.style;
  const steps: Record<number, number> = { 50: 50, 100: 100, 200: 200, 300: 300, 400: 600, 500: 600, 600: 700, 700: 700, 800: 800, 900: 900, 950: 950 };
  for (const [from, to] of Object.entries(steps)) {
    const name = `--fk-color-violet-${from}`;
    if (brand === "violet") root.removeProperty(name);
    else root.setProperty(name, `var(--fk-color-${brand}-${to})`);
  }
}

export function startDemo() {
  document.documentElement.dataset.demo = "";
  window.addEventListener("message", (e) => {
    // Only the page around the frame can ask, and only for values on the lists above.
    if (e.source !== window.parent || typeof e.data !== "object" || e.data?.type !== "outpost-demo") return;
    const { brand, corner, theme } = e.data;
    if (brands.includes(brand)) setBrand(brand);
    if (corners.includes(corner)) document.documentElement.style.setProperty("--fk-radius-control", `${corner}px`);
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  });
  window.parent.postMessage({ type: "outpost-ready" }, "*");
}
