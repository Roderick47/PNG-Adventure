# PNG Adventure — Stilt Village + Moresby Run

Two free PNG-themed browser game modes: the new **Stilt Village** free-movement platformer at `/coast/` and the earlier **Moresby Run** endless runner at `/`.

**Prototype v0.3** — no backend, game framework, ads, account, payments or wagers. It works in an ordinary browser, and is an offline-capable installable PWA when hosted securely.

## Stage 1: Buai Run (city adventure)

Open `/coast/`. Level 1 is now a 10,176-pixel world (three times the original 3,392-pixel village) with six districts, 30 main-route surfaces, 39 elevated platforms, and connected ladders. The player collects baskets of buai, sells to seven distinct customers (K2 per sale, virtual game currency), and reaches home. The first three customers are in the city market; police start pursuing the player near the midpoint once those three customers are served. A second officer joins later. The lower-route pursuit jumps across gaps; high routes provide opportunities to escape. Being caught costs a heart and returns the player to a safe point, preserving collected stock and completed sales within the run. All seven sales are required to finish.

- **Keyboard:** Left/Right or A/D to move, Space to jump, Down/S to crouch, Up/Down at ladders to climb, Up/E near customers to sell, P/Escape to pause.
- **Touch:** Left joystick for movement, climbing and selling (push up near a customer), separate JUMP button. Hold jump for more height.
- The objective bar points toward the next pickup or customer; signed baskets show supply quantities, customers display K or SOLD, and a red pursuit indicator announces the chase.
- Original pixel-art customers, animated police, buai baskets, city storefronts and hillside terrain are authored in `coast/environment/city-art.js`. The layout and pure mission simulation are separated into `coast/city-level.js` and `coast/world/buai-run.js`.
- Stage 2, the original endless runner, player physics and joystick remain separate and unchanged. A new best-time save key prevents old shorter-stage records from being compared with the new level.

## Original mode: Moresby Run

## How to play

- **Desktop:** Space / Up Arrow = jump; Down Arrow = slide; P / Escape = pause.
- **Phone:** Use the on-screen JUMP and SLIDE buttons. Landscape is recommended.
- Dodge crates and potholes by jumping; slide under low MARKET banners.
- Jump onto elevated wooden/rock platforms to reach bonus coins. Land on top or run off to drop back to the ground.
- Progress visually from Gordons Market to Koki Waterfront and Highlands Track every 35 seconds.
- Start with three hearts. Collisions briefly grant invulnerability.
- Collect coins, beat your own best score and buy optional cosmetic outfits using earned coins.
- Progress is saved locally in the browser (localStorage); clearing browser data removes it.

## Project structure

- index.html — HTML shell, controls, HUD, and PWA registration
- style.css — responsive styling for desktop and mobile
- src/core.js — pure, unit-testable game/progression rules
- src/level.js — elevated platform generation, landing collision rules and area transitions
- src/art.js — original procedural character/obstacle/scenery art and animations
- src/game.js — canvas renderer, input, animation, audio and game loop
- assets/icon.svg — app icon
- manifest.webmanifest — PWA manifest
- sw.js — offline cache and service-worker lifecycle
- tests/core.test.cjs — Node.js unit tests
- tests/level.test.cjs — platform landing and area tests
- render.yaml — optional Render static-site Blueprint

## Run locally

No npm install or build system is needed. From the project root:

    python -m http.server 8000

Open http://localhost:8000. Avoid opening index.html as a file if testing the PWA: service workers require HTTPS or localhost.

