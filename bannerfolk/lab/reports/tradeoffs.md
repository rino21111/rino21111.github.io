# Bannerfolk · What did committing to a build buy?

[Results](../../output/tradeoffs/results.png) · [One changed choice](../../output/tradeoffs/one-pick.png)

2,720 full runs across 288 starting seeds, 156 alternate paths, 86,655 battles including Regroup. The simulations end at defeat or 100 clears. 131 paths reached that limit alive.

On 192 ordinary Auto starts, the planner cleared more fields 59 times, tied 44 times and cleared fewer 89 times. Its paired lead over the collector was -0.94 [-3.94, +1.99] fields.

Keeping the collector’s normal draft rules and changing priority only when linked cards compete yielded +0.72 [-1.86, +3.26] fields, 55 / 80 / 57 farther / tied / shorter. Against simply finishing any pair, the same preference for the original move yielded -1.06 [-2.89, +0.61] fields, 17 / 159 / 16 farther / tied / shorter.

**Verdict.** The planner brings veteran moves online earlier. Its advantage over taking any synergy is inconsistent. The best mean on Auto comes from finishing any partnership, and its lead disappears when counting only the first 50 fields. Under scripted commands, favoring the first move with the collector’s other priorities intact is worth a closer look. These results leave the case for permanent commitment unproven.

## What changed

A [Knight](../../output/tradeoffs/knight.png) can take the durable Paladin branch or the harder-hitting Lancer branch. The [third card](../../output/tradeoffs/pair.png) can now put a second promotion up against starting another partnership. [Phone preview](../../output/tradeoffs/choice-phone.png) · [Landscape](../../output/tradeoffs/landscape.png). No additional decision or commander input.

| Branch | Relative to the usual promoted form | Both partners trained twice |
|---|---|---|
| Counter-shot | +35% HP, −30% power | Pins enemies in the shot’s path |
| Rescue | +35% HP, −30% power | Shields healed allies |
| Sweep | +35% power, −30% HP | Stuns the group hit |
| Pursuit | +35% power, −30% HP | Heals the hunter on contact |

The exchange applies once to each of the 42 specialized paths. Power affects regular damage or healing. The draft shows final stats. Details explains the exchange. A recruit starts untrained even if its form already belongs to a branch. The lower paid rank now determines the response. Veteran pairs can respond after 1.25 seconds even following a regular assist. Base assist recovery stays at 2.5 seconds. Range, interruptions and survival still apply.

The prototype has separate progress and discovery keys. First use copies discoveries from the main journal. The launcher now uses the rules without the stat exchange. See [the handoff](../../HANDOFF.md) for the current settings.

## Main comparison

The collector chose a linked card in 2,812 of 2,812 hands that offered one (100.0%). This includes extra partners for a known move and higher ranks. A truly new move type is measured separately below.

| Draft | Mean | Median | Clear 10 | 20 | 30 | 50 | Alive at 100 | Lead over collector [95%] | Farther / tie / shorter |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Commit to a build | 27.06 | 22 | 79.2% | 50.5% | 30.7% | 13.5% | 9 | -0.94 [-3.94, +1.99] | 59 / 44 / 89 |
| Take any synergy | 28.00 | 24 | 81.8% | 58.3% | 34.4% | 12.0% | 8 | — | — |
| Collector favoring its first move | 28.72 | 24 | 79.7% | 54.2% | 36.5% | 13.0% | 10 | +0.72 [-1.86, +3.26] | 55 / 80 / 57 |
| Earlier planner | 24.72 | 19 | 79.2% | 49.5% | 32.3% | 5.2% | 3 | -3.28 [-6.06, -0.50] | 57 / 44 / 91 |
| Finish any partnership | 29.78 | 24 | 79.7% | 53.6% | 35.4% | 14.1% | 15 | +1.78 [-1.08, +4.60] | 57 / 74 / 61 |
| Upgrade everyone once | 22.10 | 24 | 78.6% | 54.2% | 22.9% | 2.6% | 0 | -5.90 [-8.79, -3.17] | 53 / 42 / 97 |
| Random picks | 19.24 | 14 | 66.1% | 37.0% | 19.3% | 3.6% | 1 | -8.76 [-12.12, -5.50] | 59 / 21 / 112 |

