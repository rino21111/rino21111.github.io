# Bannerfolk

**Live since 22 December**, at Ryan's request. The game is the `bannerfolk/` folder of a shared website repository, and GitHub Pages serves its `main` branch, so **a push to `main` publishes**. Ask Ryan before pushing there, and leave the homepage alone. Games saved on the site before that day are kept in the browser under `bannerfolk.march.banners.1`; Continue does not show them, but `?discovery=off` still reads that key.

## The page opens on a main menu (22 December)

Ryan's decision: the game is just **Bannerfolk**. "The March" is not a name anyone sees any more, and the old front page is the **Sandbox**, one of the menu's doors. The code, flags, files and saves still say `march`; do not rename the save keys.

- **The menu is a title scene** (`js/home-scene.js`, redrawn after Ryan called the first one mediocre). It is one small canvas of game pixels, painted in layers: sky, mountains, your hill and windmill, the enemy's hill, the crest. The saved game decides the picture: its land gives the season and light (four palettes in `lands`), its fighters and banner stand on the crest, and the boss of its chapter looms over the far hill. With no game it shows a stock company (`cast` in `js/home.js`). The first choice is stitched on a cloth in the banner's colours, the rest is lettering. Tap a fighter and it strikes. With reduced motion on, the scene is a still. The buttons are real buttons over the canvas (`FO.homeScene.layout` says where), and the battlefield is not drawn while the menu is open.
- `js/home.js`, `css/home.css`: Continue (field and company), New game, Sandbox, Field Guide, Settings (sound, volume, health bars, Unlock everything, keyboard hints). `?home=off` opens the sandbox, as before.
- **The plain address now plays the current rules** (`answers`, below) and their save, `bannerfolk.march.answers.1`. `?answers=off` is the game without them, with its own older save. `?tradeoffs=on`, `?specialize=on` and `?marchBuilds=on` keep theirs.
- **The Field Guide shows everyone there is** (Ryan: "represent all the non yet seen / unlocked units too. That'll really communicate the scale of the game!"). The Fighters page is every family as a small tree (`families()` in `js/discovery-ui.js`): fighters you have met in colour, the rest as shadows. A tap on a shadow says how to meet it and never its name. Locked banners and feats are shadows too. The total is every fighter in the sandbox: 413. `FO.discoveryFields.fighters()` reads the pools the armies are drawn from plus the feats' fighters, so it cannot drift from the game. Six late forms first fit an army past field 40. `node tests/field-guide.js` checks all of this.
- **The sandbox holds only who you have met or won** (Ryan: "units are only in the sandbox after you play them in the main game … extra cool if you can unlock them another way"). 57 fighters are in no army: the Friends, the Maths, the oddballs, and the bearer, cerberus, crypt, grub and siren families. Each has a feat in `js/discovery-feats.js`, done in the game and themed to the fighter (Bryan: give up on field 1). A family comes all at once. Bots that do not try earn about a third of the feats in a game (`tests/discovery-feats.js` earns and narrowly misses each one). Prizes are kept out of `known`, which decides armies, hires and banners: routes are unchanged. `?secrets=off` is the game before.
- **The sandbox shows a family as one card** (Ryan: "the flat presentation is hard to follow"). The tabs are People, Beasts, Myths, Maths and Friends, each once you have someone in it. The corner counts the other forms you have and opens the family's tree, where a form you have not met is a shadow; a tap on it opens the Field Guide there. A family whose base you have not met shows a form you have. `kindsOf` in `js/ui.js`, `node tests/discovery-sandbox.cjs`.
- **Ryan is a quant developer** (22 December, his pick; the coffee is gone, the board games stay). `shipsBots` in `js/mechanics.js` deploys `tradebot`s; a bad release or a flash crash turns them into `tradebot_bad` on a side of their own (`rogue`) until they are rolled back. His numbers are on his line in `js/content/units.js`, set so four of him are worth about what four were before. `node tests/trading-bots.js`.
- **Settings › Unlock everything** is the cheat (`cheat` in the journal): the whole sandbox, no discoveries. It starts off for everyone. The old `full` switched itself on for anyone who had used the sandbox before; it is only read with `?secrets=off`. The switch is no longer in the Field Guide, unless there is no main menu.
- The address follows you (`?march=1`, `?sandbox=1`), so a reload lands where you were. Both work as links, and `?blank=1` and `?scene=` go straight to the sandbox.
- A sandbox battle pauses while you are in the menu. Starting or continuing a game puts it back to how it was set up.
- `node tests/home.js` checks what each address opens and that the old name stays off the screen. The Playwright tests (`tests/*.cjs`) had `home=off` (and `answers=off` where they test the older rules) added to their addresses, but **have not been run**: Playwright is not installed here.

## One raise a fight, and a word on the field ahead (23 December)

Ryan: the banner is "basically activate as soon as you can", and "easy win + sudden wipeout is an issue". [What was tried and measured](lab/reports/banner.md).

