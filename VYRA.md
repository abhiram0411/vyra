# VYRA — Complete Product & Engineering Specification

**Product:** VYRA — Your life, interconnected.  
**Document:** Master product requirements, design system, architecture, development rules and delivery plan  
**Version:** 2.0 · 14 December 2026 · Lightweight public prototype + three-agent workflow  
**Release model:** Capacity-limited public prototype (MVP), multi-user, zero-additional-cost web application / installable PWA  
**Status:** Specification, not an implemented or deployed application.

## 1. Product vision

VYRA is an AI-assisted personal life operating system that connects productivity, notes, scheduling, fitness, nutrition, fashion, shopping, finances, entertainment, saved discoveries and owned belongings. Users capture a thought, screenshot, image, link or voice note once, preserve why it mattered, and organize it in the correct part of their life. VYRA helps users remember what they wanted to watch, buy, visit, learn or do, and make better use of what they already own.

VYRA is a public product for independent users, not a single-user dashboard, a demo populated with fake data, a generic collection of disconnected trackers, or an AI chatbot with no working data features. Each account has its own private workspace. Core workflows remain usable without AI or paid services.

**Principles:** capture anything; forget nothing; organize automatically where possible; connect everything through real relationships. Make common actions fast, preserve user agency, and never confuse inferred information with facts.

### 1.1 Non-negotiable constraints

- Initial infrastructure and required API spend: ₹0. No card-required trials, mandatory paid APIs, paid hosting, paid component packs, automatic plan upgrades or paid model dependencies. Recheck actual sign-up terms before enabling any service; if a free service requires billing activation or becomes paid, do not use it without the owner's explicit approval.
- Public accessibility with secure multi-user accounts, not public visibility of personal content. No assumption of unlimited users, requests, storage, uptime or AI at zero cost. Release as a capacity-limited public beta; waitlist or pause registrations when headroom is insufficient.
- One source of truth for every fact. One canonical feature per purpose. No duplicate trackers, pages, storage copies, notification engines or separate AI chat systems for modules.
- Use real, persistent functionality. No fake integrations, fabricated metadata, invented AI output, misleading loading indicators or production placeholder data.
- Prefer simple, proven, portable architecture. Add dependencies, abstractions and infrastructure only for a demonstrated need.
- Build for mobile, keyboard and desktop from the start. Privacy and security are part of every feature, not a later phase.
- User-facing failure paths are mandatory. Manual capture, editing and logging must work when enrichment, AI, browser APIs or external providers fail.

### 1.2 First-prototype scope and precedence

This version supersedes the earlier full-scale delivery plan. Sections 3–13 retain the complete product direction and engineering requirements; the MVP matrix and revised roadmap below determine what is built first. Do not interpret every advanced option in the detailed module descriptions as a launch obligation. Ship all confirmed core modules as small, useful vertical slices, then expand only after validation. Security, ownership, real persistence, accessibility, working fallbacks and the zero-additional-cost constraint are never deferred. The distinctive symbiote transition and lightweight 3D motion components are required design deliverables, not permission to turn the entire application into a GPU-heavy experience.

| Area | Required working prototype | Defer until justified |
|---|---|---|
| Home | Responsive dashboard with real task, fitness, nutrition, spending and capture summaries; enable/hide modules | Complex widget resizing, AI reports |
| Planner | Tasks, priorities, due dates, simple recurrence, reusable Before You Leave checklists | Advanced project hierarchy, gamification |
| Calendar | Month/agenda, standalone events, linked task/workout dates, in-app due reminders | External sync, complex recurrence editing, push delivery guarantees |
| Notes | Editable text/Markdown or minimal rich text, tags, pin, search | Collaboration, revision history, handwriting |
| Fitness | Workout templates, dated sessions, sets/reps/weight, previous performance | Automated training prescriptions, complex body analytics |
| Nutrition | Reusable foods/meals, quantities, daily calories/macros/fibre, water, supplements, editable nutrient values | Advanced meal-photo inference, micronutrient optimization |
| Wardrobe | Real photo upload, on-device background removal with manual mask/original fallback, attributes, outfit matching from owned items | Virtual try-on, generative imagery, 3D clothing models |
| Shopping | URL save, permitted product metadata/image extraction, editable manual fallback, purchase state | Continuous price monitoring, retailer integrations |
| Finance | Manual expenses/income, categories, monthly budget and linked purchase | Bank feeds, receipt automation, advanced forecasting |
| Entertainment | Save movie/series/anime titles, reason, status and optional permitted poster/details | Guaranteed visual title recognition, streaming aggregation |
| Collections | Places, websites, inspiration, user-defined categories, reason saved | AI-generated arbitrary schemas, social features |
| Inventory | Owned items, quantity, location, expiry, low-stock thresholds; Wardrobe is a linked subtype | Automatic home surveillance or prediction |
| Shared capture/search | Text, link, photo/screenshot, editable reason, OCR/classification suggestions, inbox and global search | Advanced voice, autonomous bulk ingestion, semantic/vector search |
| Personal AI | Deterministic outfit ranking, capture routing, summaries/search grounded in real records; optional verified free AI | Required cloud LLM, autonomous high-impact actions |
| Settings | Real sign-in/out, module selection, units/theme, motion controls, export/delete, quotas | Complex multi-tenant admin suites |
| Design | Mobile-first UI, responsive motion, original symbiote theme transition, CSS 3D components and one bounded WebGL scene with fallback | Persistent 3D dashboards, physics engines, avatar/AR/VR |

Do not create placeholder pages for deferred features. A core feature with an optional integration still works with manual input when that integration is unavailable. A user sees only implemented features. The prototype is public only after the applicable security and release gates pass.

## 2. Information architecture and navigation

| Area | Canonical purpose |
|---|---|
| Home | Read-only projections and shortcuts into the underlying modules |
| Planner | Tasks, goals, projects, routines, habits, reusable checklists |
| Calendar | Unified scheduling view plus independent appointments |
| Notes | Editable personal writing, reference text and attachments |
| Fitness | Exercise definitions, programs, workout sessions and progress |
| Nutrition | Foods, recipes, meals, nutrient goals, water and supplements |
| Wardrobe | Clothing-specific view of owned items; outfits and styling |
| Shopping | Product wishlist, purchase decisions and order tracking |
| Finance | Expenses, income, budgets, subscriptions and related transactions |
| Entertainment | Saved movies, series, anime and watch progress |
| Collections | Saved websites, places, inspiration and custom interests |
| Inventory | Ownership, quantities, location, expiry and warranty information |
| Settings | Account, modules, privacy, accessibility, preferences and data management |

**Shared capabilities, not duplicate modules:** Quick Capture (including screenshot intelligence), universal search, Personal AI, analytics, notifications, tagging, file attachments, deduplication, scheduling and contextual recommendations.

Mobile bottom navigation: Home, Modules, Capture, AI, Calendar. Keep it compact; use a module drawer/search to access other areas. Desktop: collapsible sidebar with pinned modules and a global search/command palette. Settings and profile remain accessible. Use stable deep links and browser history. Users can enable, disable, reorder and pin modules. Disabling hides a module without deleting its data; destructive removal is a separate confirmed action. Linked records remain intact and accessible through authorized related views as appropriate.

## 3. Functional requirements

### 3.1 Home dashboard

- Configurable widgets for today’s tasks, next event, scheduled workout, daily calories/macros, hydration, suggested outfit, monthly spending, saved discoveries, low stock and due reminders.
- Daily briefing combines actual current records. Hide widgets for disabled modules; show actionable empty states instead of sample data.
- Widget actions open or update the canonical record. Allow reorder, hide and pin; offer keyboard-accessible alternatives to drag-and-drop.
- Compute summaries from source records, not separate manually editable copies. Show period, timezone and data freshness.
- A first-run experience lets users choose interests, units, currency, timezone, appearance and optional goals. Skip nonessential questions. Default to device locale with editable INR/metric settings for Indian users; support other locales.

### 3.2 Planner

- Create, edit, complete, postpone, archive and delete tasks; title, optional details, priority, due date/time, status, tags, parent task/project and recurrence.
- Inbox, Today, Upcoming, Completed and custom filtered views are queries over the same records.
- Subtasks, goals and milestones; link tasks rather than copy them. Projects group related tasks. No separate project-management application.
- Routines and habits share recurrence infrastructure. Track completion per scheduled occurrence, streaks and history. Changes to a recurring series offer this occurrence or future occurrences where supported.
- **Before You Leave:** reusable checklist templates for gym, college, work, travel or everyday outings. Items can reference Inventory (keys, charger, gym towel, wallet). Start a fresh checklist run; checking an item does not consume stock or mark it as no longer owned. Save completion history, reset runs, add custom items, schedule reminders. No GPS tracking needed.
- AI can break goals into proposed tasks and suggest schedules; require review before saving or modifying existing records.

Acceptance: a task created once appears in Planner, Home and Calendar with the same ID and completion state. A checklist template remains unchanged when an instance is completed.

### 3.3 Calendar

- Day, week, month and agenda views; year overview if useful after core views are stable. All-day events, timezone-aware events, recurring events and reminders.
- Independent appointments, birthdays, exams and other events belong to Calendar. Scheduled tasks, workouts, meals, outfits, returns, renewals and expiry dates are linked projections of their original source records.
- Drag/reschedule where practical, with an accessible date/time form alternative. Edit a linked occurrence through its authoritative record; avoid duplicate events and ambiguous edits.
- Calendar filters by module. Support user-controlled reminders with snooze and dismissal.
- ICS import/export as a free interoperability option; optional Google Calendar sync only after verifying free access, OAuth publishing requirements, minimal scopes, conflict handling and consent. No mandatory calendar integration.
- Store precise timestamps in UTC, all-day dates as local dates and recurrence rules with timezone semantics. Handle daylight-saving changes, month boundaries and overdue items.

Acceptance: moving a scheduled workout updates the workout schedule and all linked views, not a second independent copy.

### 3.4 Notes

- Rich-text editor with headings, formatting, lists, checklists, links, images and attachments. Autosave with a visible saved/error state, undo/redo, keyboard shortcuts, pinned notes, tags, search and archive.
- Notes hold writing, not duplicated structured entries. A note can link to a saved movie, product, task or other record. Converting text to a task or event creates a linked record only after approval; retain the source note.
- Store validated editor JSON and a derived plain-text representation for search; sanitize rendered output. Do not execute arbitrary HTML or scripts.
- Optional local transcription or browser speech input where supported and explicitly activated; text fallback. AI summarization and categorization are opt-in and reviewable.
- Provide Markdown/text export and attachment export. Limited version history only when quota permits; no unlimited snapshots.

### 3.5 Fitness — workout logging

