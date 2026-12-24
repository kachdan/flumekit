// Inspect mode. Turn it on in the toolbar, then hover or tab to any part of a component.
// The card shows, for that part: each token it uses and the chain behind it, the value in
// light and dark, text contrast in both modes, any raw value that skips the tokens,
// the matching Figma variable, and every other component that uses the same token.
// Click to pin the card, Escape to let go.
import { useEffect, useRef, useState } from "react";
import map from "../dist/token-map.json";
import allow from "../tokens/drift-allowlist.json";

type Tok = { path: string; tier: string; figma: string; light: string; dark: string; lightRef?: string; darkRef?: string; usedBy: string[]; description?: string };
const TOKENS = (map as { tokens: Record<string, Tok> }).tokens;
const RAW_COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch)\([^)]*\)/;
const isColor = (p: string) => /color|background|border|shadow|outline|fill|stroke/.test(p);
const SKIP = new Set(["transition", "transition-property", "transition-duration", "transition-timing-function", "animation", "will-change", "content"]);

type Decl = { prop: string; value: string; tokens: string[]; raw: string | null; state: string | null };
type Contrast = { light: number; dark: number; large: boolean } | null;
type Info = { el: Element; part: string; decls: Decl[]; contrast: Contrast; box: DOMRect };

function rulesFor(el: Element): Decl[] {
  const found = new Map<string, Decl>();
  const visit = (rules: CSSRuleList) => {
    for (const r of Array.from(rules)) {
      if (r instanceof CSSStyleRule) {
        let hit = false;
        try { hit = el.matches(r.selectorText); } catch { hit = false; }
        if (hit) {
          for (let i = 0; i < r.style.length; i++) {
            const prop = r.style[i];
            if (prop.startsWith("--") || SKIP.has(prop)) continue;
            const value = r.style.getPropertyValue(prop).trim();
            const tokens = [...new Set([...value.matchAll(/var\((--fk-[\w-]+)/g)].map((m) => m[1]))];
            const rawMatch = value.replace(/var\([^)]*\)/g, "").match(RAW_COLOR);
            const st = r.selectorText.match(/:(hover|active|focus-visible|checked|disabled)|\[aria-(?:checked|selected|current|invalid)[^\]]*\]/);
            if (tokens.length || rawMatch) found.set(prop, { prop, value, tokens, raw: rawMatch ? rawMatch[0] : null, state: st ? st[0].replace(/^:/, "").replace(/^\[aria-([\w-]+).*$/, "$1") : null });
          }
        }
        if (r.cssRules && r.cssRules.length) visit(r.cssRules);
      } else if ("cssRules" in r && (r as CSSGroupingRule).cssRules) {
        visit((r as CSSGroupingRule).cssRules);
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try { visit(sheet.cssRules); } catch { /* cross origin sheet, skip */ }
  }
  return [...found.values()];
}

const lum = (c: string) => {
  const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
  if (!m) return null;
  const ch = [m[1], m[2], m[3]].map((v) => { const s = +v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return { l: 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2], a: m[4] === undefined ? 1 : +m[4] };
};
function bgOf(el: Element): string {
  let n: Element | null = el;
  while (n) { const bg = getComputedStyle(n).backgroundColor; const L = lum(bg); if (L && L.a > 0.5) return bg; n = n.parentElement; }
  return "rgb(255, 255, 255)";
}
function ratio(el: Element) {
  const fg = lum(getComputedStyle(el).color), bg = lum(bgOf(el));
  if (!fg || !bg) return 0;
  const [a, b] = [fg.l, bg.l].sort((x, y) => y - x);
  return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100;
}
function contrastBothModes(el: Element): Contrast {
  const hasText = !!el.textContent && el.textContent.trim().length > 0 && el.children.length <= 3;
  if (!hasText) return null;
  const scope = el.closest("[data-theme]") as HTMLElement | null;
  const root = document.documentElement;
  const before = { scope: scope?.getAttribute("data-theme"), root: root.getAttribute("data-theme") };
  const set = (t: string) => { scope?.setAttribute("data-theme", t); root.setAttribute("data-theme", t); };
  // Styles are recomputed synchronously and nothing paints in between, so the page never flickers.
  // Transitions are paused for that instant, otherwise the browser reports the color mid-fade.
  const freeze = document.createElement("style");
  freeze.textContent = "*,*::before,*::after{transition:none!important;animation:none!important}";
  document.head.appendChild(freeze);
  set("light"); const light = ratio(el);
  set("dark"); const dark = ratio(el);
  if (before.scope) scope!.setAttribute("data-theme", before.scope);
  if (before.root) root.setAttribute("data-theme", before.root);
  getComputedStyle(el).color;
  freeze.remove();
  const cs = getComputedStyle(el);
  const size = parseFloat(cs.fontSize), weight = parseInt(cs.fontWeight, 10);
  return { light, dark, large: size >= 24 || (size >= 18.66 && weight >= 700) };
}
// Typography tokens point at other tokens; show the value behind them.
const show = (v: string) => { const t = TOKENS["--fk-" + v.replace(/\./g, "-")]; return t ? t.light : v; };
// The browser may rewrite rgb(255 255 255 / 0.28) as #ffffff47, so compare both spellings.
const hex8 = (c: string) => { const m = c.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[/,]\s*([\d.]+))?\s*\)/); if (!m) return c.toLowerCase();
  const h = (n: number) => Math.round(n).toString(16).padStart(2, "0"); const a = m[4] === undefined ? "" : h(+m[4] * 255); return "#" + h(+m[1]) + h(+m[2]) + h(+m[3]) + (a === "ff" ? "" : a); };
