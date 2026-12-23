import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

addons.setConfig({
  theme: create({
    base: "light",
    brandTitle: "FlumeKit",
    brandUrl: "https://kachdan.com",
    colorPrimary: "#4b2bc8",
    colorSecondary: "#4b2bc8",
    appBg: "#f4f1ea",
    appContentBg: "#ffffff",
    appBorderColor: "#dde1e8",
    appBorderRadius: 6,
    textColor: "#0b1226",
    textMutedColor: "#4b5468",
    fontBase: '"Geist", system-ui, sans-serif',
    fontCode: '"Geist Mono", ui-monospace, monospace',
  }),
});
