# Token Sync

A private Figma plugin that keeps Figma variables and the token files in the repo in step, both ways. Change a variable in Figma and it opens a pull request with only the values that changed. Change a token in code and it brings that value back into Figma.

## How it works

1. Reads the file's local variables (any Figma plan).
2. Reads the W3C token files from the repo on GitHub.
3. Shows every difference before anything is sent.
4. You tick which differences to take, then pick the direction:
   - **Open pull request** when Figma is newer. It goes on a new branch, never straight to main, so the checks run and a person approves it.
   - **Update Figma** when the code is newer. The ticked values are written into the variables, aliases included.
5. Tokens that exist only in code are listed under "in code, not in Figma yet". They start unticked, so nothing new appears in Figma unless you ask for it. New variables go to the collection that already holds that token file, and borrow their scopes from their closest neighbor.

Variable names map to token paths: `color/paper` is `color.paper`. Light and Dark modes map to `light` and `dark` values. Aliases stay aliases. Variables the code doesn't have are listed and left out, never added on their own. Tokens Figma can't hold, like an easing curve, are listed and left out too.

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
- `node figma-plugin/test-pull.mjs` checks Pull from code against the real token files and a snapshot of the Figma variables in `fixtures/`.
- `node figma-plugin/test-apply.mjs` runs the plugin against a fake Figma and checks what gets written.
- `node figma-plugin/check-format.mjs` runs in CI and keeps the token files in the exact format the plugin writes.
