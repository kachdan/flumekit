import preview from "../.storybook/preview";
import { Skeleton, SkeletonText } from "./Skeleton";

const meta = preview.meta({
  title: "Components/Skeleton",
  component: Skeleton,
  args: { shape: "text", width: 240 },
  parameters: { docs: { description: { component: [
    "**Why it exists.** To show the shape of what is coming, so the page doesn't jump when it arrives.",
    "",
    "**When to use.** Loads that take a moment, like switching pages or opening a panel. Match the real layout: text lines, controls, cards, avatars.",
    "",
    "**When not to use.** For a quick action under a few hundred milliseconds, show nothing. For a long task with known progress, use a progress bar.",
    "",
    "**Rules it follows.** Corners follow the role of what it stands in for. A slow flow gradient between 2 tokens, the light that means something is on its way, never a glow. Still under reduced motion. Hidden from screen readers: the loading region says Loading once.",
  ].join("\n") } } },
});

export const Text = meta.story({});
export const Paragraph = meta.story({ render: () => <div style={{ width: 320 }}><SkeletonText lines={3} /></div> });
export const Control = meta.story({ args: { shape: "control", width: 160 } });
export const Card = meta.story({ args: { shape: "container", width: 280 } });
export const Avatar = meta.story({ args: { shape: "circle", width: 32 } });
export const TableRows = meta.story({
  name: "Table rows",
  render: () => (
    <div aria-busy="true" style={{ display: "grid", gap: 16, width: 560 }}>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>Loading</span>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ display: "grid", gridTemplateColumns: "72px 1fr 96px 56px", gap: 16, alignItems: "center" }}>
          <Skeleton height={20} shape="circle" /><Skeleton /><Skeleton /><Skeleton />
        </div>
      ))}
    </div>
  ),
});
