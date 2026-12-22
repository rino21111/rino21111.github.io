"""Validate the archived comparison and print its Markdown report."""
from collections import defaultdict, Counter
from pathlib import Path
import gzip
import json
import random
from statistics import mean, median

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'output' / 'strategy'
MAIN = 'cohesive'
LABEL = {
    'cohesive': 'Cohesive company', 'stats': 'Raw stats, net gain',
    'biggest': 'Strongest individual card', 'random': 'Random picks',
    'balanced': 'Balance ranks', 'partners': 'Balance and pair',
    'category': 'Choose action, random fighter',
    'novice': 'Spread first promotions', 'train': 'Any promotion',
}
ARMS = {
    'primary': (63000, 192, 'auto', 'live', 'cohesive stats random balanced partners'),
    'extras': (63000, 192, 'auto', 'live', 'biggest novice'),
    'category': (63000, 192, 'auto', 'live', 'category'),
    'train': (63000, 192, 'auto', 'live', 'train'),
    'lock': (65000, 96, 'fixed', 'live', 'cohesive stats random balanced'),
    'manual': (63000, 96, 'manual', 'live', 'cohesive stats random biggest novice'),
    'solo': (63000, 96, 'auto', 'solo', 'cohesive stats novice'),
    'ordinary': (63000, 96, 'auto', 'ordinary', 'cohesive'),
}
COMMANDS = [{'tick': 60, 'kind': 'move', 'x': 620, 'y': 440},
            {'tick': 240, 'kind': 'banner'}, {'tick': 840, 'kind': 'banner'}]


def identity(row):
    return tuple(row[k] for k in ('index', 'seed', 'start', 'banner', 'captain', 'upgrade', 'company', 'guide'))