const sameColor = (a: string, b: string) => hex8(a) === hex8(b) || a.toLowerCase() === b.toLowerCase();
const partName = (el: Element) => {
  const fk = Array.from(el.classList).filter((c) => c.startsWith("fk-"));
  return fk.length ? "." + fk.join(" .") : el.tagName.toLowerCase();
};

function Chain({ name }: { name: string }) {
  const t = TOKENS[name];
  if (!t) return <code>{name}</code>;
  const mode = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  const via = mode === "dark" ? t.darkRef : t.lightRef;
  return (
    <span>
      <code>{t.path}</code>
      {via && <> <span aria-hidden="true">→</span> <code>{TOKENS[via]?.path ?? via}</code></>}
    </span>
  );
}

function Swatch({ v }: { v: string }) {
  return /^#|^rgb/.test(v) ? <span className="fk-insp__sw" style={{ background: v }} aria-hidden="true" /> : null;
}

function Card({ info, pinned }: { info: Info; pinned: boolean }) {
  const { decls, contrast, part, box } = info;
  const raws = decls.filter((d) => d.raw);
  const min = (l: boolean) => (l ? 3 : 4.5);
  const top = Math.min(window.innerHeight - 24, box.bottom + 8);
  const left = Math.max(8, Math.min(box.left, window.innerWidth - 376));
  return (
    <div className="fk-insp__card" style={{ top, left }} role="dialog" aria-label={`Inspect ${part}`}>
      <div className="fk-insp__head"><code>{part}</code><span>{pinned ? "Pinned, Esc to let go" : "Click to pin"}</span></div>
      {raws.length > 0 && (
        <div className="fk-insp__raw">
          <strong>Not from a token</strong>
          {raws.map((d) => { const ok = (allow as { allow: { match: string; reason: string }[] }).allow.find((a) => d.value.includes(a.match) || sameColor(a.match, d.raw!));
            return <div key={d.prop}><code>{d.prop}</code> uses <code>{d.raw}</code>{ok ? <div className="fk-insp__why">Written exception: {ok.reason}</div> : <div className="fk-insp__why">No exception on file. The drift check fails on this.</div>}</div>; })}
        </div>
      )}
      {contrast && (
        <div className="fk-insp__row">
          <div className="fk-insp__prop">Text contrast, needs {min(contrast.large)} to 1</div>
          <div className="fk-insp__vals">
            <span className={contrast.light >= min(contrast.large) ? "ok" : "bad"}>Light {contrast.light} to 1 {contrast.light >= min(contrast.large) ? "pass" : "fail"}</span>
            <span className={contrast.dark >= min(contrast.large) ? "ok" : "bad"}>Dark {contrast.dark} to 1 {contrast.dark >= min(contrast.large) ? "pass" : "fail"}</span>
          </div>
        </div>
      )}
      {decls.filter((d) => d.tokens.length && isColor(d.prop)).map((d) => (
        <div className="fk-insp__row" key={d.prop}>
          <div className="fk-insp__prop">{d.prop}{d.state && <span className="fk-insp__state">{d.state} state</span>}</div>
          {d.tokens.map((tk) => {
            const t = TOKENS[tk];
            return (
              <div key={tk} className="fk-insp__tok">
                <Chain name={tk} />
                {t && <div className="fk-insp__vals">{t.light === t.dark ? <span><Swatch v={show(t.light)} />{show(t.light)}</span> : <><span><Swatch v={t.light} />Light {t.light}</span><span><Swatch v={t.dark} />Dark {t.dark}</span></>}</div>}
                {t && <div className="fk-insp__figma">Figma: {t.figma}</div>}
                {t && t.usedBy.length > 0 && isColor(d.prop) && <div className="fk-insp__used">Also changes: {t.usedBy.join(", ")}</div>}
              </div>
            );
          })}
        </div>
      ))}
      {decls.filter((d) => d.tokens.length && !isColor(d.prop)).map((d) => (
        <div className="fk-insp__row" key={d.prop}>
          <div className="fk-insp__prop">{d.prop}{d.state && <span className="fk-insp__state">{d.state} state</span>}</div>
          {d.tokens.map((tk) => {
            const t = TOKENS[tk];
            return (
              <div key={tk} className="fk-insp__tok">
                <Chain name={tk} />
                {t && <div className="fk-insp__vals">{t.light === t.dark ? <span><Swatch v={show(t.light)} />{show(t.light)}</span> : <><span><Swatch v={t.light} />Light {t.light}</span><span><Swatch v={t.dark} />Dark {t.dark}</span></>}</div>}
                {t && <div className="fk-insp__figma">Figma: {t.figma}</div>}
                {t && t.usedBy.length > 0 && isColor(d.prop) && <div className="fk-insp__used">Also changes: {t.usedBy.join(", ")}</div>}
              </div>
            );
          })}
        </div>
      ))}
      {!decls.length && <div className="fk-insp__row">No FlumeKit styles on this part.</div>}
    </div>
  );
}

