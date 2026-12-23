# Token Sync

A private Figma plugin. Change a variable in Figma, press one button, and a pull request shows up on GitHub with only the values that changed.

## How it works

1. Reads the file's local variables (any Figma plan).
2. Reads the W3C token files from the repo on GitHub.
3. Shows every difference before anything is sent.
4. Opens a pull request on a new branch. Nothing goes to main directly, so the checks run and a person approves it.

Variable names map to token paths: `color/paper` is `color.paper`. Light and Dark modes map to `light` and `dark` values. Aliases stay aliases. Variables the code doesn't have are listed and left out, never added on their own.

## Install

1. In the Figma desktop app: Plugins, Development, Import plugin from manifest.
2. Pick `figma-plugin/dist/manifest.json`.
3. Run it from Plugins, Development, Token Sync.

## GitHub token

Make a fine-grained personal access token on GitHub limited to the one repo, with Contents and Pull requests set to Read and write. The plugin saves it on this computer only, in Figma's plugin storage, never in the Figma file.

## Using it on another team

Nothing here is tied to FlumeKit. Set the owner, repo, branch and token file paths in the plugin's settings.

## Develop

- `node figma-plugin/build.mjs` builds `dist`.
- `node figma-plugin/test.mjs <variables.json>` runs the compare on the real token files.
- `node figma-plugin/check-format.mjs` runs in CI and keeps the token files in the exact format the plugin writes.
