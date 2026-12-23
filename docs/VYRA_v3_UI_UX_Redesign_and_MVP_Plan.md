# VYRA 3.0
## Interface redesign and MVP completion plan

**Design proposal · 15 December 2026 · Private beta · ₹0 additional spend**

**Planning only.** The next design decision is whether to prototype the experience in [section 1](#1-the-first-prototype). This document authorizes no code changes, installations, account changes, deployment or public enrollment.

### Design decisions at a glance

| Decision | Direction |
| --- | --- |
| What changes first | Replace the fixed dashboard hierarchy with Next up, a timeline and user-arranged summaries. Move quickly from a screenshot to a saved title and back. |
| Visual signature | Obsidian and Porcelain. A silver-black liquid edge reveals the theme. Electric lime marks the main dark action. Deep emerald anchors the light theme. |
| Where depth appears | One real 3D sculpture on Landing. Cards, photos, dates and sheets move between distinct planes across the app. Keep icons simple. |
| How much movement | Balanced by default. Zoom into what was selected, reverse on Back and stop moving as soon as the user starts working. |
| What stays | Real records, the two independent storage modes for users, working auth, the knot, the wordmark, accessibility, private enrollment and the ₹0 cost ceiling. |
| First proof | Six paired phone and desktop designs, both themes and one complete capture journey. The first proposed code slice adds no runtime library. |

**Working baseline** — [Handoff branch at 149d942](https://github.com/abhiram0411/yourverse/tree/149d942) · [Deployed source at 6026595](https://github.com/abhiram0411/yourverse/tree/6026595) · [V2 requirements](https://github.com/abhiram0411/yourverse/blob/149d942/VYRA.md) · [Handoff](https://github.com/abhiram0411/yourverse/blob/149d942/PROJECT_HANDOFF.md) · [Development rules](https://github.com/abhiram0411/yourverse/blob/149d942/AGENTS.md)

The name **3.0** identifies the proposed experience. The v2 specification still governs data, privacy, accessibility, performance and engineering. The supplied `VYRA_v2_MVP.md` matched the repository brief byte for byte at review. Recheck the current branch before implementation.

### Reading guide

| If you are deciding… | Read |
| --- | --- |
| What users should see and why they would return | [First prototype](#1-the-first-prototype) · [Screen layouts](#3-screen-layouts) |
| What the product should look and feel like | [Visual system](#4-visual-system) · [Motion](#5-motion-and-zoom) · [Living Ink](#6-living-ink) |
| Which components and dependencies to use | [Component register](#7-component-register) · [Technology choices](#8-technology-choices) |
| What to keep, change and test in each module | [Scope](#2-scope-and-precedence) · [Module work](#9-module-work) · [Data contracts](#10-data-and-state) |
| How to deliver without regressions | [Rules](#11-engineering-and-privacy) · [Delivery order](#12-delivery-order) · [Verification](#13-verification-and-release) · [Traceability](#14-requirement-map) |

## 1. The first prototype

**Make the first five seconds useful.** A returning user sees what needs attention, can capture something in one action, and can get back to unfinished work without hunting through modules. Depth shows where a detail came from and where it will return. Reading and editing surfaces settle completely.

### The walkthrough to approve first

| Moment | What the user sees and does | What changes underneath |
| --- | --- | --- |
| Enter | The original VYRA knot sits partly behind a large headline. A labelled control invites a turn. Sign in and Use this browser are visible immediately. | Existing authentication and browser-mode boundaries stay intact. The poster renders before any 3D download. |
| Orient | Today opens with the next commitment, a timeline and one useful shortcut. A returning gym user can resume an active workout. | Use the actual active session. If none exists, choose the next eligible dated item. Never create a session on page load. |
| Capture | Tap Capture, add a screenshot and enter “Why I saved this”. The image lifts into a review tray. | OCR stays local. The destination is a suggestion. Upload begins only through an explicit save. |
| Organize | Choose Entertainment and confirm. The image settles into the selected collection, with an Open action. | Preserve the reason and the real image reference. A failed write keeps the draft and offers Retry. |
| Return | Open a saved title from its cover, read the reason, then go Back. The original cover returns to the same position. | Restore filter, scroll, focus and keyboard position. The saved title keeps its ID. |
| Switch theme | A glossy drop grows from the toggle, branches through the gaps and reveals the opposite palette. | One theme preference changes. The open title, scroll position and unsaved text survive. |

**First review set** — Prepare paired desktop and phone frames for Landing, Today, Capture review, Entertainment detail, Wardrobe and Settings. Include both themes, a 320 px stress case, an empty account, a failed save and a reduced-motion walkthrough. Demonstrate the two directions of the theme change and one zoom round trip. Use synthetic data only in a private design or test fixture.

**First working slice after approval** — Today → Capture → Inbox → Entertainment → Back, plus the theme switch. This single flow tests the shell, image handling, keyboard navigation, persistence and motion. Extend the patterns after it passes. Avoid a separate prototype app or duplicate record store.

### Reasons to return

- **Today** answers “What should I do next?” Rank an active session first, then an overdue or upcoming commitment in the user’s timezone. Show why it was selected. Allow dismissal and pinning. Respect module visibility and never move an item under an active pointer.
- **Before You Leave** turns a reusable gym, work, college or travel list into a fresh run. Show an item’s last saved location when linked. Checking a box never consumes inventory.
- **Rediscover** resurfaces one older save with its original reason. Make it opt-in, start with a weekly review, and offer Open, Snooze and Archive. Exclude archived, completed and hidden content. Empty history gets a useful first-save action.
- **Your week** compares real completed tasks, workouts and logged meals in their own units. Keep financial summaries private and optional. No fabricated score, guilt streak, random reward or repeated prompt.

## 2. Scope and precedence

Use v2 sections 1.2 and 14 to decide what counts toward the original MVP. Use sections 3–13 for implementation details and quality. The handoff governs live operations and owner decisions. A later feature can be valuable without being a missing MVP requirement.

| Track | Decision | Examples |
| --- | --- | --- |
| **Protect** | Required in every milestone | Account isolation, canonical records, export and deletion, fallbacks, keyboard access, existing assets, ₹0 guardrails |
| **MVP** | Reverify each row and close actual gaps | Manual workflows, OCR review, photo mask, grounded results, one bounded WebGL scene, required CSS depth components |
| **Redesign** | Proposed scope for the new experience | New layouts, palette, forward and reverse zoom, enhanced ink, rearrangement, swipe alternatives, Today and Rediscover |
| **Later** | Keep in backlog until the prerequisite is met | Rich collaboration, external sync, cloud AI, advanced model downloads, arbitrary schemas, persistent 3D environments |

### What the earlier review means

- The current app already has a collapsible sidebar, a phone navigation bar, functional records, a liquid switch, tilting cards, a photo stack and an interaction-loaded mesh. Preserve these. The main visual gaps are a fixed dashboard order, weak discovery of the interactive scene and limited continuity between views.
- Plain text or Markdown with tags, pinning and search satisfies the v2 Notes format choice. Rich editing and history are later work. The month and agenda satisfy the core Calendar view choice. Day and week are extensions.
- Shopping supports a private URL, manual fields and local structured product import. Verify the allowed image path and explicitly document the coverage of each approved source. Automatic retrieval from arbitrary retailer pages is outside the baseline.
- The cutout worker follows connected background colours from the image corners. Improve its guidance and review tools before considering a large segmentation model. Keep Erase, Restore and Use original.
- The current data adapter reads a bounded workspace and performs local search. Track the difference from the v2 indexed hosted search design. Do not describe local filtering as database full-text search.
- Previous passing tests are regression evidence. They do not establish full visual, accessibility or legal compliance. Do not estimate completion from the number of modules.

## 3. Screen layouts

### 3.1 Public landing

Replace the equal-weight feature catalogue as the opening experience. Keep a compact, linked module directory lower on the page so all features stay discoverable.

| Section | Desktop composition | Phone and fallback |
| --- | --- | --- |
| **Opening** | 12 columns. Left five hold the headline, one sentence and entry actions. The knot spans the right seven. Align the wordmark and sign-in action to opposite top corners. | Heading, entry actions and a cropped poster in document order. The main action stays above the fold on typical phones. Avoid covering the artwork with controls. |
| **Explore** | A labelled Rotate control turns the real mesh. On scroll, the poster or mesh recedes slightly while three linked workflow cards move forward. | Stack the cards vertically. Tap Rotate or use the keyboard. No scroll trapping, gyro permissions or forced introduction. |
| **Connected workflows** | Show one story at a time. Screenshot → reason → watchlist. Wish → purchase → inventory. Workout → dated log → Today. | Use Next, Previous and direct links. An original diagram can explain a workflow without fabricated personal activity. |
| **Try the theme** | Place the actual theme toggle beside a small material preview. Use the same preference and transition as the app. | Keep the switch visible with a text label. Existing reduced-motion choices apply immediately. |
| **Enter** | End with GitHub, email for existing accounts and browser-only entry. Keep Terms and Privacy accessible. | Use the existing dialog as a bottom sheet. No public signup promise, account auto-creation or private data in previews. |

**Suggested copy** — “Your life, in sync.” Supporting line — “Save a thought, plan your day and find what mattered.” Primary action — “Sign in”. Secondary action — “Use this browser”. Show the shared-device warning before opening local data. Keep the original VYRA wordmark and preserve the prior headline in design history.

### 3.2 Workspace and Today

| Width | Navigation and geometry | Content hierarchy |
| --- | --- | --- |
| **≥1280 px** | 80 px compact left rail, expandable to 232 px. A 64 px top bar carries Search, reminders, theme and profile. Centre a 12-column content grid, maximum 1440 px, with 24 px gutters. | First row spans 8 + 4 for Next up and Quick actions. Second row spans 7 + 5 for Timeline and selected summaries. Place Rediscover and the weekly view below. |
| **960–1279 px** | Collapsible rail and compact search. Use 20 px gutters. | Two main columns, 7 + 5. Stack secondary actions below the next item. Keep one Capture action visible. |
| **600–959 px** | Compact header, module drawer and two-column layout where content fits. Use 16 px gaps. | Today and timeline span the full width. Summaries pair underneath. Switch to the phone layout whenever the available content width is too narrow. |
| **320–599 px** | One column. Use 16 px side padding, reduced to 12 px at 320 px. Bottom bar accounts for device safe areas. | Date and account controls → Next up → Today timeline → summaries → optional review. Bottom navigation stays Home, Modules, Capture, Ask, Calendar when enabled. |

**Placement changes**

1. Move the six fixed summary cards into a configurable sequence beneath the primary task. Keep the same source values. Give a user with no records two useful entry points, Capture and Add task.
2. Put pinned modules at the top of the rail and all enabled modules in the launcher. On mobile, pressing Modules opens labelled tiles with depth. When Calendar is hidden, preserve the other targets and remove its shortcut.
3. Move desktop Capture to the lower edge of the content area on wide layouts, with reserved space and a shortcut in Search. Keep the existing top action where a floating control would cover a form or keyboard. Never show two competing primary Capture buttons.
4. Add an explicit Customize mode. Pin, hide and reorder using drag handles or Move up and Move down. Provide Reset layout. Persist the choice, retain a stable visual and reading order, and keep hidden records intact.
5. Use a right-side inspector for a secondary detail on wide screens. Use a full-screen detail or bottom sheet on phones. A deep link opens the same record even when its source card was never on screen.

**Useful first run** — Let users choose interests, units, currency, timezone and appearance. Suggest device locale, INR and metric where appropriate. Offer Skip and a clear return path. Show the first useful action for each enabled module, never a wall of zeroes.

### 3.3 Interaction rules shared by every screen

| Situation | Required experience |
| --- | --- |
| Waiting for data | Reserve image and text space. Show a static skeleton only after a perceptible delay, proposed 180 ms. Provide one accessible loading message. No invented percentage. |
| Empty or unavailable | Explain the reason and offer one meaningful action. A denied camera opens file selection. Failed OCR leaves editable input. A missing poster becomes a title treatment. |
| Saving | Preserve inputs, prevent duplicate submits and show a real pending state. Use optimistic feedback only for reversible actions with rollback. Animate success after the authoritative save. |
| Conflict or offline | Explain what failed, keep editable work recoverable where supported and offer Reload or Retry. Distinguish an offline notice from a synced record. Financial changes and deletions require reconfirmation after ambiguity. |
| Quota reached | Show the limit, usage and options to export or manage existing data. Keep existing records readable where the service allows. Never switch to a paid tier. |
| Destructive action | Show scope, explicit confirmation and a visible Cancel. Never bind permanent deletion to a swipe. Reauthenticate through GitHub for hosted account deletion, then require fresh confirmation. |
| Back, Escape or interruption | Cancel decorative animation, preserve data and return focus to the opener or a meaningful heading. If unsaved work would be lost, ask before discarding it. |

## 4. Visual system

**Obsidian** uses black chrome, silver text and a small amount of electric lime. **Porcelain** uses a mineral canvas, white paper and deep emerald. Ice blue marks focus in dark mode. The interface should be recognizable from its silhouette, spacing and motion even in grayscale.

### 4.1 Colour tokens

Change the existing theme variables centrally. Match the pre-paint preference, public policy styles, browser chrome and PWA metadata. Keep the current theme choice on first load. Do not recolour real wardrobe photographs or artwork.

| Token | Obsidian | Porcelain | Use |
| --- | --- | --- | --- |
| `--bg` | `#08090B` | `#F3F5F2` | Page background |
| `--surface` | `#121417` | `#FFFFFF` | Primary surface |
| `--elevated` | `#1D2025` | `#E7EBE7` | Raised inspector, dialog or sheet |
| `--text` | `#F0F2F4` | `#111512` | Primary text and figures |
| `--muted` | `#A0A6AF` | `#59615D` | Secondary labels and helper text |
| `--accent` | `#CAFF58` | `#176044` | One dominant action or active selection |
| `--on-accent` | `#111512` | `#FFFFFF` | Text and symbols on solid accent |
| `--tint` | `#222D19` | `#DCEFE3` | Selected rows and soft chips |
| `--focus` | `#83DFFF` | `#24658A` | Keyboard focus and secondary data series |
| `--border` | `#32363D` | `#D1D9D3` | Decorative separator only |
| `--control` | `#79818B` | `#727E75` | Input boundary and essential outlines |
| `--success` | `#7DE5BF` | `#176044` | Confirmed action with check label |
| `--warning` | `#F4C28D` | `#804E12` | Attention with text and symbol |
| `--danger` | `#FF939F` | `#A3213B` | Destructive action or error text |
| `--ink` | `#050506` | `#E1E6E4` | Decorative liquid material only |

**Calculated contrast of the solid proposals** — Ratios use sRGB relative luminance. These are design checks. Verify actual rendered, composited, disabled and interactive states separately.

| Foreground / background | Dark | Light |
| --- | ---: | ---: |
| Primary text / page | 17.75∶1 | 16.80∶1 |
| Muted text / elevated | 6.66∶1 | 5.30∶1 |
| Button text / accent | 15.75∶1 | 7.52∶1 |
| Accent / tint | 12.32∶1 | 6.27∶1 |
| Control boundary / elevated | 4.14∶1 | 3.52∶1 |
| Focus / surface | 12.27∶1 | 6.36∶1 |

Use a 3 px focus ring with an offset and a contrasting separation layer around bright controls. Check against adjacent colours on both sides. Keep ordinary text at 4.5∶1 or above, large text and essential graphical boundaries at 3∶1 or above. Pair meaning with text, shape or pattern.

### 4.2 Type, surfaces and imagery

| Role | Proposed specification |
| --- | --- |
| Display | Keep self-hosted Inter Variable. Use 44–88 px responsive display type, weight 600, line height 1.02. Reserve the existing system serif for one editorial phrase. Allow natural wrapping. |
| Workspace | Page titles 26–36 px, section titles 18–22 px, body and inputs 16 px, supporting labels 13–14 px. Use body line height 1.5. Tabular digits for time, quantities and money. |
| Spacing | Base 4 px. Use 8, 12, 16, 24, 32, 48 and 64 px increments. Group related actions closely and separate unrelated sections. |
| Geometry | 10 px field corners, 16 px panels, 24 px large feature surfaces. Reserve pills for state and compact filters. Target at least 44 × 44 px interactive areas. |
| Materials | Opaque paper or graphite for reading. One thin highlight and soft contact shadow for raised surfaces. Frosted glass only for a floating dock or overlay with opaque fallback. No stacked full-screen blurs. |
| Depth | Start at 1,100 px perspective, within 700–1,200 px. Rear plate 0, image 12–20 px, active detail 24–36 px of perceived depth. Keep controls and text stable. |
| Artwork | Retain the original knot, wordmark and responsive WebP files. If a new shader changes the resting appearance, render matched replacement posters from the original geometry and keep the previous assets for rollback. |
| Icons | Keep Lucide line icons at 18–22 px, labelled where unfamiliar. Depth belongs to the surface, image and camera. Icons remain simple, crisp navigation cues. |

## 5. Motion and zoom

**Movement must explain an action.** Use a nearby origin, a clear destination and a short return. The selected item does most of the moving. After settlement the interface should consume no animation work for an idle effect.

### 5.1 Motion settings

| Mode | Behaviour | Proposed default |
| --- | --- | --- |
| Cinematic | Full ink sequence, deliberate landing interaction and deeper shared-element expansion. No looping camera. | Explicit choice |
| Balanced | All meaningful action feedback, one short zoom per view change, low-amplitude hover and full theme transformation. | Default on capable devices |
| Subtle | Short fades and up to 4 px travel. No parallax or card tilt. Simplified ink wipe. | Low-resource fallback when motion is allowed |
| Reduced | Direct changes or up to 80 ms opacity feedback. Static poster, flat surfaces and instant theme change. | Forced by OS reduced motion or user preference |

Upgrade the current `vyra-motion` preference without losing its meaning. Map `reduce` to Reduced and legacy `full` to Balanced. Keep this device preference separate from workspace records. A system reduction always wins. Listen for changes mid-transition. Never re-enable full motion automatically when a user explicitly chose Reduced.

### 5.2 Timing and choreography

| Interaction | Balanced timing | Direction and end state |
| --- | --- | --- |
| Press and release | 80–120 ms | Selected surface scales to 0.985 and returns. Hit area remains fixed. |
| Hover or focus | 120–180 ms | Light shifts with the pointer. Tilt selected imagery at most 4° and lift 2–4 px. Keyboard gets a focus outline. |
| Complete or reorder | 160–240 ms | Checkmark resolves. Neighbours close the gap after commit. Roll back visibly on failure. |
| Drawer, Capture or Search | 240–320 ms | Sheet rises from its trigger. Behind it, the workspace recedes to 0.985. Restore exactly on close. |
| Source card to detail | 300–420 ms | Image or frame expands from its bounds. Text crossfades at native size. Close in 220–320 ms. |
| Module change | 300–420 ms | Only on deliberate navigation. Active tile expands and the header settles. Repeated navigation cancels the prior transition. |
| Landing reveal | 500–800 ms | Headline and knot settle once. Keep the first useful text visible immediately. Skip the entrance on routine returns. |
| Theme | 1,040–1,300 ms | One deliberate two-theme reveal. Maximum 1,400 ms on capable devices. |

Use a fast-start, slow-finish easing curve for opening, proposed cubic Bézier (0.2, 0, 0, 1). Start interactive springs around the existing stiffness 230 and damping 25, then tune by observation. Use the existing motion system for shared geometry. No parallel animation engines controlling the same property.

### 5.3 Zoom paths and interruption behaviour

- **Today → Planner → Back.** The task frame grows into the detail area. The original row keeps its place. On return, restore the same local date, filter and scroll offset. If the item was completed and filtered out, focus the next row and announce completion.
- **Month → date → agenda.** The selected date moves to the agenda header while the grid recedes. A Back action restores the month and selected day. Keep the selected day synchronized with keyboard navigation.
- **Wardrobe or Entertainment → detail.** Expand only the photograph or cover into an inspector. Allow user-controlled image enlargement with Zoom in, Zoom out and Reset. Leave browser pinch zoom available. The return animation ends on the original tile.
- **Notes → writing.** The sheet expands once. Stop parallax, blur and movement while typing. Preserve the caret and selection across saves.
- **Search, Ask and Capture.** The background recedes behind one modal. Put focus into the first relevant field. Escape reverses the transition. Do not open multiple full-screen overlays for one workflow.
- **Deep links and fast switching.** If the origin is gone, use a short crossfade. Do not animate across account changes, sign-out or deletion. Clear private content immediately. Never scale the entire browser viewport or interfere with native zoom.

## 6. Living Ink

Extend `ThemeSwitch` and the existing GSAP, SVG and View Transition implementation. The current path has 18 sectors, nine droplets and an approximately 1.04-second timeline. The visual weakness to address is the evenly expanding outline. Create a few longer leading branches, short trailing branches and visible tension where two fronts meet.

| Phase | Dark-mode entry | Light-mode return |
| --- | --- | --- |
| 0–140 ms | A black-chrome drop emerges at the exact toggle centre. A thin silver reflection curves across it. | Open a pearl-coloured seam near the control. Dark material begins pulling away from the far edge. |
| 140–380 ms | Three to five leading strands reach toward large gaps between surfaces. Shorter forks arrive at different times. | Long strands narrow and pull toward the toggle. Reveal light surfaces progressively. |
| 380–780 ms | Adjacent lobes merge. A few detached droplets reconnect. The real dark UI becomes readable immediately behind the moving edge. | Pearl edges separate the remaining dark islands. Preserve text position and avoid a large white flash. |
| 780–1,060 ms | The advancing edge reaches the furthest corner. Thin strands tighten and dissolve into the graphite surface. | Last droplets gather near the control. Its surface settles into the light version. |
| Up to 1,300 ms | Finish a short reflection, remove every overlay and stop. | Clear the final rim and restore the resting switch. |

**How to build it**

1. Read the toggle bounds and a few major layout gaps once. Generate a small set of curved paths around those anchors. Use a repeatable seed in tests and slight variation at runtime. No per-frame layout queries.
2. Clip the outgoing or incoming theme snapshot to the expanding mask. Keep a separate hairline reflection, a darker lower edge and a few tapered droplets. Use the existing procedural artwork. No branded characters, downloaded film assets, audio or full-screen opaque cut.
3. Apply the final theme exactly once. Preserve focus, scroll, modal state and unsaved data. Reuse the existing pre-paint preference. Keep the overlay hidden from assistive technology and transparent to pointer input.
4. On repeated clicks, keep the latest requested theme. On resize, rotation, visibility loss, unmount, missing API or load failure, settle immediately. Remove paths, CSS variables, snapshots, listeners and timelines.
5. Low-resource hardware gets a short CSS reveal or immediate change. Reduced motion gets the new colours immediately. A system theme change never triggers a surprise cinematic sequence.

**Acceptance** — Record both directions at phone and desktop widths. Try ten rapid toggles, a half-completed form, keyboard activation, an interrupted route change and a backgrounded tab. The last choice must survive reload. No stranded overlay, flicker, trapped focus, animation loop or blank page.

## 7. Component register

The 22 entries below describe visible behaviours. Several share the same component. Create a separate abstraction only when a real second use or a safety requirement makes it worthwhile. The proposed names identify the design intent.

| ID | Component and location | Build decision | Visible discovery and fallback |
| --- | --- | --- | --- |
| C01 | **Liquid Core** · Landing | Extend `Orb` and `OrbScene`. Keep the original knot and WebGL mesh. Tune the material, rim and one short rotation. | Visible Rotate control, pointer, tap and focus. Static matched WebP with no WebGL. |
| C02 | **Spatial Dock** · Desktop rail | Extend `Shell`. A recessed active track moves under a selected module. Pin and collapse controls stay fixed. | Text labels, focus and active indicator work without motion. |
| C03 | **Depth Card** · Today and garments | Reuse `DepthCard`. Tilt an inner visual plane with Motion springs and a stable outer hit box. | Static elevation on touch. No tilt on editable fields or long lists. |
| C04 | **Magnetic action** · Landing primary button | Nudge the inner arrow and highlight up to 3 px for fine pointers. Keep the button stationary. | Visible press and focus states. No cursor replacement. |
| C05 | **Floating panel** · Detail and settings | Extend `Modal` and `PanelFrame` for an inspector with origin-aware entry. | Escape, Close and focus return. Flat sheet on small screens. |
| C06 | **Perspective grid** · Landing story | Shallow CSS perspective on the three workflow previews. Foreground panel changes on selection. | Vertical ordered list. No scroll lock. |
| C07 | **Spatial carousel** · Rediscover and Wardrobe | Native horizontal scroll with snap and one active item. Give neighbouring images depth. | Previous, Next, position count and Show all. No automatic advance. |
| C08 | **Cover flow** · Entertainment | Apply C07 to saved covers with modest side rotation and readable titles. | List view and original text covers for missing or unlicensed artwork. |
| C09 | **Outfit stage** · Wardrobe | Extend `PhotoStack` into a flat lay. Use real cutouts on separate CSS planes with contact shadows. Bring one item forward to swap. | Labelled inventory grid. Unavailable pieces explained. No invented garment. |
| C10 | **Capture stack** · Inbox | Reuse the same photo selection pattern for saved captures. Lift the active screenshot above the tray. | A single file works alone. Multiple saved items form a list. Respect the existing one-photo-per-entry contract. |
| C11 | **Liquid toggle** · Header and Settings | One `ThemeSwitch` timeline from section 6. | Instant switch with persistent theme. |
| C12 | **Moving selection** · Tabs and navigation | One shared active indicator per group. Use a stable route or filter identity. | Underline, current-state label and focus. Unrelated controls never shift. |
| C13 | **Calendar zoom** · Calendar | A day cell becomes the agenda heading. Animate the container and keep event text at native size. | A labelled date field and agenda provide the same action. |
| C14 | **Interactive timeline** · Today and Calendar | A common ordered list of source references. Expand one row to show its actions. | Ordered list with times, source labels and explicit Edit. |
| C15 | **Radial Capture** · Quick Capture | One tap opens text by default. An optional fan reveals Link, Photo and Screenshot around the entry control when space permits. | Standard labelled action list and file picker on narrow screens. No hover or long-press requirement. |
| C16 | **Focus zoom** · Notes, tasks and media | Move one shared frame from the source bounds to its inspector. Keep form state in the existing editor. | Short crossfade if no origin exists. Instant change in Reduced mode. |
| C17 | **Progress rings** · Fitness and Nutrition | Use an SVG stroke for known values against user-set targets. Animate only the change. | Include numbers and units. Without a target show the total alone. Unknown data remains unknown. |
| C18 | **Command palette** · Search and Ask | Extend the single search panel. Show answer, period and links to the source rows. | Ctrl/Cmd+K, visible search access, labelled results and standard keyboard navigation. |
| C19 | **Weekly data sculpture** · Your week | Use layered SVG bars with CSS depth and separate lanes for unlike units. Values remain on a common baseline within each lane. | Plain table or list with exact values. No second WebGL scene or composite life score. |
| C20 | **Elastic sheet** · Mobile editor | Reuse the dialog shell with a short spring. Drag the handle only. Keep Save above the keyboard. | Close and Cancel controls. Protect unsaved work and nested scrolling. |
| C21 | **Spatial launcher** · Modules | Extend the drawer with labelled tiles. A selected tile grows into the destination header. | Flat list, keyboard navigation, module search and restored focus. |
| C22 | **Animated empty state** · First-use views | One original line illustration and an action specific to the module. Let the first real entry replace it. | Static illustration. No seed data or repeating animation. |

### Visibility test

A first-time visitor can discover C01 and C11 without hovering. An empty workspace exposes C02 or C21, C15, C18 and C22 immediately. A populated test workspace demonstrates the image, calendar and progress components. Do not populate a new production account just to make effects visible.

## 8. Technology choices

**Preferred implementation** — Retain the current React, Vite, TypeScript and CSS foundation. The first redesign slice has a proposed dependency budget of **zero new runtime packages**. Reuse the lockfile. Verify each optional package, asset and service at the time of adoption.

| Technology | Exact job | Decision |
| --- | --- | --- |
| React 19, React Router, TanStack Query, Zod | Existing views, route state, canonical queries, input contracts | Keep. No second router, global store or backend. |
| Tailwind 4, CSS variables, Radix Dialog | Responsive layout, tokens, modal semantics, keyboard paths | Keep. Adopt an individual shadcn-style primitive only if the existing component cannot meet a documented need. |
| Inter Variable and Lucide | Self-hosted typography and accessible line icons | Keep. No remote font or icon subscription. |
| Motion for React | Springs, selected layout changes, presence and gesture feedback | Keep one motion policy. Prefer native CSS for simple hover and press. |
| GSAP, SVG, View Transition API | Organic masking and short high-complexity sequences | Extend the existing switch. Lazy-load GSAP. Leave everyday interactions to Motion or CSS. |
| Three.js, React Three Fiber, GLSL | One real, interaction-loaded knot with procedural geometry and material shading | Keep one bounded scene on Landing. The app feels spatial through compositing. No always-running renderer in the workspace. |
| React Bits | Retain the adapted BlurText entrance. Evaluate a second component only against a missing interaction. | Keep notices. Avoid an extra WebGL renderer, cursor effects and paid snippets. |
| Native CSS, SVG, Canvas and Web Workers | Perspective, charts, image processing, masks, OCR and progress | First choice for low overhead. Preserve Tesseract and local image editing. |
| Recharts, Drei, ScrollTrigger, Lenis, Tiptap | Possible later chart, scene, landing timeline, editorial scrolling or editor needs | Each needs a specific prototype and size, license and accessibility review. Native scrolling remains the default. Never add all five as a package. |
| Blender | Optional offline authoring of original fallback stills or artwork | No asset hosting subscription. Preserve source files and rights records. |
| Cloudflare Pages, Supabase and IndexedDB | Existing static release, private cloud workspace, isolated browser workspace | Continue the actual deployment architecture. Keep the Supabase Edge account handler and the unused Pages fallback separate. |

**The 3D boundary** — One interactive WebGL scene satisfies the original MVP design constraint. The new visual experience comes from movable surfaces, a shared camera illusion, real cutouts, perspective, light and explicit zoom. If a later design needs a second mesh view or a persistent shared renderer across modules, present its measured cost and get a scope decision first.

## 9. Module work

Each row is a short work order. **Keep** names the current starting point. **Change** is a design or implementation instruction. **Prove** is the minimum scenario for that slice. Reproduce an apparent gap before rewriting any working behaviour.

### 9.1 Daily planning and writing

| Area | Keep | Change | Prove |
| --- | --- | --- | --- |
| **M01 Home** | Derived tasks, agenda, workouts, meals, water, spending and inbox summaries | Put Next up above C14. Let users order, pin and hide summaries. Add period, timezone, honest freshness and links. Prioritize the active task and one contextual action. | Hide Fitness, change order, reload and restore. Its records remain intact. No hidden details appear in Today or the weekly review. |
| **M02 Planner** | Priorities, due dates, daily, weekly and monthly recurrence, checklists | Today, Upcoming and Done are filters over the same tasks. Add a visible Postpone button and optional swipe equivalent. Show pending completion and rollback on error. Give Before You Leave a large run view, linked belongings and reset. | Completing a Dec 31 daily task creates one Jan 1 occurrence even on retry. A run leaves the template and inventory quantity unchanged. |
| **M03 Calendar** | Month grid, agenda, independent events, linked dates, snooze and dismissal | Build C13 and C14 first. Add day and week views after month continuity passes. Allow rescheduling by form and optionally drag. Edit the original source record. | Move a planned workout once. Calendar and Fitness agree after reload. Check all-day values, month ends, timezone changes and overdue reminders. |
| **M04 Notes** | Editable plain text or Markdown, tags, pinning and search | Use C16 and an undistracted writing sheet. Add visible Saved, Saving and Retry states. Introduce autosave only once revision conflicts and navigation have been tested. Preserve plain text export. | Type, change theme, leave and reopen. No lost edits, HTML execution or duplicate task. A failed save keeps the text available. |

### 9.2 Health, food and personal style

| Area | Keep | Change | Prove |
| --- | --- | --- | --- |
| **M05 Fitness** | Templates, planned, active and completed sessions, independent sets and prior performance | Replace uniform cards with a high-contrast active workout sheet. Previous numbers sit beside the editable set. Add resume, a timestamp-based rest timer and exercise history. Use C17 only for meaningful totals. | Start from a template, save three distinct sets, reload and finish. Previous numbers never become completed sets by default. Editing a historical set updates only relevant statistics. |
| **M06 Nutrition** | Reusable foods and meals, servings, consumed values, water, supplements, editable nutrients | Put calories, macros and fibre above expandable meal groups. Use water increments with correction. Label planned values, unknown nutrients, serving basis and units. Add user targets before target rings. | 150 g at 10 g protein per 100 g gives 15 g. Unknown fibre is visibly partial. A reusable food edit never rewrites past consumption. Supplements do not silently change inventory. |
| **M07 Wardrobe** | Inventory-backed garments, worker cutout, mask brush, season, occasion and availability ranking | Place a clothing rail beside C09. Select a piece to zoom, compare original, correct the edge, swap for another owned piece and save. Show ranking reasons and an explicit unavailable state. | Save a real test garment, restore a missing edge, compose an outfit, mark a piece Laundry and rerun. The item leaves suggestions. Saved outfits survive reload. |
| **M08 Inventory** | Quantity, units, location, expiry, low-stock thresholds and garment attributes | Lead with Find an item and action filters for Low stock and Expiring. Show quantity and location on the front. Open details for Adjust, Move and Archive. Separate measured stock lots when expiry differs. | Search finds the recorded location. Reject negative quantities. Viewing a garment through Wardrobe and Inventory reaches one item. |

### 9.3 Purchases, money and saved discoveries

| Area | Keep | Change | Prove |
| --- | --- | --- | --- |
| **M09 Shopping** | Private URL, editable wish, variant, manual price and local structured import | Build a product rail and comparison sheet. Read allowed structured fields with image review. Keep an immediate manual save. Confirm cost, date, quantity and independent expense and ownership choices. Animate links only after success. | A blocked URL remains editable. Unknown price differs from zero. Repeating a confirmed clothing purchase creates exactly one selected expense and owned item. Test each opt-out. |
| **M10 Finance** | Income, expense, refunds, transfers, category, monthly budget and linked wish | Place actual net spend and remaining budget above a dated ledger. Use a labelled bar and category breakdown with a table. Separate currencies and planned costs. Provide correction and clear empty states. | ₹1,000 expense and ₹200 refund yield ₹800 net. A transfer, a wish and a different currency do not inflate the result. Compare Home and Ask. |
| **M11 Entertainment** | Movie, series, anime and documentary records, year, reason, watch status and date | Give C08 a List alternative. Expand the cover into Watch details. Put the save reason above metadata. Offer a picker from the user’s eligible list and optional progress. | Save a title without a poster. Search by reason, change status and reopen. No invented rating, availability or streaming provider. |
| **M12 Collections** | Places, links, categories, location, notes and reason | Make a compact library with category filters. Offer optional Rediscover and a way to snooze it. Show why a website mattered even if its URL stops working. Add typed custom fields only with schema validation. | Save a place and website, find each by reason and edit a broken link. Referencing an existing movie does not create a second watch record. |

### 9.4 Shared experiences and settings

| Area | Keep | Change | Prove |
| --- | --- | --- | --- |
| **M13 Capture, Inbox and search** | Text, link, image, local OCR, editable destination and reason | Combine C10, C15 and C18. Keep unresolved content in Inbox. Reveal confidence only when meaningful. Preserve source text and rationale as a record moves. Offer Link existing, Keep separate or Cancel on a suspected duplicate. | Run screenshot → OCR → review → Entertainment → search by reason. Cancel before Save produces no upload. A failed route retains the original capture. |
| **M14 Ask and Personal AI** | One deterministic assistant for grounded search, calculations, suggestions and outfit ranking | Use the existing search surface. Show period, units, source links, missing data and last recorded location. Provide editable proposals before any write. Label rules honestly. | Ask about spending, hydration, an item and the latest exercise. Answers agree with source records. No match gives a useful next action. No provider call is required. |
| **M15 Settings and access** | GitHub admission, existing-account email links, browser edition, units, theme, export, quotas and deletion | Group Profile, Layout, Motion, Privacy and Storage. Explain account mode persistently. Add the four motion choices, module order and reset. Distinguish Close workspace, Clear browser data, Sign out and Delete account. | Reload settings, switch modes, cancel an export and test stale deletion. Never merge stores automatically. Preserve GitHub reauthentication and a new confirmation. |
| **M16 Design, accessibility and PWA** | Existing poster, responsive shell, original animation, real mesh, manifest, offline notice | Deliver C01–C22 in the relevant journeys. Update the visual tokens on public pages, forms, dialogs, loading, errors and offline notice. Preserve the sitemap and all verification files. | Navigate with keyboard and touch. Verify both themes, interrupted animation, no WebGL, reduced motion, install and offline paths. No private cache entries. |

### 9.5 Later work and prerequisites

Preserve these in the backlog. Do not put disabled promotional tiles or mock interfaces into production.

| Area | Later additions | Start only when |
| --- | --- | --- |
| Planner and Calendar | Goals, milestones, subtasks, routines, habits, streak history, ICS, external sync and richer recurrence | Task lineage and occurrence editing are distinct. Timezone, consent and sync conflict tests exist. |
| Notes | Rich text, attachments, undo history, autosave conflict recovery, revisions, handwriting, collaboration | Safe rendering, bounded storage, migration and permissions are designed. |
| Fitness and Nutrition | Rest-day schedules, exercise analytics, personal records, recipe yield, targets, diet templates, extra nutrients, label OCR and permitted food lookup | Stable units, historical snapshots and source completeness are demonstrated. No automated medical or training prescription. |
| Wardrobe and Inventory | Better segmentation, attributes, wear history, cost per wear, stock movement history, run-out estimates, warranty and pantry links | Model rights and device budgets are verified. Enough real history exists for estimates. Keep virtual try-on and 3D clothing outside MVP. |
| Shopping and Finance | Approved retailer adapters, price history, partial fulfilment, return tracking, subscriptions, bills, receipt OCR, CSV and trends | Terms, privacy, idempotency, correction and export safety are proven. No bank credentials, automatic buying or paid feeds. |
| Entertainment and Collections | Licensed metadata, episode tracking, reminders, related saves and typed custom fields | Rights, data sources, attribution, rate limits and validated links are confirmed. |
| Shared services | Voice, OS share target, optional push, indexed remote search, optional local or cloud models, offline draft sync | Explicit consent, secure scopes, real delivery, conflicts, browser support and zero-cost service limits are verified. Keep manual paths. |
| Visual expansion | Editorial scroll sequences, richer 3D data exploration, additional real scenes | The first experience improves a measured user journey, meets budgets and receives explicit approval for any v2 scope change. |

## 10. Data and state

### 10.1 Where to change the existing project

Paths are relative to the [reviewed repository root](https://github.com/abhiram0411/yourverse/tree/149d942). Keep the current boundaries. Split a file only when a distinct component or repeated behaviour needs its own tests.

| Existing location | Change in place | Preserve |
| --- | --- | --- |
| `src/design/style.css`, `src/ui.css`, `public/theme.js` | Replace tokens first, then responsive layout and material styles. Update pre-paint motion mapping. | First-paint appearance, focus, safe areas and existing preferences |
| `src/design/Landing.tsx`, `Orb.tsx`, `OrbScene.tsx` in the same folder | Recompose entry, expose Rotate, improve resting material and tie one short response to interaction. | Auth flags, logo, static poster, conditional renderer import and context-loss recovery |
| `src/design/theme.tsx`, `src/design/Primitives.tsx` | Extend the real ink path, depth and photo stack. Keep a single owner of each timeline. | Cleanup, native input semantics and stock artwork |
| `src/design/Workspace.tsx`, `src/contract.ts` | Rework Shell and Home. Give Home a typed ordered selection of existing projections. | Functional navigation, labels, shortcuts, mobile drawer and existing entry points |
| `src/main.tsx`, `src/workspace.tsx`, `src/modal.tsx` | Coordinate appearance, route return, panels and focus. Avoid unconditional scroll-to-top on Back. | Account boundary, session reset, cache cleanup, deep links and data adapters |
| `src/features/Module.tsx`, `Editor.tsx`, `Actions.tsx` in that folder | Add module presentations, action states, keyboard equivalents and selected workflows incrementally. | One write path, validation, confirmation, actual outcomes and error recovery |
| `src/features/PhotoEditor.tsx`, `cutout.worker.ts`, `product.ts` and `search.ts` | Improve mask guidance, OCR review, permitted import coverage and grounded results. | Local execution, manual fallback, input limits and source ownership |
| `src/model.ts`, `src/api.ts`, `src/hosted.ts`, `src/device.ts`, `server/` | Keep calculations centralized. Add typed preferences and retry handling only where required. | Separate environments, versioned mutations and transactional storage |
| `supabase/migrations/`, `src/database.types.ts` | Use a new reviewed migration for confirmed data changes. Regenerate types. Test existing profiles and rollback compatibility. | Six applied migrations, admission, owner checks, quota enforcement and existing records |
| `public/`, `scripts/finish.mjs`, `scripts/sw.js` | Align public, offline and installed visuals. Update cache revision and verify asset references. | Canonical origin, all three Google files, privacy headers and the public-only cache list |

### 10.2 Resolve these before visual polish hides a data problem

**Layout preferences.** Home currently declares a fixed summary order. Profiles already have a hidden-module list. First render a rearranged layout using the current data. For saved customization, add only the required validated profile fields, such as ordered module IDs and pinned IDs. Keep visibility in its existing field. Normalize stale values by removing duplicates and unknown IDs, appending new modules in default order and filtering hidden entries at display time. A hidden module should recover its previous position when restored. Store layout on the corresponding profile in each edition. Keep the motion preference device-local.

**Capture provenance.** The current conversion creates a destination, folds OCR into notes and removes the original capture in the same write. Verify which context survives. Preserve origin, original capture time, why, URL, photo reference and searchable OCR on the canonical destination or through a small validated source link. Do not retain a duplicate full record or image. Reopening a cancelled conversion must still show the original draft. No permanent upload on selection.

**Retries and receipts.** The API currently creates a new operation ID per save invocation. A duplicate button lock does not resolve an unknown network outcome. Keep one operation ID and the same proposed record IDs for a retry of the same intent. Reconcile committed state before retry or correction. Changed inputs create a new intent. Verify an expense and owned item cannot be doubled by a lost response.

**Media lifecycle.** An upload can succeed before a record write fails. Track the reservation through confirmation and reconcile unreferenced objects within existing ownership boundaries. Never release a shared photo while another saved entry needs it. Test quota exhaustion, cancellation, interrupted transfer, replacement, export retry and deletion. No automatic destructive cleanup of historical media during the redesign.

**Search and lists.** Retain local filtering for the bounded browser workspace. In hosted mode, measure the 500-entry case. If implementing v2 indexed search, use authorized, paginated results with equivalent title, reason, OCR, URL, tag and exercise matching. Preserve exact totals when lists become paginated. No second independent search index without a demonstrated need.

**Scheduling and history.** Existing task `parent` links the next recurring occurrence. Keep subtask hierarchy distinct if added. Preserve local all-day dates, timezone-aware scheduled instants and historical nutrition and purchase values. A copied workout or diet template creates a distinct dated record only by explicit action.

### 10.3 One owner for each fact

| Fact | Authoritative record | Other views |
| --- | --- | --- |
| Task completion and due time | Planner task or occurrence | Today, Calendar, reminders and Ask reference it |
| Appointment | Calendar event | Agenda and Today project it |
| Owned garment | Inventory item with clothing attributes | Wardrobe, checklists and outfits store references |
| Desired product and actual spend | Wish for intent, Finance transaction for settled money | One confirmed purchase links the wish, expense and owned item |
| Meal and workout histories | Consumed meal snapshot and actual workout session | Charts and weekly summaries derive from actuals |
| Saved screenshot | Inbox draft, then approved destination and retained provenance | Search, reasons, collections and review link to it |
| Alerts, tags and assistance | Existing shared scheduling, tagging and search services | Every module uses the same rules and user scope |

## 11. Engineering and privacy

### 11.1 All 16 v2 engineering rules

| V2 rule | Required implementation behaviour and review evidence |
| --- | --- |
| 01 · Remove duplicate logic | Search existing models and adapters first. One money calculation, one nutrient calculation, one theme switch and one search surface. |
| 02 · Remove unused imports and variables | Review the diff and run lint and strict TypeScript. Verify dynamic assets before removing a dependency. |
| 03 · Clean up resources | Cancel outstanding work and detach media, timers, observers, event listeners, object URLs, workers, GSAP timelines and manually owned GPU resources. |
| 04 · Prevent memory leaks | Repeat navigation, photo editing, dialogs and theme changes. Compare retained objects and canvas counts after idle. Investigate sustained growth. |
| 05 · Static analysis | Run the compiler, credential-pattern check and dependency review. Record actual output and investigate findings. |
| 06 · Lint and type checking | Use existing ESLint and TypeScript settings. No broad casts, ignored failures or disabled rules to pass a build. |
| 07 · Root-cause debugging | Reproduce with the smallest test case. Record expected and actual behaviour. Add a regression test before a fix where feasible. |
| 08 · Safe refactoring | Separate token, component and data changes. Keep existing paths working while each slice is verified. |
| 09 · Manage technical debt | Record the affected workflow, impact, owner, evidence and next action in the existing progress log. |
| 10 · Avoid overengineering | Prefer one renderer, standard browser layout and simple data projections. Reject a service added solely for a visual effect. |
| 11 · Avoid unnecessary abstractions | Start with concrete UI. Extract a shared primitive after proving reuse or a clear safety benefit. |
| 12 · Avoid excessive helpers | Keep short local decisions beside their UI. Move shared domain rules to the existing model. |
| 13 · No hardcoded secrets | Keep administrative credentials server-side. Use empty examples, ignored environment files and redacted evidence. |
| 14 · No fake functionality | Wire each visible action to real state. A disabled integration gets an honest manual path. Report missing information as unknown. |
| 15 · No production placeholders | Fixtures stay in tests. Empty accounts get onboarding and relevant actions. No invented activity, reviews or model output. |
| 16 · No unnecessary rewrites | Retain auth, storage, calculations, tests, original art and approved routes. Change only what a specific accepted outcome needs. |

### 11.2 Privacy, safety and release boundaries

- **Identity and isolation.** Preserve database-enforced ownership, row-level security, owner-aware references and private photos. Confirm anonymous and second-account isolation on an authorized isolated target when affected. Keep privileged account operations in the existing server-side handler. Keep query data, images and transition snapshots out of other sessions.
- **Sign-in.** Keep GitHub for admission and fresh hosted deletion confirmation. Email links remain for existing accounts with account creation disabled. Keep exact trusted origins and the existing callback. Approving this design leaves public enrollment unchanged.
- **Inputs and outputs.** Retain typed validation on client and server, safe Markdown and URL rendering, safe export formats, narrowly allowed integrations and private file processing. Check image format, dimensions and byte limits. Strip metadata, preserve user-corrected masks and avoid leaking personal content through logs or analytics.
- **AI and enrichment.** Treat OCR, product text, notes and imported files as data. Label suggestions, require review and obtain specific consent before external processing. No unrestricted commands, arbitrary URL retrieval, silent purchases or automatic high-impact changes. Keep cloud AI off by default.
- **Availability.** Local PGlite is for disposable development. Browser data stays separate in IndexedDB. Hosted data stays in Supabase. Public shell assets and the offline notice are safe to cache. Private responses, sign-in links and workspace content stay out of shared caches. Do not imply guaranteed offline sync.
- **Cost.** Preserve the current project settings unless separately authorized. Existing limits include a 50-member ceiling, 500 records, 100 photo reservations, 10 MiB media per account and 1 MiB per stored image. Recheck actual provider quotas, terms, usage, licenses, notices and billing hard stops before release. Treat 70–80% usage as a review point. Pause optional work before overages. No card-required trials, paid template packs, automatic upgrades or metered fallback.
- **Operator review.** The intended launch market is India and the owner handles the published support contact. Keep the adult beta restriction and private admission until the operator completes the outstanding coverage, retention, provider and incident-response review. Preserve export, deletion and recovery evidence. The plan does not certify compliance.
- **Recovery and discoverability.** Preserve the verified origin, policy links, three Google ownership files, canonical homepage and private route headers. Check Search Console separately after its quota resets. Preserve the isolated recovery procedure and reconcile prior deletions before any authorized restoration. No production restore or data transfer is part of this plan.

## 12. Delivery order

**Future work only.** Begin from the latest verified handoff rather than assuming the review commit is still current. Keep the existing private beta running during design and development. Preserve the separate `docs/unfinished/VYRA-motion-draft.patch` without applying it wholesale.

| Milestone | Concrete work in order | Exit evidence |
| --- | --- | --- |
| **D00 Baseline** | After implementation authorization, read the current handoff, brief, AGENTS and latest progress. Check Git history, branch status, open changes and deployed revision. Save the starting SHA and create a proposed `feature/ui-redesign` branch. | Clean baseline checks or documented pre-existing failures. Paired screenshots, interaction recordings, bundle measurements and a known rollback target. |
| **D01 Design proof** | Produce the six review screens from section 1. Show an empty account and a returning user. Present the two material palettes and both ink directions. | Owner can judge discoverability, hierarchy and comfort before wide rollout. Record decisions, including rejected experiments. |
| **D02 Foundation** | Change tokens, type and spacing. Apply the responsive shell, C02–C05, C12, C20–C22 and motion settings. Add reduced-mode and interruption checks before detailed choreography. | Old preferences still work. Auth, navigation and forms remain usable at 320 px and high zoom. No new business data required. |
| **D03 First journey** | Implement M01, M13 and M11 in the narrow walkthrough. Add C07 in its cover variant C08, C10, C14–C16 and C18. Test handoff of source context and return paths. | A real screenshot can become a searchable saved title with its reason. Back restores context. A failed save is recoverable. |
| **D04 Signature motion and landing** | Complete C01, C06 and C11. Tune the hero, static fallback, both theme timelines and responsive artwork. Apply the same switch across the workspace. | Landing and theme work with mouse, keyboard, touch, no WebGL and reduced motion. Original functionality and fallback art remain. |
| **D05 Daily planning** | Finish M01–M04 and M15. Implement validated layout preferences, C13, reminders, checklist runs, writing focus and navigation persistence. | Reorder, hide, restore, reload, cross-view task completion and timezone tests pass. |
| **D06 Fitness and Nutrition** | Deliver M05–M06, C17, active-session resume and the accessible summary view. | Three independent sets, cooked or serving basis, partial nutrients, corrections and historical values verified. |
| **D07 Belongings and money** | Deliver M07–M10 with C07 and C09. Verify shared photos, stock and linked purchase before adding the visual receipt. | One purchased garment yields exactly the selected linked records. Mask fallback, refund totals and lost-response reconciliation pass. |
| **D08 Discovery and assistance** | Finish M11–M14. Add opt-in Rediscover and C19 using real history. Audit source links, permissions, unavailable data and manual fallbacks. | The same facts appear in their modules, Today and Ask. The original reason remains findable. Hidden modules stay out of unsolicited summaries. |
| **D09 Integration and review** | Close M16, test all three editions, verify budgets, compare design frames and rehearse rollback. Record the evidence for each MVP row. | Explicit pass, fail or blocked status. Present the private preview and remaining limitations. No automatic release. |
| **D10 Authorized release** | After specific approval, build the reviewed commit with current settings. Publish static output only, verify propagation and record the deployment ID. | Compare live assets, app routes, headers, auth, browser edition, offline notice and rollback compatibility. Keep enrollment unchanged unless separately approved. |

### Team and checkpoints

- **A1 · Lead developer** owns the next small work order, data contracts, integration and checkpoint. Keep one integration slice active. Choose the smallest change that demonstrates the intended result.
- **A2 · Design and motion** owns assigned visual files, responsive behaviour, fallback states, original assets and before/after captures. Reuse A1’s working data and actions.
- **A3 · Quality** reviews acceptance criteria, reproduces failures and owns regression evidence. Preserve the repository’s Sol/Astra handoff where available. If one session fills multiple roles, label it as a self-review. Never claim an independent review without one.
- Use up to two disjoint implementation tasks only when supported and authorized. No overlapping edits, paid orchestration or automatic consumption of external AI credits. After two unsuccessful repair rounds, preserve the reproducer and known-good state, escalate the blocker and continue unrelated safe work.
- At every major milestone, update `PROJECT_HANDOFF.md` and `docs/agent-progress.md`, commit the changed files and evidence together, push the working branch and verify the remote SHA. No force-push or unsolicited merge. A checkpoint should list task ID, base, scope, changed paths, data impact, tests with results, visual evidence, performance, cost, unresolved risks, next action and rollback. Record the resulting commit in the next checkpoint or linked PR.
- Keep cloud work within the available allowance. Checkpoint before limits. Never promise an automatic restart, unlimited cloud runtime or a background job that has not been configured.

## 13. Verification and release

### 13.1 Compare before and after

Use identical synthetic accounts, viewports and tasks on the original and proposed builds. Record the route, input device, time to first useful action, taps, errors, backtracking and motion preference. Keep timings and observations separate from subjective ratings. Do not add tracking to private workspaces for this review.

| Question | How to decide |
| --- | --- |
| Can people find the signature effects? | Ask first-time testers to rotate the artwork, change the theme and open an outfit without coaching. Record which controls were missed. |
| Does zoom improve orientation? | Open a record from a filtered list and return. Verify the same source, scroll position and focus. Compare disorientation and extra steps against the baseline. |
| Is Capture faster? | Start with one action from Home and reach a useful capture input in at most two actions from any regular module. Count taps before typing or selecting a file. |
| Is the dashboard useful? | Find the next task, resume a workout and retrieve a saved reason. Empty and populated accounts must each offer an obvious next action. |
| Is motion comfortable? | Have willing testers perform a full logging session with Balanced and Reduced. Record distracting movement, difficulty reading and any fatigue. Remove an effect if it adds friction or discomfort. |

### 13.2 Technical budgets and fallback order

| Measure | Proposed gate or target | Response if missed |
| --- | --- | --- |
| Initial hosted JavaScript | Keep the existing 250 KiB gzip release check. RELEASE-11 recorded 218,287 bytes, leaving about 36.8 KiB. | Defer nonessential work, reuse installed primitives and retest the actual build. |
| Isolated 3D chunk | Keep the 250 KiB gzip check. Prior scene 250,878 bytes, about 5 KiB of headroom. | Prefer adjusting the existing shader. Avoid an extra renderer, postprocessing chain or sizeable helper package. |
| Real scene | One live canvas at most, target ≤20k triangles, about 10 draw calls or fewer, DPR capped around 1.5. | Lower resolution and material complexity, then use the poster. No repeated context creation after failure. |
| Motion | Aim for 60 fps on capable hardware. Simplify on sustained slow frames, especially on phones. Idle effects stop completely. | Reduce particles and reflections first, then parallax and continuous tracking. Keep the action and final state. |
| Public web performance | Aim for LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1 at the 75th percentile when field data exists. | Compare laboratory profiles on the same device setup. Never represent laboratory runs as field results. |
| Long sessions | Compare memory after at least 20 open/close cycles, repeated theme changes, image edits and route changes. | Inspect retained nodes, subscriptions, workers, canvases and textures. Resolve unexplained growth before release. |

Use demand rendering, visibility and intersection checks. Pause work offscreen or when the tab is hidden. Never download OCR weights, the 3D engine or unused charts on the critical workspace path. A model opt-in must show size and allow cancellation.

### 13.3 Test matrix

- [ ] **Visual** — Capture 320, 390, 768, 1024 and 1440 px layouts. Check narrow landscape, long names, large numbers, missing photos, empty accounts, maximum records, light and dark. Compare settled frames and transitions separately.
- [ ] **Accessible** — Test complete keyboard paths, visible focus, skip link, Escape, screen-reader announcements, accessible names, 200% text zoom, 400% reflow, chart tables, touch targets and contrast. Target WCAG 2.2 AA. Automated results alone cannot certify it.
- [ ] **Devices** — Verify phone touch, low-resource Android, Safari/iOS, Firefox and Chromium where available. Record any missing physical device or assistive technology evidence as unverified.
- [ ] **Motion** — Compare all four presets. Interrupt zoom, switch themes rapidly, rotate the phone, hide the tab and disable WebGL. Verify no trapped controls, unfinished overlays or camera movement while writing.
- [ ] **Behaviour** — Execute every M01–M16 proof. Include cancellation, delayed images, stale records, repeated saves, empty results and unavailable optional services.
- [ ] **Isolation** — Test anonymous and separate consenting accounts in an authorized environment. Confirm data ownership, cache clearing, account transitions, private photo handling, export contents and authorized deletion. Use disposable data for destructive tests.
- [ ] **Delivery** — Test the browser-only edition separately from hosted and development adapters. Verify the manifest, service worker update, offline notice, canonical URL, public policies, verification files, noindex and private cache headers.
- [ ] **Resources and rights** — Record actual bundle sizes, GPU behaviour, storage usage, provider plan headroom, dependency audit, attribution and licenses. No unapproved spending.

### 13.4 Existing commands for a future implementation session

These are project checks to run at the relevant milestone. No command below was run as part of creating this plan.

| Stage | Existing check | Evidence to capture |
| --- | --- | --- |
| New checkout | Node 24, `npm ci` | Lockfile, runtime version and starting SHA |
| During a slice | `npm run lint`, `npm run typecheck`, `npm test`, relevant `npm run e2e -- -g "…"` | Exact command, failure reproduction and focused result |
| Integration | `npm run check` and `npm audit` | Secret scan, lint, unit tests, strict types, production build, release and browser results |
| Provider policy | `node --test scripts/test-providers.mjs`, then authorized `node scripts/check-providers.mjs` | Keep fixtures separate from the live settings read. Verify GitHub and Email policy. |
| Pilot build | Follow `docs/release.md` for flags. Run `npm run build`, `npm run test:release`, `node scripts/check-github.mjs` and `node scripts/check-device.mjs` | Simulated authentication, export, OCR, persistence and logout in the intended modes. Separate live evidence for sign-in. |

**Historical baseline** — Prior work recorded 15 Vitest checks, 22 Playwright cases and six provider cases. Existing-member email sign-in was owner-confirmed. The isolated synthetic recovery drill succeeded. The most recent recorded sitemap resubmission still needed Google processing. Recheck all affected workflows for a future release. Preserve the existing quality gates and add tests for new behaviour.

### 13.5 Release and rollback

1. Review a private preview alongside the current version. Publish no private screenshots. Show a short changelog, evidence, unresolved issues and the exact candidate SHA.
2. Confirm owner approval, zero additional spend, support and privacy obligations, compatible schema and actual prior deployment ID. Preserve existing browser data at the same origin.
3. Publish only the approved static files and headers. Keep the current account handler intact. Test real routes, theme fallback, deep links, email and GitHub sign-in, browser mode and cache update after propagation.
4. If access, data integrity or critical usability regresses, stop rollout. Restore a verified compatible artifact when authorized. Preserve all Google verification files. Do not reverse a database migration destructively to fix presentation.
5. Keep public registration closed until its own gates pass. A UI release does not authorize new enrollment, change the member cap or establish search indexing.

## 14. Requirement map

| Original v2 sections | Where the work is directed | Completion evidence |
| --- | --- | --- |
| 1–2 · Vision, MVP and navigation | 1–3, 9 | All 16 MVP rows reviewed, desktop and mobile paths demonstrated |
| 3 · Module requirements | 9–10 | Proof scenario for each module and explicit later backlog |
| 4–5 · Capture, assistance and ownership | 1, 9.4, 10 | Searchable rationale, linked IDs and retry-safe writes |
| 6 · Visuals, motion, 3D and accessibility | 3–7, 13 | C01–C22 demonstrated, fallback and comfort evidence |
| 7–10 · Cost, architecture, database, APIs and offline | 8, 10–11 | Dependency decisions, data contracts, quota and offline checks |
| 11 · Quality, privacy and operations | 11, 13 | All 16 engineering rules, ownership and release review |
| 12–13 · Performance, SEO and testing | 13 | Measurements, accessible journeys, release and rollback records |
| 14–16 · Roadmap, deployment and success | 1, 12–13 | Reviewed slices and real end-to-end journeys |
| 17–18 · Team process and reference verification | 8, 11–13 | Actual review mode, handoff commits and current licensing evidence |

**Definition of done** — Users can capture, plan, log, find, buy, organize and return without re-entering the same facts. Every required interaction remains usable without WebGL, decorative motion or cloud AI. The redesign can be called complete only when each agreed requirement has evidence and any remaining limitations are explicit. Public beta readiness is a separate decision.
