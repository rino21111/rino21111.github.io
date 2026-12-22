# Closer fights

22 December. Part of the game's rules here; `?closer=off` plays without them. Follows the main finding of [the review](review.md): most fights were won whichever card you took. Bots on Auto throughout. No person has played it yet.

## Why most cards won

`lab/gauge-study.js` makes each army tougher step by step until the company stops winning, which says how strong the army really was.

- The typical army could have been **36% bigger** and still lost.
- From one field to the next that figure swings by about 20% (reading error taken out). A company's own strength accounts for about 10%. The rest is who meets whom.
- Prices do not predict it. Knowing every enemy type explains about 5% of the swing, so re-pricing enemies would not even it out.
- A card that counters the mark is worth about 22%, less than the 36% going spare. So most hands had nothing to decide.

## The rules (`js/march-closer.js`, numbers in `tune`)

- **Bigger armies**, on top of the sizes in `march-answers.js`: x1.15 on fields 2 to 5, x1.25 on 6 to 10, x1.2 after that and on bosses. Field 1 is unchanged.
- **Three Regroups a chapter**, not one. The boss refills them. "Change last pick" is offered after every loss, with the same cards.
- **The enemy comes back thinner.** About 15% of the army stays away after each loss. The boss always comes, and the marked group stays the marked group.
- **The words moved.** Even is now up to 1.25 times your strength (was 1.1), Long shot from 1.5 (was 1.3).
- The feat Clean sweep asks for 10 first-try wins in a row (was 15).

## Check on starts not used for tuning

Every card on eight dice, 64 starts, first 25 fields:

| | Before | Closer | Change [95%, by run] |
|---|---:|---:|---:|
| Best card to worst card | 21 points | 34 points | +14 [+8, +18] |
| Hands where the card changes nothing | 55% | 29% | -26 [-34, -18] |
| Cards that win on all eight | 72% | 41% | |
| Fields 11-20: the card changes nothing | 43% | 15% | |

Whole games, 100 starts, first 30 fields:

| | Before | Closer |
|---|---:|---:|
| Mean fields | 22.0 | 22.9 (+0.9 [-1.2, +3.0]) |
| Clear 5 / 10 / 20 | 97 / 83 / 63% | 97 / 91 / 65% |
| First tries won | 93% | 75% |
| Second try, third try | 78% | 82%, 91% |
| Standing after a win | 76% | 68% |
| Wins with 85% or more standing | 41% | 30% |
| Length of a fight (median) | 21 s | 25 s |

Thinking still beats a habit. The bot that judges by the word leads always taking the lit card by 3.3 fields [+1.3, +5.3], always skipping it by 3.7 [+2.0, +5.4], and random picks by 6.9 [+4.5, +9.1].

**What the words are worth now** (same check, hands with a lit card and another): skipping the counter wins 74% of the time on Even, 51% on Risky, 28% on a Long shot. The lit card wins 97, 82 and 66%. Before, on the same starts, a skip won 90, 77 and 61%.

## What is still open

- Three wins in ten are still walkovers. The swing between fields does that, and prices cannot fix it. The one thing that would is trying a fight out before it is dealt.
- In the first chapter the judging bot picks no better than chance for the next fight: "Even" there still costs about 20 points against the lit card. It gets a medal for it, and 97% clear field 5.
- One first try in four is lost. That may feel like a lot. `tries`, `away` and the four sizes are the numbers to move.

## A mistake worth remembering

The lab's `thin=4` ("every fourth hand") once had the same name as a rule here, so retried enemies came back 60% smaller and bots seemed to go much farther. `lab/picks-study.js` now refuses a lab option that shares a name with a rule.

## Reproduce

```sh
node tests/march-closer.js
# arms: name, bots, key=value. CLOSER=off is the game before
printf 'f0 judge noreplay CLOSER=off\nf1a judge,random noreplay\nf1b answer,dare noreplay\n' | lab/results/picks/arms.sh 100 126000 30
printf 'k0 judge thin=4 dice=8 CLOSER=off\nk1 judge thin=4 dice=8\n' | lab/results/picks/arms.sh 64 126000 25
cd lab/results/picks/closer
python3 -I ../../../picks-runs.py f0.jsonl f1a.jsonl f1b.jsonl
python3 -I ../../../picks-dice.py k0.jsonl k1.jsonl
python3 -I ../../../picks-words.py k1.jsonl
python3 -I ../../../gauge-report.py a1.jsonl t1.jsonl c1.jsonl      # CLOSER=off node lab/gauge-study.js 110000 1 30 thin=2
```
