# Lead Capture polish

## Direction
Upgrade the existing dashboard into a confident, editorial command center for small teams: warm paper surfaces, ink typography, gold signal color, clearer hierarchy, compact data density, and responsive mobile behavior.

## Delivered outcomes
- Make the dashboard useful at a glance with meaningful stats, activity, recent lead rows, and clear next actions.
- Make every page responsive and consistent, including mobile navigation and touch-friendly controls.
- Improve empty, loading, and error states without changing the existing API contract.
- Preserve the current routes and backend behavior while fixing fragile presentation bugs.

## Project structure
- `client/src/components`: shared navigation, cards, inputs, buttons, and stat primitives.
- `client/src/pages`: dashboard, leads, sites, detail, and widget builder screens.
- `client/src/lib`: API client and formatting helpers.
- `client/public/manus-routes.json`: route manifest for the SPA.

## Design
- **Movement:** editorial SaaS console with a quiet Swiss grid and tactile paper surfaces.
- **Core principles:** fast scanning, obvious primary actions, calm density, and graceful empty states.
- **Color philosophy:** ink anchors trust, paper keeps the workspace breathable, and gold marks activity and action.
- **Layout paradigm:** asymmetrical dashboard with a wide activity canvas and a narrow operational rail.
- **Signature elements:** gold pulse dots, uppercase metadata labels, and hairline dividers.
- **Interaction:** hover reveals intent, focus states stay visible, and destructive actions remain deliberate.
- **Animation:** short fade/slide entrances only; no distracting continuous motion.
- **Typography:** Playfair Display for editorial headings, Inter for UI and data.
- **Brand essence:** a composed lead inbox for people who care about the next conversation; focused, warm, precise.
- **Voice:** direct and useful. “Turn interest into a next step.” / “Your pipeline, without the noise.”
