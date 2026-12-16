# Daylo design and motion

DESIGN-01 · A2 Design Specialist · 14 December 2026 · ready for A1 integration

The shared working branch is `feature/mvp`, initially `e7d47b4`. A1 owns commits, environment configuration, routes and domain code. A2 implemented `src/design/` and `public/design/` against `src/contract.ts`. There are no schema changes or service subscriptions for the visuals.

## Components and decisions

- The light canvas uses Inter and a system serif with violet accents. The dark canvas uses graphite and cool silver. The masthead, workspace and module launcher use the same wordmark and icons. The app switches to a mobile module drawer, bottom navigation and bottom sheets at narrower widths. Radix dialogs manage focus and Escape.
- Home cards receive today's tasks, events, completed workouts, nutrition totals, spending and captures from A1. Empty states open the same capture and editor actions as the modules. Module visibility comes from account preferences.
- The VYRA orb is an original closed tubular knot with baked proximity shading and a custom GLSL studio material. A locally rendered WebP poster of that same geometry is shown immediately. It remains available for reduced motion, data saving, limited hardware, unavailable WebGL, context loss or lazy import failure. Intersection and visibility observers control the lifetime of the scene. Pointer movement, touch and a keyboard-accessible rotation control affect the model.
- Depth cards use Motion springs. The photo stack uses the same interaction for capture and wardrobe images. Select a photo to enlarge it. Mobile launcher tiles and public feature tiles use CSS perspective on fine pointers.
- The theme switch starts at the control. A GSAP timeline drives a procedural branching SVG edge and droplets around a clipped view-transition snapshot. The mask expands into dark mode and retracts into light mode. Reduced motion and browsers without the required support switch immediately. Resize, loss of visibility, unmount and rapid toggles cancel outstanding effects. Pre-paint preferences are applied by the host app.
- Hosted login buttons stay hidden until configured. Set `VITE_ENABLE_GOOGLE=true` or `VITE_ENABLE_GITHUB=true` only for an independently configured and tested OAuth provider. UI gating does not replace server-side admission controls.

## Verification

The local Vite server and headless Chromium ran on the cloud machine. The integration check created a disposable account in an isolated in-memory development database, skipped onboarding, opened Home and verified the empty desktop and phone layouts. No user content was used. Five PNGs were inspected in the workspace under `/workspace/shared/screens/`. The desktop landing captures show the actual mesh and both themes. The 390 px mobile landing shows the static fallback. The dashboard captures show the real empty account at 1366 and 390 px.

Targeted `eslint src/design/*.tsx` and strict isolated TypeScript checks passed. A3 separately inspected the design fixture with axe and checked narrow layouts and rapid theme switching. An initial accessible name mismatch came from placing the keyboard shortcut inside the Search button. The shortcut now uses a CSS hint with `aria-keyshortcuts`. A3 confirmed that fix.

A headless WebGL 2 probe on Chromium reported 19,584 triangles per indexed draw, one initial draw and no new draws across 600 ms idle. At device scale 2 the drawing buffer was 709 px wide for 473 CSS px. Forced WebGL context loss removed the canvas and preserved the poster. A reduced-motion toggle left zero ink overlays. The cloud software renderer advanced only a few frames in a slow interaction test. Rotation now snaps to the target on the first frame after a 620 ms deadline. In the repeat test, the draw count stayed at seven for 500 ms after the keyboard turn settled.

A Vite 7 in-memory production build with the design in place during integration measured 154,906 bytes gzip for the entry chunk, 27,820 for GSAP and 250,828 for the isolated scene. The static poster is 87,966 bytes. These are development checkpoint measurements of individual chunks. Recalculate final network totals including any hosted auth client, modules, CSS and fonts before release.

Remaining checks include sustained GPU and memory use on real low-end hardware, Firefox, physical Android and iOS, screen readers, field performance and real OAuth accounts. Automated checks do not establish full WCAG conformance.

## Artwork and notices

