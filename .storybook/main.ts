import { defineMain } from "@storybook/react-vite/node";

export default defineMain({
  framework: "@storybook/react-vite",
  stories: ["../src/docs/Introduction.mdx", "../src/docs/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  core: { disableTelemetry: true },
  // favicon.svg here replaces the Storybook icon in the browser tab with the FlumeKit app icon.
  staticDirs: ["./public"],
});
