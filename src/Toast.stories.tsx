import preview from "../.storybook/preview";
import { Toast, ToastRegion } from "./Toast";

const meta = preview.meta({
  title: "Components/Toast",
  component: Toast,
  args: { status: "success", title: "Alert assigned to you", message: "It moved to your queue.", actionLabel: "Undo", onClose: () => {} },
  argTypes: { status: { control: "inline-radio", options: ["neutral", "info", "success", "warning", "danger"] } },
  parameters: { docs: { description: { component: [
    "**Why it exists.** To tell people something happened, or failed, without stopping them.",
    "",
    "**When to use.** An action finished or failed in the background, like a save, an export or an assignment. Offer Undo when it's easy to take back.",
    "",
    "**When not to use.** People must decide first, use a Dialog. It must stay until fixed, show it next to what broke. Errors in a form go under the field.",
    "",
    "**Rules it follows.** Top right inside a ToastRegion, 16 from the edges, newest on top, 8 apart, at most 3. Success and info leave after 5 seconds, 6 with Undo. Warning and danger stay until closed and are read out right away. Status is an icon on a soft tint plus the words, never color alone. Overlay corner and the one shadow, because it floats. Comes in at 300ms.",
    "",
    "**Voice.** A title of a few words, past tense for something done: Alert assigned to you. An optional second line with the detail or the next step. One action at most.",
  ].join("\n") } } },
  decorators: [(S) => <div style={{ maxWidth: 360 }}><S /></div>],
});
export const Success = meta.story({});
export const Info = meta.story({ args: { status: "info", title: "Export started", message: "We'll email you when the file is ready.", actionLabel: "View exports" } });
export const Warning = meta.story({ args: { status: "warning", title: "Connection unstable", message: "Changes will sync when you're back online.", actionLabel: "Retry now" } });
export const Danger = meta.story({ args: { status: "danger", title: "Couldn't save changes", message: "Check your connection and try again.", actionLabel: "Retry" } });
export const Neutral = meta.story({ args: { status: "neutral", title: "Draft saved", message: undefined, actionLabel: undefined } });
export const Stacked = meta.story({
  name: "Stacked, top right",
  decorators: [(S) => <div style={{ position: "relative", height: 360, maxWidth: "none" }}><S /></div>],
  render: () => (
    <ToastRegion>
      <Toast status="success" title="Alert assigned to you" message="It moved to your queue." actionLabel="Undo" onClose={() => {}} />
      <Toast status="danger" title="Couldn't save changes" message="Check your connection and try again." actionLabel="Retry" onClose={() => {}} />
      <Toast status="info" title="Export started" message="We'll email you when the file is ready." onClose={() => {}} />
    </ToastRegion>
  ),
  parameters: { docs: { story: { inline: false, height: "380px" } } },
});