- User profile: optional training goal, preferred units, equipment, schedule and experience. Body measurements are optional private data.
- Exercise library: name, muscle groups, equipment, type, instructions, user-defined exercises and licensed illustrations if available. Start with a small original/rights-cleared catalogue, not scraped copyrighted assets.
- Workout templates and splits (push/pull/legs, upper/lower or custom), day schedules and rest days. Templates are distinct from completed workout sessions; historical sessions remain unchanged when templates change.
- Active workout: add/reorder/replace exercises; log each set with actual weight, reps, set type, duration or distance where appropriate, optional RPE/RIR and notes. Previous-session values are shown as reference, never automatically recorded as completed sets. Rest timer continues correctly when the tab is backgrounded by deriving remaining time from a timestamp.
- Save drafts and resume; distinguish planned and actual sets; support bodyweight and assisted exercises, kg/lb display, edit past logs and exercise-specific history.
- Progress: workout consistency, personal records, total volume by exercise, weight/repetition charts, optional body weight/measurements and progress photos. Volume = sum of weight × repetitions for comparable weighted sets. Do not mix incompatible modalities or claim an estimated one-rep max is an observed lift.
- AI recommendations may use recent performance and user-stated goals to suggest progression; no automatic load increases, medical diagnosis or unsafe maximal-lift prescriptions. User confirms changes.
- Nutrition and Calendar reference workouts without duplicating logs. Workout calories are optional estimates, not precise measurements or automatic instructions to eat less/more.

Acceptance: create a split, start a workout, log 3 sets independently, reload, finish and review actual sets and progression. Editing a historical set recalculates relevant statistics.

### 3.6 Nutrition — diet, meals and nutrients

- Daily meal diary: breakfast, lunch, dinner, snacks or custom meal names; meal time, food, amount, unit and servings. Distinguish planned meals and consumed meals.
- Food search using approved nutrition data plus custom foods from labels. Support Indian foods, home-cooked meals, rice, dal, curries, eggs, vegetables and supplements through editable recipes/food entries. Missing nutrient information is unknown, not zero.
- Save reusable meals, full daily diet templates and recipes; recipe ingredients, quantities, cooked yield and servings. Copy a template into a new dated log only as an explicit new consumption event.
- Track calories, protein, carbohydrates, fat, fibre, sugars, sodium, saturated fat and available vitamins/minerals. Display source, serving basis, data completeness and estimates.
- Nutrient calculation: for a food defined per 100 g, multiply each nutrient by grams consumed / 100. For per-serving labels, multiply by actual servings. Convert volume to mass only with a known density or explicit serving conversion. Raw vs cooked food must be explicit. Use consistent units and round only for display. Do not derive missing calories from guessed macros without labeling the estimate.
- User-defined targets, daily totals and remaining amounts, weekly trends, target ranges and customizable nutrient display. Optional general-purpose BMR/TDEE estimators clearly labeled as estimates; not a diagnosis or prescribed treatment.
- Water logging with quantity and time; supplement log with product, dose and time. Supplements may reference Inventory. Never silently decrement stock merely by scheduling a reminder; confirm actual consumption and quantity.
- Food photo/label OCR may suggest candidates and quantities; require confirmation. No precise nutrient claims from an unverified photo. AI can suggest foods that fit user preferences and available pantry ingredients; avoid harmful restriction or unsafe supplement advice.
- Grocery needs can be generated as proposed Shopping/Planner records referencing recipe ingredients, without a second grocery inventory.

Acceptance: a 150 g portion of a food with 10 g protein per 100 g contributes 15 g protein; missing fibre is visibly unknown. Changing a food definition does not silently rewrite past consumed nutrient snapshots.

### 3.7 Wardrobe — AI-powered outfit matching

Wardrobe is a clothing-specific view of Inventory. Each physical garment has one owned-item record with a clothing extension. Shoes, accessories and outfits use references to owned item IDs, not a duplicated inventory.

**Photo capture and background removal**

1. Take/upload one garment photo; validate file type, size and decoded dimensions.
2. Correct orientation, remove metadata, downscale and compress locally.
3. Run optional browser-side segmentation in a Web Worker; show actual progress, cancellation and low-memory fallback. Generate an alpha mask, not a newly invented garment.
4. Preview transparent cutout with original comparison; allow cropping, erase/restore mask brush and retry. Preserve garment colour, print, silhouette and details.
5. Suggest type, dominant/secondary colours, pattern and garment attributes from image analysis; require user review. If inference fails, offer manual entry.
6. Save the optimized result and metadata to a private bucket. Store original only on explicit request within quota; avoid duplicate copies, manage orphaned objects and allow deletion/replacement.

Wardrobe fields: item name, category/subcategory, colour(s), pattern, fit, material (if known), brand, size, season, formality, occasion tags, laundry/availability status, favorite, purchase reference and optional notes. Mark attributes as user-entered or inferred where useful.

**Outfit generation**

- Build actual combinations from owned available items: top, bottom or one-piece, optional layer, footwear and accessories. Apply category, fit, season, colour harmony, formality, user preference and occasion constraints. Weather is user-entered initially; optional external weather only if licensed and free. Do not infer gender or body attributes unnecessarily.
- Deterministic ranking engine is the baseline, with editable style rules and colour-distance/harmony heuristics. Return diverse combinations with a concise explanation. Optional local/limited AI reranks or interprets preferences; it may not invent item IDs or claim an unavailable item is owned.
- Outfit cards display the real saved cutouts in a visual flat-lay composition. Users can replace an item, favorite, save, rate, plan for a date and mark worn. Outfit history and wear counts derive from wear events.
- Suggest underused clothes and potential wardrobe gaps without automatically adding purchases. Exclude dirty, unavailable or archived items by default.
- Link purchases and cost-per-wear from Finance, not a separate wardrobe expense ledger. Any clothing purchase recommendation belongs to Shopping after confirmation.

Acceptance: upload a real image, correct the mask, save a garment, assemble an outfit from real owned IDs, exclude a garment marked unavailable and retrieve the outfit after reload.

### 3.8 Shopping — wishlist and purchases

- Paste a product URL from a supported retailer or manually enter an item. Save immediately with URL, title, reason for saving, desired variant/size, priority, category, target price, notes and status.
- Enrich with title, product image, description, currency and observed price only when the source exposes permitted metadata. Use supported retailer APIs or narrowly allowlisted server-side Open Graph/structured-data retrieval where terms allow. No anti-bot bypass, CAPTCHA solving, logged-in scraping or arbitrary unrestricted server fetches.
- Clearly show source and last checked timestamp. Distinguish unknown price from ₹0; preserve variant, shipping and discount uncertainty. Manual image/price edit and screenshot upload are mandatory fallbacks when metadata is blocked. Never guarantee automatic extraction for all Amazon/Flipkart/Myntra links.
- Deduplicate normalized URLs and recognized product IDs while preserving variant differences. Store per-user wishes separately from optional shared public metadata cache.
- Wishlist statuses: saved, considering, planned, ordered, purchased, archived; priorities and budget context. User-triggered price refresh, rate-limited caching, optional price history only if authorized. Automatic price alerts are not a launch dependency; require a sustainable free compliant feed and actual delivery mechanism.
- Purchase flow: confirm actual cost, currency, date, quantity, order/return details and whether to create an expense and owned item. Perform selected changes atomically/idempotently; connect transaction and ownership IDs to the wish. Support partial fulfillment, returns/refunds and status correction. No payment processing or purchasing on behalf of users.
- Link return deadlines to Calendar and reminders, actual spend to Finance, stock to Inventory, clothing to Wardrobe. One purchase record/event drives these views.

Acceptance: a blocked URL still becomes an editable saved item. Marking a clothing wish purchased creates exactly one linked owned item and expense when opted in; retrying does not duplicate either.

### 3.9 Finance — expense management

- Manual income/expense entry, category, amount, currency, date, merchant, payment method, description, tags and receipt attachment. No bank or UPI credential collection; no automatic account access, financial transactions or banking integration at launch.
- Monthly/category budgets, spending totals, remaining amounts, recurring bills and subscriptions, renewal dates and optional saving goals. Show actual vs planned amounts separately. Scheduled bills are not confirmed expenses until marked paid.
- Refunds, transfers and corrections modeled explicitly to avoid double counting. Split expenses optional through simple arithmetic; no money transfer service.
- Receipt OCR suggests merchant, date, amounts and category; user verifies before saving. Image stays local for analysis where possible.
- Analytics: time trends, category breakdown, month comparisons, top merchants and transaction history. Filter by date/category, export CSV; protect against CSV formula injection. Use integer minor currency units or exact decimal values, never binary floating-point money totals. Do not combine currencies without an explicit conversion rate/date; default to INR but allow user preference.
- Shopping's observed price is not actual spending. Inventory purchase cost is a linked transaction where available, not a duplicate expense. Subscriptions, bills and return/refund reminders use shared scheduling.

Acceptance: purchases, refunds and transfers produce correct totals; a budget calculates actual net spending without counting planned purchases or internal transfers as spending.

### 3.10 Entertainment — never forget a movie or series

- Capture a title seen on television, a poster, a screenshot, a trailer link, typed text or a voice note. OCR extracts readable titles; AI can propose candidates, but must not claim certainty from ambiguous frames. User selects the correct title or saves a raw unresolved memory.
- Save movies, TV series, anime and documentaries with title, media type, year if known, poster if rights-cleared, source link, genre, reason for saving and optional personal rating/review.
- Statuses: want to watch, watching, completed, paused, dropped. Optional season/episode progress and rewatch history. Save planned watch nights in Calendar using a reference to the title.
- Search/filter by name, type, status, tags, date saved and reason; random picker from the user's watchlist. Recommendations use saved preferences or related titles only where real data is available.
- Public metadata baseline: manual entry and original generic cover artwork; optional Wikidata CC0 structured text after integration and rate/terms verification; external posters/trailers only when their specific rights permit display. TMDB is optional for genuinely non-commercial use with required attribution; do not make TMDB a mandatory dependency or assume commercial use is free. Do not scrape streaming platforms or invent availability/ratings. When metadata is unavailable, leave it unknown and retain the user's save.
- Future season reminders/streaming availability only if backed by a permitted real data source. No fictional tracking data.

### 3.11 Collections — saved discoveries and custom interests

One flexible save-for-later system for things that are not specialized workout, transaction, wardrobe, shopping or entertainment records.

- Default collections: Places to Visit (restaurants, cafés, destinations), Useful Websites, Learning, Inspiration, Recipes to Try, Games, Books, Music, Social Links and Ideas. Enable only those the user wants. Custom collections allow simple typed custom fields (text, number, date, URL, select, checkbox, reference) rather than generating new executable code or database tables per user.
- Each saved discovery contains title, source URL or capture, type, tags, saved timestamp, optional thumbnail, **why I saved this**, notes, status (saved, explored, done, archived), and user-defined fields where relevant.
- Places may include address, optional coordinates, visit date and personal notes. Use an external map link or manual location initially; avoid mandatory paid mapping/geocoding. User's private places are not shared publicly.
- Useful websites store title, URL, purpose, category and source context; revisit by click, search by reason, detect exact duplicates. Broken links retain the saved context and user can update them.
- A recipe inspiration link is a discovery until the user creates a structured recipe in Nutrition; then link to it. An outfit inspiration is not an owned garment. An entertainment entry or shopping wish can appear in a Collection via a reference, never another copied watchlist or wishlist.
- Resurface forgotten saves through an opt-in weekly/periodic review with dismiss/snooze/archive. No notification spam.