export function Inspector({ active }: { active: boolean }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [pinned, setPinned] = useState(false);
  const pinnedRef = useRef(false);
  pinnedRef.current = pinned;

  useEffect(() => {
    if (!active) { setInfo(null); setPinned(false); return; }
    const root = document.getElementById("storybook-root") || document.body;
    const inspect = (el: Element | null) => {
      if (!el || pinnedRef.current || !root.contains(el) || el.closest(".fk-insp__card")) return;
      setInfo({ el, part: partName(el), decls: rulesFor(el), contrast: contrastBothModes(el), box: el.getBoundingClientRect() });
    };
    const onMove = (e: MouseEvent) => inspect(e.target as Element);
    const onFocus = (e: FocusEvent) => inspect(e.target as Element);
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest(".fk-insp__card")) return;
      if (!root.contains(e.target as Node)) return;
      e.preventDefault(); e.stopPropagation();
      setPinned((p) => !p);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPinned(false); };
    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("focusin", onFocus, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousemove", onMove, true);
      document.removeEventListener("focusin", onFocus, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [active]);

  if (!active || !info) return null;
  const b = info.box;
  return (
    <>
      <div className="fk-insp__box" style={{ top: b.top, left: b.left, width: b.width, height: b.height }} aria-hidden="true" />
      <Card info={info} pinned={pinned} />
    </>
  );
}
