import { useState } from "react";
import preview from "../.storybook/preview";
import { Dialog } from "./Dialog";
import { Button } from "./Button";
import { TextField } from "./TextField";

function Create() {
  const [open, setOpen] = useState(false);
  return <><Button onClick={() => setOpen(true)}>New incident</Button>
    <Dialog open={open} onClose={() => setOpen(false)} title="New incident" description="It starts in New, assigned to you."
      footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => setOpen(false)}>Open incident</Button></>}>
      <TextField label="What happened" placeholder="Phishing email to the finance team" />
    </Dialog></>;
}
function Confirm() {
  const [open, setOpen] = useState(false);
  return <><Button variant="danger" onClick={() => setOpen(true)}>Sign out everywhere</Button>
    <Dialog open={open} onClose={() => setOpen(false)} title="Sign j.ortiz out everywhere?" actions="stacked" description="Every open session ends now. They sign in again with two step sign in."
      footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => setOpen(false)}>Sign out everywhere</Button></>} /></>;
}

const meta = preview.meta({
  title: "Components/Dialog",
  component: Dialog,
  parameters: { docs: { description: { component: [
    "**Why it exists.** For one focused task that has to finish before going back, like creating something or confirming a destructive action.",
    "",
    "**When to use.** Short forms and confirmations.",
    "",
    "**When not to use.** Long forms or anything people compare against the page, use a page or a side panel.",
    "",
    "**Rules it follows.** Built on the native dialog element: focus stays inside, Escape and a click outside close it, focus returns to what opened it. Corner 16, the overlay radius. The confirming button repeats the action word, never OK. A destructive confirm uses the flat danger button. Buttons sit side by side, and stack full width on phones and in small confirms.",
  ].join("\n") } } },
});
export const CreateSomething = meta.story({ name: "Create", render: () => <Create /> });
export const ConfirmDanger = meta.story({ name: "Confirm a destructive action", render: () => <Confirm /> });
