import { createRoot } from "react-dom/client";
import { Button, TextField } from "../src";

const variants = ["primary", "danger", "secondary", "ghost"] as const;
const sizes = ["sm", "md", "lg"] as const;
const states = ["default", "hover", "pressed", "focus", "disabled"] as const;
const fieldStates = ["default", "hover", "focus", "filled", "error", "disabled"] as const;

function Board() {
  return (
    <main className="demo">
      <h1>FlumeKit Button</h1>
      {variants.map((v) => (
        <section key={v}>
          <h2>{v[0].toUpperCase() + v.slice(1)}</h2>
          <table>
            <thead><tr><th />{states.map((s) => <th key={s}>{s}</th>)}</tr></thead>
            <tbody>
              {sizes.map((z) => (
                <tr key={z}>
                  <th>{z}</th>
                  {states.map((s) => (
                    <td key={s}>
                      <Button variant={v} size={z} disabled={s === "disabled"} data-demo-state={s === "default" || s === "disabled" ? undefined : s}>
                        Button
                      </Button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      <h1 style={{ marginTop: 64 }}>FlumeKit TextField</h1>
      <table>
        <thead><tr><th />{fieldStates.map((s) => <th key={s}>{s}</th>)}</tr></thead>
        <tbody>
          {sizes.map((z) => (
            <tr key={z}>
              <th>{z}</th>
              {fieldStates.map((s) => (
                <td key={s} style={{ width: 240, verticalAlign: "top" }}>
                  <TextField
                    size={z}
                    label="Email"
                    placeholder="name@example.com"
                    hint={s === "error" ? undefined : "Used for sign in only."}
                    error={s === "error" ? "Enter an email address like name@example.com." : undefined}
                    defaultValue={s === "filled" || s === "error" ? "dan@" : undefined}
                    disabled={s === "disabled"}
                    data-demo-state={s === "hover" || s === "focus" ? s : undefined}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ width: 320, marginTop: 32 }}>
        <TextField label="Company" optional placeholder="Acme Inc." />
      </div>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Board />);
