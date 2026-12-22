# Bannerfolk · The March

**Paused on `codex/bannerfolk-march-handoff`.** This is a prototype in the existing shared website repository. The game lives in `bannerfolk/`. Leave the homepage and production branch alone. No deployment is part of this checkpoint.

## Play the saved prototype

Open [the local launcher](lab/pages/tradeoffs.html) from a checkout, or serve this folder with `python3 -m http.server 8000` and visit [The March](http://localhost:8000/index.html?march=1&tradeoffs=on). The game has no build step. The plain URL keeps the experiment off. The prototype uses separate March and discovery saves.

- Keep the existing recruit and promotion slots. Where possible, let a second promotion compete with starting a different partnership. Cards show the resulting stats and name the partner or next training step.
- The 42 specialized branches use their ordinary promoted stats. The extra HP and power exchange and its card text are gone from play.
- The less trained partner determines reaction strength. Train both twice for veteran reactions. Counter-shot pins, Rescue shields, Sweep stuns and Pursuit heals. Veteran reactions can return after 1.25 seconds. Ordinary assists still need 2.5 seconds.
- Commander behavior, banner timing and the number of player decisions are unchanged by the stat removal.

The main code is in `js/march-specialize.js`, `js/march-company.js`, `js/march-opening-cues.js` and `js/march.js`. Keep new work behind the prototype flag. Preserve the short offers and limit scouting to the current battle and the boss.

## What the last study established

The [archived study](lab/reports/tradeoffs.md) and [side-by-side examples](output/tradeoffs/one-pick.png) describe the **earlier** rules. In 192 matched Auto starts with the stat exchange, committing to a build averaged 27.06 clears against 28.00 for taking any synergy. Commitment went farther 59 times, tied 44 and fell short 89. In the 64-start check without the exchange, commitment averaged 1.31 more clears with 27 farther, 17 tied and 20 shorter. Neither comparison tested when to pivot.

Historical run logs, simulated starting journals and stills are included. The prior MP4s remain in the original local workspace under `output/tradeoffs/`. No new pivot runs or videos were made at this stopping point.

## Resume here

**Does switching plans at the right time beat taking every available synergy over a whole March?**

1. In `lab/tradeoffs-study.js` give the drafter a remembered plan and a visible reason to change it. A candidate rule is to finish the current veteran pair when possible, switching when another offered pair can cover a repeated weakness before the known boss. Log the field, old and new plan, visible evidence and rejected card. Do not read future hands, seeds or outcomes. The older build study's `pivot` simply rescored each hand.
2. Compare against `collect`, staying committed, and finishing any pair. Keep the same base drafting and tie breaks where possible. Lock the rule before testing fresh seeds. Include new and returning journals and every starting company. Run through loss or the same 100-clear cap, including Regroup. Count runs that never switch.
3. Pair starting journal, company, captain, banner, upgrades, seeds and retry policy. Keep Auto on both sides. Repeat with the same scripted move to (620, 440) at 1 second and banner attempts at 4 and 14 seconds. Check actual commands for deaths or cooldowns. Run the fixed-opponent comparison separately because discovery and later offers can diverge.
4. Report paired clears and uncertainty, farther/tied/shorter counts, medians, boss milestones, and results capped at 50 as well as 100. Check whether a few long runs or one starter explain any gain. Replay one changed choice from an identical state to isolate the switch.
5. Show synchronized desktop side-by-sides for a pivot that helps and one that backfires. Include whole-March progress, the exact offer, the resulting reactions and both outcomes. Label any later differences in opponents. Keep decisions in the existing cards.

## Verify from the game directory

```sh
node tests/march-tradeoffs.js
node tests/tradeoffs-study.js
node tests/march-tradeoffs.cjs
python3 lab/tradeoffs-report.py
```

The browser check needs Playwright and Chrome. The Python report validates the previous data. For the current rules, pass **`noExchange`** explicitly to the study. Its historical `tradeoffs` treatment still reproduces the old modifiers. A small baseline smoke check is `node lab/tradeoffs-study.js 81000 1 auto noExchange plan,collect`.