The intervals are exploratory 95% paired bootstrap intervals from 5,000 resamples of entire starting seeds. Comparisons share starts. No adjustment for multiple comparisons. Long runs affect the mean, so the table also gives the median, milestones and the sign of each paired difference.

- **Commit** uses the earlier planner’s valuation of potential partners, roster strength and balance. After forming a partnership, when choosing between linked cards it prioritizes its first move, then completing a second rank, then training toward one.
- **Take any synergy** reuses the previous collector unchanged. It values every linked promotion equally, then weighs individual strength, first promotions and front-to-back balance. It can train veterans too.
- **Collector favoring its first move** keeps the collector’s preferences. Only when the usual pick already links and another linked promotion is available does it apply the commitment priority. This is the tighter test of commitment.
- **Finish any partnership** uses those same rules without favoring the first move. **Earlier planner** is the prior plan algorithm without the new priority. **Upgrade everyone once** takes a first promotion when possible and otherwise hires. **Random** draws uniformly from the legal hand. No drafter sees future choices or future opponents.

### How much do very long runs matter?

These are mean clears counting at most the first 20, 30, 50 or 100 fields of every March. All starts remain in every column.

| Strategy | First 20 | First 30 | First 50 | First 100 |
|---|---:|---:|---:|---:|
| Commit to a build | 15.86 | 20.18 | 24.09 | 27.06 |
| Take any synergy | 16.52 | 21.33 | 25.38 | 28.00 |
| Collector favoring its first move | 16.07 | 20.78 | 25.31 | 28.72 |
| Finish any partnership | 16.09 | 20.67 | 25.19 | 29.78 |

## How often was there a real choice?

The first three counts cover 192 starts, including early losses. Competing hands offered both a linked first promotion and a linked second promotion. The last column requires two effects the company has never unlocked. Longer runs can see more of these hands.

| Strategy | Veteran move by 10 | Veteran move ever | Used 2+ moves | Competing hands | Chose second rank | Unique new move vs new veteran effect |
|---|---:|---:|---:|---:|---:|---:|
| Commit to a build | 63 | 133 | 76 | 1108 | 875 | 74 |
| Take any synergy | 36 | 113 | 78 | 464 | 10 | 10 |
| Collector favoring its first move | 65 | 138 | 66 | 515 | 442 | 27 |
| Earlier planner | 56 | 129 | 99 | 1172 | 391 | 61 |
| Finish any partnership | 65 | 138 | 69 | 535 | 535 | 25 |

Changing only the collector’s priority changed at least one pick on 136 of 192 starts. Of the first differences, 130 invested in a second promotion over a first promotion. The collector would have gained an entirely new move type on 33 of those. The rest added a partner for an existing move.

## Change one promotion and resume the same plan

For each planner that had already committed, take the first hand where it picked between a second promotion for an existing partnership and a brand-new move type. Replay with the other card. Both sides use the identical planner afterward. Later recruits and decisions can differ. These are conditional results for companies that reached such a choice.

| Schedule | Eligible | Both win immediately | Chose depth originally | Depth / new move, mean clears | Depth lead [95%] | Farther / tie / shorter |
|---|---:|---:|---:|---:|---:|---:|
| Live discovery | 104 | 94 | 104 | 35.47 / 37.19 | -1.72 [-6.84, +3.38] | 34 / 26 / 44 |
| Same foes | 52 | 44 | 52 | 38.65 / 37.29 | +1.37 [-5.65, +7.94] | 21 / 15 / 16 |

Within those offers, separate promotions that unlock a veteran effect immediately from those that still need another pick. Numbers are small and the type of hand depends on earlier choices.

| Schedule | What deeper training offered | Starts | Depth lead [95%] | Farther / tie / shorter |
|---|---|---:|---:|---:|
| Live discovery | New veteran effect | 23 | +3.43 [-6.65, +13.57] | 10 / 7 / 6 |
| Live discovery | Other second promotion | 81 | -3.19 [-9.04, +2.84] | 24 / 19 / 38 |
| Same foes | New veteran effect | 13 | +3.08 [-6.46, +15.77] | 4 / 5 / 4 |
| Same foes | Other second promotion | 39 | +0.79 [-7.72, +8.74] | 17 / 10 / 12 |