def check(r):
    """Replay the roster ledger, verify retry consumption and command inputs."""
    crew = r['start'][:]
    assert len(crew) == 5
    ranks = [0] * len(crew)
    n, flag, retry = 1, True, False
    last = None
    for i, e in enumerate(r['events']):
        assert (e['n'], e['retry']) == (n, retry)
        assert e['time'] > 0 and isinstance(e['win'], bool)
        if retry:
            assert all(last[k] == e[k] for k in ('land', 'scene', 'foes', 'hand', 'pick'))
        elif n == 1:
            assert not e['hand'] and e['pick'] is None
        else:
            assert 0 < len(e['hand']) <= 3 and e['pick'] in e['hand']
            uid, fighter = e['pick']
            if uid:
                crew[uid - 1] = fighter
                ranks[uid - 1] += 1
            else:
                crew.append(fighter)
                ranks.append(0)
        assert crew == e['crew'] and ranks == e['ranks'] and max(ranks) <= 3
        if r['control'] == 'manual':
            assert [c for c in COMMANDS if c in e['actions']] == e['actions']
            assert all(a['tick'] < round(e['time'] * 60) for a in e['actions'])
        else:
            assert not e['actions']
        if r['rules'] != 'live':
            assert e['follow'] == 0
        if r['rules'] == 'solo':
            assert e['assists'] == 0
        if e['win']:
            if n % 5 == 0:
                flag = True
            n, retry = n + 1, False
        elif flag:
            flag, retry = False, True
        else:
            assert i == len(r['events']) - 1
        last = e
    if r.get('censored'):
        assert n == 101 and r['cleared'] == 100 and last['win']
        return
    assert last and not last['win'] and not flag and n == r['cleared'] + 1
    assert last['retry'] or any(e['retry'] and (e['n']-1)//5 == (n-1)//5 for e in r['events'])


def read(*sources):
    by_start = defaultdict(dict)
    for source in sources:
        start, count, mode, rules, keys = ARMS[source]
        keys = keys.split()
        todo = {(i, k) for i in range(start, start + count) for k in keys}
        with gzip.open(OUT / (source + '.jsonl.gz'), 'rt') as rows:
            for line in rows:
                r = json.loads(line)
                i, k = r['index'], r['policy']
                todo.remove((i, k))
                assert (r['control'], r['rules']) == (mode, rules)
                assert k not in by_start[i]
                check(r)
                by_start[i][k] = r
        assert not todo
    assert len({next(iter(g.values()))['seed'] for g in by_start.values()}) == len(by_start)
    for group in by_start.values():
        first = next(iter(group.values()))
        opponents = {}
        for r in group.values():
            assert identity(r) == identity(first)
            assert r['events'][0] == first['events'][0]
            for e in r['events']:
                if r['control'] == 'fixed':
                    encounter = [e['land'], e['scene'], e.get('boss'), e['foes']]
                    assert opponents.setdefault(e['n'], encounter) == encounter
                if e['n'] == 2:
                    assert e['hand'] == next(a for a in first['events'] if a['n'] == 2)['hand']
    return dict(by_start)


def values(rows, key=MAIN):
    return [g[key]['cleared'] for g in rows.values()]


def diffs(rows, key, reference=MAIN):
    return [a - b for a, b in zip(values(rows, reference), values(rows, key))]


def paired(d):
    # Resample whole starts, keeping the policies, retries and battles together.
    rng = random.Random(6187)
    sample = sorted(sum(rng.choices(d, k=len(d))) / len(d) for _ in range(5000))
    return f'{mean(d):+.2f} [{sample[125]:+.2f}, {sample[4874]:+.2f}]'


def pct(q):
    return f'{100 * mean(q):.1f}%'


def summary(group, order):
    print('| Draft | Mean | Median | Clear 5 | Clear 10 | Clear 20 | Clear 30 | Cohesive lead [95%] | Farther / tie / shorter |')
    print('|---|---:|---:|---:|---:|---:|---:|---:|---:|')
    for key in order:
        v, d = values(group, key), diffs(group, key)
        fields = ' | '.join(pct(x >= n for x in v) for n in [5, 10, 20, 30])
        result = f"{sum(x>0 for x in d)} / {d.count(0)} / {sum(x<0 for x in d)}"
        lead = '— | —' if key == MAIN else f'{paired(d)} | {result}'
        print(f'| {LABEL[key]} | {mean(v):.2f} | {median(v):g} | {fields} | {lead} |')
    print()


def shared(g, keys):
    return zip(*[[a for a in g[k]['events'] if not a['retry']] for k in keys])


def details(rows):
    order = list(LABEL)
    events = [t for g in rows.values() for t in shared(g, order) if t[0]['n'] > 1]
    print(f'For a fairer comparison of how the companies play, the next table keeps only the {len(events):,} first attempts after field 1 reached by all nine drafts on the same start. Later fields played only by survivors would inflate action counts. Opponents may differ on the normal route.')
    print()
    print('| Draft | Promotions per pick | Assists per fight | Knockdown or bleed follow-ups per fight |')
    print('|---|---:|---:|---:|')
    for j, k in enumerate(order):
        e = [x[j] for x in events]
        print(f"| {LABEL[k]} | {pct(bool(a['pick'][0]) for a in e)} | {mean(a['assists'] for a in e):.2f} | {mean(a['follow'] for a in e):.2f} |")
    print()
    print('## The first time the picks differ\n')
    print('At the first disagreement, both policies have the same available cards and company. H means hire and P means promote. The first letter describes the cohesive choice and the second describes the other draft. Later menus may diverge.\n')
    print('| Compared with | Never differ | Median field of split | P / H | H / P | Both promote | Both hire |')
    print('|---|---:|---:|---:|---:|---:|---:|')
    for key in order[1:]:
        counts, fields = Counter(), []
        for g in rows.values():
            for a, b in shared(g, [MAIN, key]):
                assert a['hand'] == b['hand']
                if a['pick'] == b['pick']:
                    assert a == b
                    continue
                code = ''.join('P' if x['pick'][0] else 'H' for x in (a, b))
                if key == 'category':
                    assert code in ('PP','HH')
                counts[code] += 1
                fields.append(a['n'])
                break
        print(f'| {LABEL[key]} | {len(rows)-len(fields)} | {median(fields):g} | ' + ' | '.join(str(counts[k]) for k in ['PH','HP','PP','HH']) + ' |')
    print()
    print('## Different starts\n')
    print('Mean fields cleared. Wild Hunt requires an unlocked flanker. Small subgroups are descriptive.\n')
    print('| Start | Count | Cohesive | Net gain | Strongest card | Random | First promotions |')
    print('|---|---:|---:|---:|---:|---:|---:|')
    for name in ['Fresh guide', 'Returning guide'] + sorted({g[MAIN]['company'] for g in rows.values()}):
        def matches(r):
            if name == 'Fresh guide': return r['guide'] == 9
            if name == 'Returning guide': return r['guide'] > 9
            return r['company'] == name
        sub = {i:g for i,g in rows.items() if matches(g[MAIN])}
        print(f'| {name} | {len(sub)} | ' + ' | '.join(f'{mean(values(sub,k)):.2f}' for k in ('cohesive','stats','biggest','random','novice')) + ' |')
    print()


def report():
    groups = read('primary', 'extras', 'train', 'category')
    fixed, timed, solo, ordinary = (read(k) for k in ('lock', 'manual', 'solo', 'ordinary'))
    for other in (timed, solo, ordinary):
        for i,g in other.items():
            assert identity(g[MAIN]) == identity(groups[i][MAIN])
    first = {i:groups[i] for i in solo}
    all_runs = [r for batch in (groups, fixed, timed, solo, ordinary)
                for g in batch.values() for r in g.values()]
    total = sum(len(r['events']) for r in all_runs)
    games = sum(len(r['events']) for g in groups.values() for r in g.values())
    capped = [r for r in all_runs if r.get('censored')]
    survivors = ', '.join(f"{r['index']} ({LABEL[r['policy']]}, {r['control']})" for r in capped)
    print(f"""# Bannerfolk · Drafting a company in The March

The main comparison used **{len(groups)} matched starts**, nine drafts and **{games:,} battles**. Including the checks below, the study ran {len(all_runs):,} Marches and {total:,} battles, counting retries. The checks reuse some starts. These are simulations of the local discovery build. Gameplay, offers and commander rules are unchanged.

**Finding.** Cohesive drafting beat both stat rules and random picks on average across all five starting companies. It had a smaller advantage over choosing the action deliberately and randomizing the fighter. The two simpler promotion rules remained competitive. When command timing was fixed, spreading first promotions finished farther 38 times and the cohesive company finished farther 37 times, with 21 ties.

**Design implication.** A player can get most of the general assist benefit by spreading promotions. The offer generator itself helps by favoring trained partners. The next experiment should offer two different ways to exploit the same opening, then measure whether committing to one helps more than taking every promotion. Keep the commander, number of cards and information shown fixed.

[Survival by field](../../output/strategy/survival.png) · [Paired results](../../output/strategy/paired.png) · [Combat controls](../../output/strategy/controls.png)

## How far the company got

A run ends at a defeat with no Regroup left. The score counts fields won, including a win after a retry. The enemy budget tops out at 6,700 while the company can continue to grow. After observing two runaway simulations, I set the same limit of 100 fields for every policy. {len(all_runs)-len(capped):,} runs ended in defeat. {len(capped)} reached the limit still winning and count as 100 in the means. Their exact final depths are unknown. Every milestone and median in the tables occurs before the limit.

Still winning at the limit — {survivors}.

Clear 20 means defeating the fourth boss. Farther, tie and shorter always describe the cohesive draft against the row's alternative on the same start. The interval estimates the difference in mean clears by resampling matched starts 5,000 times. These are individual 95% percentile intervals, with no adjustment for multiple comparisons.

""")
    summary(groups, LABEL)
    print('### Sensitivity to very long runs\n')
    print('Mean lead in fields for cohesive drafting, with the same limit for every strategy. At 30 and 50, every longer run counts as reaching that limit even when its eventual result is known.\n')
    print('| Alternative | Through 30 | Through 50 | Through 100 |')
    print('|---|---:|---:|---:|')
    for k in ['stats','biggest','random','category','novice','train']:
        def gain(limit):
            return mean(min(a,limit)-min(b,limit) for a,b in zip(values(groups),values(groups,k)))
        print('| '+LABEL[k]+' | '+' | '.join(f'{gain(n):+.2f}' for n in [30,50,100])+' |')
    print()
    print('## What each policy buys\n')
    print("""Each draft picks one legal card without looking ahead, rerolling or simulating candidates. A recruit costs the same choice as a promotion. The game already tends to offer complementary promotions to every policy.

- **Raw stats, net gain** maximizes the increase in the square root of trained HP times basic damage per second. A promotion costs the old unit's strength. This proxy ignores traits, reach, area damage, healing and utility. The films call this raw stats or biggest stat gain.
- **Strongest individual card** takes the largest final score without deducting the existing fighter.
- **Random picks** samples uniformly from all cards with a separate seeded draw per field.
- **Any promotion** picks a promotion uniformly if possible, otherwise a random hire.
- **Choose action, random fighter** calculates the cohesive choice on its own current hand, then draws a random card of the same type (hire or promotion). There may be only one option of that type. It repeats the decision on its own resulting company.
- **Spread first promotions** adds 240 points to a first promotion and otherwise values the gain in the square root of HP times damage per hit. This earlier baseline can still promote the same fighter twice.
- **Balance ranks** adds a preference for three ground melee fighters per two backliners to net gain.
- **Balance and pair** adds incentives for the first promotion, trained melee and ranged partners of similar rank, and real knockdown or bleed recipients.
- **Cohesive company** adds coverage of roles such as a durable anchor, fast flanker, long-range shooter or healer. It caps the reward for duplicates. The normal discovery game has no special field objectives.

All use the same starting five, guide, captain slot, banner, upgrade, battle seed and default deployment rule within a start. Auto decides movement and activations in response to the actual battle. One Regroup per chapter mirrors the formation vertically, keeps the pick and refreshes after a boss win. Later offers and enemy groups can diverge with discoveries. Half of the primary starts use a fresh guide, half rebuild returning journals from earlier simulated runs. No human telemetry is used.
""")
    details(groups)
    print('## Checks against other explanations\n')
    print('### Same commands\n')
    print('The first 96 starts use an identical command schedule for every draft. Issue a move toward (620, 440) at one second and try the banner at four and fourteen seconds. The engine can block actions if a fight ends, a leader dies or the banner is unavailable. These scripted attempts control timing and target position. They do not model skilled human play.\n')
    summary(timed, ['cohesive','stats','biggest','random','novice'])
    print('### Same opponents\n')
    print('A separate set of 96 starts uses Auto and one shared enemy schedule per start. Only enemy sightings feed that schedule. Every policy retains its own discoveries and legal offers. The archive checks every overlapping field including enemy order. Compare the policies within this set, since the starting seeds and returning journals differ from the main test.\n')
    summary(fixed, ['cohesive','stats','random','balanced'])
    print('### Turn off combat interactions\n')
    print('These tests reuse the first 96 Auto starts, the same scoring policies, card generator, rank bonuses and normal traits. Only combat preparation changes in the lab. Removing the named reactions preserves ordinary assists. Removing both skips ordinary assists and the linked knockdown and bleed follow-ups. Different results can change later discoveries, offers, and how far a run goes. These are total run effects.\n')
    print('| Combat | Cohesive | Net gain | First promotions | Cohesive lead over net gain [95%] |')
    print('|---|---:|---:|---:|---:|')
    for title, group in [('Standard',first), ('Ordinary assists only',ordinary), ('Neither',solo)]:
        cols = [f'{mean(values(group,k)):.2f}' if k in next(iter(group.values())) else '—' for k in ('cohesive','stats','novice')]
        lead = paired(diffs(group,'stats')) if group is not ordinary else '—'
        print('| '+title+' | '+' | '.join(cols)+' | '+lead+' |')
    print()
    print('The change in the cohesive lead over net gain when both interactions are enabled is **'+paired([a-b for a,b in zip(diffs(first,'stats'),diffs(solo,'stats'))])+'** fields. Enabling named follow-ups alongside ordinary assists changes cohesive clears by **'+paired([a-b for a,b in zip(values(first),values(ordinary))])+'** fields.\n')
    print('### Which parts of the draft help?\n')
    for a,b in [('balanced','stats'), ('partners','balanced'), ('cohesive','partners'), ('cohesive','novice'), ('cohesive','train'), ('cohesive','category')]:
        print(f"- {LABEL[a]} minus {LABEL[b].lower()} gives {paired(diffs(groups,b,a))} fields.")
    with gzip.open(OUT / 'one-choice.jsonl.gz', 'rt') as traces:
        branches = [json.loads(line) for line in traces]
    first_branch = groups[63047][MAIN]
    assert len(branches) == 3
    for slot, row in enumerate(branches):
        check(row)
        assert identity(row) == identity(first_branch)
        assert row['forced'] == {'field':4,'slot':slot}
        assert row['events'][:3] == first_branch['events'][:3]
        event = row['events'][3]
        assert event['pick'] == first_branch['events'][3]['hand'][slot]
        assert all(event[k] == first_branch['events'][3][k] for k in ('land','scene','foes','hand'))
        assert row['cleared'] == 24 and row['events'][-1]['land'] == 'Nine Heads'
    print("""
The partner policy includes an incentive to start training even before it can form a pair. Its advantage cannot be assigned to one specific unit combination. A stronger score for the cohesive draft demonstrates that choices matter under these policies. It cannot establish that players will perceive those choices, or that the game rewards several equally viable long-term builds.

## One real hand, three different choices

[Watch the same battle three ways](../../output/strategy/hand-replay.mp4) · [Battle still](../../output/strategy/cards-engage.png) · [Final companies](../../output/strategy/one-hand.png)

This separate example replays the Vanguard at index 63047 with identical history up to field 4. Each card is selected once, then the same cohesive drafting policy resumes. These illustrative replays are excluded from the aggregate counts.

| Field 4 pick | Fight time | Assists | Standing | First Herbalist | Fields cleared |
|---|---:|---:|---:|---:|---:|
| Herbalist | 19.9 s | 5 | 5/5 | 4 | 24 |
| Lancer | 20.8 s | 0 | 5/5 | 7 | 24 |
| Catapult | 17.9 s | 0 | 6/6 | 7 | 24 |

The Catapult won quickest. Both companies that passed up the Herbalist got one three fields later. The Lancer company used a Regroup on field 20. All three lost to Nine Heads on field 25. In this example, the starting choice changed the immediate fight and later rosters while the draft gave the other two companies a chance to catch up.

## Watch the picks and the fights

- [The Wardens](../../output/strategy/wardens.mp4) reconstructs index 63064 from the recorded picks, results and actual game artwork. The live routes diverge from field 3. The companies clear 27, 19 and 9 fields. [Field 10](../../output/strategy/wardens-10.png) · [Final companies](../../output/strategy/wardens-final.png)
- [Matched battles](../../output/strategy/matched-drafts.mp4) shows three first attempts at 2× with Auto. At 0:00 the Ice Queen uses the normal route, index 63004. At 0:24 the Brazen Bull uses the fixed route, index 65049. At 0:42 the Stone King uses the fixed route, index 65051. The browser replays reproduced the winners, survivors, assist counts, follow-ups and end ticks of all nine simulations. These examples were selected to show contrasting outcomes. [In combat](../../output/strategy/matched-combat.png) · [Results](../../output/strategy/matched-results.png)

## Reproduction

From the project root, run `node tests/company-study.js` to compare four full runs with archived logs. Run `python3 lab/company-report.py` to validate every record and rebuild this report. The eight study archives and a separate one-choice example under `output/strategy` contain one run per line. Returning guides also use `output/bosses/{normal,quick,rush}.jsonl.gz`. The batch runs used the Node VM's plain global option for speed. The replay tests use the project's standard loader.

The following commands regenerate each data set. For parallel execution split each range by start index. Keep one row per index and policy.

```sh""")
    for name,(start,n,ctrl,rules,policies) in ARMS.items():
        print(f"node lab/company-study.js {start} {n} {ctrl} {rules} {policies.replace(' ', ',')} | gzip > {name}.jsonl.gz")
    print('node lab/company-study.js fork 63047 4 | gzip > one-choice.jsonl.gz')
    print('```')


if __name__ == '__main__':
    report()