## Test

    node --test tests/*.test.cjs

Requires Node.js 18+.

## Render deployment

**Use a Static Site**, not a Web Service:

- Repository: Roderick47/PNG-Adventure
- Branch: main (after merging the PR)
- Build command: leave empty
- Publish directory: .

Or configure from the included render.yaml Blueprint. A static site needs **no start command** and no database. Render serves the checked-in HTML, CSS, JS and assets directly over HTTPS.

If you already created a Render Web Service for this project, you can create a replacement Static Site pointing to the same repository. Keep the existing service until the new site's deployment succeeds.

## Status and limitations

- First launch requires an internet connection; subsequent gameplay can run offline if all files were cached successfully.
- Offline mode does not provide cloud saves, advertising, global rankings or device synchronization.
- No server-side score verification; local scores are not suitable for prize competitions.
- SVG manifest icons work in many modern browsers, but some Android installers require raster PNG 192px/512px icons. These can be added for broader distribution.
- This prototype is original and fictional; it does not depict or claim sponsorship from real political figures or organisations.

## Roadmap

1. Validate elevated routes, buffered jump timing, platform landings and obstacle fairness on budget Android devices.
2. Optimize artwork, sprite animation, music and mobile performance.
3. Add PNG-inspired levels with distinctive scenery, then player profiles and server-verified scores.
4. Evaluate ads/sponsorships only after confirming regular gameplay and legal compliance.


## Phase 2.1 — Character Sprite Redesign

Stilt Village now uses an original, hand-posed **48x64 pixel-art boy** generated into cached offscreen canvases in `coast/player/character.js`. All frames share a bottom-centre pivot at (24,64). Collision physics are unchanged.

Open `/coast/player/` to inspect, scrub, pause and flip the 12 pose groups (idle, run, takeoff, rise, apex, fall, land, crouch, crouchIdle, climb, hurt, victory). Phase 2.2 will connect the distinct transition animations to the gameplay state machine. The old 32x48 player generator is retired. Existing enemies, scenery and saves remain intact.


## Phase 2.2 — Event-driven animation

Stilt Village now uses `coast/player/animator.js`, an independently tested deterministic state machine with timing based on `CoastBoy.FRAME_COUNTS` and `CoastBoy.FRAME_FPS`. It selects idle/run/crouch/climb/airborne frames from player movement and plays explicit takeoff, land, hurt and victory events with interruption priorities. The existing platform collision, player control, level, save and reward mechanics are unchanged. Animation is frame-rate-independent, freezes on pause and continues celebrating at victory. Dedicated tests live in `tests/animator.test.cjs`.

## Phase 2.3 — Movement and physics polish

Stilt Village now uses the dedicated `coast/player/controller.js` movement module.
Horizontal movement accelerates and decelerates rather than snapping to full speed.
Held jumps and short hops support different jump heights.

Physics includes 100 ms coyote time, 120 ms jump buffering, and bounded
1/120-second substeps for more reliable collisions on slower mobile devices.
Collision uses the gameplay hitbox, not the 48x64 character sprites.
Crouching reduces movement speed; ladders now support descending from above.

The controller emits takeoff and landing events for the animation system.
The level layout, saved completion times, and PWA routes are unchanged.
Tests in `tests/controller.test.cjs` cover motion, input, platform edges,
ladders, respawning, and frame-rate consistency.


## Phase 2.4.1 — Responsive mobile gamepad

Stilt Village touch controls are now outside the canvas. On portrait coarse-pointer devices, the control dock sits **below** the stage; on landscape touch devices, it overlays the bottom corners. A circular left-thumb joystick replaces the directional buttons in both Stilt Village and Lakeside Park. Drag left/right to walk, up to climb or talk, down to crouch or descend. Diagonal input is supported. The joystick is 126 CSS pixels (108 on short landscape screens); the separate right-thumb jump button is 94 × 94 (82 × 82 on short landscape screens).

`coast/input/touch.js` tracks the joystick and jump pointers independently. The joystick has a neutral dead zone, bounded thumb travel, directional hysteresis and automatic recentering on release. Jump has pressed visual feedback and accessible `aria-pressed` state. Two fingers on the same button do not release prematurely; simultaneous jump plus movement works; pointer cancellation, lost capture, pause, restart, and focus loss clear held touches. Keyboard and touch inputs are combined so neither can cancel the other. The existing physics, game levels, sprite art, scores, controls and save data remain unchanged.

Touch behavior is covered by `tests/touch.test.cjs`; the full game boot smoke test also loads the new adapter. The offline PWA cache now includes the touch adapter.


## Phase 2.4.2 — Dynamic platform engine

The new `coast/world/platforms.js` module provides a dependency-free registry for
moving or temporarily non-solid one-way surfaces. Platform IDs are stable; each
platform may provide an update callback, a landing callback, and optional reset
logic. Dynamic collision geometry is supplied independently of the original
`CoastLevel.surfaces` array, which is never modified.

The player physics controller advances platforms within its existing 1/120-second
substeps, carries grounded riders by the surface's x/y displacement, resolves
support and one-way landing across static and dynamic surfaces, and clears support
when jumping or when a surface disappears. Restart restores platform state and
clears displacement. A disappearing platform is not considered ground.

No moving canoes, breakable planks or nets are added to the shipped level in
this infrastructure milestone; Phase 2.4.3 and later add objects and their art.
No additional game controls or save migrations are needed.

See `tests/platforms.test.cjs` for collision, ride, jump, collapse,
reset, callback and frame-rate consistency tests.


## Phase 2.4.3 — Moving lagoon canoes

Three optional **moving outrigger canoes** now ferry along short sections of the
Stilt Village lagoon. They are playable one-way platforms: the character can
land on their timber decks, ride without holding a direction, and jump off.
The existing boardwalk and roof route stays intact.

Canoe positions are defined in `coast/world/canoes.js`, using deterministic
back-and-forth movement at 48–55 px/s, stable deck heights above the water,
and a reversible path. `coast/sprites.js` draws the canoe hulls, outriggers,
prow ornaments, and small wakes using original generated pixel artwork. The
hull bobs visually without moving the solid deck, preventing collision jitter.

Routes are registered in the Phase 2.4.2 platform manager at start-up; their
collision and carry behavior are calculated inside the existing player physics
substeps. Reset restores original phase, position and travel direction.
`tests/canoes.test.cjs` verifies route geometry, turnaround, landing, player
carry, jumping, resets, input rate consistency and invalid configuration.

This milestone doesn't introduce collapsing planks or nets (Phases 2.4.4–2.4.5).


## Phase 2.4.4 — Collapsing wooden planks

Three optional elevated wooden planks appear in Stilt Village: above the first
boardwalk, the middle village crossing, and the late jetty. The permanent
boardwalk beneath each one remains intact, so collapse does not make the
normal stage route unplayable.

A player's first landing starts a **0.65-second** crack-and-shake warning.
The plank then loses collision for **2.5 seconds**, displays falling wooden
fragments, and regenerates once its timer expires **only if the character
is clear of the respawn area**. The warning is visual: shaking never moves
the collision surface. The existing jump buffer and coyote-time behavior
remain in force, allowing a player to escape on time.

The finite-state machine is implemented in `coast/world/breakaways.js`,
registered through the existing dynamic-platform manager, and advanced in
the same bounded physics substeps as the player. Canvas artwork lives in
`coast/sprites.js`. Restart resets all plank timers and collision states.
`tests/breakaways.test.cjs` covers warning, collapse, rescue, respawn
safety, restart, canoe compatibility, and 30/60/120-FPS determinism.

Next: Phase 2.4.5 — suspended and climbable fishing nets.


## Phase 2.4.5 — Fishing nets

Stilt Village includes two new **suspended fishing-net platforms**, at the first
and second raised boardwalk crossings. The player lands and jumps on their
stable one-way collision surfaces. Netting sags briefly on landing, but this
is visual-only and does not inject unexpected physics impulses. The net pulse
clears automatically and resets on a fresh run.

Two **climbable fishing nets** run between existing boardwalks and house roofs:
near world x=1125 (upper y=310, lower y=418) and x=2337
(upper y=292, lower y=405). Use the ordinary **up/down** controls to climb,
then **jump** to detach. Climbing reuses the existing ladder movement and
character animation through a lightweight level adapter; original ladders
and gameplay physics remain unchanged. The new optional routes are not
required to finish the stage.

The module `coast/world/nets.js` registers decks and exposes climbing regions;
`coast/sprites.js` draws woven platforms and net ladders. Tests in
`tests/nets.test.cjs` cover landings, jump-off, climbing both directions,
the original ladders, resets, and equivalent physics at 30/60/120 FPS.


## Phase 2.5.1 — Parallax backgrounds and atmospheric depth

Stilt Village now renders the background through `coast/environment/parallax.js`,
a dedicated deterministic Canvas renderer. Four independent camera-scaled
layers create a visual sense of distance: slow-moving clouds (0.035×),
distant islands (0.10×), nearer ridgelines (0.22×), and background coastal
village silhouettes and palm trees (0.40×). Pixelated hill profiles, coastal
haze, an ocean horizon and subtle cloud drift provide atmosphere without
replacing the game's existing original art style.

Background repetition is capped to the visible 960px canvas width instead of
drawing the entire world. The renderer reuses the existing house, palm and
boat sprite functions rather than loading new external images. When the
device requests reduced motion, time-driven cloud drift and background boat
bobbing are disabled. The game still uses its original world-space collision
geometry, camera rules, physics, enemies, saves, hazards and interactive
platforms.

Tests in `tests/parallax.test.cjs` validate depth ratios, scroll wrapping,
view-bounded work, static ocean coverage, reduced motion and gameplay geometry
isolation. The original `CoastSprites.background` remains available for
compatibility; only Stage 1's background draw call is switched.

## Phase 2.5.2 — Animated lagoon and water feedback

Stilt Village now uses `coast/environment/water.js` to render decorative water
bands, reflected light, stilt-post foam and wakes that follow the actual
moving-canoe positions. These effects are rendered in **world coordinates**
below the gameplay layer; the existing water hazard at `CoastLevel.WATER_Y`
and all collision/physics rules are unchanged.

A bounded pool of up to 24 lightweight splash particles responds to
canoe landings, jumping off canoes, and water falls. Particle lifetimes
are short and the pool clears when the game restarts. Drawing loops are
bounded to the visible 960-pixel canvas rather than the full level.

The user's `prefers-reduced-motion` setting freezes decorative ambient waves
and reflection drift while preserving gameplay feedback. This feature is
independent from Phase 2.5.1 parallax backgrounds and can be reviewed
separately; after both are merged, the water layer is painted after the
background but before all foreground objects.

`tests/water.test.cjs` covers the visible water band, camera culling,
wake direction, bounded splash lifetimes, reduced-motion mode, and render
validation. No additional artwork downloads or save migrations are needed.


## Phase 2.5.3 — Village architecture and tropical vegetation

Stilt Village's existing wooden houses now receive additional decorative
detailing: stepped roof-thatch fibres, wall weave patterns, carved veranda
rails and woven baskets. Nearby cosmetic fishing racks, drying fish and
small wooden crates suggest an inhabited coastal settlement. Architectural
detailing uses the exact house positions and scaled coordinate system from
`CoastLevel.houses`, retaining the original playable roof and floor shapes.

Tropical foliage features handcrafted pixel-art palms, low coastal shrubs
and flowers positioned along the established route. Decorative fronds sway
subtly when allowed; `prefers-reduced-motion` freezes this movement.
All decoration is painted *behind* the original walkable platforms, ropes,
interactive obstacles, hazards and player. Rendering work is culled to the
visible world-camera window and never registers a collision surface.

New modules: `coast/environment/village.js` and
`coast/environment/vegetation.js`. The Stage 1 rendering integration,
script ordering, offline cache v0.16 and GitHub JavaScript syntax checks
are updated. `tests/environment.test.cjs` checks architectural placement,
fishing props, foliage variety, camera culling, reduced motion and
unchanged collision/enemy geometry.


## Phase 2.5.4 — Ambient wildlife and village life

A dedicated `coast/environment/wildlife.js` module adds non-interactive
environmental life: small groups of pale birds moving high above the level,
tiny blue-green fish swimming **under** the lagoon surface, and distant
silhouettes on selected existing house verandas. They are deliberately
subdued in size and palette so players can distinguish them from jumping
hazard fish, crabs, collectibles and interactive surfaces.

The visual elements use authored world positions and fixed mathematical
animation (no random event spawning or new runtime state). Camera culling
only draws ambient elements around the visible viewport. The
`prefers-reduced-motion` setting freezes their wings, swimming and subtle
veranda movement; no inputs or physics are affected.

Render order: parallax sky, lagoon water, village houses and architecture,
**ambient life**, decorative vegetation, then all existing gameplay surfaces,
hazards and the player. All effects are pure Canvas drawing and do not
register collision geometry or alter existing enemy collections, saves or
player movement.

`tests/wildlife.test.cjs` checks distinct visual zones, predictable motion,
camera-culling limits, reduced-motion determinism, house anchoring and
unchanged gameplay geometry.


## Phase 2.5.5 — Gameplay feedback and visual clarity

Stilt Village now includes `coast/environment/feedback.js`, a purely
visual, frame-driven system for readable platform interactions. Landing and
jumping dispatch short-lived pixel contacts whose hues distinguish wood,
canoes and nets; token collection and checkpoint activation gain distinct
four-point confirmation effects; enemy damage receives a brief danger flash.
Effects are bounded to 40 instances, expire after 0.6 seconds and clear
when the stage restarts. The existing character animator and older particle
bursts continue working without any changes to movement.

Render-only, world-space markings distinguish stable boardwalk ends,
fragile wooden planks (with a caution glyph whether or not activated),
climbable ladders and nets (a contextual upward indicator appears only near
the player), and hostile crabs (a contrasting underline). Uncollected tokens
have a faint pixel sparkle and the checkpoint flag gets a separate visual
status mark. These markers use shape and position in addition to color;
they never create collision geometry or alter existing warning timers.

The module runs with deterministic elapsed-time updates, respects
`prefers-reduced-motion` for decorative movement, and culls off-screen
effects. It is placed in the existing Stage 1 render sequence above game
props and below the character. `tests/feedback.test.cjs` covers particle
lifetimes and caps, interactive object cue states, viewport culling,
reduced-motion behavior, and isolation from collision/enemy geometry.


## Phase 2.5.6 — Audio, mobile rendering optimization and final polish

Stilt Village now includes original, **procedurally synthesized Web Audio**:
soft filtered ocean surf; short cues for jumping, wood/net/canoe landings,
walking, collectible pickups, checkpoints, damage, splashes, victory, and
occasional distant bird calls. No sound files, licensed songs, streaming
assets or additional downloads are required.

The audio engine is lazily initialized **only after a player gesture**
(Start/Play Again/Resume/Restart/Unmute). It supports browsers without Web
Audio and those that deny access: gameplay remains fully functional and
silent. The HUD has a focusable **♪ ON / ♪ OFF** control with explicit
accessible labels and pressed states. Its preference is saved in a separate
localStorage key; existing score data is untouched. Ambient surf fades out
when the game pauses or ends and the AudioContext is suspended on pause;
audio can resume through another player gesture.

Visual performance refinements in
`coast/environment/render-budget.js` keep particle bursts capped at 96
instances, update them in-place without a per-frame array filter, and cull
off-screen collectible, enemy and particle artwork. Gameplay state and
enemy movement continue to update even when a sprite is not visible.
Canvas remains at its existing resolution; screen-reader and on-screen
touch controls are preserved. The sound control uses small-screen
responsive sizing and visible keyboard focus styling.

Unit tests in `tests/audio-performance.test.cjs` validate sound unlock
gating, missing browser APIs, mute/unmute, ambience pause, valid sound
definitions, camera visibility checks and in-place bounded particle reuse.
Manual audio and FPS measurements on Android/desktop remain required before
considering Phase 2.5 production-ready.


## Phase 2.6 — Gameplay expansion blueprint

The upgraded player sprite atlas was merged independently in commit
`722169c`, with **116 frames**, 96 × 112 source cells and a
foot-anchored, procedural fallback. The new artwork is the character
visual source of truth. New mechanics must reuse the established
`CoastBoy` sprite integration and the existing movement controller; do
not replace the user's atlas with the older block-style character.

- **2.6.1 Village interaction foundation:** visible residents and signposts,
  contextual `E` or `UP` interaction, small lore or navigational hints.
- **2.6.2 Pickup and delivery puzzles:** discover and carry coastal village
  items with a dedicated pickup/drop flow; begin using relevant verified
  atlas actions without increasing the character collision box.
- **2.6.3 Ropes and swing challenges:** optional traversals with safe
  trajectories, touch input compatibility and frame-rate-deterministic
  physics. Inspect `hang` and `swing` atlas frames for quality first.
- **2.6.4 Village tasks and progression:** optional delivery objectives,
  exploration feedback and stage route cues; no mandatory grinding.
- **2.6.5 Stage 1 content expansion:** new coastal crossing sequences and
  a distinct final jetty encounter, retaining the established first half.
- **2.6.6 Integration, balancing and device QA:** sprite alignment,
  accessibility, difficulty curve, performance, checkpoint reliability and
  phone/tablet testing before Phase 2.7.

### Phase 2.6.1 — Village encounters

New `coast/world/interactions.js` provides a world-coordinate,
camera-culled, pure rendering and proximity system for five village
signposts and residents. Press **E** on desktop or the existing **UP**
button on mobile near an object to read a short interaction message.
Ladders and climbable nets retain priority. Progress is session-local,
with no changes to physics, saves, collisions or the custom sprite atlas.
The interaction system can later support delivery objectives without
rewriting the controller.

`tests/interactions.test.cjs` covers placement, proximity limits,
deterministic drawing, reduced-motion preference, camera culling and
unchanged level state.


## Stage 02 — Lakeside Park

Open [Lakeside Park](coast/lake.html) from the Stilt Village header or after clearing Stage 1. Stage 2 uses the existing custom player atlas and shared movement, touch controls, animations and audio. The lake scene uses the supplied photograph's upper landscape cropped and quantized to a 128×26, 16-colour texture, with separate scrolling lake reflections, trees, benches, grassy platforms and lily pads. The illustrated concept is a visual reference, not a baked gameplay screenshot. The 3,968-pixel stage features a permanent jumping route, optional canoe crossings and breakaway shortcuts, park visitors, 34 tokens, fish and crabs, a midpoint checkpoint and a park gate. Stage records are stored separately; Level 1 remains playable. No new runtime dependencies.

Run `npm test` for regression and Stage 2 checks. Manual checks: desktop/mobile movement, crossing, checkpoint recovery, stage navigation, and visual readability on a real device.
