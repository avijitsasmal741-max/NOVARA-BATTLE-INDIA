# NOVARA BATTLE INDIA — Prototype 1.5.1

A React + Vite + Three.js browser prototype for NOVARA BATTLE INDIA. This is an offline training-range prototype, not a finished online battle-royale release.

## Current prototype features

- Responsive dark-blue lobby with Survival, Clash and Training mode selection.
- Solo, Duo and Squad team selection.
- Full-screen 3D training arena with terrain, trees, buildings and a safe-zone ring.
- Third-person follow camera with mouse drag and right-side touch drag camera look.
- Camera obstruction handling: the follow camera moves closer rather than passing through trees/buildings.
- Keyboard movement (WASD / arrow keys), sprint, jump and crouch.
- Mobile virtual joystick and touch controls for jump, crouch, aim, pulse practice and reload.
- Joystick knob visibly follows the touch direction.
- Inputs are cleared when the browser window loses focus, preventing stuck movement/action states.
- Operator placeholder model with simple movement and action animations.
- Moving holographic practice bots and drones, plus static target plates.
- Local training score, hit feedback, stamina and charge display.
- Fullscreen/windowed toggle and exit-to-lobby flow.
- Environment collision around trees and buildings with wall-sliding movement.
- Responsive renderer resizing and tuned mobile pixel ratio.
- NOVARA artwork stored in `public/assets`.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Create a production web build:

```bash
npm run build
npm run preview
```

## Important limitations

This is not a finished Free Fire-style game and is not ready for Play Store release. The current arena is a local training prototype. It does not include real online multiplayer, matchmaking, human opponents, cloud accounts, friend/party services, server-authoritative gameplay, production anti-cheat, voice chat, persistent player profiles, or a secure economy. Displayed currency and progression are not connected to payments or a backend. The operator is a procedural placeholder, not a fully rigged production character. The practice bots are local target dummies, not networked AI opponents.

An Android APK/AAB has not been produced or device-tested. Before release, the project needs gameplay engineering, backend services, security review, performance optimization, Android packaging, and testing on real devices.

## Suggested next development stages

1. Replace the placeholder operator with an original rigged character and proper animations.
2. Add an original, larger playable map with landmark areas and optimized scenery.
3. Build a safe local inventory and progression prototype.
4. Design backend architecture for accounts, parties, matchmaking and server-authoritative sessions.
5. Optimize graphics and memory for target Android devices.
6. Package and test Android builds before any store submission.

Do not use this prototype for production accounts, real-money purchases, or live competitive play.


## Version 1.3.7 update
- Replaced misleading live-player/elimination counters with training-session status.
- Added pointer capture to the mobile jump, crouch, pulse, and aim controls so a touch remains tracked if the finger moves outside the button.
- Reset held controls when the page loses focus or becomes hidden.
- Updated the displayed build version.

This remains an offline training prototype. It is not a live multiplayer battle royale and has not been verified as a production Android build.


## Version 1.3.7 update
- Camera height now lowers while crouching for a more natural third-person view.
- Camera field of view widens slightly while sprinting and narrows while aiming.
- Build label updated to 1.3.7.


## Version 1.3.8
- Improved coordinated operator upper-body animation while moving and sprinting.
- Added subtle torso lean during sprinting and crouch movement.
- Improved shoulder follow-through so the operator pose reads more clearly during movement.
- This remains an offline training prototype; online multiplayer and production services are not included.


## Version 1.3.9 update
- Added a live eight-direction compass heading to the training HUD.
- Fullscreen state now stays synchronized when the player exits fullscreen using the browser or device controls.
- This remains an offline training prototype; online multiplayer, accounts, matchmaking, and production services are not included.


## Version 1.4.0 — environment pass
- Added six original Indian-inspired village homes with plaster walls, pitched roofs and shaded verandas.
- Added a raised water-tank landmark to improve map readability and environmental variety.
- Village structures are included in camera obstruction and player collision checks.
- This remains a local training prototype; online multiplayer, production backend and store packaging are not included.
- Build status: not verified in this environment because dependencies are not installed.


## Version 1.4.1 — operator detail pass
- Added layered chest harness details, belt buckle and utility pouches.
- Added forearm guards and gloves attached to the arm meshes.
- Added knee armor plates with NOVARA-blue accent marks.
- Added a neck transition to improve the operator silhouette.
- Existing movement, crouch, jump and aiming animation logic is retained.
- Build and device testing status must be confirmed separately before release.


