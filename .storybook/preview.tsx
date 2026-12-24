import { definePreview } from "@storybook/react-vite";
import addonDocs from "@storybook/addon-docs";
import addonA11y from "@storybook/addon-a11y";
import "../dist/tokens.css";
import "./fonts.css";
import "./inspector.css";
import { createPortal } from "react-dom";
import { Inspector } from "./Inspector";

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  globalTypes: {
    theme: {
      description: "Light or dark mode",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
    inspect: {
      description: "Inspect: hover any part to see its tokens, contrast and impact",
      toolbar: {
        title: "Inspect",
        icon: "eye",
        items: [
          { value: "off", title: "Inspect off" },
          { value: "on", title: "Inspect on" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light", inspect: "off" },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme === "dark" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", theme);
      return (
        <div data-theme={theme} style={{ background: "var(--fk-color-bg-default)", padding: 24, borderRadius: 12 }}>
          <Story />
          {createPortal(<Inspector active={context.globals.inspect === "on"} />, document.body)}
        </div>
      );
    },
  ],
  parameters: {
    layout: "padded",
    a11y: { test: "error" },
    controls: { expanded: true },
  },
  tags: ["autodocs"],
});
