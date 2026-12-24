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

type Group = "Color" | "Shape" | "Space" | "Type";
const groupOf = (p: string): Group =>
  isColor(p) && !/radius|width|style/.test(p) ? "Color"
  : /radius|border-width|outline-width|outline-offset/.test(p) ? "Shape"
  : /font|line-height|letter-spacing|text-/.test(p) ? "Type" : "Space";
const GROUPS: Group[] = ["Color", "Shape", "Space", "Type"];

// ".fk-button .fk-button--primary .fk-button--md" becomes Button, with primary and md as chips.
function partLabel(el: Element) {
  const fk = Array.from(el.classList).filter((c) => c.startsWith("fk-"));
  if (!fk.length) return { title: el.tagName.toLowerCase(), chips: [] as string[] };
  const base = fk.find((c) => !c.includes("--")) || fk[0];
  const [block, elem] = base.replace(/^fk-/, "").split("__");
  const cap = (x: string) => x.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  return { title: cap(block) + (elem ? " · " + elem.replace(/-/g, " ") : ""), chips: fk.filter((c) => c.includes("--")).map((c) => c.split("--")[1]) };
}
const cur = () => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
const leaf = (path: string) => path.split(".").slice(-2).join(".");

function Pill({ v, label }: { v: string; label?: string }) {
  const isC = /^#|^rgb/.test(v);
  return <span className="fk-insp__pill">{isC && <span className="fk-insp__sw" style={{ background: v }} aria-hidden="true" />}{label && <b>{label}</b>}{v}</span>;
}

function TokenRow({ d, tk }: { d: Decl; tk: string }) {
  const t = TOKENS[tk];
  const via = t ? (cur() === "dark" ? t.darkRef : t.lightRef) : undefined;
  return (
    <div className="fk-insp__tr">
      <div className="fk-insp__trTop">
        <span className="fk-insp__propName">{d.prop}{d.state && <span className="fk-insp__state">{d.state}</span>}</span>
        <span className="fk-insp__vals">
          {t ? (t.light === t.dark ? <Pill v={show(t.light)} /> : <><Pill v={t.light} label="L" /><Pill v={t.dark} label="D" /></>) : null}
        </span>
      </div>
      <div className="fk-insp__chain">
        <span className={"fk-insp__chip fk-insp__chip--" + (t?.tier || "x")}>{t ? t.path : tk}</span>
        {via && <><span className="fk-insp__arrow" aria-hidden="true">→</span><span className="fk-insp__chip fk-insp__chip--primitive">{TOKENS[via]?.path ?? via}</span></>}
      </div>
      {t && (
        <div className="fk-insp__meta">
          <span>Figma {t.figma.replace(" / ", " › ")}</span>
          {groupOf(d.prop) === "Color" && t.usedBy.length > 0 && <span>Also in {t.usedBy.filter((c) => c).join(", ")}</span>}
        </div>
      )}
    </div>
  );
}

