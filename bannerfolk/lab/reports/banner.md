# One raise a fight

23 December. A change to the rules here; `?oneRaise=off` plays without it. It fixes the first of two problems, and the second is still open. Ryan agreed with both problems: the banner was "basically activate as soon as you can", and an easy win was often followed by a sudden wipeout. Bots on Auto throughout. No person has played it yet.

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

## Whole games

60 starts, first 20 fields:

| | Before | One raise | Change [95%, by start] |
|---|---:|---:|---:|
| Mean fields | 16.2 | 17.3 | +1.1 [-0.3, +2.4] |
| Clear 5 / 10 / 20 | 93 / 87 / 52% | 100 / 93 / 57% | |
| First tries won | 73% | 74% | +1 [-3, +5] |
| Easy wins (85% or more standing) | 21% | 25% | +4 [0, +8] |
| Next field lost after an easy win | 20% | 16% | -4 [-11, +3] |

So it does nothing clear for the sudden wipeouts.

## Sudden wipeouts: two things tried and dropped

Who meets whom decides a field, and prices do not show it ([closer.md](closer.md)). Three trial fights by the company as it stands, out of sight and before the cards, do show it. Two uses of that were built and are not in the game:

- **Evening out the enemy**: a few more after a walk, a few fewer after a rout. Over 28 starts, losses right after an easy win stayed where they were (13% against 11% without), walkovers were as common, and far more games cleared field 20 (86 to 89% against 61%). One fighter more or less tips a whole battle.
- **Saying so on the scout line**: Likely win, Close fight or Dangerous field. It was accurate. On 160 fresh hands any card won 94, 58 and 31%, and in 60 games 35 of 39 losses after an easy win came with a warning. Ryan: it is "simply saying 'when the game is hard, we give them the answer'". The numbers agree: on a dangerous field the counter won 65% and skipping it 14%, on a likely win 97 and 90%, so the word settles the choice instead of making one. It is in the history of pull request 9 (commit f6cd6b4) if the lab wants the trial again.

What is missing is not information. The player never chose the bad matchup.

## Reproduce

```sh
node tests/one-raise.js
node tests/one-raise.cjs            # needs Playwright
# ONERAISE=off is the game before, in any of the lab's bots
ONERAISE=off node lab/picks-study.js 128000 1 judge on 20 noreplay
```
