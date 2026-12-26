import { defineMain } from "@storybook/react-vite/node";
import remarkGfm from "remark-gfm";

export default defineMain({
  framework: "@storybook/react-vite",
  // Listed in the order they show in the sidebar: start, foundations, guides, patterns, then components.
  stories: [
    "../src/docs/Introduction.mdx",
    "../src/docs/Colors.mdx", "../src/docs/Type.mdx", "../src/docs/Spacing.mdx", "../src/docs/Shape.mdx", "../src/docs/Light.mdx", "../src/docs/Motion.mdx",
    "../src/docs/Accessibility.mdx", "../src/docs/Writing.mdx", "../src/docs/Voice.mdx",
    "../src/docs/PatternFilter.mdx", "../src/docs/PatternConfirm.mdx", "../src/docs/PatternForms.mdx", "../src/docs/PatternLoading.mdx",
    "../src/**/*.stories.@(ts|tsx)",
  ],
  addons: [
    // remark-gfm lets the guide pages use markdown tables.
    { name: "@storybook/addon-docs", options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } },
    "@storybook/addon-a11y",
  ],
  core: { disableTelemetry: true },
  // favicon.svg here replaces the Storybook icon in the browser tab with the FlumeKit app icon.
  staticDirs: ["./public"],
});