[Two field 9 forks](../../output/tradeoffs/one-pick.png) are examples from the identical-opponent control. Wild Hunt and the Wardens each have eight survivors with either promotion. At the end of the March the two companies favor opposite choices.

## Did it work for different starting companies?

Each row compares the same starting companies across policies. Small subgroups are descriptive.

| Start | Count | Plan | Any synergy | Collector favoring first move | Finish any pair |
|---|---:|---:|---:|---:|---:|
| Fresh journal | 96 | 33.95 | 34.23 | 33.80 | 34.52 |
| Returning journal | 96 | 20.17 | 21.77 | 23.64 | 25.03 |
| The Order | 43 | 25.95 | 31.07 | 32.07 | 31.33 |
| The Vanguard | 39 | 29.69 | 29.38 | 29.87 | 30.49 |
| The Wardens | 46 | 27.26 | 27.72 | 26.57 | 28.43 |
| The Watch | 41 | 30.51 | 28.51 | 30.17 | 31.00 |
| Wild Hunt | 23 | 18.09 | 19.57 | 22.22 | 26.17 |

## Identical opponents · 96 independent Auto starts

On the main schedule, discovery changes the roster of eligible enemies. This control advances a shared journal from enemy sightings only. The encounter list matches on every shared field, including bosses. Offers still reflect the real company.

| Draft | Mean | Median | Clear 10 | 20 | 30 | 50 | Alive at 100 | Lead over collector [95%] | Farther / tie / shorter |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Commit to a build | 27.89 | 22 | 79.2% | 51.0% | 28.1% | 10.4% | 7 | +3.62 [-0.66, +8.32] | 39 / 23 / 34 |
| Take any synergy | 24.26 | 19 | 78.1% | 46.9% | 33.3% | 6.3% | 2 | — | — |
| Collector favoring its first move | 26.89 | 22.5 | 77.1% | 52.1% | 36.5% | 10.4% | 4 | +2.62 [-0.20, +5.83] | 27 / 45 / 24 |

## Identical commander inputs · first 96 main starts

Same captain, banner and banner upgrade for each matched start. On each attempt the same script tries to move to (620, 440) at one second, then use the banner at four and fourteen seconds. Only completed commands are recorded. Death, cooldowns and early finishes can prevent a command. It does not react to the chosen build.

| Draft | Mean | Median | Clear 10 | 20 | 30 | 50 | Alive at 100 | Lead over collector [95%] | Farther / tie / shorter |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Commit to a build | 26.34 | 24 | 77.1% | 54.2% | 34.4% | 9.4% | 3 | -0.92 [-5.78, +3.73] | 43 / 17 / 36 |
| Take any synergy | 27.26 | 21 | 79.2% | 51.0% | 25.0% | 13.5% | 6 | — | — |
| Collector favoring its first move | 31.42 | 27.5 | 79.2% | 57.3% | 41.7% | 13.5% | 8 | +4.16 [+1.07, +7.46] | 35 / 45 / 16 |

## Isolating the new rules

The first 96 main seeds also ran under the previous branch prototype with the same decision rules.

| Draft | Mean | Median | Clear 10 | 20 | 30 | 50 | Alive at 100 | Lead over collector [95%] | Farther / tie / shorter |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Commit to a build | 25.88 | 22.5 | 78.1% | 52.1% | 30.2% | 8.3% | 3 | -0.52 [-4.25, +3.52] | 35 / 22 / 39 |
| Take any synergy | 26.40 | 24 | 85.4% | 54.2% | 38.5% | 8.3% | 1 | — | — |
| Collector favoring its first move | 27.39 | 24 | 85.4% | 53.1% | 40.6% | 7.3% | 2 | +0.99 [-1.69, +3.77] | 30 / 43 / 23 |

Each component check reruns the first 64 main starts. Change is the shift in the planner’s lead caused by enabling that component, including any later differences in offers and enemies. These estimates overlap and cannot be added. The exchange can also change card valuations for both policies, so these are whole-run effects.

