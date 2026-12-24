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

## Components and the spec contract

Every component has a spec in `specs/`, like `specs/button.spec.json`. It says which options the component has and what they're called in Figma and in code. The spec is the contract, so Figma and code are each checked against it.

- **Code side:** `npm run specs` runs on every pull request. It fails when the code has an option the spec doesn't, or the spec has one the code doesn't.
- **Figma side:** the Components tab in Token Sync checks each Figma component against its spec. When code has a slot Figma doesn't, like an icon on Button, **Add to Figma** adds a Show icon switch and an Icon swap to every variant, sized with the icon size variables and colored like the label. When Figma has something new, like a new variant option, **Send to spec** opens a pull request that updates the spec. The code check on that pull request then lists what the code needs. Gaps that need a designer, like a new size, are marked Needs a design.

Options that only show a state in Figma, like Hover, are listed as `figmaOnly`. Props that only matter to code, like `onClick`, are listed as `codeOnly`.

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
- `node figma-plugin/test-specs.mjs` checks the specs against a snapshot of the real Figma components.
- `bash scripts/test-check-specs.sh` proves the code check fails when code and specs drift.
- `node figma-plugin/check-format.mjs` runs in CI and keeps the token files in the exact format the plugin writes.