- The wordmark vector, knot, material, orbit and liquid reveal were created for VYRA. No external model, film content, user data or paid assets were used.
- [React Bits BlurText](https://github.com/DavidHDev/react-bits/blob/main/src/ts-default/TextAnimations/BlurText/BlurText.tsx) by David Haz was adapted to a two-line, single-run entrance in `Landing.tsx`. The [MIT + Commons Clause notice](../public/design/react-bits-license.txt) permits application use and restricts standalone component redistribution.
- [GSAP 3.15.1](https://gsap.com/standard-license/) uses the standard no-charge license. Copyright 2008–2026 GreenSock. The code imports the core timeline only when needed.
- React Three Fiber 9.8.2 ([MIT notice](../public/design/fiber-license.txt)) uses React 19 and Three.js 0.187.0 under MIT. Self-hosted Inter Variable uses SIL OFL 1.1. Dependency notices are part of A1 release preparation.

## Startup performance adjustment

The initial Lighthouse 13.8 run on a loopback production build measured performance scores of 66 mobile and 69 desktop. Loading the renderer while the poster was in view alone made page startup expensive. The final version preloads the static original artwork and waits for pointer movement, touch or keyboard focus before initializing the WebGL scene. Reduced motion, resource and visibility checks remain. The updated test checks that no canvas exists before interaction and that keyboard focus initializes a real interactive mesh. All five interface tests passed after this change.

A second Lighthouse run in cloud Chromium measured mobile performance 90, LCP 2.4 s, total blocking time 350 ms and CLS 0. Desktop measured 100, 0.6 s, 30 ms and 0. Accessibility, best practices and SEO scored 100 in both lab runs. These are individual measurements on the landing page, not field results or evidence that the gated site is indexed. The lab used Vite Preview and no live credentials. Browser tests of the emitted CSP and service worker passed separately on 390 px and 1366 px viewports. The startup JavaScript total with the Supabase client was 216,587 gzip bytes and the on-demand mesh chunk was 250,878 gzip bytes. Vite warns on the latter's 934 kB minified size. Both compressed totals are below the 250 KiB budgets.

## 3.0 direction, 16 December 2026

The owner's latest direction supersedes the original palette and knot on the redesign branch. The new fan uses one indexed geometry, cobalt and silver surfaces and a single tangerine blade. The light interface uses a cool background and cobalt actions. At night, deep blue surfaces use orange actions. The V mark echoes the shape of two folded blades. The installed Inter variable face keeps tabular metrics aligned without another font request.

Use the shared 155 ms token for short feedback and 320 ms for travel, with a 6 px small offset. Use ease-out on arrival and ease-in-out for a change of position. Preserve the longer, reversible theme transition as the primary animation. Avoid movement while typing, checking items or navigating by keyboard. The OS and in-app motion controls take precedence. Content remains usable with the static WebP. Keep calendar layout independent of animation and map every visible event to its original record.

## UI-07 · 16 December 2026 · Particle artwork

This replaces the fan direction on the development branch. The canvas uses warm porcelain with mulberry text and raspberry actions by day, deep plum with cream text and rose actions by night. The artwork runs from dark berry through coral to amber. Landing, workspace, offline fallback, policy pages, installation icons and the sharing card use this palette. The earlier BlurText entrance is retired.

The public scene in `particles.ts` samples 460 rings of 52 dots, with a seeded scattering of extra distance on the outer beads. One Three.js point cloud draws the knot. The shader projects the contact into the camera plane and disperses points locally. A damped response brings them back together. The two transparent posters are renders of the same shader at rest. The scene uses local assets and existing dependencies without an external viewer.

The poster and light drifting grains appear first. Pointer travel, a tap on the knot or keyboard focus on Rotate requests WebGL. A tap during loading shows a small spray. Scrolling loads a GSAP timeline for the separating wordmark and forward zoom. Native pan and pinch remain available. Pause and Resume control the artwork. The subtle preset skips scroll travel and limits updates to about 15 fps. Balanced and cinematic modes limit updates to about 30 fps. Offscreen or hidden scenes release the renderer. Reduced motion retains the poster without animation or a renderer. Data Saver, failed WebGL and context loss retain a poster with lightweight touch feedback when motion is allowed.

## UI-08 · 16 December 2026 · Interactive landing page

The references informed the pacing of the interaction. [Content Architecture](https://www.contentarchitecture.dev/) prompted a hold gesture, [Monument](https://monument.tv/) suggested the scale change between the wordmark and the next section, and [Dayeon](https://dayeon.design/) inspired previews that reward exploration. VYRA uses its own artwork, writing, data and implementation. The light background blends apricot and guava. The dark version uses plum with a deep berry capture section.

The 23,920 beads each have a second 3D position in the V mark. A primary press held past 230 ms brings the points together. Releasing the pointer restores the knot. The V button toggles the same shape with Enter or Space. The pause, reduced-motion, native scrolling and WebGL fallback paths remain available.

Each of the three editable cards retains its own in-memory draft. The regular local suggestion function chooses a module. Following a suggestion moves focus to the example and puts only its module name in the URL fragment. The 12 fictional examples share a trip to Kochi. Hover previews are temporary. Click selects, the arrow buttons step through the trip and phones use a native picker above the example. The preview never opens a personal workspace or creates a record.

The same particle print appears on the dashboard’s next action. Weekly activity bars rise in sequence and the chosen day settles into place in Week view. The app’s motion preference and the operating system’s reduced-motion setting still apply.

## UI-09 · 16 December 2026 · Daylo

The name and sunrise mark connect the daily planner to the landing page’s Sunday trip. The lowercase letterforms in the compact Daylo name stay readable in the mobile toolbar. The large DAYLO lettering occupies less width than the earlier wordmark. Each letter rises and tilts under a fine pointer, including the ones behind the canvas. The wordmark fades behind the sunrise on hold or when the sunrise button is active. Fraunces Italic is self-hosted with its OFL notice. Inter remains the interface typeface.

The knot uses 624 rings of 68 dots, up from 23,920 to 42,432 points in the same draw. Surface highlights travel across the loops. Small outer particles drift farther and the pointer adds a swirl to the local displacement. The nine rays and two reflected lines use the same geometry for the logo and the point destinations. Both WebP posters were rendered from the updated shader. Installer icons and the share card use the new art.

The theme thumb compresses, extends and settles over 510 ms. Its motion survives browsers without snapshot transitions. The leading edge uses a 7 px outline with paired branching tips and fine highlights. Motion settings still select full, subtle or instant changes. Balanced and cinematic settings allow a short pulse on interactive controls and one damped response per overscroll gesture. The page moves at most 16 or 22 px respectively. Native touch scrolling and pinch gestures stay enabled, with WebKit handling its own touch bounce. Inputs, nested scrollers and dialogs keep their native behaviour.