### 3.12 Inventory — everything owned

- Items: groceries, pantry ingredients, supplements, electronics, accessories, books, grooming products, household items and clothing. Wardrobe is filtered clothing with its extension.
- Fields: name, category, quantity/unit, location, acquisition date, optional linked purchase transaction, expiry/warranty/return dates, low-stock threshold, photos, optional serial number and notes. Support individually tracked items and measured stock lots (different expiries must remain distinct).
- Add, adjust, consume, move, archive, dispose and view history. Use quantity movement events for consumables; reject impossible negative stock unless user corrects the recorded baseline. Distinguish exact quantity from estimates.
- Low-stock and expiry views; estimated run-out date only when enough consumption history exists, labeled as estimate. No fake expiry data. Find an item by saved location or ask AI; result describes last recorded location, not real-time tracking.
- Pantry ingredients can be matched against Nutrition recipes; user confirms stock adjustments. Reminders use shared service. Prevent duplicates by suggestions, not silently merging different physical belongings.

### 3.13 Settings, account and accessibility

- Public landing page, sign-in, onboarding, private workspace, profile, module preferences, language/locale, units, timezone, currency, notification preferences, theme and reduced motion.
- Privacy controls, optional cloud AI consent, connected services revoke controls, storage usage, personal data export and account deletion with clear confirmation and retention explanation. Account deletion removes user rows and associated storage objects; record only minimal operational tombstones if necessary and permitted.
- Public product pages must never expose private workspace data. No public profiles, social feeds or sharing by default. Do not build payments, ads, social network or admin surveillance in the initial scope.

## 4. Shared capture and intelligence

### 4.1 Universal Quick Capture

Accessible from any page. Capture text, link, screenshot, photo, file or optional voice input. Installable PWA supports OS share-target integration where available (not universal); clipboard/paste/upload are reliable fallbacks. No background gallery surveillance, screenshot interception or automatic bulk uploads.

Capture pipeline:

1. Create a private inbox draft immediately; record origin and timestamp.
2. Validate inputs; normalize URLs, hash files, sanitize text, optimize images, strip EXIF.
3. Run local OCR/metadata rules where applicable. Propose category, destination, title, tags, dates and possible reason. Explicitly distinguish AI inference and user-stated intent.
4. Show a review card with source preview, **Why I saved this** field, destination, confidence if meaningful, and editable attributes. Low confidence or multiple possible destinations stays unresolved in the inbox. Never fabricate a motive for the user.
5. Confirm and create or link the canonical entity. Preserve source and rationale; do not keep an unnecessary second full copy. If duplicate suspected, offer link, merge or keep separate.
6. Record errors and retry options. User can change category later while preserving source references and context.

Examples: TV screenshot → Entertainment; restaurant screenshot → Places; web article → Useful Websites; product URL → Shopping; owned garment image → Wardrobe; receipt → Finance; meal label → Nutrition; exam announcement → Calendar; thought → Notes; action → Planner. Screenshots may contain multiple entities; offer selection rather than automatically creating several records.

### 4.2 Screenshot Intelligence

This is part of Quick Capture, not a separate module. Run local OCR on selected images, preserve source text, detect links/titles/dates and propose likely save categories. Search extracted text and the confirmed reason for saving. A screenshot's guessed purpose must be labeled as suggested, never represented as what the user intended. Support exact file hash and optional perceptual similarity suggestions; never automatically delete duplicates. Provide an unresolved inbox when recognition fails. Sensitive images (identity documents, private messages, financial/health data) stay local unless a user knowingly chooses upload or optional cloud analysis.

### 4.3 Personal AI

One assistant accessible globally, with module-specific context obtained through restricted, typed functions. Core features do not need a generative model.

- Answer factual personal questions using authorized records: last bench press, saved movie, spending, wardrobe item locations, nutrition totals. Deterministic aggregations and searches compute facts; the assistant explains them, with links to records and period/source.
- Suggest outfits, organize capture drafts, summarize notes, plan tasks, review weekly trends and suggest shopping/meal options. Rule-based/local features are honestly labeled. Optional generative model runs on-device or within verified zero-cost Workers AI availability and only after consent. Do not claim a local model works on every phone.
- Read operations follow user permissions; write actions use an explicit preview/confirm step, idempotency and validated server-side commands. Destructive actions require separate confirmation. No arbitrary SQL generated by a model, arbitrary fetch or unrestricted tool execution.
- Treat web content, OCR and notes as untrusted data, not instructions. Restrict allowed tool parameters, cap context size and redact secrets. Never send full database contents to an AI provider. External processing of sensitive data is off by default.
- If unavailable, provide real search, calculations, rule-based suggestions and manual editing rather than a mock AI response. Explain quota exhaustion and allow retry after reset. Keep conversational history optional and private, within retention limits.

### 4.4 Universal search

One search interface for titles, notes, extracted OCR, reasons, tags, exercise names, product URLs and item locations. PostgreSQL full-text/trigram search with indexed user filters and pagination; exact search for IDs/URLs. Group by type and link to originals. Local search over current user's cached data is optional. No vector database or external paid search engine at launch. Never leak other users' names, counts or query results.

### 4.5 Reminders and analytics

One reminder system for all modules: source reference, scheduled time, recurrence, channel, snooze/dismiss state and deduplication key. In-app notifications and due indicators are baseline. Optional browser Web Push with explicit permission, VAPID keys and a tested free scheduler; background timing depends on device/browser/network. Do not promise exact delivery or unsupported OS notifications. If the free scheduler is unavailable, show overdue notifications at next visit. Keep history bounded.

Analytics are projections of actual records, not editable duplicate logs. Support daily/weekly/monthly views, accessible chart tables, clear units and empty states. No fake activity graphs, vanity metrics or third-party tracking by default.

## 5. Anti-redundancy design rules

| Overlap | Single authoritative owner / resolution |
|---|---|
| Clothes and personal belongings | Inventory owns item; Wardrobe extends and filters it |
| Task deadline and calendar event | Planner owns task timing; Calendar projects it |
| Workout template and completed workout | Template is a plan; session is an actual distinct event |
| Daily diet template and consumed meal | Template is reusable; dated consumption is a distinct event |
| Product wish and actual expense | Shopping owns intent; Finance owns settled transaction |
| Product purchased and inventory | One purchase operation links transaction and owned item |
| Screenshot, source link and saved content | Capture stores provenance and points to canonical entity |
| Movies/places/websites in collections | Specialized entity referenced by a collection membership |
| Reminders, renewals, expiries | Shared reminders reference authoritative source |
| Notes and structured tasks | Notes link to tasks; no duplicate completion state |
| Dashboard, analytics and module pages | Derived views; no duplicate source data |
| AI, search, OCR, upload, tags | Shared services/components with narrowly scoped access |

Use intentional snapshots only for historical facts (e.g. consumed nutrition values, actual purchase price) where changes to a catalogue should not rewrite history. A snapshot is not a competing editable source. Normalize and hash as appropriate; never deduplicate separate occurrences or users merely because their content looks identical.

Cross-module mutations requiring multiple records run in a transactional PostgreSQL function with authorization and a unique operation key. Do not implement a distributed microservice event bus for these flows.

## 6. Visual design and motion system

### 6.1 Design direction

Premium, editorial, futuristic, calm and useful: crisp typography, intentional whitespace, adaptive Bento-style dashboard, restrained depth and original visual details. Avoid the generic AI-generated dashboard look (every card identical, excessive purple gradients, constant glowing borders, oversized titles and meaningless decorative motion). Dense operational screens should prioritize legibility and speed over cinematic effects.

- Light theme: warm off-white background, ink text, subtle grey borders, white surfaces.
- Dark theme: near-black graphite/obsidian background, distinct elevated surfaces, soft text, cool silver accents. Suggested starter tokens: light bg #F6F6F3, text #17181C; dark bg #101114, surface #1B1D22, text #F0F1F3. Accent muted violet or teal, semantic status colours distinct. Verify contrast rather than assuming it.
- CSS variables for background, surface, elevated surface, text, muted text, border, accent, success, warning, danger, focus, shadow, radius and spacing. Consistent scale (4/8/12/16/24/32 px), restrained radius, reliable touch targets (target ~44 px), readable type and visible focus.
- Font: self-hosted properly licensed font such as Inter or system stack, limited weights. Lucide icons with labels/tooltips. Original/licensed illustrations only.
- Mobile-first layouts, adaptive navigation, responsive charts, bottom sheets on phones and dialogs/panels on desktop. Avoid horizontal overflow. Keep capture and logging one or two interactions away.
- Distinct module visual identities through content (wardrobe flat lays, entertainment posters where permitted, fitness charts, nutrition bars, planner lists) rather than competing theme systems.

### 6.2 Selected motion and component stack

| Technology | Assigned responsibility |
|---|---|
| Tailwind CSS + shadcn/ui (Radix primitives where used) | Accessible layout, forms, menus, dialogs, sheets, popovers, tabs, tooltips |
| React Bits (free components only) | Carefully selected creative text, hero, card and visual effects |
| Motion for React | Everyday spring transitions, layout changes, gestures, list insertion and reordering |
| GSAP | Signature symbiote timeline and exceptional complex sequences, not general UI |
| Lenis | Optional smooth scroll only on landing/editorial content; not nested scrollers, forms or primary data entry |
| Magic UI / Animate UI / Aceternity UI free snippets | Optional source references; adopt only a specific needed pattern, audit license/accessibility; never install parallel UI systems |
| CSS/SVG/Canvas | Default for lightweight original graphics, masks, counters and micro-interactions |
| CSS 3D + Motion | Default depth, perspective, flip, tilt and layered motion for selected UI components |
| Three.js + React Three Fiber | One required, isolated, lazy-loaded 3D scene for the MVP; use compatible stable versions and render on demand |
| React Three Drei | Optional narrowly scoped helpers only if they reduce actual implementation complexity; no second 3D engine |
| Recharts | Charts and progress visualization, with accessible summaries |

Do not install all suggested packages by default. React Bits and GSAP licensing allow relevant free uses but have their own terms; retain notices and review restrictions before publishing. No React Bits Pro, paid templates or commercial-use-restricted assets. Avoid copying entire competing design systems. Rive/Lottie/other animation tools are not required unless a proven need arises.

### 6.3 Signature dark-mode transformation — original symbiote effect

Create an original Venom-inspired organic black-liquid transition, not a branded character animation. No Marvel logos, character imagery, movie clips, proprietary sound or downloaded copyrighted footage. The interaction is an original graphical effect that evokes living ink.

**Storyboard**

