# Kitchen Garden: notes for Claude

A calm 3D kitchen-garden browser game. Live at https://ankitvaibs.github.io/Kitchen/ (GitHub Pages, branch `main`, deploys on every push). This repository is **public**: never put secrets, keys, emails or personal details in any file.

## Standing rules from the owner (follow these every session)

1. **No money without approval.** Before anything that can cost money, say what it is and the estimated cost, then wait for a clear yes. This includes AI image or video generation (Higgsfield), paid search or scraping (Firecrawl), paid APIs or connectors, domains, hosting, app-store fees, buying credits or plans, and starting extra agents. Free by default: code, local tests, git pushes, GitHub Pages. If a tool says it is out of credits, stop and ask.
2. **Always talk to the owner in English**, even when they write Hindi or Hinglish. The owner is non-technical: explain simply, avoid jargon, say what you did and why.
3. **Hold features until asked.** Do not ship a feature the owner has said to hold (for example, the real-location temperature idea is on hold). Keep unfinished work on a branch, not on `main`.
4. **Commit and push finished, tested work.** Show screenshots or results. Do not open pull requests unless asked.
5. **Careful claims.** Say the game "practises recall", not "improves memory", until there is evidence. Check GitHub Pages terms before adding ads or payments.
6. **Privacy first.** Play counts stay on the device. Nothing is sent anywhere unless `ANALYTICS_URL` is set and the player opts in.

## Design principles

- Calm and relaxing: a few minutes a day. Never block progress behind recall, never end the game on a failure.
- Teach, then practise, then recall. Hints are always reachable (a small-cost peek, and the Guide stays open).
- Free core game for everyone. The learning layer is the part that could be offered to schools, nurseries and seed brands.

## How it is built

- `index.html`: the whole game (HTML, CSS and an inline JavaScript IIFE). `garden3d.js`: the Three.js scene (`window.Garden3D`). `vendor/`: Three.js r149 and its licence. `assets/*.webp`: AI-made textures, loaded only over http(s).
- Garden is 6 x 6 = 36 plots. One game day is 90 real seconds. Saves go to localStorage key `kitchen-garden-v2` (always repaired by `sanitize()`; old saves must keep loading).
- Levels come from the `LEVELS` table. Level 2 has a gentle cow, Level 3 adds two varieties per crop, and Level 4 hides hints in Classic mode. Modes are Relaxed, Classic and Challenge.
- The catalogue has 14 plants in three groups (kitchen garden, herbs, flowers), each with two varieties. Each new game picks 5 to 8 of them (at least one per group) and keeps them in `S.crops`; older saves use the original five. `?set=classic` forces the original five (tests use it), `?set=a,b,c,d,e` forces a set.
- Weeds grow about 5 cm a night; one that passes 20 cm costs 1 point, once (kept small on purpose). Weeds wait while the player is away.
- Learning features (so winning and learning pull the same way): harvest points depend on care quality (Good +15, Great +20, Perfect +25, from a per-plant `care` record kept each night); a "what went wrong" card explains every death; a garden quiz every 3 days uses spaced review (Leitner boxes in `S.quiz`) and gives each plant a Seedling, Gardener or Expert level. `?cards=0` switches the quiz and failure cards off (tests use it).
- Garden Planner (Phase 1 of the roadmap): `planner.html` plus `care-data.js` (care profiles in plain English for 14 plants, with Hindi names, pests and feed by growth stage). It is a plain-rules care engine for real gardens, with no AI and no backend: plants and history stay in localStorage key `kitchen-planner-v1`. Weather comes from the free Open-Meteo API (only the chosen city's coordinates are sent; attribution is shown). Open-Meteo's free tier is for non-commercial use: check its terms and get a plan before charging users. `?today=YYYY-MM-DD` fixes the date for tests.
- Less text, more pictures: the plant card is icon meters, small chips and one short row per need; knowledge lives in a separate "Did you know?" card (a surprising fact about the selected plant, with "Know more" for a visual summary) and in picture-tile guides. A "Start again" card restarts the game. No action is the home tool: any other tool returns to it after 5 seconds unused.
- The plant screen: selecting a plant shows a slim status bar (name and three rings: health, water, growth) instead of a big card; tap it for details. A bubble floats above the plant with its top need: tap it to do it (it uses the tool once and returns to No action). The matching toolbar button glows while hints are on. The quiz has its own tab (with a red dot when one is ready) and never pops up unless the player switches that on. The old Guide tab is now Help.
- Simple early levels: Level 1 has only No action, Water, Harvest and seeds (no weeds, no soil pH, the weather is always mild, no sky button). Level 2 adds Weed, Compost, weeds and the sky. Level 3 adds soil pH, Lime, Sulphur and varieties. The rules live in `FEAT_LEVEL`, `TOOL_LEVEL` and `has()`; `phDist` and `skyDist` return 0 before their level. Quiz questions follow the same levels.
- Rain: the day's rain (from the sky slider, Level 2 and up) falls gradually over the day and is counted in `S.rainDone`; the night only adds what has not fallen yet. While rain will cover a plant's thirst, its water need reads "Rain is watering it" (no Thirsty bubble, no glowing Water button, no thirsty icon).
- Planner trial-readiness: `planner.html` is picture-first (task cards with a big icon, plant count and plant badges; reasons sit behind a small info button; short weather chips). Pictures come from `planner-art.js` (`window.ART`: icons, task styles, 14 plant badges). It is an installable offline app: `manifest.webmanifest`, `sw.js` (caches only the planner files; the weather and the game are never cached), PNG and SVG icons in `icons/` (rendered from `icons/icon.svg` with Chromium). A private usage report (Settings, "Help us improve") counts visits, active days, tasks done, snoozes, plants added and notes logged inside `S.stats`; it has no names and nothing is sent anywhere (an optional `FEEDBACK_URL` constant is empty). The trial plan, Hindi and English invitations and the care-review sheet are in `trial/` (`TRIAL_KIT.md`, `CARE_REVIEW.md`, which is generated from `care-data.js`: regenerate it after changing the care data). Keep the `.grp[data-type]`, `input[data-pid]`, `[data-act]` hooks: the tests use them. Bump `CACHE` in `sw.js` when the planner files change in a way that must reach installed copies.
- Test flags in the URL: `?intro=0` (skip tour), `?set=classic` (original five plants), `?cards=0` (no quiz, failure or automatic fact cards), `?tool=water&idle=0` (start on Water, no automatic return), `?detail=1` (keep the status bar's details open), `?features=all` (every tool and rule from Level 1; the older tests rely on it).
- New plants use drawn leaves. Only the original five have AI-made photo leaves (`assets/leaf-*.webp`); making more costs credits, so ask first.
- Test hooks live on `window.__garden`.

## Testing

- There is no build step. Serve the folder with `python3 -m http.server <port>` and drive it with Playwright and headless Chromium (software GL flags: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`).
- Set up test saves with Playwright `storageState`, not by writing to localStorage and reloading (the page re-saves on `pagehide`). Fixtures must include `layout:'g6'`.
- `?intro=0` skips the first-time tour.
- The read-aloud test is timing-sensitive on a slow renderer; rerun it alone before treating a failure as a bug.
- Real phones, real GPUs, real speech voices and iPhone share/speech are not covered by automated tests.
