# One raise a fight, and a word on the field ahead

23 December. Two changes to the rules here; `?oneRaise=off` and `?forecast=off` play without them. Ryan agreed with both problems: the banner was "basically activate as soon as you can", and an easy win was often followed by a sudden wipeout. Bots on Auto throughout. No person has played it yet.

## The banner: when to raise it did not matter

101 battles from bot games on the rules before, each replayed on two sets of dice, raising at a fixed moment:

| | Fights won |
|---|---:|
| Never | 70% |
| At once | 79% |
| Best single delay | 83% |
| Other delays | 74 to 79% |

With a raise every ten seconds, waiting only costs you a raise.

**The rule now** (`once`, `small`, `save` in `js/standards.js`): the company's banner has **one raise a fight**. It does what it did, and it also saves every fighter in reach at half health or less: 60% of their health back and 70% less damage for 4 seconds. If the leader falls with it unspent, it raises itself. Sandbox bearers keep the ten-second banner.

| 46 fights on eight dice, final numbers | Fights won |
|---|---:|
| At once | 70% |
| When the first fighter is badly hurt | 76% |
| When most of those in reach are | 75% |

Which of the last two is better changes from fight to fight, by far more than the dice explain (a spread of about 19 points). So there is something to judge. "Raise at the first hurt" is still a decent habit, and it is what Auto does.

Raising once with no saving was tried first. Timing still did not matter.

## Sudden wipeouts: evening out the enemy did not work

Who meets whom decides a field, and prices do not show it ([closer.md](closer.md)). So the company now fights each new field three times out of sight, in a worker, while the player is still in the fight before.

First that trial **resized** the enemy: a few more after a walk, a few fewer after a rout. Over 28 starts, losses right after an easy win stayed where they were (13% against 11% without), walkovers were as common, and far more games cleared field 20 (86 to 89% against 61%). One fighter more or less tips a whole battle. It is not in the game.

## What the trial is good for: a warning

`js/march-forecast.js`. The scout line says one word about the field before the cards: **Likely win**, **Close fight** or **Dangerous field**. It never sees the cards, so it says how worried to be and not what to pick. It replaces the odds by points that sat on each medal card.

60 starts, first 20 fields, 955 first tries:

| | Fields | Won | Losses right after an easy win |
|---|---:|---:|---:|
| Likely win | 320 | 92% | 4 of 143 |
| Close fight | 328 | 77% | 9 of 104 |
| Dangerous field | 307 | 51% | 26 of 76 |

So 35 of the 39 losses that followed an easy win came with a warning, and 26 with the strongest one. (An easy win leaves 85% or more of the company standing.) The cut-off for Dangerous was moved from -0.1 to -0.4 on these same games.

Then 28 starts not used for any of this, 160 hands from the first 20 fields, every card on four sets of dice. It holds up, and it says when skipping the counter for a medal is a fair bet:

| | Any card wins | The counter wins | Skipping it wins |
|---|---:|---:|---:|
| Likely win | 94% | 97% | 90% |
| Close fight | 58% | 84% | 46% |
| Dangerous field | 31% | 65% | 14% |

The last two columns are the 105 hands with a counter and another card. Given one skipped counter that won and one that lost, the forecast tells which was which 87% of the time, and the old odds by points 74%.

## Whole games

The same 60 starts, first 20 fields. The bot answers the mark unless the word is Likely win.

| | Before | Now | Change [95%, by start] |
|---|---:|---:|---:|
| Mean fields | 16.2 | 16.4 | +0.2 [-1.1, +1.5] |
| Clear 5 / 10 / 20 | 93 / 87 / 52% | 98 / 88 / 47% | |
| First tries won | 73% | 74% | +1 [-4, +6] |
| Easy wins | 21% | 28% | +7 [+3, +12] |
| Next field lost after an easy win | 20% | 12% | -8 [-16, -1] |

## What is still open

- **The swing is still there.** There are more easy wins than before, not fewer, and about one such loss in every 25 fields (it was one in 20). What changed is that it is no longer a surprise.
- The word does not make a bot go farther. Whether it makes a person's choice better needs a person.
- `file://` pages may not start a worker, so there is no word there. The site is fine.

## Reproduce

```sh
node tests/one-raise.js; node tests/march-forecast.js
node tests/one-raise.cjs            # needs Playwright
# ONERAISE=off and FORECAST=off are the game before
node lab/picks-study.js 128000 28 judge on 20 thin=3 dice=4
```
