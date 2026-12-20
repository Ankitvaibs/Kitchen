# Kitchen Garden: Project Plan

A calm browser game where you keep a kitchen garden alive with a few minutes of care a day.
Free to build, free to host (GitHub Pages). Target players: gardening enthusiasts.

## 1. Who is needed

The project is small. It does not need a hired team.

| Role | Who | Cost | What they do |
|---|---|---|---|
| Product owner | You | Free | Decide what the game is. Approve every milestone. |
| Developer, project manager, tester | Claude (in Claude Code) | Your existing Claude usage | Builds, tests, tracks the plan, reports progress in plain words. |
| Gardening advisor | A friend or family member who gardens | Free | Checks that plants, seasons and care feel real. About 1 hour per milestone. |
| Playtesters (5 people) | Friends, a gardening group | Free | Play for 10 minutes and say what felt confusing or boring. |
| Illustrator (optional) | Freelancer | Roughly 5,000 to 25,000 INR for a plant set (rough guess, check quotes) | Only if you want hand-drawn art. The current art is simple drawn shapes. |

**Headcount:** 1 (you) + Claude. At most 3 if you add an illustrator and one advisor.

A human project manager is not needed at this size. Claude acts as the PM: it keeps this plan current, says what is done and what is next, and flags risks. You make the decisions.
Claude cannot hire people. If you want an illustrator, you would find and pay one yourself.

## 2. Milestones and estimates

Estimates are in work sessions (one session is about 1 to 2 hours of building together). Calendar time depends on how often you reply.

| # | Milestone | What is in it | Estimate | Status |
|---|---|---|---|---|
| M0 | Setup | Make the repo Public, turn on GitHub Pages, get a playable link | 15 min (your steps) | Waiting on you |
| M1 | Playable core | 12 plots, 5 plants, water / weed / compost / harvest, save, sky slider, mobile layout | 1 session | Built, not yet committed |
| M2 | Polish and onboarding | First-time tutorial, small sounds (optional, off by default), night animation, accessibility check | 1 to 2 sessions | Not started |
| M3 | Depth for enthusiasts | 15 to 20 crops, seasons that matter, pests, soil and compost, recipes for your harvest, bigger beds | 3 to 4 sessions | Not started |
| M4 | Playtest and balance | 5 players, fix confusing parts, tune difficulty so it stays calm | 1 session + about 1 week of waiting for feedback | Not started |
| M5 | Launch | README, screenshots, share link, optional Hindi / English toggle | 1 session | Not started |

**Total:** about 7 to 9 sessions of building. Money: 0 INR, unless you hire an illustrator.

## 3. What is missing (decisions needed from you)

1. **How a day passes.** Today: you press "Rest for the night". Alternative: real calendar days, so you check in once a day and the garden keeps growing while you are away.
2. **Repository visibility.** `Kitchen` is Private. Public is needed for free GitHub Pages.
3. **Game name.** "Kitchen Garden" is a working title.
4. **Language.** English only, or Hindi and English? I recommend adding a toggle in M5.
5. **Which crops.** Do you want Indian kitchen-garden crops (tomato, chilli, coriander, palak, methi, lauki, tulsi) rather than general ones?
6. **Art.** Keep the simple drawn style, or get an illustrator for M3?
7. **Licence.** Open source (for example MIT) or all rights reserved?
8. **Sharing.** Who plays first, and where do you share the link?

## 4. Risks

| Risk | What helps |
|---|---|
| Scope grows ("just one more crop") | Every new idea goes on a list. Only the current milestone gets built. |
| Game becomes stressful, not calm | Playtest in M4. Plants never die suddenly. |
| Unrealistic gardening | The gardening advisor reviews each milestone. |
| Data lost (saves live on the device only) | Say so clearly in the game. Add export / import of a save later if players ask. |
| GitHub access problems | Already hit once. The new session for this repo is working now. |

## 5. Definition of done for v1

- Opens from a public link on phone and laptop.
- A new player understands what to do within 2 minutes.
- 5 playtesters finish a week of in-game days without getting stuck.
- Costs nothing to run.