| Comparison | Seeds | Change for planner [95%] | Change for collector [95%] | Change in lead [95%] |
|---|---:|---:|---:|---:|
| All tradeoffs | 96 | +1.02 [-3.50, +5.85] | +0.55 [-3.39, +4.55] | +0.47 [-5.64, +6.35] |
| HP and power exchange | 64 | -6.38 [-13.59, +1.23] | -4.70 [-9.39, -0.47] | -1.67 [-8.84, +5.58] |
| Competing offers | 64 | +3.84 [-0.06, +8.44] | +0.23 [-1.83, +1.92] | +3.61 [-0.78, +8.77] |
| Shared rank strength | 64 | -2.09 [-7.58, +3.17] | -3.17 [-7.47, +0.78] | +1.08 [-6.02, +8.03] |
| Veteran recovery | 64 | +2.89 [-1.45, +7.81] | +0.30 [-2.94, +3.47] | +2.59 [-2.81, +8.42] |

The offers check below counts hands with a linked first and second promotion competing, including additional partners for the same move. Each group uses the same 64 starts. The last column counts starts where an entirely new move could be chosen instead of deeper training and one of those two options was taken.

| Policy | Hand rules | Competing hands | All hands | Share | Starts with a new move fork |
|---|---|---:|---:|---:|---:|
| Commit to a build | Earlier | 281 | 1581 | 17.8% | 24 |
| Commit to a build | Tradeoffs | 385 | 1824 | 21.1% | 30 |
| Take any synergy | Earlier | 118 | 1832 | 6.4% | 7 |
| Take any synergy | Tradeoffs | 141 | 1848 | 7.6% | 13 |

The draft software uses the same 60 Hz combat, retry and discovery rules as the game. A run starts with a fresh or reconstructed returning journal. All policies within each start share that journal, starting formation, captain, banner, upgrade, battle seeds and mirrored Regroup. A boss win restores Regroup. No failed openings were removed. Simulations measure performance and cannot establish how fun or readable this feels for a player.

## Watch the comparisons

The local recording `trade-duels.mp4` shows selected first attempts with the same enemies and Auto commander, at 2× speed with synchronized slow motion. Totals include later retries and choices.

| Time | Start | Field | Survivors, plan / collect | March clears |
|---|---:|---|---|---|
| 0:00 | 82056 | 6 · Red Orchard | 6 / 6 | 24 / 15 |
| 0:18 | 82056 | 16 · Bone Marsh | 10 / 0 | 24 / 15 |
| 0:41 | 82071 | 10 · The Mammoth | 7 / 6 | 34 / 19 |
| 1:00 | 82010 | 20 · The Hydra | 0 / 4 | 19 / 59 |

The local recording `trade-run.mp4` reconstructs the decision logs on both sides. At 0:10, [Sea-wolf versus Hoplite](../../output/tradeoffs/trade-choice.png) on field 6 of start 82056. At 1:14, the same Valkyrie takes different branches on start 82009. Later picks differ as well. These examples illustrate both outcomes. The full samples above measure frequency.

## Reproduce

From the game directory, the first command validates the archives and prints this report. The others regenerate the data in the current directory. Large batches used an unwrapped Node VM global for throughput. Stock-loader replays and browser captures check selected examples.

```sh
python3 lab/tradeoffs-report.py
node lab/tradeoffs-study.js 81000 192 auto tradeoffs plan,collect,matched,prior,finish,once,random | gzip > main.jsonl.gz
node lab/tradeoffs-study.js 82000 96 fixed tradeoffs plan,collect,matched | gzip > route.jsonl.gz
node lab/tradeoffs-study.js 81000 96 manual tradeoffs plan,collect,matched | gzip > timed.jsonl.gz
node lab/tradeoffs-study.js 81000 96 auto old plan,collect,matched | gzip > old.jsonl.gz
node lab/tradeoffs-study.js 81000 64 auto noExchange plan,collect | gzip > power.jsonl.gz
node lab/tradeoffs-study.js 81000 64 auto oldHands plan,collect | gzip > cards.jsonl.gz
node lab/tradeoffs-study.js 81000 64 auto oldRecovery plan,collect | gzip > recovery.jsonl.gz
node lab/tradeoffs-study.js 81000 64 auto oldRanks plan,collect | gzip > ranks.jsonl.gz
gzip -dc main.jsonl.gz | node lab/tradeoffs-fork.js | gzip > singlemain.jsonl.gz
gzip -dc route.jsonl.gz | node lab/tradeoffs-fork.js | gzip > singleroute.jsonl.gz
```
