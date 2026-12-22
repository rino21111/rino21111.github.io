# The March · Make picks matter

[Play it](../pages/answers.html). Since 22 December these are the game's rules at the plain address; `?answers=off` plays without them. Own save and Field Guide. Includes the veteran partnerships.

## The problem

Every card of every hand was replayed from the same company, enemies, positions and dice. In 87% of hands every card won, and in 11% one card won and another lost. Where cards did differ, the scout line above the field was no guide: a card that answered it did better half the time.

## The rule

- The scout line marks the biggest group of the next field and rings it on the board: Rushers, Shooters, Heavies, Infantry, Flyers or Casters.
- A card that answers it is lit. That fighter leads a manoeuvre against the marked group: Brace, Cover, Sunder, Scatter, Snare or Disrupt.
- A recruit's answer lasts **this fight**. A promoted fighter keeps answering, at seven tenths strength. A company with one is covered (✓), and the pick is free.
- **Marks get tougher.** One promotion covers a mark to field 10, two to field 30, a final form for good. The card says which: "This fight", "Through field 10", "Through field 30", "For good". When a mark outgrows a veteran, the scout line shows who to train again.
- An unlit promotion shows the answer it would add, and says so when it is the one the boss ahead calls for.
- **Skipping pays.** With no veteran covering the mark, take another card, win anyway, and that fighter earns a **medal** ★: +10% health and power for good, three at most. The card says how the armies measure up with it in the company: **Even fight**, **Risky fight** or **Long shot**.
- **On screen the word is "counters"**, never "answer" (Ryan, 22 December: "I find that wording very confusing"). "Answer" stays in the code and in these notes.
- **Unlocks are not part of the choice.** Who the last battle unlocked shows while the company marches on, then as a count on the Field Guide button. It used to sit beside "Choose one" and read as something to choose.
- A lost field says what went unanswered and which card had it, beside the existing "Change last pick".
- Enemy points: x1.2 on fields 2 to 5, x1.35 on 6 to 20, sliding to x1.15 by field 30, x1.1 on bosses.

Code: `js/march-answers.js` (numbers in `tune`), `css/march-answers.css`, and hooks in `march.js`, `march-company.js`, `discovery-company.js`, `discovery-fields.js`, `march-intel.js`, `march-impact.js`, `march-regroup.js`.

## Confirmation: 96 starts not used for tuning, Auto, first 25 fields

| | Before | With answers |
|---|---:|---:|
| Hands where one card wins and another loses | 10.7% | 25.2% |
| ... when no promoted fighter covers the mark | | 34.6% |
| Uncovered hands: lit card wins / other card wins | | 92.8% / 71.0% |
| Where cards differ, the scout line points the right way | 51.2% | 84.6% |
| Hands where every card loses | 2.3% | 3.6% |
| First tries won | 94.1% | 92.0% |
| Clear 5 / 10 / 20 | 94 / 77 / 54% | 92 / 73 / 39% |

"Before" is the collector, "with answers" the bot that answers when uncovered and otherwise collects. The table's percentages come from the hands each bot met. All before and after rows are in `lab/results/picks/c*.jsonl`. An earlier confirmation at x1.2 throughout gave 20.7% decisive hands, fading to 15% after the first boss, so the later fields were raised and a second untouched set was used.

| With answers | Mean fields (cap 25) | Bot that answers when uncovered, lead [95%] | Farther / tied / shorter |
|---|---:|---:|---:|
| Answers when uncovered | 16.0 | | |
| Always takes the lit card | 16.3 | -0.29 [-1.48, +0.96] | 21 / 49 / 26 |
| Collects partnerships, ignores the mark | 15.0 | +1.06 [-0.72, +2.91] | 44 / 20 / 32 |
| Random | 11.0 | +5.08 [+3.00, +7.20] | 59 / 11 / 26 |

The tables above are from before medals and before tougher marks.

## Skipping the lit card (22 December)

The first version left always taking the lit card as good as judging when to skip it. The reason: a lit recruit is a body and the answer, any other card only a body. Even a bot allowed to see how the next fight ends with each card gained only half a field by skipping (+0.45, 64 starts). There was nothing to judge.

Two rewards were tried on the tuning starts. Harder-hitting partnerships did not help: judging stayed 2.9 fields behind always-lit. A medal did. With the medal off and everything else equal, the same judging bot was 0.6 behind, so the gain is the medal's.

**Check on 256 starts not used for tuning, Auto, first 25 fields.** The judging bot reads one word: it skips when a card says Even, otherwise it takes the lit card. The rule was fixed before the check.

| | Mean fields | Clear 5 / 10 / 20 | Judging leads by [95%] | Farther / tied / shorter |
|---|---:|---:|---:|---:|
| Judges by the word | 17.7 | 87 / 76 / 54% | | |
| Always takes the lit card | 15.0 | 91 / 68 / 35% | +2.71 [+1.39, +4.00] | 129 / 56 / 71 |
| Always skips when it can | 16.2 | 84 / 70 / 46% | +1.48 [+0.70, +2.31] | |

It skipped 61% of the time it could. After a loss, bots that know about answers use "Change last pick" to take the lit card, as a player can.

**Is the word honest?** Every card replayed, 96 of the same starts:

| | Another card wins | The lit card wins |
|---|---:|---:|
| Even | 81% | 97% |
| Risky | 68% | 93% |
| Long shot | 59% | 82% |

The word compares prices, training and medals. It does not know the match-up or the dice.

## Late fields (22 December)

Hands with an uncovered mark mattered as much late as early. There were just fewer and fewer of them: one promotion covered a mark for the rest of the March, so by field 25 a company covered almost everything.

