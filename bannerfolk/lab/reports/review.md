# The March · Are we heading the right way?

22 December. A critical review of the answers prototype (`?march=1&answers=on`) and of how it was tuned. **I built most of what is reviewed here**, so I went looking for ways it could be wrong and tested each one. Everything below is from bots on Auto unless it says otherwise.

**Verdict: right direction, wrong lever next.** Marks, lit cards and medals tripled what a pick is worth, and the reason is on the screen. But most fights are still won whichever card you take. Another card rule will not fix that. Closer fights will.

## Against your four goals

| Goal | Verdict | Evidence |
|---|---|---|
| Decisions matter | Better, not there | Best card to worst card: 18 points of win chance, was 6. In 56% of hands every card has the same chance, was 76%. |
| The reason is clear | Good on the board, crowded on the card | When a mark is open, the lit card wins 94% of the time and the others 75%. The first card of a new march carries 38 words. |
| Never a steamroll | **Missed** | 71% of cards win on all eight sets of dice. A typical win leaves 80% of the company standing. |
| Progress never stops | Good | A promotion is on offer in 82% of hands to field 35, and the company grows every win. But the March has no final boss: every march ends in a loss. |

## What holds up

- **The effect is real.** Win chance per card was measured on eight sets of dice, with the prototype off and on, from the same 96 starts. The gap between best and worst card rose by 12 points [+8, +14].
- **Reading beats autopilot.** On two separate sets of 256 fresh starts, judging by the risk word beat always taking the lit card (+2.6, +3.6 fields) and always skipping it (+2.3, +2.3).
- **Medals do not just reward the leader.** Marches that ended by field 10 were offered as many early medals as the ones that got to 35 (3.1 and 3.5 a march). I expected the opposite.
- **The pace suits a phone.** A fight has a median of 22 seconds. Field 20 is about seven minutes of fighting.

## What does not

**1. Most fights are settled before you choose.** This is the big one. With the prototype on, 71% of cards win every time. The card rules only get to speak in the other fights.

**2. Most of the skill is obeying two signals.** A bot that follows the lit card and the risk word, then picks at random among what is left, gets 7.7 of the 10.4 fields that a good bot gains over random picks. Choosing the right fighter is worth the other 2.8. That is a sound first layer for a new player and thin for the fiftieth march.

**3. The card is turning into a manual.** The first choice of a new march (Hoplite) has 38 words and seven facts, two of which I added: `★ +10% if you win · Even` and `Brace Rushers · To field 10`. (Reworded since: `★ Win: +10% HP & damage · Even fight` and `Counters Rushers · Through field 10`. Still two lines.) On a 375 x 812 phone the third card is cut off at the bottom. You have turned down wordy screens twice.

**4. The way I measured was too kind.** "One card wins, another loses" came from a single roll of the dice. On eight, 23% of hands show a clear gap, and 9% would by luck alone. Tuning starts also flatter: the fix to fields 21 to 25 measured 22 to 34% there and 20 to 25% on fresh ones.

**5. No report records a person playing the March.** There are 24 March switches in `core.js` and every number behind them is a bot's. Bots do not get bored, misread a card or enjoy a medal.

**6. The work is not backed up by git.** This folder is not a repository, and everything since the checkpoint exists only here.

## The test behind the verdict

Lab only, not in the game (`lab/results/picks/review-closer.patch`). Ordinary fields grow 5% after an easy win and shrink after a hard win or a loss, as Run mode's renown does. Same 96 starts, eight dice a card.

| | Today | Closer fights |
|---|---:|---:|
| Fields 11-20: best card to worst card | 23 points | 44 points [+14, +30] |
| Fields 11-20: the pick changes nothing | 43% | 25% [-31, -7] |
| Fields 2-10: best card to worst card | 12 points | 19 points [+2, +11] |
| First tries won | 93% | 87% |
| Clear 10 / 20 / 30 | 81 / 59 / 44% | 75 / 23 / 11% |

It works, and it is not ready: marches get much shorter. With one Regroup per chapter, clearing field 20 half the time needs about 91% of first tries won, so today's rule for losing asks for walkovers. A Regroup on every field was tried and barely helped (27% clear field 20). The enemy sizes have to be rebuilt around closer fights. A harsher version (7% a step, two steps after a walkover) ended every march before field 20.

## What I would do, in order

1. **Play it for ten minutes.** Three questions: did you ever stop to think about a card, did a loss feel fair, which line on the card did you never read?
2. **Closer fights** ([done](closer.md)), behind the same switch. Aim for wins with about 60% standing and the same share of marches reaching field 20 as today. Judge it on repeated dice.
3. **One line per card.** Show the answer or the medal, whichever applies, and put the rest behind Details. No "To field 10" on field 2.
4. **An ending.** A last boss at field 20 or 25, with the endless road after it.

**Stop doing:** adding card rules, and tuning five fields at a time. Fields 21 to 25 were quiet because of my own previous change.

**Keep:** marks, lit cards, medals, the risk word, "Train again".

## Limits

One reviewer, who also built it. The closer-fights table compares hands met by different marches, since fewer survive. The bots never lead, arrange fighters or use orders, and a person can do all three, so real win rates are probably higher and walkovers more common. "Even" and "Risky" still mean the same on fields 11 to 20.

## Reproduce

```sh
lab/results/picks/go.sh dice-new 96 98000 judge on 35 thin=4 dice=8
lab/results/picks/go.sh dice-old 96 98000 collect off 35 thin=4 dice=8
python3 -I lab/picks-dice.py lab/results/picks/dice-old.jsonl lab/results/picks/dice-new.jsonl
lab/results/picks/go.sh review-blind 256 98000 blind,litblind,random on 35 noreplay
# closer fights: in a copy of the folder, patch -p1 < lab/results/picks/review-closer.patch
lab/results/picks/go.sh review-mild 96 98000 judge on 35 thin=4 dice=8 warm=.05          # again=1: a Regroup every field
```
