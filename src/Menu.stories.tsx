import { useState } from "react";
import preview from "../.storybook/preview";
import { Menu } from "./Menu";

function Actions() {
  const [last, setLast] = useState("");
  return <div style={{ display: "grid", gap: 8, justifyItems: "start", minHeight: 260 }}>
    <Menu label="More" items={[{ id: "resolve", label: "Resolve" }, { id: "copy", label: "Copy alert ID" }, { id: "delete", label: "Delete alert", danger: true }, { id: "old", label: "Archive", disabled: true }]} onSelect={setLast} />
    <span role="status">{last ? `Picked ${last}` : ""}</span>
  </div>;
}
function Checks() {
  const [on, setOn] = useState(["open"]);
  return <div style={{ minHeight: 220 }}><Menu label="Status" items={[{ id: "open", label: "Open" }, { id: "investigating", label: "Investigating" }, { id: "resolved", label: "Resolved" }].map((i) => ({ ...i, checked: on.includes(i.id) }))}
    onSelect={(id) => setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id])} /></div>;
}

const meta = preview.meta({
  title: "Components/Menu",
  component: Menu,
  parameters: { docs: { description: { component: [
    "**Why it exists.** To tuck a short list of actions or options behind one button, so a busy screen stays quiet.",
    "",
    "**When to use.** Secondary actions like More, or a filter where people tick several options.",
    "",
    "**When not to use.** The main action on a screen, make it a button. Picking one of 2 to 5 options that should stay in view, use a segmented control.",
    "",
    "**Rules it follows.** It floats, so it gets the one soft shadow and corner 12. Arrow keys, Home and End move, Escape closes and puts focus back on the button. Checkable options keep it open. Destructive items are red text, never a red fill.",
  ].join("\n") } } },
});
export const ActionsMenu = meta.story({ name: "Actions", render: () => <Actions /> });
export const CheckableOptions = meta.story({ name: "Checkable options", render: () => <Checks /> });