**Same 96 fresh starts, the judging bot, every card replayed:**

| Fields | Hands with a lit card and another to weigh: before / now | One card wins, another loses: before / now | Every card loses: before / now |
|---|---:|---:|---:|
| 11-15 | 35 / 81% | 15 / 23% | 3 / 3% |
| 16-20 | 25 / 69% | 17 / 26% | 2 / 2% |
| 21-25 | 21 / 59% | 17 / 17% | 1 / 1% |
| 26-30 | 17 / 47% | 13 / 18% | 7 / 3% |
| 31-35 | 14 / 76% | 27 / 30% | 4 / 6% |

Over fields 11 to 25, hands with a choice went from 28 to 71%, and hands with a winner and a loser from 16 to 22% (change +2 to +11 points, resampled by run).

**256 fresh starts, first 35 fields.** The tougher marks and the enemy sizes were fixed before this check.

| | Mean fields | Clear 5 / 10 / 20 / 30 | Judging leads by [95%] |
|---|---:|---:|---:|
| Judges by the word | 22.4 | 88 / 77 / 55 / 46% | |
| Always takes the lit card | 19.9 | 93 / 79 / 41 / 32% | +2.57 [+0.75, +4.48] |
| Always skips when it can | 20.2 | 86 / 73 / 44 / 38% | +2.27 [+0.84, +3.68] |
| Judges, and spends free picks on cover | 22.1 | 89 / 77 / 52 / 45% | +0.32 [-0.59, +1.25] |

Training for cover is a fair way to play, not a required one. Difficulty to field 20 is where it was (55% of judging runs, 54% before).

Tried and dropped, on the tuning starts (`lab/results/picks/late-tuning/`): **two or three marks on big fields** gave more lit cards and an easier game, with fewer hands that split (7 to 18% on fields 11 to 25), because two veterans led at once. **A final form from field 21 or 26** hardly helped at the current enemy size (30% of hands on fields 21 to 30 split, against 27%), and from 21 cover all but vanished (4% of hands, from 29%), so training twice stopped paying. **Enemies at x1.35 to the end** made nearly every late card a Long shot; x1.15 after field 20 brought all three words back.

## Fields 21 to 25 (22 December, later)

The quiet stretch was made by the change above: enemy size dropped from x1.35 to x1.15 in one step at field 21, so the enemy went from 1.35 times the company's strength to 1.18 overnight and took ten fields to grow back. It now slides over ten fields (`tune.slide`).

| One card wins, another loses | Step | Slide | Change [95%, by run] |
|---|---:|---:|---:|
| Fields 21-25, 96 fresh starts | 20% | 25% | +0 to +10 points |
| Fields 21-25, with the 64 tuning starts | 21% | 28% | +3 to +12 points |
| Fields 26-30, 96 fresh starts | 14% | 19% | -1 to +10 points |

Fields 16 to 20 are at 22% on the same fresh starts, so 21 to 25 is level with its neighbours. 26 to 30 is now the lowest. It costs the judging bot 0.6 fields.

**256 fresh starts (98000 on), first 35 fields:** judging 22.2, always-lit 18.7 (+3.56 [+1.87, +5.23]), always-skip 19.9 (+2.34 [+1.13, +3.58]). Clear 5 / 10 / 20 / 30: 89 / 78 / 55 / 41%.

**Read [the review](review.md) before tuning any of this further.** On repeated dice, most of these hands are not decided by the pick at all.

## What this does not show

- Fields 26 to 30 are the quiet stretch. Veterans trained twice catch up with the marks.
- On fields 11 to 20, Even and Risky say much the same: another card wins 82% of the time on both, 70% on a Long shot. Past field 20 they separate again (95 / 85 / 59%).
- In about three late hands of four, every card still wins for a bot that plays well.
- "Skip on Even" is itself a simple rule. The bot does not weigh which fighter should wear the medal, or whether a boss is next. A person can.
- Bots on Auto. Nobody has played it.

## Reproduce

```sh
node tests/march-answers.js
lab/results/picks/go.sh skip-final 256 96000 answer,dare,judge on 25 noreplay second=999 third=999 far=1.35
python3 -I lab/picks-duel.py lab/results/picks/skip-final.jsonl
lab/results/picks/go.sh skip-hands 96 96000 answer,judge on 25 second=999 third=999 far=1.35
python3 -I lab/picks-report.py -v lab/results/picks/skip-hands.jsonl
lab/results/picks/go.sh cnew 96 92000 weigh,answer,collect,random on 25 medal=0   # the first version (also second=999 third=999 far=1.35)
lab/results/picks/go.sh late-final 256 97000 answer,dare,judge,train on 35 noreplay slide=1
lab/results/picks/go.sh late-hands 96 97000 judge on 35 slide=1
lab/results/picks/go.sh late-before 96 97000 judge on 35 second=999 third=999 far=1.35   # one promotion covers for good
python3 -I lab/picks-late.py lab/results/picks/late-before.jsonl lab/results/picks/late-hands.jsonl
lab/results/picks/go.sh ease-final 256 98000 answer,dare,judge on 35 noreplay                # the slide (late-*: add slide=1)
lab/results/picks/go.sh ease-hands 96 98000 judge on 35 look=16
lab/results/picks/go.sh ease-step 96 98000 judge on 35 look=16 slide=1
```

`go.sh` takes `key=value` for `tune` (`medal=.15`, `late=1.5`). The `skip-*` tuning files used bots and a switch that have since been removed (partnership strength, `skip-bond`; an earlier judging rule in the others). After editing `js/` or `css/`, run `python3 lab/stamp.py`.