- **The company's banner has one raise a fight**, and it also saves every fighter in reach at half health or less (`save` in `js/standards.js`). Raise it early for the call or hold it for the wounded. The button counts who it would save and never says when: that is the player's to judge. If the leader falls first, it raises itself. Sandbox bearers keep the ten-second banner. `?oneRaise=off`.
- **The scout line says Likely win, Close fight or Dangerous field** before the cards (`js/march-forecast.js`). The company fights the next field three times out of sight, in a worker (`js/march-forecast-worker.js`), while the fight before is going on. It is one word for the whole hand, and the odds that sat on each medal card are gone. `?forecast=off`.
- The worker loads the game's rules by the list in `march-forecast.js`. **A new rules file has to be added there too**; `tests/march-forecast.js` fails if the lab loads one the worker does not. It needs `http`, so there is no word on a page opened from disk.
- Resizing the enemy by the same trial was tried and dropped: it made the game easier and did not stop the wipeouts.
- `node tests/one-raise.js`, `node tests/march-forecast.js`, `node tests/one-raise.cjs`.

## Raising the banner lands like a blow (22 December)

The banner was worth using and easy to miss: a small button that said Ready. `js/fine/banner-moment.js` and `css/banner-moment.css` change how it looks and sounds, and **nothing about the battle** (`js/standards.js` is untouched). `?bannerMoment=off` is the old version.

- **Ryan called the first try "too corny"**: a giant flag overhead, the order shouted in big letters, light rays, a fanfare. Do not bring those back. The moment comes from the fighters and the ground.
- **The button** says what the call would reach ("4 to charge") and, with `?oneRaise=off`, fills with the cloth's colour when the time is right, by much the same signs the company uses on Auto (the Storm also waits for some charge). On fields 1 to 3 the hint line says how, until the first raise of a fight.
- **The raise**: the page stops for a beat (about a third of a second in all), the bearer's own flag swings up larger, and a wave crosses the ground and lights each fighter it reaches. One low drum. On Auto it is fainter and nothing slows. Reduced motion skips the slowing, wave and camera push.
- **Afterwards** the button says what it won: damage blocked, foes felled, health given back.
- `node tests/banner-moment.cjs` raises all seven at the same step in both versions and checks every fighter ends in the same place with the same health. The older experiments (`marchCommander`, `marchRally`) keep their own button.

## Health bars in the game (22 December)

Ryan's decision: on by default, and **Settings is the only place to turn them off**, so there is no button or key for them in a fight. `fine.gameBars` in `js/fine/motion.js` holds the choice, kept under `bannerfolk.healthBars`. Bars sit only over fighters who are hurt. The sandbox keeps its Health button and H key (`fine.bars`), which starts off. Small damage numbers in big fights follow `fine.bars` alone, so the game's bars do not bring them back. `node tests/health-bars.cjs`.

## Three banners to choose from (22 December)

Ryan's decision: a new game deals three of the banners you have unlocked, not all of them, with one redraw a game. `dealt` in `js/march-standards.js`; `?bannerDeal=off` shows them all, as do the older rules.

- Every deal has a steady banner (Oak, Phoenix, Lantern) and a fierce one (Horn, Wolf, Raven, Storm). The game's seed decides it, so a reload changes nothing.
- The redraw brings in every banner it can that was not in the first three. With all seven unlocked, none repeat. It is saved as `redrawn` and drops the banner already chosen, so the first three cannot be gone back to.
- With three banners or fewer unlocked there is nothing to redraw, and a new player still starts with Oak and Horn. The Field Guide has the full set.
- `node tests/banner-deal.cjs`.

## A lost stylesheet is asked for again (22 December)

Ryan opened the banner screen just after a publish and found it in pieces: `css/march-standards.css` had not reached the browser. The file and its stamp were right, and blocking that one sheet gives the same picture. Why it was lost is not known. A small script at the top of `index.html` now asks again for any stylesheet that fails, up to six times over about 12 seconds. `node tests/lost-styles.cjs` loses sheets on purpose. Scripts are not retried.

## Since the checkpoint: answers (21 and 22 December)

`?march=1&answers=on` ([launcher](lab/pages/answers.html)) builds on the prototype below. Each field marks its biggest group, and a card that answers it leads a manoeuvre: a recruit for that fight, a promotion for longer: one covers the mark to field 10, two to field 30, a final form for good. Skip the answer and win anyway, and the fighter you took earns a medal (+10% for good, three at most); the card says whether that is Even, Risky or a Long shot. A bot that judges by that word goes 3.6 fields farther than one that always takes the answer and 2.3 farther than one that always skips (256 fresh starts, first 35 fields). The tougher marks are for the late fields: on 11 to 25, hands with a real choice went from 28 to 71%. **Closer fights** (22 December, `js/march-closer.js`, `?closer=off`, [report](lab/reports/closer.md)) answered [the review](lab/reports/review.md): armies are 15 to 25% bigger, a chapter gives three Regroups instead of one, and a retried enemy comes back about 15% thinner. Hands where the card changes nothing went from 55 to 29%, and games are as long as before. Saves hold `regroup` as a count and `tried` for the losses on this field. **Cards fit a phone** (22 December): under the stats a card has one line, the counter or the medal, plus a partner who joins in (`keyLine` in `js/march.js`). A counter for later fields and a partner still to train show there only if the line is free. Details has everything, a row each. `node tests/march-cards.cjs` plays to a few hands and checks that all of it fits. **Next:** an ending. No report records a person playing any of this. Rules, numbers and limits are in [the report](lab/reports/answers.md).

## Play the saved prototype

Open [the local launcher](lab/pages/tradeoffs.html) from a checkout, or serve this folder with `python3 -m http.server 8000` and visit [that version](http://localhost:8000/index.html?march=1&tradeoffs=on). The game has no build step. The plain URL now plays the later rules above. The prototype uses separate March and discovery saves.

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