## Version 1.4.2 — lobby clarity and release-status pass
- Updated lobby actions to say START TRAINING / PLAY TRAINING so they do not imply online matchmaking is already available.
- Updated the lobby description and footer build label to match the actual offline training prototype.
- Starting a session now reports the selected mode as a local training prototype.
- Dependency installation and production build were not completed in this environment; this ZIP is source-only and still requires `npm install` and `npm run build` before release.


## Version 1.4.4 — local inventory prototype
- Added an Inventory screen with owned cosmetic loadout entries.
- Added demo Gold cosmetic unlocks in the Supply Store and equip selection.
- Unlocks are session-local only; no account, cloud sync, payments or real-money economy is connected.
- Production build and Android device testing remain unverified because dependency installation did not complete in this environment.


## Version 1.4.4 update
- Local demo Gold balance, unlocked cosmetics, and equipped outfit persist between visits on the same browser/device using local storage.
- This is local-device persistence only; no online account or multiplayer backend is included.


## Version 1.4.6 — offline project validation
- Added `npm run check:offline`, a dependency-free Node.js check for required project files, package metadata, declared dependencies, and referenced local assets.
- Updated the project and lobby build labels to 1.4.6.
- This check is not a production build. `npm install` and `npm run build` are still required before release.
- In the current build environment, `npm install` was retried and failed with `EAI_AGAIN` while resolving `registry.npmjs.org`; production build and Android packaging remain unverified.


## Version 1.4.7 — mobile lifecycle and build-label fix
- The 3D animation loop now pauses when the page is hidden and resumes when it becomes visible, reducing unnecessary background rendering on phones.
- Clears held controls when visibility changes so movement/action inputs do not remain stuck after returning to the game.
- Updated package and in-game build labels to 1.4.7.
- Offline project validation passes. Production build remains unverified because npm registry DNS resolution currently fails (`EAI_AGAIN`).


## Version 1.4.8 update
- Reset the reload input and reload UI state when focus is lost or the page is backgrounded, preventing a stuck reload state after returning to the game.
- Updated the displayed/package version to 1.4.8.


## Version 1.4.9 — animation lifecycle guard

- Added a guarded Three.js animation loop so visibility changes cannot start duplicate render loops.
- The render loop now stops cleanly while the page is hidden and resumes only once when visible.
- Cleanup marks the scene as disposed before cancelling the animation frame.
- Offline project validation passed; dependency installation and production build remain unverified because the npm registry is unreachable in this environment.


## Version 1.5.1 — transient effect cleanup

- Tracked short-lived hit-flash and target-emissive timers.
- Cleared pending timers when the 3D scene unmounts, preventing delayed callbacks from touching disposed scene objects.
- This is a source-level lifecycle fix; a production build still requires installed npm dependencies.


## v1.5.1 validation update

The offline project checker now also verifies key mobile game lifecycle safeguards: hidden-tab animation pause/resume, animation-frame cancellation, disposed-scene guards, and transient timer cleanup. This is a static source check; it does not replace dependency installation or a production build.

## 2026-12-23 verification update

- Reopened the existing `NOVARA-BATTLE-INDIA-1.5.1.zip` source and reran `npm run check:offline`; all required-file, asset-reference, dependency-metadata, and six mobile lifecycle checks passed.
- Retried `npm install --no-audit --no-fund` in the build environment. npm could not resolve `registry.npmjs.org` (`EAI_AGAIN`) and the retry timed out; `npm ping` also timed out.
- No `node_modules` directory was available, so `npm run build` could not be run. No APK/AAB was generated or device-tested.
- This archive is an updated source-and-verification handoff, not a claim of a completed production or Android build. Retry dependency installation when npm registry DNS/network access is restored.

## Online multiplayer direction (planned, not implemented)

The intended product direction is an original online battle-royale game, targeting up to 50 players only after staged server load testing. The current v1.5.1 project remains an offline training prototype. See [`docs/ONLINE_MULTIPLAYER_PLAN.md`](docs/ONLINE_MULTIPLAYER_PLAN.md) for the implementation phases and release gates. No online multiplayer or Android APK is included in this source archive yet.
