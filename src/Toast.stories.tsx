import preview from "../.storybook/preview";
import { Toast } from "./Toast";

const meta = preview.meta({
  title: "Components/Toast",
  component: Toast,
  args: { message: "2 alerts resolved", actionLabel: "Undo" },
  parameters: { docs: { description: { component: [
    "**Why it exists.** To confirm that something happened, and offer a way back when it's easy to undo.",
    "",
    "**When to use.** After an action that changes data, like resolve, assign or isolate.",
    "",
    "**When not to use.** Errors people must fix, show them next to the field. Anything people need to read later.",
    "",
    "**Rules it follows.** Bottom right, read out by screen readers. One short sentence in past tense. Undo for 6 seconds, otherwise gone in 3.5. Comes in at 300ms, leaves at 200ms.",
  ].join("\n") } } },
  decorators: [(S) => <div style={{ height: 120 }}><S /></div>],
});
export const WithUndo = meta.story({ name: "With undo" });
export const MessageOnly = meta.story({ name: "Message only", args: { message: "Settings saved", actionLabel: undefined } });