function Card({ info, pinned, onPin }: { info: Info; pinned: boolean; onPin: () => void }) {
  const { decls, contrast, box, el } = info;
  const [tab, setTab] = useState<Group>("Color");
  const raws = decls.filter((d) => d.raw);
  const tokened = decls.filter((d) => d.tokens.length);
  const byGroup = (g: Group) => tokened.filter((d) => groupOf(d.prop) === g);
  useEffect(() => { const first = GROUPS.find((g) => byGroup(g).length); if (first && !byGroup(tab).length) setTab(first); }, [info]);
  const min = contrast?.large ? 3 : 4.5;
  const reach = new Set<string>();
  byGroup("Color").forEach((d) => d.tokens.forEach((tk) => TOKENS[tk]?.usedBy.forEach((c) => reach.add(c))));
  const { title, chips } = partLabel(el);
  const W = 400;
  const below = box.bottom + 12, above = box.top - 12;
  const top = below + 420 < window.innerHeight ? below : Math.max(8, above - 420);
  const left = Math.max(8, Math.min(box.left, window.innerWidth - W - 8));
  const cPass = contrast ? contrast.light >= min && contrast.dark >= min : null;
  return (
    <div className="fk-insp__card" style={{ top, left, width: W }} role="dialog" aria-label={`Inspect ${title}`}>
      <header className="fk-insp__head">
        <div>
          <div className="fk-insp__title">{title}</div>
          <div className="fk-insp__chips">{chips.map((c) => <span key={c} className="fk-insp__tag">{c}</span>)}</div>
        </div>
        <button type="button" className="fk-insp__pin" aria-pressed={pinned} onClick={onPin}>{pinned ? "Pinned" : "Pin"}</button>
      </header>

      <div className="fk-insp__health">
        <div className={"fk-insp__h " + (raws.length ? "bad" : "ok")}>
          <span className="fk-insp__hk">Tokens</span>
          <span className="fk-insp__hv">{raws.length ? `${raws.length} raw` : `${tokened.length} of ${tokened.length}`}</span>
        </div>
        <div className={"fk-insp__h " + (cPass === null ? "na" : cPass ? "ok" : "bad")}>
          <span className="fk-insp__hk">Contrast</span>
          <span className="fk-insp__hv">{contrast ? `${contrast.light} · ${contrast.dark}` : "No text"}</span>
        </div>
        <div className="fk-insp__h na">
          <span className="fk-insp__hk">Reach</span>
          <span className="fk-insp__hv">{reach.size ? `${reach.size} component${reach.size === 1 ? "" : "s"}` : "This only"}</span>
        </div>
      </div>
      {contrast && <div className="fk-insp__hint">Contrast light · dark, needs {min} to 1. {cPass ? "Passes in both modes." : "Fails in at least one mode."}</div>}

      {raws.length > 0 && (
        <div className="fk-insp__raw">
          {raws.map((d) => { const ok = (allow as { allow: { match: string; reason: string }[] }).allow.find((a) => d.value.includes(a.match) || sameColor(a.match, d.raw!));
            return <div key={d.prop}><b>{d.prop}</b> uses <code>{d.raw}</code>, not a token. <span className="fk-insp__why">{ok ? "Written exception: " + ok.reason : "No exception on file, the drift check fails on this."}</span></div>; })}
        </div>
      )}

      <div className="fk-insp__tabs" role="tablist" aria-label="Token groups">
        {GROUPS.map((g) => (
          <button key={g} type="button" role="tab" aria-selected={tab === g} disabled={!byGroup(g).length} className="fk-insp__tab" onClick={() => setTab(g)}>
            {g}<span className="fk-insp__count">{byGroup(g).reduce((n, d) => n + d.tokens.length, 0)}</span>
          </button>
        ))}
      </div>
      <div className="fk-insp__list" role="tabpanel" aria-label={tab}>
        {byGroup(tab).flatMap((d) => d.tokens.map((tk) => <TokenRow key={d.prop + tk} d={d} tk={tk} />))}
        {!tokened.length && <div className="fk-insp__empty">No FlumeKit tokens on this part.</div>}
      </div>
      <footer className="fk-insp__foot">{pinned ? "Esc or Pin to let go" : "Click the part to pin this card"}</footer>
    </div>
  );
}

// Draws padding, radius and height on the real element, labeled with the token behind each.
function Anatomy({ info }: { info: Info }) {
  const { el, decls, box } = info;
  const cs = getComputedStyle(el);
  const find = (...props: string[]) => { for (const p of props) { const d = decls.find((x) => x.prop === p && x.tokens.length); if (d) return d.tokens; } return null; };
  const name = (tks: string[] | null, i = 0) => (tks ? leaf(TOKENS[tks[Math.min(i, tks.length - 1)]]?.path ?? tks[0]) : null);
  const pad = { top: parseFloat(cs.paddingTop), right: parseFloat(cs.paddingRight), bottom: parseFloat(cs.paddingBottom), left: parseFloat(cs.paddingLeft) };
  const sh = find("padding");
  const tok = {
    top: name(find("padding-top", "padding-block-start", "padding-block")) ?? name(sh, 0),
    left: name(find("padding-left", "padding-inline-start", "padding-inline")) ?? name(sh, 1),
  };
  const h = name(find("height", "min-height", "block-size"));
  const r = name(find("border-radius"));
  return (
    <div className="fk-insp__anat" style={{ top: box.top, left: box.left, width: box.width, height: box.height }} aria-hidden="true">
      {pad.top > 0 && <div className="fk-insp__pad" style={{ top: 0, left: 0, right: 0, height: pad.top }} />}
      {pad.bottom > 0 && <div className="fk-insp__pad" style={{ bottom: 0, left: 0, right: 0, height: pad.bottom }} />}
      {pad.left > 0 && <div className="fk-insp__pad" style={{ top: pad.top, bottom: pad.bottom, left: 0, width: pad.left }} />}
      {pad.right > 0 && <div className="fk-insp__pad" style={{ top: pad.top, bottom: pad.bottom, right: 0, width: pad.right }} />}
      {tok.left && pad.left > 0 && <span className="fk-insp__lbl" style={{ left: 2, top: "50%", transform: "translateY(-50%)" }}>{tok.left} {Math.round(pad.left)}</span>}
      {tok.top && pad.top > 0 && <span className="fk-insp__lbl" style={{ top: -18, left: "50%", transform: "translateX(-50%)" }}>{tok.top} {Math.round(pad.top)}</span>}
      {h && <span className="fk-insp__lbl fk-insp__lbl--h" style={{ left: "100%", top: "50%", transform: "translate(8px, -50%)" }}>{h} {Math.round(box.height)}</span>}
      {r && <span className="fk-insp__lbl fk-insp__lbl--r" style={{ top: -18, left: -2 }}>{r} {cs.borderTopLeftRadius}</span>}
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
      <Anatomy info={info} />
      <Card info={info} pinned={pinned} onPin={() => setPinned((p) => !p)} />
    </>
  );
}
