import { createRoot } from "react-dom/client";
import { Button } from "../src";

const variants = ["primary", "danger", "secondary", "ghost"] as const;
const sizes = ["sm", "md", "lg"] as const;
const states = ["default", "hover", "pressed", "focus", "disabled"] as const;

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
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Board />);
