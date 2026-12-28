# Changelog

FlumeKit follows semantic versioning. Before 1.0, a minor version can change a component's API; every such change is listed here.

## Unreleased

- Outpost: the water level replaces the flume and the health strip on the Overview. The line is a usual day, the bars are what really happened, and the chart and the alert table light each other up. Pause and Replay, arrow keys, still under reduced motion. The Health strip component stays in the library.
- Outpost flume: drawn at the real width so corners never stretch on wide screens; square joins where bands meet stages; draws in left to right on load, then a slow sheen drifts through the bands. Still under reduced motion.
- New components: Menu, Dialog, Toast. Incident card can open in place (onOpen).
- Outpost: every control works. Filter menus and Add filter on the Overview, More and Assign on alerts, undo on changes, search on every list, New incident dialog, open and move incidents (or drag them), bulk resolve and isolate, Load more, Export CSV, Add device, Sign out everywhere with a confirm, report dialogs, Custom report, Settings sections, Cancel and Save. Phone nav scrolls without a visible bar.
- Outpost motion: the Live pill's dot pulses slowly; things leave faster than they arrive (skeleton and toast fade out in 200ms, in at 300ms).
- New components: Segmented control, Filter panel, Health strip, Step health. In Figma, React and Storybook.
- Outpost: time range picker in the top bar, filter rails with counts on Alerts and Devices, a 24 hour health strip on the Overview, step health on Reports, and a Live marker on the attack replay.
- Rule 3: 8 between buttons and controls, everywhere. Applied to Outpost and the stories.
- Skeleton component: text, control, container and circle shapes, a slow flow gradient, still under reduced motion.
- Outpost: page changes fade the skeleton in, then crossfade to the content with a small rise, so nothing snaps. Skeleton sweep is slower and softer.
- Outpost, the concept product, built in code from FlumeKit components (outpost/).
- Incident card: owner is optional, with ownerLabel for Unassigned or Auto.
- Spacing fixes to match Figma: Badge, Table cells (16), Tabs (24 between tabs), Nav item, Meter, Incident card, Stat card, Switch.

## 0.1.0, Dec 23, 2026

First release.

- Tokens: primitives, semantic colors for light and dark, type, radius, stroke, focus, motion. One source feeds Figma variables and CSS.
- Components: Avatar, Badge, Button, Checkbox, Incident card, Meter, Nav item, Stat card, Status, Switch, Table, Tabs, Text field.
- Storybook with why, when, when not, and rules for each component. Axe checks pass on every story in light and dark.
