---
name: flumekit
description: Build or review UI with FlumeKit, Dan Kachula's design system for calm, data heavy product screens in React. Use whenever a screen, page, component or dashboard is built with FlumeKit, or checked against it.
---

# Build with FlumeKit

FlumeKit is a design system for product screens that stay calm until something matters. Its motto is "Built to flow. Quiet until it matters." This skill is how to build with it so the result looks like the person who designed it made it, not like a guess.

Read the two references before writing code:

- `references/components.md`: every component, why it exists, when to use it, when not to, and its options.
- `references/tokens.md`: every token, with light and dark values.

Both are generated from the real code and specs, so trust them over memory.

## How to build a screen

1. **Start from a pattern, not a blank page.** The Storybook has 4: Filter a table, Confirm and undo, Forms, Loading and empty. Pick the one that matches the job and follow its layout.
2. **Use the components.** Never hand build something FlumeKit already has. If you need a variant that doesn't exist, stop and say so, don't fake one with CSS.
3. **Use semantic tokens for every value.** Colors, spacing, corners, type and motion all come from `--fk-*` variables. No raw hex, no rgb, no stray pixel values. `npm run drift` fails on raw colors.
4. **Wrap the screen in a theme.** Put `data-theme="light"` or `data-theme="dark"` on the root. Every semantic token switches by itself. Check both.
5. **Write like FlumeKit.** See Writing below.
6. **Check before calling it done.** See the checklist at the end.

## The 7 rules

1. **Corners follow the role, not the size.** Mark 2, control 6, container 12, overlay 16, pill fully round.
2. **One line weight.** Every line is 1px. 2px only means something changed: focus, selected or error.
3. **A 4px grid.** Inside components only 4, 8, 12, 16 and 24.
4. **8 between buttons and controls, everywhere.** One number to remember.
5. **Three heights.** 32, 40 and 48, shared by buttons and fields so they line up. Medium is the default, and one row never mixes sizes.
6. **Focus is never hidden.** Same 2px violet ring with a 2px gap on everything.
7. **Flat until it floats.** No shadows on cards. Only menus and dialogs float.

## Light carries meaning

Most surfaces are flat. Each kind of light has one job, use it only for that job:

- **Lit from above:** the primary button. One per screen.
- **Flow gradient:** something is moving or loading, like a skeleton.
- **Soft red glow:** the one thing that needs a person now. Never twice on a screen.
- **Violet to blue edge:** an AI suggestion. It says why and how sure, and the person decides.
- **Soft violet wash:** the selected row.

The danger button stays flat on purpose, so Delete never looks more inviting than Cancel.

## Choosing between look alike components

- **Badge or Status?** Badge says how bad something is (Critical, High). Status says where it stands (Open, Resolved).
- **Tabs, Segmented control or Nav item?** Tabs switch views of the same data. Segmented control picks one of 2 to 5 short options, like a time range. Nav items move between pages.
- **Dialog or Toast?** Dialog asks before something that can't be undone. Toast confirms something that already happened and offers Undo for 6 seconds.
- **Switch or Checkbox?** Switch takes effect right away. Checkbox waits for Save.
- **Skeleton or nothing?** Under a few hundred milliseconds show nothing. Longer, show skeletons in the shape of the real layout.

## Writing

- Sentence case everywhere. Numerals, not words: 3 alerts.
- Buttons start with a verb and name the result: Save changes, Delete project. Confirm buttons repeat the action word, never OK.
- Errors say what happened and how to fix it, next to the field.
- Toasts are one short sentence in past tense: Alert resolved.
- Empty states say why it's empty and what to do next.
- Fields are required by default, only the exceptions say (optional).
- No please, sorry or oops. Never "Are you sure?", say what will happen.
- Example data is made up. Never use real company names, people or client data.

## Accessibility you still have to do

The components handle contrast, keyboard, focus and screen reader wiring. You still have to:

- Give every icon only button and row checkbox an aria-label naming what it acts on, like "Select alert 4821".
- Write a real label for every field. The placeholder is never the label.
- Keep headings in order, one h1 per page.
- Never let color be the only signal.

## Phones

Test at 320, 390 and 430 wide. Tables turn into cards on their own below 760. Tab rows scroll sideways, filters fold behind a Filters button, and nothing should push the page wider than the screen. Tapping something that updates a panel further down should scroll to that panel.

## Adding a component

1. Write its spec first, `specs/<name>.spec.json`: its options, what they're called in Figma and in code.
2. Build it in `src/` from tokens only, then export it from `src/index.ts`.
3. Write its story with the 4 parts every story has: Why it exists, When to use, When not to use, Rules it follows.
4. Run `npm run skill` so this skill learns about it.
5. In Figma, the Components tab in Token Sync shows what Figma is missing.

## Checklist before it's done

- [ ] `npm run specs` passes: code matches the specs.
- [ ] `npm run drift` passes: no raw colors.
- [ ] `npm run build-storybook` then `npm run a11y` passes: every story, light and dark.
- [ ] Looked at it in light and in dark.
- [ ] Looked at it at 320 and 390 wide, nothing wider than the screen.
- [ ] Tabbed through it with the keyboard, focus always visible.
- [ ] One primary button per screen, one red glow at most.