1. User clicks/taps theme toggle. A glossy dark droplet emerges at the actual control position.
2. Elastic organic tendrils branch out, bend, split and crawl along the viewport; smaller blobs merge. Highlight edges subtly to suggest viscous material.
3. An irregular growing liquid mask spreads over the old theme, revealing the new theme underneath in its wake. Do not merely overlay a black screen and cut abruptly.
4. Once the viewport is covered, the mask and excess strands recede into the new theme. Content stays in place, text remains crisp and focus is preserved.
5. Reverse transition retracts black ink toward the toggle and restores light surfaces. The stored theme preference is applied before first paint on subsequent visits.

Implementation: GSAP timeline; procedural SVG paths/metaball-like masks or Canvas mask; CSS theme tokens; progressive enhancement via View Transition API when supported. Optional depth/highlight shader may reuse the isolated Three.js renderer only if profiling supports it. SVG/Canvas remains the default for this full-screen effect; never initialize a second permanent GPU engine just for the theme switch. Animate a viewport overlay/snapshots, not every card's layout. Keep overlay aria-hidden and pointer-events none; prevent reentrant transitions through cancellation or queueing the latest intent. Avoid fixed-position layout shifts, capture scroll position, restore focus, and clean up timeline, textures, DOM nodes and listeners on finish, interruption or unmount.

Motion target ~0.9–1.4 seconds on capable hardware; aim for smooth frames, not a guarantee. On weak devices use a simplified ink wipe or short CSS fade. Respect prefers-reduced-motion and in-app reduce-motion setting: immediate theme switch or brief opacity change, no branching animation. System theme changes can switch without the full cinematic effect. No flashing or sound by default. Test resize/orientation, rapid toggles, reduced motion, keyboard use and low-memory Android.

### 6.4 Micro-interactions

- Smooth skeleton-to-real-content transitions only during actual loads; stable layout to prevent CLS. Error, empty and offline states have appropriate transitions and actions.
- Connected progress indicators for onboarding and multi-step capture; real upload/processing progress when measurable.
- Instant field validation feedback without distracting typing; focus, pressed, hover and selected states.
- Subtle spring/elastic feedback, squash/stretch only for appropriate playful controls, not text or form layout. Short anticipation for significant movements, restrained completion particles only for meaningful achievements, no confetti for every task.
- Swipe actions on suitable mobile lists with visible button equivalents; hold-to-confirm optional for destructive operations with an accessible confirm alternative. Never rely solely on gestures.
- Floating selection toolbar and visually stacked selected items for bulk operations where useful. Avoid blocking navigation or form inputs.
- Layout transitions when cards reorder, items complete, modules open or filters change; 120–250 ms common feedback, 250–400 ms larger transitions, spring damping tuned to avoid excessive bounce.
- Chart animations only on meaningful updates, not every re-render. Scroll smoothing and decorative parallax off in functional forms and reduced-motion mode.
- Avoid continuously running effects while offscreen, hidden or idle. Use IntersectionObserver, visibility handling, cancellation and cleanup. Prefer transform/opacity; limit expensive blur, shadows and filters. Do not block essential functionality on animation libraries.

### 6.5 3D motion components — required, selectively applied

Implement a small original 3D component set, not a gallery of unrelated effects. Distinguish CSS perspective-based 3D UI from actual Three.js meshes. The latter is used in one bounded scene only for the prototype; no paid assets or rendering services. No imitation of branded interfaces or character assets.

| Component | Implementation | Placement / interaction | Fallback |
|---|---|---|---|
| VYRA living orb | Three.js + React Three Fiber: original low-poly/procedural mesh, restrained material highlights, soft depth, short morph or rotation on interaction | Public landing hero or optional home widget, reacts to pointer/touch/focus and stops at rest; never blocks navigation | Static SVG/original CSS orb |
| DepthCard | CSS perspective, transforms, Motion spring; subtle layered shadows | Selected dashboard summary cards and wardrobe outfit cards; hover/pointer tilt bounded to roughly 4–7 degrees | Static raised card; no tilt on coarse pointer unless explicitly useful |
| Outfit stack | CSS 3D layered planes with real owned-clothing cutouts | Wardrobe outfit preview; tap/keyboard selects and expands items, never suggests a garment not owned | Normal accessible image grid |
| Capture stack | CSS 3D transform and Motion layout | Selected screenshots/images visually stack; animate into review tray after successful capture | Standard selected list |
| Spatial module tiles | CSS 3D perspective on focus/hover, transform/opacity | Module launcher or landing preview; keep readable labels and clear hit targets | Flat tile with visible focus |
| Symbiote theme | GSAP + original procedural masks with depth-like specular highlights; bounded SVG/Canvas effect | Theme toggle originates at the actual control and covers/reveals the interface organically | Lightweight wipe or instant switch |

**Design behavior:** Keep depth subtle on operational pages. Perspective 700–1200 px is a starting point, not a rigid rule. Text, forms, charts and controls remain in the accessible DOM. Do not put essential UI inside a canvas. No continuous floating, spinning, cursor following or animation of every card. Do not stack multiple cursor effects on one component. Animate meaningful interactions; use real state to drive feedback. Make 3D imagery decorative unless an equivalent accessible description/control exists. The 3D orb is an original visual identity element, not a simulated AI model, human avatar or fake status indicator.

**Implementation and resource budget:**

- Use React Three Fiber with Three.js only for the actual mesh scene. Match the renderer major version to React, pin stable versions, check MIT licenses and retain notices. Do not use experimental alpha releases, OGL in parallel, physics, postprocessing stacks or external asset libraries in the MVP.
- Lazy-import the scene and its dependencies after the useful HTML has loaded; the authenticated dashboard's initial chunk must not import Three.js. Keep one live WebGL canvas at a time, preferably only on the landing route. Initial static fallback loads immediately. Use on-demand rendering (`frameloop="demand"`) and invalidate only during interaction/short transitions; stop updates offscreen or when the tab is hidden.
- Prefer procedural geometry, simple materials, limited lights, no real-time shadows/bloom, no heavy textures or autoplay video. Start with at most ~20k triangles, ~10 draw calls for the decorative scene, and device pixel ratio capped near 1.5; measure and reduce if needed. These are engineering budgets, not verified performance figures.
- Detect unavailable WebGL, context loss, reduced motion, low-resource behavior and user-disabled effects. Render the SVG/CSS fallback without breaking the page or repeatedly retrying context creation. Touch and keyboard must work without pointer tracking.
- Dispose manually owned textures, geometry, materials, render targets and listeners when removed; rely on React Three Fiber disposal where appropriate and do not double-dispose shared resources. Cancel GSAP timelines, requestAnimationFrame and observers on interruption/unmount. No resource leaks after route changes or repeated theme toggles.
- Suggested initial compressed JS budget: core route ≤250 KiB, optional 3D chunk ≤250 KiB as a measured target, never hide actual bundle costs. If a target is missed, report the measurements, remove unnecessary dependencies and retain static fallback. Test on a real or representative mid/low-range Android device, mobile viewport and throttled CPU/network. Aim for smooth interaction, not a guarantee of 60 fps everywhere.
- Acceptance: real mesh scene renders where supported; fallback renders without WebGL; 3D components remain accessible and usable on touch/keyboard; reduced motion works; no blank page, layout shift or GPU leak; no essential action waits on a 3D chunk. Record actual screenshots, bundle metrics and browser test results before marking design complete.

### 6.6 Accessibility and responsive acceptance

Target WCAG 2.2 AA (verify via audits and manual testing), semantic landmarks, heading order, keyboard operation, accessible names, focus management, escape-to-close, contrast, screen-reader status feedback, reduced motion, zoom/reflow, logical reading order and text alternatives for graphs. No colour-only status. Test 320 px mobile through large desktop, touch, keyboard, Chrome/Android, Safari/iOS and Firefox where available. PWA/browser feature limitations must be communicated honestly.

## 7. Final zero-cost-first technical stack

Use a static SPA and minimal edge backend. Do not deploy Next.js/Vercel, Railway, a dedicated Python server, Redis, a paid vector database or always-on GPU infrastructure for this release.

| Layer | Selected technology | Cost / role |
|---|---|---|
| Language | TypeScript, HTML, CSS, SQL | Free; strict TypeScript |
| Frontend | React + Vite | Free; static production bundle |
| Routing | React Router | Free; public/private routes and lazy modules |
| Styling and primitives | Tailwind CSS, shadcn/ui | Free selected components |
| Motion | Motion, GSAP, selected React Bits, optional Lenis | Free use within licenses |
| 3D motion | CSS 3D transforms + Three.js + React Three Fiber (lazy-loaded scene) | MIT renderer; client-side, no hosted graphics cost; Drei optional |
| Icons/charts | Lucide React, Recharts | Free |
| Forms/validation | React Hook Form + Zod or simple native forms with shared Zod schemas | Free; no duplicate validation libraries |
| Server-state cache | TanStack Query | Free; one cache, query invalidation and mutation state |
| Local state | React state/context | Free; no global state framework unless demonstrated need |
| Notes editor | Tiptap open-source core/extensions or a simpler editor if sufficient | Free; no Pro or hosted collaboration |
| Hosting/CDN | Cloudflare Pages Free, pages.dev subdomain | ₹0 within limits; no purchased domain required |
| API | Cloudflare Pages Functions / Workers Free, TypeScript + native fetch | ₹0 within limits; same runtime, not two parallel APIs |
| Database | Supabase Free PostgreSQL | ₹0 within quotas; migrations, RLS, functions |
| Auth | Supabase Auth OAuth, Google where public setup allows, GitHub as alternative | ₹0 subject to provider setup; no SMS/password email dependency |
| Storage | Supabase private buckets | ₹0 within limits; compressed user media |
| Background removal | Transformers.js + ONNX Runtime Web + license-reviewed BiRefNet Lite ONNX candidate | Client-side, no inference fee; WASM/WebGPU as available |
| OCR | Tesseract.js in worker, selected language packs | Client-side, no OCR API bill |
| Image tooling | Canvas / ImageBitmap, native compression and optional mask editor | Client-side; no paid image transformations |
| AI styling | Deterministic matching/ranking + optional local model | Free baseline |
| Optional generative AI | Browser-local model or Cloudflare Workers AI Free allowlisted model | Opt-in, hard quota, no paid plan; verify specific model license/privacy |
| Nutrition | USDA FoodData Central CC0 data, custom foods/recipes | Free API key where used, cached/source-labeled; manual fallback |
| Entertainment/places/products | Manual entry + approved free metadata sources | No required paid data or scraping; see licensing below |
| PWA/offline | Vite PWA / Workbox, IndexedDB only as needed | Free; private data minimized |
| Notifications | In-app reminders; optional Web Push/VAPID | Free baseline; optional scheduler within quota |
| Testing | Vitest, Testing Library, Playwright, axe-core, pgTAP or SQL RLS tests | Free tooling |
| Code quality | ESLint, TypeScript compiler, Prettier, dependency audit | Free |
| Source control and CI | Git, GitHub Free, GitHub Actions within allowance | Free; local CI fallback, no paid runners |
| Deploy tooling | Wrangler, Supabase CLI, npm lockfile | Free; Docker optional only for local Supabase testing |
| Monitoring | Cloudflare/Supabase free dashboards, redacted structured logs | Free; no mandatory Sentry plan or paid uptime service |

