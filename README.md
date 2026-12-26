# FlumeKit

A design system built so one token change flows to Figma and to code together, for people and AI agents. Work in progress.

## Tokens

- `tokens/primitives.tokens.json`: raw values (color, space, radius), W3C design tokens format.
- `tokens/semantic.tokens.json`: what each color is for, with a light and a dark value pointing at primitives.
- `tokens/typography.tokens.json`: Geist for UI text and Geist Mono for code, with 10 type styles from display to code.
- `node scripts/build-css.mjs` writes `dist/tokens.css` as CSS variables named `--fk-...`. Dark mode uses `[data-theme="dark"]`.
- The same tokens live as Figma variables in the FlumeKit Figma file (collections Primitives and Semantic, modes Light and Dark).

## Components

- 21 components in `src/`, each a React component, a CSS file and a Storybook story, with every value from the tokens.
- Outpost, a concept product built only from these components, lives in `outpost/`. Run it with `npm run outpost`.

## Brand colors

Ink #0b1226, blue violet #4b2bc8, light violet #a99bf0 (on dark), paper #faf9f7.

## Storybook

The workshop for every component: live controls, light and dark, and an accessibility check on each story.

```
npm install
npm run storybook        # local, at localhost:6006
npm run build-storybook  # static site in storybook-static/
```

Each component's docs say why it exists, when to use it and when not to, so a teammate or an AI agent can pick the right one.

## Figma to code

`figma-plugin/` holds Token Sync, a private Figma plugin. It compares the Figma variables with the token files and opens a pull request with only the values that changed. See `figma-plugin/README.md`.

Every merge to `main` asks kachdan.com to rebuild, so the live Storybook and Outpost follow.

## Inspect mode and the drift check

Storybook has an Inspect switch in the toolbar. Hover or tab to any part of a component to see the tokens it uses, the chain from semantic to primitive, the value in light and dark, text contrast in both modes, the matching Figma variable, and which other components change with each token. Any color that skips the tokens is flagged.

`npm run drift` fails when a component uses a raw color. Exceptions live in `tokens/drift-allowlist.json`, each with a reason. Every pull request runs it.

`dist/token-map.json` is built from the tokens and the component CSS. Inspect mode and Token Sync both read it, so a Token Sync pull request lists the components it changes.


## The FlumeKit skill

`skill/flumekit/` teaches AI coding tools to build with FlumeKit the way it was designed: the rules, when to use each component, the patterns, the writing and the checks to run before calling something done. Its reference files are generated from the stories, specs and tokens by `npm run skill`, and CI fails if they fall behind the code.

To use it with Claude Code, copy the `skill/flumekit` folder into `.claude/skills/` in your project or `~/.claude/skills/` for every project.

## License

Copyright 2026 Dan Kachula. All rights reserved. The code is public to read, not to reuse. See [LICENSE](LICENSE).
