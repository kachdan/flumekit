// Adds a slot (like Icon) to a component in Figma: a Show switch, a swap property, and an icon
// instance before the label in every variant, sized with the icon size variables and colored like the label.
async function addSlot({ componentId, slot, toggle }) {
  const node = await figma.getNodeByIdAsync(componentId);
  if (!node || (node.type !== "COMPONENT_SET" && node.type !== "COMPONENT")) throw new Error("Component not found");
  const defs = node.componentPropertyDefinitions;
  if (Object.keys(defs).some((k) => k.split("#")[0].toLowerCase() === slot.toLowerCase())) throw new Error(`${node.name} already has ${slot}`);
  // Default icon: whatever another component already uses for its Icon swap, else the first icon component.
  let iconId = null;
  for (const n of figma.root.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] })) {
    if (n.type === "COMPONENT" && n.parent && n.parent.type === "COMPONENT_SET") continue;
    const d = n.componentPropertyDefinitions;
    const swap = Object.values(d).find((x) => x.type === "INSTANCE_SWAP");
    if (swap) { iconId = swap.defaultValue; break; }
  }
  if (!iconId) {
    const any = figma.root.findOne((n) => n.type === "COMPONENT" && /^icon\//i.test(n.name));
    if (any) iconId = any.id;
  }
  const icon = iconId ? await figma.getNodeByIdAsync(iconId) : null;
  if (!icon || icon.type !== "COMPONENT") throw new Error("No icon component found to use as the default");
  const vars = await figma.variables.getLocalVariablesAsync("FLOAT");
  const sizeVar = (big) => vars.find((v) => v.name === (big ? "icon/size/lg" : "icon/size/sm")) || null;
  const toggleKey = node.addComponentProperty(toggle, "BOOLEAN", false);
  const slotKey = node.addComponentProperty(slot, "INSTANCE_SWAP", icon.id);
  const variants = node.type === "COMPONENT_SET" ? node.children : [node];
  let placed = 0;
  for (const v of variants) {
    if (v.type !== "COMPONENT") continue;
    const label = v.findOne((n) => n.type === "TEXT");
    const parent = label && label.parent && "layoutMode" in label.parent && label.parent.layoutMode !== "NONE" ? label.parent : v;
    const inst = icon.createInstance();
    inst.name = slot;
    parent.insertChild(label && label.parent === parent ? parent.children.indexOf(label) : 0, inst);
    const big = label && typeof label.fontSize === "number" && label.fontSize >= 16;
    const sv = sizeVar(big);
    const px = big ? 20 : 16;
    inst.resize(px, px);
    if (sv) { inst.setBoundVariable("width", sv); inst.setBoundVariable("height", sv); }
    // Color the strokes like the label, keeping the label's variable binding.
    if (label && Array.isArray(label.fills) && label.fills.length) {
      const paint = label.fills[0];
      for (const n of inst.findAll((x) => "strokes" in x && Array.isArray(x.strokes) && x.strokes.length)) n.strokes = [paint];
      for (const n of inst.findAll((x) => "fills" in x && Array.isArray(x.fills) && x.fills.length && x.type !== "INSTANCE" && x.type !== "FRAME")) n.fills = [paint];
    }
    inst.componentPropertyReferences = { visible: toggleKey, mainComponent: slotKey };
    placed++;
  }
  return { component: node.name, placed, toggleKey, slotKey, icon: icon.name };
}