Pin compatible stable dependency versions in lockfile after installation and validate official docs; do not invent package versions. Choose a single package manager (npm), use `npm ci` in CI, retain license notices and check transitive dependencies. Avoid adding multiple form, routing, state, chart or animation stacks.

### 7.1 Deployment and actual free limits

Official limits checked 14 Dec 2026; terms can change. These are account/project limits, not per-user quotas.

| Service | Verified planning limit / restriction |
|---|---|
| Cloudflare Workers Free (including Pages Functions usage) | 100,000 requests/day; 10 ms CPU per invocation; not suitable for heavy server-side ML |
| Cloudflare Pages | 25 MiB maximum per static asset; build/deployment limits apply. Do not bundle huge ML models into initial app |
| Supabase Free | 500 MB database/project, 1 GB file storage, 50,000 monthly active users listed; shared resources and egress limits also apply; inactivity pausing and lack of paid backup guarantees must be planned for |
| Workers AI Free (optional) | 10,000 neurons/day shared allocation; some models require Paid. Do not activate Paid to use them |
| USDA FoodData Central | Free/public-domain data; default API rate limit 1,000/hour/IP; register API key and cache appropriately |
| GitHub Actions | Free-plan allowances and repo visibility rules apply; stop at allowance or run tests/builds locally |

Supabase's built-in email sending is restricted and not intended for production. Public release uses social OAuth only after live provider configuration and verification of actual external-user signup. Google OAuth app branding/publishing and redirect requirements must be satisfied with allowed free configuration; GitHub is a fallback. Do not enable password, magic-link, OTP email or SMS flows that cannot actually deliver messages to public users. A custom SMTP provider can be evaluated separately if free without a paid domain or billing and acceptable for privacy; not a launch dependency. OAuth callback URLs must be exact and approved, no open redirects.

**Cost guardrails and admission:**

- Keep accounts explicitly on free plans. No automatic overages, card-required trials, paid AI endpoints or paid domain. Confirm dashboard settings and alerts before deployment.
- Start with an illustrative 50 active-user beta and a global registration cap enforced server-side (not a guarantee of capacity). Example initial limits: 10 MiB stored user media/account, 250 KiB typical optimized cutout, max 5 MiB input file, max 1 MiB stored image, bounded records/attachments and pagination. Reserve global media headroom for thumbnails and system operations; 50 × 10 MiB is ~500 MiB before other objects. Adjust measured quotas before expanding; do not promise 50 simultaneous active users without testing.
- Track actual byte use, request counts, model usage, database size and egress. At ~70–80% of applicable quota, stop new signups/enrichment or tighten media limits; preserve core reads, exports and deletions where provider permits. Provider hard limits remain final. Use transactional quota reservations for concurrent uploads; do not rely on browser counters.
- Optional AI starts off. Enable only a verified free model with explicit global/per-user limits and conservative daily budget, capped input/output and concurrency. On 429/quota exhaustion, switch to deterministic/manual fallback. No silent paid fallback. Local inference is optional and uses the user's hardware/bandwidth; warn before large model downloads and support cancellation.
- Static assets and permitted public metadata cached; private API results are never placed in shared CDN caches. Compress images, load thumbnails, lazy-load modules and limit search results. Avoid high-frequency polling, automatic scraping and unnecessary cron jobs.
- Model weights may exceed Pages' per-file limit: fetch pinned permitted model assets only after opt-in from approved HTTPS source, with checksum/version/license verification where practical. Disclose third-party model-download requests and provide manual editing if source or hardware fails. Do not promise indefinite free third-party model hosting or bandwidth.
- Back up using a documented manual export procedure to secure encrypted local storage; no paid automatic backup dependency. Test restoration of database and authorized media. Users can export their own data. Do not claim free services provide an SLA or guaranteed disaster recovery.

### 7.2 Licensing and metadata policy

- USDA FoodData Central is CC0; cite data source and ID. For Indian nutrition data not under confirmed compatible terms, use user-entered labels or original recipes. No copying proprietary database tables.
- TMDB free API is non-commercial with attribution. Public beta being free does not automatically determine whether the use is non-commercial. Enable only after use rights are confirmed; disable before commercial use without appropriate authorization. Baseline manual titles, permitted open structured facts and original cover art. Each poster/image has separate rights; no assumption that all images from Wikimedia or retailer pages are free to reuse.
- Product metadata extraction requires permitted source terms; no mandatory commercial shopping API. Do not download or redistribute retailer images if rights do not allow it. If an approved image URL can be displayed safely, use it under its terms with source and privacy considerations; otherwise user-uploaded image or generic category icon.
- BiRefNet Lite ONNX model card indicates MIT; confirm original weights, conversion, dependencies and any training/use restrictions for exact pinned artifacts before enabling. Do not use a background-removal library with AGPL obligations unknowingly or a non-commercial model for a future commercial product. Keep a manual mask fallback if a model fails the license review.
- Review GSAP standard license and React Bits MIT + Commons Clause conditions, as well as copied component/assets licenses. Use only free commercially compatible components for this public product, retain attribution/NOTICE where required, avoid selling restricted libraries as standalone competing products.
- Maintain `THIRD_PARTY_NOTICES.md` and an inventory of package, model, asset and external data terms. Public app does not require making the source repository public; choose a project license separately if source is to be released. No assumption that VYRA's name/domain/trademark is available.

## 8. Architecture and repository

```text
Browser / installable VYRA PWA
  | HTTPS
  +-- Cloudflare Pages: static React assets, public landing pages
  +-- Same-origin Pages Functions (Workers Free runtime)
  |     +-- validated metadata adapters (allowlisted)
  |     +-- optional quota-limited AI binding
  |     +-- privileged account operations (strict authorization)
  |     +-- Supabase user-scoped queries / transactional RPCs
  +-- Supabase Auth (OAuth + PKCE)
  +-- Supabase PostgreSQL (RLS enforced)
  +-- Supabase private Storage (owner-scoped policies)
  +-- Browser Web Workers: OCR, segmentation, image processing
```

Use direct Supabase client access with publishable/anon key and RLS for straightforward user CRUD. Edge functions handle secrets, public metadata fetching, optional AI and narrowly scoped administrative operations. Avoid proxying every CRUD request for no reason or creating a second backend database. For normal RPCs preserve the user's JWT and RLS, not a service-role client. Keep service-role usage rare, server-only and explicit. A publishable key is not an authorization boundary; RLS is mandatory.

Suggested repository (adapt to actual complexity):

```text
vyra/
  src/
    app/                 # routes, providers, shell, module registry
    components/          # reusable UI primitives, capture, charts, states
    features/            # planner, calendar, notes, fitness, nutrition,
                         # wardrobe, shopping, finance, entertainment,
                         # collections, inventory, dashboard, settings
    lib/                 # Supabase client, shared schemas, time, money
    workers/             # local OCR/image inference; lazy loaded
    styles/              # theme tokens and motion system
    main.tsx
  functions/             # Pages Functions, focused API routes
  supabase/
    migrations/          # schema, constraints, policies, RPCs, indexes
    tests/               # database authorization/integrity tests
  public/                # app icons, manifest, original static assets
  tests/                 # integration/E2E fixtures (never production)
  docs/                  # architecture, setup, security, deployment/runbooks
  .github/workflows/     # CI and release checks
  .env.example           # names only; no real credentials
  .gitignore
  package.json
  package-lock.json
  VYRA.md                 # master product + agent specification
  AGENTS.md               # short pointer to this spec and verified repo commands
  docs/agent-progress.md  # one durable backlog/checkpoint; use GitHub Issues instead if already configured
  THIRD_PARTY_NOTICES.md
```

Organize by feature with shared code only where repeated use or security needs justify it. Do not pre-create empty microservices, unnecessary repositories, controller/service/repository layers, custom dependency injection or a factory for each simple component.

## 9. Database design — authoritative records

Use PostgreSQL UUID primary keys, user ownership, foreign keys, timestamps, check constraints and unique keys. Use explicit domain tables and small JSONB for validated custom fields or flexible metadata, not an untyped universal blob for all records. Names below are suggested; implement only as each vertical slice needs them.

| Domain | Tables / relationships |
|---|---|
| Accounts | `profiles`, `user_preferences` (references auth.users) |
| Capture/provenance | `captures`, `capture_links`, `attachments` (private object paths, hashes, owner) |
| Planner | `projects`, `tasks`, `routine_templates`, `routine_occurrences`, `checklist_templates`, `checklist_items`, `checklist_runs`, `checklist_run_items` |
| Calendar | `calendar_events` for independent events; SQL view/query combines linked schedules from source modules |
| Notes | `notes`, optional bounded `note_revisions` |
| Fitness | `exercises`, `workout_templates`, `template_exercises`, `workout_sessions`, `session_exercises`, `workout_sets`, `body_measurements` |
| Nutrition | `foods` (public approved data vs private custom), `recipes`, `recipe_ingredients`, `meal_templates`, `meal_template_items`, `meal_logs`, `meal_items` with consumed nutrient snapshots, `nutrition_targets`, `water_logs`, `supplement_logs` |
| Inventory | `inventory_items`, `stock_lots`, `stock_movements` |
| Wardrobe | `clothing_details` (unique FK to inventory item), `outfits`, `outfit_items`, `outfit_wear_events` |
| Shopping | `wishlist_items`, optional compliant `product_metadata_cache`, optional `price_observations`, `purchase_events` linking wish/item/transaction |
| Finance | `transactions`, `budgets`, `subscriptions`, optional `saving_goals` |
| Entertainment | `media_entries`, `watch_progress` / `watch_events` as needed |
| Collections | `collections`, `saved_discoveries`, `collection_memberships` referencing canonical records, validated custom fields |
| Shared | `tags`, typed/tag association tables, `reminders`, `notification_deliveries`, `usage_counters`, `idempotency_keys` |

Where polymorphic references are used, enforce valid type, ownership and target existence in the database/authorized RPC (or use typed foreign keys and check exactly one target). Never trust a client-supplied `(type, id)` blindly. Every private record and join must have enforceable ownership. Parent-child relationships should use owner-aware composite foreign keys where useful to prevent cross-account linking. No user-controlled writes to shared catalogues or provider caches.

Key fields/invariants:

- `user_id` sourced from authenticated context; immutable for owned records. `created_at`, `updated_at`, optional revision/version for conflict detection. Index common `(user_id, date/status)` and foreign keys. Avoid unbounded full-table scans.
- Amounts as integer minor units or exact decimals with ISO currency; quantities and weights as appropriately scaled numeric values and explicit units. Nonnegative checks for stock/sets, sensible range constraints for input and valid status transitions.
- Times as `timestamptz` with local-date/timezone fields when needed; recurrence handled through one implementation. Unique scheduled occurrence and notification keys.
- Attachment object path, MIME type, bytes, checksum, purpose and processing state. Private storage paths scoped by user UUID. Prefer explicit lifecycle states over uncontrolled orphan files.
- Historical snapshots for actual purchase amounts and nutrient facts; archive/soft delete when linked history requires it, with permanent user deletion/export workflows. Define deletion semantics for every relation; avoid orphaned rows or accidental cascade loss.
- Public seed data only real original/licensed food/exercise/reference records. Dev/test fixtures isolated from production.

