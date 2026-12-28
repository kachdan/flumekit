import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

/** Events per hour, 3 AM to now (just after 2 AM). Adds up to 1,912. */
const events = [52, 56, 60, 65, 54, 46, 43, 49, 57, 148, 92, 62, 55, 52, 61, 67, 59, 54, 58, 77, 83, 96, 142, 324];
/** What the same hour usually brings. */
const usual = [60, 58, 60, 62, 58, 54, 52, 54, 60, 64, 66, 64, 60, 58, 62, 66, 62, 60, 60, 62, 63, 64, 65, 64];
export const NOW = 23;
const NOON = 9;

// Geometry, in real pixels. Only the width changes with the screen.
const HEIGHT = 214, BASE = 190, SCALE = 0.506;
// The story, in milliseconds: the day fills in, noon breaks the surface, then this hour does.
const NOON_AT = 1350, HIT = 3000, SETTLED = 6000;
const barStart = (i: number) => 450 + i * 75 + (i > NOON ? 500 : 0);
/** When an alert from this hour lands in the table. Alerts from this hour land one by one, oldest first. */
const landAt = (hour: number, order: number, count: number) => (hour === NOW ? HIT + 300 + (count - 1 - order) * 170 : barStart(hour) + 350);

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const ease = (p: number) => 1 - (1 - clamp(p)) ** 3;
const overshoot = (p: number) => { const q = clamp(p) - 1; return 1 + 2.4 * q ** 3 + 1.4 * q ** 2; };
const headline = (t: number) => (t < NOON_AT ? "A usual day so far" : t < HIT ? "Busier than usual at noon" : "5 times busier than usual this hour");
const eventsUntil = (t: number) => Math.round(events.reduce((sum, v, i) => sum + v * (i === NOW ? ease((t - HIT) / 700) : ease((t - barStart(i)) / 520)), 0));

function hourName(i: number) {
  if (i === NOW) return "This hour";
  const h = (i + 3) % 24;
  return h === 12 ? "Noon hour" : `${h % 12 || 12} ${h < 12 ? "AM" : "PM"} hour`;
}

/** "14m" is this hour, "2h" is 2 hours back. */
export const hourOf = (seen: string) => (seen.endsWith("h") ? NOW - parseInt(seen, 10) : NOW);

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// The full story plays on the first visit. Coming back to the page shows the result right away.
let played = false;

interface Props {
  /** Hour picked from the table or the chart, or null. */
  hour: number | null;
  onHour: (hour: number | null) => void;
  /** Hours of the alerts in the table, in row order. */
  alertHours: number[];
  /** How many of those rows have landed so far, as a list of flags. */
  onLanded: (landed: boolean[] | null) => void;
}

/**
 * The water level. The line is a usual day, the bars are what really happened.
 * When something is wrong, that hour breaks the surface, and the live hour tints the water beside it.
 */
