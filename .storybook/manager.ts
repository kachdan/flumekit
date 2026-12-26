import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";
// The FlumeKit wordmark, exported from the Logo page in Figma (flumekit-logo.svg), bundled so it works wherever Storybook is hosted.
import logo from "./flumekit-logo.svg";

addons.setConfig({
  theme: create({
    base: "light",
    brandTitle: "FlumeKit",
    brandUrl: "https://kachdan.com",
    brandImage: logo,
    brandTarget: "_self",
    colorPrimary: "#4b2bc8",
    colorSecondary: "#4b2bc8",
    appBg: "#faf9f7",
    appContentBg: "#ffffff",
    appBorderColor: "#dde1e8",
    appBorderRadius: 6,
    textColor: "#0b1226",
    textMutedColor: "#4b5468",
    fontBase: '"Geist", system-ui, sans-serif',
    fontCode: '"Geist Mono", ui-monospace, monospace',
  }),
});