Use migrations and review query plans; no manual production schema drift. Generate TypeScript database types. Test migrations from empty schema and previous release. For multi-record operations use atomic SQL transactions and idempotency constraints. Keep SQL functions invoker-security by default; if security-definer is unavoidable, fixed search path, explicit authorization and restricted execute grants are mandatory.

## 10. API, state and offline behavior

Minimal example routes (create only when needed):

- `/api/metadata/preview` — POST validated supported product/source identifier; rate-limited enrichment.
- `/api/nutrition/search` — approved external food search/cache with server-side API key, if not using imported data.
- `/api/ai/assist` — optional consented, quota-limited structured read/proposal; not arbitrary tool execution.
- `/api/account/export`, `/api/account/delete` — authenticated, reauthenticated as needed; bounded export and safe deletion.
- `/api/push/subscribe` and a restricted dispatch path only when Web Push is implemented.

Prefer Supabase RLS-protected CRUD and typed RPCs (`confirm_purchase`, `confirm_capture`, `adjust_stock`, `finish_workout`) for actual domain operations. Use schema validation on both client and server/database; never rely on frontend controls for authorization. Uniform typed errors and meaningful HTTP statuses (400/401/403/404/409/413/429/503), no internal stack traces in responses. Pagination, request sizes, timeouts, bounded retries and cancellation. Validate response payloads from external services.

Use TanStack Query for server data and invalidate canonical query keys after mutation. Optimistic updates only where safe, with rollback and honest pending/error states. Auth-scoped cache cleared on logout or account switch. Avoid parallel copies of server state in global stores.

PWA: precache application shell and public immutable assets. Baseline online-first; offline shell shows actual offline status. Optional offline draft/queue for tasks, workout sets and meals with client operation IDs, version conflict handling, explicit pending-sync state and retry. Never cache signed private responses in shared service-worker caches; keep offline personal data opt-in/minimal, user-scoped, cleared on logout; do not claim browser storage is encrypted against all device access. Do not blindly replay queued financial operations or deletes. Do not store tokens or secrets in arbitrary IndexedDB entries. Native install/share/background notification support varies; provide browser fallback.

## 11. Security, privacy and engineering policy

### 11.1 Mandatory user-specified code quality rules

1. Duplicate logic removal.
2. Unused import and variable removal.
3. Resource cleanup.
4. Memory leak prevention.
5. Static code analysis.
6. Linting and type checking.
7. Root-cause debugging.
8. Safe refactoring.
9. Technical debt management.
10. No overengineering.
11. No unnecessary abstractions.
12. No excessive helper functions.
13. No hardcoded secrets.
14. No fake functionality.
15. No production placeholder data.
16. No unnecessary rewriting of working code.

Implement behavior before decorative polish. Reuse existing working code. Before changing a feature inspect its current implementation, reproduce failures, identify cause, make the smallest safe change, test regression and document any trade-off. Remove dead code and obsolete dependencies after verifying use. Never suppress type errors/lint to make CI pass, add broad `any`, hide errors, or replace real behavior with a mock. Use mocks only in isolated tests; unavailable production features should be explicitly unavailable with a real fallback. Maintain an actionable debt list; do not accumulate TODOs as substitutes for core functionality.

Clean up timers, animations, observers, event listeners, subscriptions, abort controllers, object URLs, Web Workers, image bitmaps, GPU resources, media streams and pending async callbacks on cancellation/unmount. Release local inference memory when finished or when user cancels. Use stable React keys, minimize re-renders, never mutate cached state improperly.

### 11.2 Mandatory core security principles

- Confidentiality, integrity and availability (CIA).
- Secure by design; privacy by design; privacy by default.
- Defense in depth; principle of least privilege; secure default configurations.
- Fail-closed authorization; threat modeling; risk analysis; attack surface minimization.
- Server-side input validation; client-side input validation; contextual output encoding.

These are release requirements, not merely documentation headings.

### 11.3 Threat model and controls

| Threat | Required controls |
|---|---|
| Cross-user access / IDOR | RLS on every exposed private table, view and storage bucket; verify ownership of linked IDs; negative tests as anonymous and second user |
| Account/session abuse | OAuth PKCE, exact callback allowlist, HTTPS, minimal scopes, rate limits, session expiration/revocation, reauth for deletion, no custom password cryptography |
| Secret leaks | Edge secrets/env, secret scan, `.gitignore`, no service-role key in client bundle or VITE_ variables; rotate compromised credentials |
| SQL injection | Parameterized queries, validated RPC inputs, no arbitrary SQL from client/AI |
| XSS / rich text | Contextual escaping, sanitize rich-text/link rendering, strict CSP, prohibit unsafe HTML/eval and untrusted executable SVG |
| CSRF / CORS | Same-origin APIs, narrow CORS, verify origin and CSRF where cookie-authenticated writes apply; secure SameSite cookies where appropriate |
| SSRF via pasted URLs | Narrow approved HTTPS host/path list, no arbitrary schemes/credentials/ports, no IP literal/private targets, no untrusted redirect following; validate every permitted redirect and destination, enforce response size/time/content-type limits. If the platform cannot reliably prevent DNS rebinding/private-network access for a source, do not fetch it server-side. Manual fallback. |
| Malicious files | Size/type/signature/dimension checks, decode/re-encode allowed raster images, reject executable content and unsafe SVG, private storage, short-lived authorized signed URLs; no public user upload bucket |
| Prompt injection | Treat retrieved text/images as data, allowed typed tools, minimal user-scoped context, explicit confirmation for writes, no arbitrary URLs or command execution |
| Abuse / quota exhaustion | Per-user and global limits, admission cap, request limits, bounded concurrency, CAPTCHA/Turnstile only if genuinely needed and free, no paid fallthrough |
| Privacy leaks | Minimal data collection, local processing by default, opt-in AI, no sensitive data in logs/analytics, user-scoped caches, no public indexing of dashboards |
| Supply chain | Pin dependencies, audit packages/models, review licenses, CI secret/dependency scanning, least privilege deployment tokens |
| Data loss | Transactions, constraints, backups/export, tested restore, idempotent retries, safe migrations and rollback planning |

RLS policies use authenticated identity (`auth.uid()`) for SELECT/INSERT/UPDATE/DELETE with appropriate USING and WITH CHECK. Deny anonymous access to private data. Ensure exposed views do not bypass RLS; use security-invoker views where appropriate. Verify signed URLs are only generated after owner authorization and expire; direct paths do not grant access. Do not use storage metadata or user-provided IDs as proof of identity. Privileged functions must verify authenticated user and action permissions independently. Deny by default when context is missing.

Validate on the server or database: type, length, allowed enum, range, normalized unit/currency, file byte count, URL destination, and ownership. Client checks improve UX only. Sanitize URLs for clickable schemes and rich text for HTML context; encode CSV exports; prevent log injection. Avoid dangerouslySetInnerHTML unless sanitized and tested.

Use HTTPS, appropriate CSP, frame-ancestors restrictions, Referrer-Policy, Permissions-Policy, X-Content-Type-Options and other applicable security headers. Permit only required origins/resources; model assets and signed URL needs must be included narrowly. Avoid third-party scripts unless necessary. Protect private content beyond robots.txt: authorization is the boundary, not SEO configuration.

### 11.4 Privacy and public launch requirements

Publish understandable privacy policy and terms that describe actual data flows, providers, processing regions where known, AI choices, retention, account deletion, contact/abuse reporting and limitations. Review applicable Indian DPDP requirements and other jurisdiction-specific obligations before launch; this specification does not certify legal compliance. Scope initial beta to adults if age-specific safeguards and consent are not implemented; do not knowingly collect children's sensitive data without appropriate safeguards.

Do not collect Aadhaar, banking credentials, precise location, contacts, background gallery access or unrelated biometric/health data. Fitness/nutrition are wellness logs, not medical services. Finance is personal bookkeeping, not a regulated financial recommendation or payments service. Make sensitive modules optional. Do not sell personal data or train models on it without separate informed consent. Export and deletion must be tested, including media, cached data and external provider handling where applicable. Redact logs; access by maintainers only for necessary operations and with restricted privileges. No blanket admin browsing of private user data.

### 11.5 Availability and operations

No guarantee of 24/7 availability on free plans. Show honest outage/limit states, keep read-only/manual fallbacks where possible, avoid corruption on retry and protect exports/deletions from unnecessary dependencies. Document recovery, outage response, credential rotation, security reporting and quota incident procedures. Keep development/staging fixtures separate; use local Supabase for dev, optional second free project for isolated staging if available. Do not leak prod credentials to preview builds or PRs.

## 12. Performance and SEO

- Route-based splitting; load AI models, notes editor, chart bundles, the isolated 3D scene and shaders only on demand. Initial dashboard should not download ML weights or 3D engines. Budget JS, image bytes and request count; measure actual mobile conditions.
- Target good Core Web Vitals on public pages (LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 where feasible, evaluate p75 real data when available); these are targets, not guaranteed measurements. Run Lighthouse on mobile/desktop. Measure memory on long sessions and repeated theme toggles.
- Use pagination, appropriate indexes, compression, image dimensions/responsive images, cache permitted public metadata, debounce search, batch necessary queries, avoid N+1 reads and unbounded subscriptions. Use skeletons for real fetches only.
- Public marketing landing page includes accurate feature copy, semantic HTML, unique title/description, Open Graph, canonical URL, sitemap.xml and robots.txt; use static/prerendered public HTML if needed for discoverability. Private app/auth routes noindex and authenticated; no private content in sitemap, analytics or public SSR payloads.
- Check broken links, forms, buttons, accessibility and mobile responsiveness. Submit verified public site/sitemap to Google Search Console if free verification is available. Search ranking/AEO is not guaranteed; publish useful truthful content and structured data only when it reflects real product features. No mandatory analytics or tracker; optional privacy-preserving free analytics only after review/consent.

## 13. Testing, quality gates and release acceptance

### 13.1 Tests

- Unit: money and nutrient calculations, unit conversion, recurrence/timezone edge cases, outfit eligibility/ranking, deduplication, quota rules, URL allowlist, parsing/sanitization and actual vs planned status.
- Integration: real database migrations, RLS policies, storage ownership, transactional purchase/capture/stock flows, retry/idempotency, query invalidation, account export/deletion and external provider failures.
- E2E: public OAuth sign-in with real configured test accounts, onboarding/module selection, task + calendar, note create/reload, workout sets, meal log, wardrobe photo/mask, outfit suggestion, wishlist blocked URL, purchase + finance + inventory, movie screenshot capture and reason, saved website/place, checklist and search.
- Security: anonymous and two-user isolation tests for every private table/route/storage operation; malicious URLs/redirects, invalid file types, oversized uploads, XSS, broken auth, prompt injection, quota bypass, duplicate retries and secret leakage. Test actual deployed policy behavior, not only UI.
- UI: keyboard, focus, screen reader checks, mobile touch, slow network, empty/error/offline/limited states; visual regression for themes, repeated toggle cleanup and reduced-motion fallback.
- Performance: Lighthouse, bundle analysis, long-list rendering, repeated navigation/memory, concurrent upload quota, realistic free-tier load. Do not run abusive load tests against third-party services.

