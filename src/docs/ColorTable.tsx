import semantic from "../../tokens/semantic.tokens.json";

type Node = { [key: string]: Node } & { $value?: { light: string; dark: string }; $description?: string };

function rows(node: Node, path: string[] = []): { name: string; description?: string }[] {
  const out: { name: string; description?: string }[] = [];
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    if (value && typeof value === "object" && "$value" in value) out.push({ name: [...path, key].join("-"), description: value.$description });
    else if (value && typeof value === "object") out.push(...rows(value as Node, [...path, key]));
  }
  return out;
}

export function ColorTable() {
  const list = rows((semantic as unknown as { color: Node }).color);
  return (
    <table style={{ borderCollapse: "collapse", width: "100%", fontFamily: "var(--fk-font-family-sans)" }}>
      <tbody>
        {list.map((r) => (
          <tr key={r.name} style={{ borderTop: "1px solid var(--fk-color-border-default)" }}>
            <td style={{ padding: "8px 16px 8px 0", width: 72 }}>
              <div style={{ width: 56, height: 32, borderRadius: 6, background: `var(--fk-color-${r.name})`, border: "1px solid var(--fk-color-border-default)" }} />
            </td>
            <td style={{ padding: "8px 16px 8px 0", fontFamily: "var(--fk-font-family-mono)", fontSize: 13 }}>--fk-color-{r.name}</td>
            <td style={{ padding: "8px 0", fontSize: 14, color: "var(--fk-color-text-muted)" }}>{r.description ?? ""}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