export function WaterLevel({ hour, onHour, alertHours, onLanded }: Props) {
  const plot = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const clock = useRef(played || reduced() ? SETTLED : 0);
  const width = useRef(800);
  const [playing, setPlaying] = useState(() => !reduced());
  const [title, setTitle] = useState(() => headline(clock.current));
  const [total, setTotal] = useState(() => eventsUntil(clock.current));
  const [spoken, setSpoken] = useState("");
  const latest = useRef({ hour, alertHours, onLanded, landed: "" });
  latest.current = { ...latest.current, hour, alertHours, onLanded };

  const draw = useCallback(() => {
    const root = svg.current; if (!root) return;
    const t = clock.current, W = width.current, sel = latest.current.hour;
    const get = (name: string) => root.querySelector<SVGElement>(`[data-part="${name}"]`)!;
    const put = (el: Element, a: Record<string, string | number>) => { for (const k in a) el.setAttribute(k, String(a[k])); };
    const step = W / 24, bw = Math.max(5, step * 0.76), nowX = 23.5 * step, noonX = 9.5 * step;
    const rise = ease(t / 800), s = (t - HIT - 120) / 1000, s2 = (t - NOON_AT) / 1000;

    const level = (x: number) => {
      const f = clamp((x / W) * 24 - 0.5, 0, 23), i = Math.floor(f), p = f - i, k = p * p * (3 - 2 * p);
      return usual[i] + ((usual[i + 1] ?? usual[i]) - usual[i]) * k;
    };
    const ripple = (x: number, from: number, age: number, size: number) => {
      const d = Math.abs(x - from);
      return age > 0 && age < 3.2 && d < age * 620 ? size * Math.exp(-age * 1.35) * Math.exp(-d / (W * 0.42)) * Math.sin(d / 17 - age * 12) : 0;
    };
    const surface = (x: number) => BASE - level(x) * SCALE * rise + ripple(x, nowX, s, 11) + ripple(x, noonX, s2, 6);

    root.querySelectorAll<SVGPathElement>("[data-bar]").forEach((bar, i) => {
      const p = i === NOW ? overshoot((t - HIT) / 650) : i === NOON ? overshoot((t - barStart(NOON)) / 600) : ease((t - barStart(i)) / 520);
      const h = Math.max(0, events[i] * SCALE * p), x = i * step + (step - bw) / 2, r = Math.min(bw / 4, h, 5);
      put(bar, { d: `M${x} ${BASE}V${BASE - h + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${BASE}Z`, opacity: sel === null || sel === i ? 1 : 0.3 });
    });

    const points: string[] = [], near: string[] = [], tintX = W * 0.72;
    for (let x = 0; x < W; x += 4) { const p = `${x} ${surface(x).toFixed(1)}`; points.push(p); if (x >= tintX) near.push(p); }
    const end = `${W} ${surface(W).toFixed(1)}`; points.push(end); near.push(end);
    const line = `M${points.join("L")}`, body = `${line}L${W} ${BASE}L0 ${BASE}Z`;
    put(get("line"), { d: line, opacity: rise }); put(get("water"), { d: body }); put(get("water-clip"), { d: body });

    // The live hour. Its color fades into the water beside it, never a glow around the bar.
    const live = ease((t - HIT - 350) / 900) * (sel === null || sel === NOW ? 1 : 0.25);
    const breath = 0.78 + 0.22 * Math.sin(Math.max(0, t - HIT - 350) / 900);
    put(get("tint"), { x: tintX, width: W - tintX, opacity: live * breath * 0.55 });
    put(get("tint-line"), { d: `M${near.join("L")}`, opacity: live });

    root.querySelectorAll("[data-drop]").forEach((drop, i) => {
      const a = s - 0.02 * i, v = 95 + ((i * 53) % 70), y = BASE - 64 * SCALE - v * a * 2.1 + 330 * a * a;
      put(drop, { cx: nowX + (i - 4) * 11 * (1 + a * 2.2), cy: y, opacity: a > 0 && a < 1.4 && y < BASE - 60 * SCALE ? 0.9 : 0 });
    });

    put(get("base"), { x2: W });
    put(get("axis-noon"), { x: noonX }); put(get("axis-now"), { x: W });
    put(get("usual"), { opacity: rise });
    const noonOn = sel === null ? ease((t - NOON_AT - 150) / 400) : 0, nowOn = sel === null ? ease((t - HIT - 300) / 400) : 0;
    put(get("noon-n"), { x: noonX, opacity: noonOn }); put(get("noon-l"), { x: noonX, opacity: noonOn });
    put(get("now-n"), { x: nowX - bw / 2 - 12, opacity: nowOn }); put(get("now-l"), { x: nowX - bw / 2 - 12, opacity: nowOn });

    setTitle(headline(t)); setTotal(eventsUntil(t));
    const { alertHours: hours, onLanded: tell } = latest.current, live5 = hours.filter((h) => h === NOW).length;
    let order = 0;
    const flags = hours.map((h) => t >= landAt(h, h === NOW ? order++ : 0, live5));
    const key = flags.every(Boolean) ? "all" : flags.join();
    if (key !== latest.current.landed) { latest.current.landed = key; tell(key === "all" ? null : flags); }
  }, []);

  useEffect(() => {
    if (!playing) { draw(); return; }
    let frame = 0, last = performance.now();
    const tick = (now: number) => {
      clock.current += Math.min(50, now - last); last = now;
      if (clock.current >= HIT) played = true;
      draw(); frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, draw]);

  useEffect(() => { draw(); }, [hour, alertHours, draw]);

  useEffect(() => {
    const el = plot.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => { width.current = Math.max(240, e.contentRect.width); draw(); });
    ro.observe(el); return () => ro.disconnect();
  }, [draw]);

  // Nobody waits for a chart. Any click or key finishes the story and shows every alert.
  useEffect(() => {
    const finish = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-replay]")) return;
      if (clock.current < SETTLED) { clock.current = SETTLED; played = true; draw(); }
    };
    window.addEventListener("pointerdown", finish, true); window.addEventListener("keydown", finish, true);
    return () => { window.removeEventListener("pointerdown", finish, true); window.removeEventListener("keydown", finish, true); };
  }, [draw]);

  const at = (e: React.PointerEvent) => {
    const box = plot.current!.getBoundingClientRect();
    onHour(clamp(Math.floor(((e.clientX - box.left) / box.width) * 24), 0, 23));
  };
  const describe = (i: number) => {
    const n = alertHours.filter((h) => h === i).length;
    return { name: `${hourName(i)}: ${events[i]} events`, more: `Usually ${usual[i]}${n ? `, ${n} ${n === 1 ? "alert" : "alerts"} below` : ""}` };
  };
  const tip = hour === null ? null : describe(hour);

  return (
    <section className="op-card op-water" aria-labelledby="water-h">
      <div className="op-water__head">
        <div>
          <h2 id="water-h" className="op-water__title">{title}</h2>
          <p className="op-muted op-water__total">{total.toLocaleString("en-US")} events in the last 24 hours</p>
        </div>
        <div className="op-water__controls">
          <button type="button" className="op-icon-btn" data-replay aria-label="Replay" title="Replay"
            onClick={() => { onHour(null); clock.current = 0; setPlaying(true); draw(); }}><RotateCcw aria-hidden="true" /></button>
          <button type="button" className="op-icon-btn" aria-label={playing ? "Pause motion" : "Play motion"} title={playing ? "Pause motion" : "Play motion"}
            onClick={() => setPlaying(!playing)}>{playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</button>
        </div>
      </div>
      <div ref={plot} className="op-water__plot" tabIndex={0} role="group"
        aria-label="Events per hour over the last 24 hours. Near the usual level of about 60, with 148 at noon, 142 an hour ago and 324 this hour. Use the left and right arrow keys to read each hour."
        onPointerMove={at} onPointerDown={at} onPointerLeave={(e) => { if (e.pointerType === "mouse") onHour(null); }}
        onBlur={() => { onHour(null); setSpoken(""); }}
        onKeyDown={(e) => {
          if (e.key === "Escape") { onHour(null); return; }
          const move = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
          if (!move) return;
          e.preventDefault();
          const next = hour === null ? NOW : clamp(hour + move, 0, 23), d = describe(next);
          onHour(next); setSpoken(`${d.name}. ${d.more}`);
        }}>
        <svg ref={svg} height={HEIGHT} aria-hidden="true">
          <defs>
            <linearGradient id="op-now" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--op-water-now)" /><stop offset="1" stopColor="var(--op-water-now-deep)" /></linearGradient>
            <linearGradient id="op-body" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--fk-color-accent-default)" stopOpacity="0.42" /><stop offset="1" stopColor="var(--fk-color-accent-default)" stopOpacity="0.1" /></linearGradient>
            {/* In real pixels, so a level line still gets its color. */}
            <linearGradient id="op-tint" x1="0" x2="1"><stop offset="0" stopColor="var(--op-water-now)" stopOpacity="0" /><stop offset="1" stopColor="var(--op-water-now)" /></linearGradient>
            <clipPath id="op-water-clip"><path data-part="water-clip" /></clipPath>
          </defs>
          {events.map((n, i) => (
            <path key={i} data-bar fill={i === NOW ? "url(#op-now)" : n / usual[i] > 1.2 ? (i < 12 ? "var(--fk-color-status-info-default)" : "var(--fk-color-status-warning-default)") : "var(--op-water-bar)"} />
          ))}
          <path data-part="water" fill="url(#op-body)" />
          <path data-part="line" fill="none" stroke="var(--fk-color-accent-default)" strokeWidth="2.5" strokeLinecap="round" />
          <g className="op-water__tint">
            <rect data-part="tint" y="0" height={BASE} fill="url(#op-tint)" clipPath="url(#op-water-clip)" />
            <path data-part="tint-line" fill="none" stroke="url(#op-tint)" strokeWidth="2.5" />
          </g>
          {Array.from({ length: 9 }, (_, i) => <circle key={i} data-drop r={1.6 + ((i * 7) % 3) * 0.7} fill="var(--fk-color-accent-default)" opacity="0" />)}
          <line data-part="base" y1={BASE} y2={BASE} stroke="var(--fk-color-border-default)" />
          <text x="0" y={BASE + 20}>3 AM</text>
          <text data-part="axis-noon" y={BASE + 20} textAnchor="middle">Noon</text>
          <text data-part="axis-now" y={BASE + 20} textAnchor="end">Now</text>
          <text data-part="usual" className="op-water__usual" x="0" y={BASE - 64 * SCALE - 16}>Usual level</text>
          <text data-part="noon-n" className="op-water__noon" y={BASE - 148 * SCALE - 26} textAnchor="middle">148 events</text>
          <text data-part="noon-l" y={BASE - 148 * SCALE - 9} textAnchor="middle">medium, handled</text>
          <text data-part="now-n" className="op-water__now" y={BASE - 324 * SCALE + 18} textAnchor="end">324 events</text>
          <text data-part="now-l" y={BASE - 324 * SCALE + 37} textAnchor="end">usually 64</text>
        </svg>
        {tip && hour !== null && (
          <div className="op-water__tip" aria-hidden="true" data-side={hour > 18 ? "left" : hour < 4 ? "start" : "above"}
            style={{ left: `${((hour > 18 ? hour : hour < 4 ? 0 : hour + 0.5) / 24) * 100}%`, top: Math.max(0, BASE - events[hour] * SCALE) }}>
            <strong>{tip.name}</strong>{tip.more}
          </div>
        )}
        <span className="op-visually-hidden" aria-live="polite">{spoken}</span>
      </div>
    </section>
  );
}