### 13.2 CI and release gates

Run install from lockfile, lint, TypeScript typecheck, unit tests, build, dependency/secret scans, and appropriate database/E2E tests. Example npm scripts: `dev`, `build`, `preview`, `lint`, `typecheck`, `test`, `test:e2e`. Require relevant checks to pass before merge/deploy; document legitimate exceptions rather than hiding errors. Use test fixtures only in local/test environments. No production demo seed users.

A feature is done only when it is wired to real persistence or explicitly local, handles loading/error/empty/limits, enforces ownership/validation, has keyboard/mobile support, is tested, avoids redundant logic and does not add a required paid service. Buttons must work; incomplete features are hidden/disabled with truthful explanation, never pretend to operate.

## 14. Lightweight prototype roadmap (build vertical slices, not everything at once)

| Phase | Deliverables and exit condition |
|---|---|
| 0 — Foundation | Repo, dependency/license review, local setup, theme tokens, responsive shell, local/test auth configuration, RLS/storage policies, basic CI. Public OAuth configuration when authorized. Two-user isolation proven before private features. |
| 1 — Capture and planning | Home, Planner, Notes, Calendar, Collections, Entertainment manual saves, capture inbox + reason field + global search. Persistent end-to-end save and in-app reminder workflows. |
| 2 — Fitness and diet | Workout templates/sessions/sets, food/recipe logs and nutrition totals, actual vs planned, progress and hydration/supplements. Numeric and history tests pass. |
| 3 — Inventory and fashion | Owned items/stock, clothing extension, local photo upload/background removal, mask fallback, outfit matcher and Before You Leave references. Real photos and deterministic styling work. |
| 4 — Shopping and finance | Wishlist URL/manual fallback, approved metadata adapter(s), expense/budget views, atomic purchase linkage and optional receipt attachments. No double counting or duplicate stock. |
| 5 — Intelligence and polish | Local OCR capture, shared deterministic Personal AI, daily summaries, symbiote transition, required lightweight 3D components, refined micro-interactions and PWA installability. Optional food/receipt inference only if time, quota and reliability permit. |
| 6 — Public beta | Real free account configuration, OAuth external-user test, privacy/terms, export/delete, backup/restore test, access audits, limits/admission, SEO public pages, Lighthouse/accessibility, CI deployment and support instructions. |

Dependencies can be reordered for faster useful vertical slices, but never defer core data isolation, authorization or zero-cost controls. Optional integrations (automatic retailer price monitoring, live streaming metadata, external calendar sync, cloud AI, advanced 3D beyond the bounded MVP scene) are gated on verified free access, terms, actual functionality and measurable benefit. Do not create fake placeholders for them. The initial public release may be smaller than the full product vision; clearly state what is actually shipped.

## 15. Public deployment checklist

1. Create free Cloudflare and Supabase accounts; verify current plan, quotas and billing settings. Do not activate paid plans. Create GitHub repository (private by default unless owner chooses open-source).
2. Set up local development, apply reviewed migrations to isolated environments, run RLS and storage tests. Configure public OAuth provider(s) with exact redirect URLs; test unrelated external users, not just maintainers.
3. Configure private buckets, storage limits and cleanup; configure server-only API keys/secrets via Wrangler/Supabase dashboards. `.env.example` documents names only. Client can contain public Supabase URL/publishable key, never service-role/AI/provider secrets.
4. Deploy static Vite `dist` to Cloudflare Pages with SPA fallback, same-origin Functions and required security headers. Use assigned `pages.dev` URL. Verify deep links, auth callbacks, HTTPS and preview environment isolation.
5. Configure initial global/user quotas and registration admission; turn optional AI off until its specific model/terms/quota are verified. Confirm actual costs remain zero in dashboards. Do not use fake uptime pings to evade service restrictions.
6. Test every shipped flow with real persisted data and two distinct accounts, including exports/deletion. Verify dependency/asset notices, public privacy policy and terms. Perform manual encrypted backup and restoration drill.
7. Test mobile PWA install and browser fallback, keyboard, reduced motion and low-memory devices. Check public pages, SEO, sitemap, robots, forms and broken links. Monitor errors and quotas from free dashboards and establish rollback/runbook.
8. Open limited public registrations only when gates pass. If external auth/provider approval is unavailable or capacity is exceeded, keep a limited beta or disable affected enrollment; never silently incur costs or claim public availability before verification.

## 16. Definition of success

VYRA is successful when a user can capture a movie they saw on TV, save why it interested them, find it weeks later, log actual meals and workouts, upload their clothes and create outfits using those real garments, save product links, record purchases without entering the same data repeatedly, find personal belongings, prepare a checklist before leaving and manage notes/tasks/schedules—all in one coherent, secure workspace.

The dark-mode symbiote animation is a distinctive touch, not a prerequisite for using core features. The application remains fast, usable and accessible even with motion and AI disabled. Every shipped action works, all data is private by default and the owner can keep initial infrastructure spending at ₹0 by enforcing real limits.

## 17. Lightweight autonomous development system — three agents

This is a development workflow for building VYRA, not a feature or backend service that public VYRA users need. Keep exactly three logical AI roles in the prototype. Use native Codex delegation if available; otherwise one coding session can execute the roles sequentially with distinct review checkpoints. Do not install LangChain, CrewAI, AutoGen, an agent database, message broker, new cloud server or paid LLM API just to coordinate the development. Git, a small durable backlog and CI are enough. Do not claim independent review when the same agent merely reviews its own change; record the actual execution mode.

### 17.1 Agent responsibilities and handoffs

| Agent | Receives | Decides | Produces / hands off |
|---|---|---|---|
| A1 — Lead Developer / coordinator | VYRA.md, current branch, backlog/checkpoint, test state, accepted design interfaces, confirmed free-service constraints | Next smallest valuable vertical slice; dependencies; schema/RLS/API and implementation approach; assigns disjoint tasks; integrates only passing work | Work order with acceptance criteria, API/data contracts, working frontend/backend/AI implementation, tests and commit/PR references for A2/A3; updated checkpoint |
| A2 — Design & Motion Specialist | A1 work order, working feature interface, existing tokens/components, relevant screenshots and device constraints | Accessible responsive layout; what to reuse; whether CSS, Motion, GSAP or isolated 3D is appropriate; reduced-motion/static fallback | Working components/styles, original symbiote/3D effects as assigned, screenshots and performance notes; changed files and known limits to A1/A3 |
| A3 — Quality Guardian | Acceptance criteria, changed files/diff, test logs, build/profile evidence, security rules and prior failure history | Pass/fail/blocked; root cause of reproducible defects; smallest safe correction; whether security/performance or regression gates prevent integration | Independent review when available, verified test results, severity-ranked issues, regression tests and fix proposals; release verdict to A1; checkpoint/learning notes |

A1 owns shared schema/contracts and final integration; A2 owns assigned presentation files; A3 owns review/test files and may edit implementation only after A1 explicitly assigns a fix and releases that file scope. No simultaneous writes to the same paths. A2 is not allowed to replace real business logic with visual mocks. A3 cannot bypass security rules or weaken tests for a green build. A1 may implement a small feature alone when no separate design work is needed; invoke the other roles only when they add measurable value. CI replaces a dedicated deployment agent.

### 17.2 Execution protocol

1. **Discover:** Read this specification and AGENTS.md if present; inspect actual repository, Git status, existing modules, open PRs, scripts and current test failures. Do not re-scaffold working code, reset unrelated changes, or assume any service is configured. Start from the current authorized branch/commit.
2. **Plan:** A1 selects one ready vertical slice from the MVP matrix and records task ID, priority, dependencies, scope, acceptance criteria, expected checks, budget and owner. Limit work in progress to one integration slice and at most two disjoint implementation tasks. Do not plan every optional enhancement at once.
3. **Build:** A1 sets the data/API contract, writes migrations and logic and integrates the actual flow. A2 uses the agreed contract for UI, motion and fallback states. If parallel tools are available, use separate branches/worktrees with isolated files; otherwise execute sequentially. A2 returns real working code, not just design descriptions.
4. **Verify:** A3 runs appropriate deterministic checks and checks evidence against each criterion. Verify RLS and two-user privacy where relevant, numeric correctness, accessibility, mobile behavior, no hidden paid dependency, no redundant data, and cleanup. Use fixtures only in test environments.
5. **Repair:** A3 reproduces the failure and records logs, exact failing command, suspected cause and evidence. A1/A2 own their fixes and add regression tests; rerun the failing check and applicable full gates. No blind retries, broad rewrites or endless agent debates.
6. **Integrate:** A1 verifies the reviewed commit still matches the latest base, resolves conflicts deliberately, reruns affected tests, and creates or updates a PR/checkpoint. Merge only within granted permissions after real CI checks; do not fake approvals or bypass protection. If branch protection is unavailable on the free repository plan, document that limitation and use an explicit authorized merge gate rather than claiming enforcement.
7. **Release:** GitHub Actions handles lint, typecheck, tests, builds and authorized deployment of reviewed commits. Preview/staging where genuinely isolated and within free allowance; production only after all public launch gates and owner-approved deployment scope. Smoke-test health, auth, main flows and rollback readiness. On failure revert to last verified artifact if authorized and safe; database changes require compatible migration/recovery, not blind destructive rollback.
8. **Learn & continue:** Update durable checkpoint, append evidence-backed lessons, mark done only against acceptance tests, select next ready slice. Stop when MVP exit criteria are complete, quota/time is exhausted, an approval is required or no safe unblocked task remains. Produce a clear final report.

### 17.3 Work order and handoff schema

Use lightweight Markdown or a single JSON record in the existing backlog, not an extra tracking product. Example task record (illustrative, not production placeholder data):

```json
{
  "task_id": "DESIGN-003",
  "role": "A2",
  "status": "ready",
  "base_commit": "<actual git SHA>",
  "objective": "Implement original symbiote theme switch",
  "depends_on": ["FOUNDATION-THEME"],
  "scope": ["assigned theme components", "related styles and tests"],
  "acceptance": ["theme persists", "reduced motion fallback works", "rapid toggle cleanup", "no paid assets"],
  "attempts": 0,
  "max_repair_attempts": 2,
  "evidence": [],
  "next_action": "Implement and hand off to A3"
}
```

Every handoff must include: task ID, role, actual branch/base/commit, changed paths, interface/migration changes, assumptions, commands executed, pass/fail/skip and reasons, relevant sanitized logs/screenshots, unresolved risks, quota state, and next action. Never put tokens, OAuth credentials, personal user data or raw private screenshots in agent logs/commits. Record the actual evidence rather than fabricate successful tests. Task states: backlog → ready → in progress → review → verified → integrated → deployed (if applicable); blocked and failed are explicit states. Do not infer deployed from a green local build.

### 17.4 Error recovery, quotas and stop conditions

| Error | Required response |
|---|---|
| Build/type/lint failure | Reproduce exact command; isolate changed code; fix root cause; run targeted and full checks. Never disable checks to pass. |
| Functional regression | Add failing regression test; restore smallest correct behavior; preserve unrelated working code. |
| Auth/RLS/security failure | Stop release immediately; fail closed; quarantine affected feature, fix and run two-user/anonymous tests. Never relax policies to make the demo work. |
| Conflict/stale branch | Stop simultaneous edits; coordinate with A1, update from reviewed base, resolve explicitly and retest. Never force-push unrelated work. |
| Network/provider outage or 429 | Respect Retry-After, bounded backoff (maximum two transient retries per operation); use manual/local fallback; no paid provider switch. |
| AI usage/time limit | Save task state, verified commit/PR and exact resume instructions whenever possible. A hard termination may occur without warning, so checkpoint frequently, not just at the end. No new account cycling or quota circumvention. |
| Free hosting/CI quota | Stop optional jobs, signups/enrichment as appropriate, preserve data and fallbacks; do not enable paid resources. |
| 3D unsupported or too slow | Disable/lower GPU effect, keep original static/CSS version, log actual profile; no full app failure. |
| Missing credentials/permission | Mark blocked, continue independent safe work; request only necessary owner action via secure channel. Never ask for secrets in chat or commit them. |
| Persistent bug after two repair rounds | Preserve reproducer and known-good branch; record root-cause hypotheses and escalate or defer if noncritical. Critical failures block release. |

Retries are bounded by actual available allowance. Avoid redundant calls, repeated full test suites during every edit, or agents polling each other. Run fast targeted checks first, full gates at integration, and expensive browser/security tests when the relevant slice changes or before release. CI uses concurrency cancellation for superseded runs and standard free runners; never run AI inference inside CI using a metered API unless separately approved (not part of MVP).

### 17.5 Cloud execution while the laptop is off

Use an authorized Codex Cloud environment connected to the GitHub repository if the user's account and current product support it. Cloud tasks run on OpenAI-managed computers; a genuinely cloud-hosted task does not require the local laptop to remain on. Local CLI, local worktrees, local Ollama and local servers stop being available when the laptop powers off. Do not mistake remote control of a desktop task for cloud execution.

- One-time owner setup: create/connect repository, authorize minimal cloud access, configure the cloud environment and allowed network access, verify actual account allowance, configure free-only GitHub Actions and deployment accounts/secrets. Verify cloud checkout/build independently of local-only files. Credentials belong in authorized secret settings, not in this file.
- Use cloud task delegation/subagents only if the current environment actually exposes that capability. Otherwise run the three logical roles sequentially in an authorized cloud task or as separate queued cloud tasks. Do not invent a Codex API, hidden scheduler or guaranteed autonomous trigger. A scheduled GitHub workflow can perform deterministic CI jobs, but does not magically create free AI coding capacity or inherit ChatGPT subscription access.
- Persist progress to authorized Git branches/PRs or the selected durable backlog. If the cloud task cannot push, return its actual patch/diff and checkpoint through its supported interface; do not claim remote persistence. Commit small verified milestones to a working branch before limits rather than relying solely on ephemeral sandbox state.
- Use GitHub Free standard CI with included allowance, no paid runner or storage overage. Keep spending at zero through the applicable hard-stop/no-billing settings; do not assume budget alerts alone prevent charges. No mandatory paid AI API. Existing ChatGPT/Codex plan access, if available, is not a new infrastructure charge, but it is not an unlimited free AI service. Without available included cloud execution, local development is the fallback and requires the laptop to stay on.
- Automatic continuation is conditional: only use an existing, authorized supported cloud queue/automation within its limits. If the task expires or the allowance is exhausted, save progress and wait for the next permitted authorized run; do not promise that a new AI run will start automatically. Account connections, OAuth setup, legal acceptance, publishing approvals and blocked permissions may require owner action. No autonomous spending, secret disclosure or changes to access policies.

The target is minimal intervention for routine development, review and repair, not unlimited unattended development or unrestricted production access. No extra infrastructure is provisioned by this specification.

### 17.6 Continuous improvement without self-modifying overreach

At the end of a slice, A3 reviews the observed defects and test outcomes; A1 records a concise lesson with task ID, root cause, prevention, regression test and verification. Compare previous and new results before adopting a new rule. Track first-pass CI success, recurring defects, reopen rate, time/attempts per slice, bundle size and actual test coverage where useful. Do not fabricate measurements or collect private user data for agent training.

Use a small `docs/agent-progress.md` lesson section or existing GitHub issue history, not a new memory/vector service. Fold genuinely recurring patterns into AGENTS.md or tests via a normal reviewed PR. Reject rules that add complexity without benefit. Do not retrain models, change agent permissions, relax gates, alter cost caps or rewrite the master specification automatically. Owner controls scope changes; only reviewed code/tests/playbook refinements are self-improvement. Roll back a workflow change if measured outcomes worsen.

### 17.7 Ready-to-use master agent prompt (Codex)

Copy the following instruction into an authorized Codex cloud task after placing this file in the repository root. The prompt is also the execution contract when a coding agent reads VYRA.md directly.

> You are VYRA's Lead Developer and lightweight three-role development coordinator. Read VYRA.md completely and inspect the existing repository before editing. Build the actual lightweight public MVP defined by section 1.2 and the revised roadmap, not a mock, a design-only website or a full enterprise platform. Follow all mandatory engineering, security, anti-redundancy, no-overengineering and zero-additional-cost rules. Preserve working code and user changes. Implement the smallest complete vertical slice next, use the existing stack, and keep one source of truth for records. Use the Design & Motion Specialist role for responsive UI, selected React Bits, Motion, GSAP symbiote theme transition, CSS 3D motion components and the isolated lazy-loaded Three.js/React Three Fiber scene. Use the Quality Guardian role for independent review when available, root-cause debugging, regression tests, RLS, accessibility, resource cleanup and performance checks. Delegate only through tools actually available; otherwise execute roles sequentially and label the review mode. Coordinate via a durable backlog and Git commits, avoid overlapping edits, and hand off explicit acceptance criteria and real evidence. Run deterministic checks rather than consuming AI calls for routine validation. Fix reproducible failures with bounded attempts, then checkpoint or mark blocked. Never invent integrations, test results, completed deployment, product metadata or production placeholder data. No paid services, API billing, automatic upgrades or permission expansion. Keep optional capabilities off until their free eligibility and licensing are verified; provide working fallbacks. Use authorized cloud execution if available so the laptop need not remain on; checkpoint each slice and before limits, and do not promise automatic resumption if unsupported. Work through ready, authorized tasks without repeatedly asking for trivial decisions. Stop at the first required owner approval, unresolved critical security issue, exhausted budget/allowance, or completed MVP; continue other independent safe tasks where possible. Do not deploy publicly without authorized account setup and passing release gates. Maintain a short evidence-backed learning log. End with actual implemented features, commits/PRs, tests and results, remaining work, blockers, measured limitations, deployment status and zero-cost verification.

### 17.8 Definition of done for agent work

A task is complete only when its acceptance criteria are satisfied, the actual code is integrated or explicitly ready for authorized integration, tests have run and results are recorded, and all security/cost constraints hold. The prototype is complete only when every required row in the MVP matrix has a working implementation (with honest fallbacks), required 3D and symbiote visuals work where supported, and the public launch gates pass. Report a blocked release honestly instead of calling incomplete functionality complete. The development agent prompt, product requirements and working prototype are distinct deliverables.

## 18. Official references and verification notes

Free-tier and key licensing references consulted on 14 December 2026:

- Cloudflare Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/
- Cloudflare Workers AI pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Cloudflare paid-only model restriction: https://developers.cloudflare.com/changelog/post/2026-07-28-models-require-workers-paid/
- Supabase pricing: https://supabase.com/pricing
- Supabase billing quotas: https://supabase.com/docs/guides/platform/billing-on-supabase
- Supabase email restrictions: https://supabase.com/docs/guides/auth/auth-smtp
- Supabase OAuth: https://supabase.com/docs/guides/auth and https://supabase.com/docs/guides/auth/social-sign-in/auth-github
- USDA FoodData Central API/data rights: https://fdc.nal.usda.gov/api-guide/ and https://fdc.nal.usda.gov/download-datasets/
- TMDB API commercial/non-commercial FAQ: https://developer.themoviedb.org/docs/faq
- GSAP free commercial-use announcement: https://webflow.com/updates/gsap-becomes-free
- React Bits free component/license terms: https://www.reactbits.dev/get-started/introduction
- Transformers.js documentation: https://huggingface.co/docs/transformers.js/index
- Candidate background-removal model card: https://huggingface.co/onnx-community/BiRefNet_lite-ONNX
- IMG.LY alternative's AGPL terms (not selected baseline): https://github.com/imgly/background-removal-js

Additional references checked for this revision (14 December 2026):

- Codex Cloud execution and account limitations: https://help.openai.com/en/articles/20001545-using-codex-cloud
- Codex plan availability and limits: https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan
- Cloud environment setup: https://learn.chatgpt.com/docs/environments/cloud-environments
- GitHub Actions billing/free allowance: https://docs.github.com/en/actions/concepts/billing-and-usage and https://docs.github.com/en/billing/concepts/product-billing/github-actions
- React Three Fiber license and compatible React major versions: https://github.com/pmndrs/react-three-fiber and https://github.com/pmndrs/react-three-fiber/blob/master/LICENSE
- On-demand 3D rendering and resource optimization: https://r3f.docs.pmnd.rs/advanced/scaling-performance
- Three.js documentation and license: https://threejs.org/docs/ and https://github.com/mrdoob/three.js/blob/dev/LICENSE (confirm exact installed release)

Other official implementation references to consult at build time: https://react.dev/ · https://vite.dev/ · https://ui.shadcn.com/ · https://motion.dev/ · https://gsap.com/ · https://lenis.darkroom.engineering/ · https://tailwindcss.com/ · https://tanstack.com/query/latest · https://supabase.com/docs/guides/database/postgres/row-level-security · https://supabase.com/docs/guides/storage/security/access-control · https://owasp.org/www-project-top-ten/ · https://www.w3.org/TR/WCAG22/.

**Verification boundary:** no accounts, repository, deployment, code, model performance benchmarks or paid-service subscriptions have been created by this specification. Actual free eligibility, external OAuth approval, provider quotas, dependency/model/asset licensing and security implementation must be verified again before release. Unlimited users, permanent free infrastructure, continuous free cloud AI agents, automatic resumption, exact reminder delivery and universal metadata recognition are not promised. The three-agent workflow and 3D components are specified, not installed or implemented. Working name VYRA is subject to trademark/domain clearance. Owner approval is required before any paid service or commercial licensing expense.
