"""Check each company ledger and print the Markdown study."""
from collections import Counter, defaultdict
from pathlib import Path
import gzip
import json
import runpy
from statistics import mean, median
from decimal import Decimal, ROUND_HALF_UP

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / 'output' / 'builds'
study = runpy.run_path(str(ROOT / 'company-report.py'))
paired, values, diffs = (study[k] for k in ('paired', 'values', 'diffs'))


def pct(items):
    counts = list(items)
    rate = Decimal(sum(counts)*100)/len(counts)
    return str(rate.quantize(Decimal('0.1'), rounding=ROUND_HALF_UP))+'%'


KINDS = ['wall', 'down', 'bleed', 'heal']
CORE = ['commit', 'novice', 'wide']
AUTO = CORE + KINDS + ['collect']
EXTRA = ['once', 'pivot']
SPECS = {
    'auto': (63000, 96, 'auto', 'builds', AUTO),
    'extra': (63000, 96, 'auto', 'builds', EXTRA),
    'route': (65000, 64, 'fixed', 'builds', AUTO),
    'timed': (63000, 48, 'manual', 'builds', CORE),
    'pinned': (65000, 64, 'fixed', 'builds', EXTRA),
    'orders': (63000, 48, 'manual', 'builds', EXTRA),
    'offers': (63000, 96, 'auto', 'offers', CORE),
}
NAMES = dict(commit='Commit', novice='First promotions', once='One each, then hire',
             wide='Planner prioritizing first promotions', collect='Take any link', pivot='Flexible planner',
             wall='Counter-shot', down='Sweep', bleed='Pursuit', heal='Rescue')


def verify(r):
    # All arms keep the ordinary assist and opening system enabled.
    study['check'](dict(r, rules='live'))
    ranks = [0] * 5
    for e in r['events']:
        assert set(e['moves']) <= set(e['online']) <= set(KINDS)
        assert all(v > 0 for v in e['moves'].values())
        if r['rules'] == 'offers':
            assert not e['moves']
        if e['pick'] and not e['retry']:
            assert e['offered'] == [ranks[t - 1] + 1 for t, _ in e['hand'] if t]
            uid = e['pick'][0]
            if r['policy'] in ('wide', 'once'):
                if 1 in e['offered']:
                    assert uid and e['ranks'][uid - 1] == 1
                elif r['policy'] == 'once' and any(not t for t, _ in e['hand']):
                    assert not uid
        ranks = e['ranks']
    if r['policy'] in KINDS:
        assert r['goal'] == r['policy']
    if r.get('lockedAt'):
        assert r['goal'] in KINDS and 1 < r['lockedAt'] <= r['events'][-1]['n']


def read(*sources):
    groups = defaultdict(dict)
    for name in sources:
        lo, num, control, rules, keys = SPECS[name]
        need = {(i, k) for i in range(lo, lo + num) for k in keys}
        with gzip.open(OUT / (name + '.jsonl.gz'), 'rt') as stream:
            for line in stream:
                r = json.loads(line)
                i, k = r['index'], r['policy']
                assert (r['control'], r['rules']) == (control, rules)
                verify(r)
                need.remove((i, k))
                assert k not in groups[i]
                groups[i][k] = r
        assert not need
    assert len({next(iter(g.values()))['seed'] for g in groups.values()}) == len(groups)
    for g in groups.values():
        first = next(iter(g.values()))
        encounters = {}
        for r in g.values():
            assert study['identity'](r) == study['identity'](first)
            assert r['events'][0] == first['events'][0]
            assert r['events'][1]['hand'] == first['events'][1]['hand']
            if r['control'] == 'fixed':
                for e in r['events']:
                    foes = (e['scene'], e['land'], e.get('boss'), e['foes'])
                    assert encounters.setdefault(e['n'], foes) == foes
    return dict(groups)


def record(d):
    return f"{sum(x > 0 for x in d)} / {d.count(0)} / {sum(x < 0 for x in d)}"


def table(group, keys):
    print('| Draft | Mean | Median | Clear 10 | 20 | 30 | 50 | Alive at 100 | Commit lead [95%] | Farther / tie / shorter |')
    print('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
    for k in keys:
        v, d = values(group, k), diffs(group, k, 'commit')
        rates = ' | '.join(pct(x >= n for x in v) for n in (10, 20, 30, 50))
        detail = '— | —' if k == 'commit' else f'{paired(d)} | {record(d)}'
        print(f'| {NAMES[k]} | {mean(v):.2f} | {median(v):g} | {rates} | {v.count(100)} | {detail} |')
    print()


def use(rows, k):
    return [next((e['n'] for e in g[k]['events'] if e['moves'].get(g[k].get('goal'))), None)
            for g in rows.values()]


def diagnosis(rows):
    print('## What actually came together\n')
    print('For each forced build the entire run counts, even if the required partners never appeared. A ready pair meets the rank and role requirements. A use means the response actually resolved, including on Regroup.\n')
    print('| Target | Rank & roles ready | Used | Used by field 10 | Median first use if used | Also used another move |')
    print('|---|---:|---:|---:|---:|---:|')
    for k in ['commit'] + KINDS:
        crew = [g[k] for g in rows.values()]
        active = [n for n in use(rows, k) if n]
        ready = sum(any(r.get('goal') in e['online'] for e in r['events']) for r in crew)
        multi = sum(len({m for e in r['events'] for m in e['moves']}) > 1 and
                    any(e['moves'].get(r.get('goal')) for e in r['events']) for r in crew)
        print(f"| {NAMES[k]} | {ready} | {len(active)} | {sum(n<=10 for n in active)} | {median(active):g} | {multi} |")
    locks = Counter(g['commit'].get('goal') for g in rows.values())
    print('\nCommit chose ' + ', '.join(f'{NAMES[k]} {locks[k]}' for k in KINDS) +
          f". It found no partner to commit to in {locks[None]} runs. No one had to declare a build in the game.\n")
    print('| Draft | First promotions taken / offered | Repeat promotions chosen | Hands with both ranks | Chose deeper on those | Any use | Multiple kinds used |')
    print('|---|---:|---:|---:|---:|---:|---:|')
    for k in ['commit', 'once', 'novice', 'wide', 'pivot', 'collect']:
        events = [e for g in rows.values() for e in g[k]['events'] if e['pick'] and not e['retry']]
        kinds = [len({m for e in g[k]['events'] for m in e['moves']}) for g in rows.values()]
        both = [e for e in events if 1 in e['offered'] and max(e['offered']) >= 2]
        def rank(e):
            uid = e['pick'][0]
            return e['ranks'][uid-1] if uid else 0
        print(f"| {NAMES[k]} | {sum(rank(e)==1 for e in events)} / {sum(1 in e['offered'] for e in events)} | {sum(rank(e)>1 for e in events)} | {len(both)} | {sum(rank(e)>1 for e in both)} | {sum(x>0 for x in kinds)} | {sum(x>1 for x in kinds)} |")
    print('\nHand totals count drafts, so longer runs contribute more. Regroup never gives a new pick. The last two columns count whole Marches.\n')

def choices(rows, k):
    # Until the first different selection the whole history, including
    # discoveries and enemy rosters, must be identical on the same seed.
    changed, depth, both = [], 0, 0
    for i, g in rows.items():
        a, b = g['commit'], g[k]
        for e, f in zip(a['events'], b['events']):
            if e['pick'] == f['pick']:
                assert e == f
                continue
            assert e['hand'] == f['hand'] and e['n'] == f['n'] and e['foes'] == f['foes']
            changed.append(i)
            both += 1 in e['offered'] and max(e['offered']) > 1
            uid = e['pick'][0]
            depth += bool(uid and e['ranks'][uid - 1] > 1)
            break
        else:
            assert a['events'] == b['events']
    return changed, both, depth


def slices(rows):
    print('## When did the players actually disagree?\n')
    print('| Other policy | Same draft throughout | Diverged | Both ranks on first disagreement | Commit took a repeat there | Farther / tie / shorter on divergent runs |')
    print('|---|---:|---:|---:|---:|---:|')
    for k in ['once', 'novice', 'wide', 'pivot', 'collect']:
        ids, both, depth = choices(rows, k)
        d = diffs({i: rows[i] for i in ids}, k, 'commit')
        print(f'| {NAMES[k]} | {len(rows)-len(ids)} | {len(ids)} | {both} | {depth} | {record(d)} |')
    print('\nA first disagreement can be about hiring, promoting someone else or choosing a different branch. Later hands depend on the company. Comparisons below retain every start.\n')
    print('## How broadly does it hold?\n')
    print('| Starting group | Starts | Commit mean | Lead over one each | Lead over first promotions | Lead over planner taking firsts | Lead over flexible |')
    print('|---|---:|---:|---:|---:|---:|---:|')
    groups = defaultdict(dict)
    for i, g in rows.items():
        groups[g['commit']['company']][i] = g
        groups['Fresh' if i%2==0 else 'Returning'][i] = g
    for name, g in sorted(groups.items()):
        leads = ' | '.join(f'{mean(diffs(g, k, "commit")):+.2f}' for k in ['once','novice','wide','pivot'])
        print(f'| {name} | {len(g)} | {mean(values(g, "commit")):.2f} | {leads} |')
    print('\nSmall groups are descriptive. The fresh and returning rows cover the same starts as the company rows.\n')
    print('## Sensitivity to long runs\n')
    print('Lead in mean fields cleared after stopping both sides at the indicated field.\n')
    print('| Stop at | vs one each | vs first promotions | vs planner taking firsts | vs flexible | vs take any link |')
    print('|---|---:|---:|---:|---:|---:|')
    for m in (15, 20, 30, 50, 100):
        def lead(k):
            return mean(min(m, g['commit']['cleared'])-min(m, g[k]['cleared']) for g in rows.values())
        results = ' | '.join(f'{lead(k):+.2f}' for k in ('once','novice','wide','pivot','collect'))
        print(f'| {m} | {results} |')
    print()


def fork(rows):
    # The two policies have one shared, unmodified history through field 10.
    original = rows[63022]
    known = original['commit']['events']
    pos = next(i for i, e in enumerate(known) if e['n'] == 11)
    expected = known[pos]
    assert expected['hand'] == [[7, 'knight_templar'], [0, 'golem'], [5, 'crossbow_arbalest']]
    assert original['once']['cleared'] == 14
    assert rows[63024]['once']['events'] == rows[63024]['novice']['events']
    path = {}
    with gzip.open(OUT / 'fork.jsonl.gz', 'rt') as data:
        for line in data:
            r = json.loads(line)
            verify(r)
            k, slot = r['policy'], r['forced']['slot']
            assert r['forced']['field'] == 11 and (k, slot) not in path
            assert study['identity'](r) == study['identity'](original[k])
            assert r['events'][:pos] == known[:pos]
            event = r['events'][pos]
            for key in ('hand','foes','land','scene'):
                assert expected[key] == event[key]
            assert event['pick'] == expected['hand'][slot]
            if event['pick'] == original[k]['events'][pos]['pick']:
                assert r['events'] == original[k]['events']
            path[k, slot] = r
    assert len(path) == 6
    print('## One decision in the video · field 11, start 63022\n')
    print('[Watch the whole run](../../output/builds/adapt.mp4) · [See all three alternatives](../../output/builds/fork.png). The two planners made identical picks through the Mammoth. At 0:25 both saw Templar, Golem and Arbalest. Commit hired a Golem. The flexible planner took Arbalest and added Pursuit. The center company used the one-each rule and had already diverged.\n')
    print('We replayed the same hand with every pick and let each planner resume its usual rule. These six replays, including the two original paths, are separate from the main counts.\n')
    print('| Pick | Field 11 survivors | Then commit to Rescue | Then stay flexible |')
    print('|---|---:|---:|---:|')
    for i, name in enumerate(['Templar', 'Golem', 'Arbalest']):
        a, b = path['commit', i], path['pivot', i]
        assert a['events'][pos] == b['events'][pos]
        print(f"| {name} | {a['events'][pos]['left']} | {a['cleared']} fields | {b['cleared']} fields |")
    print('\nAll three choices won the field. The Golem kept the most fighters standing and ended both runs earliest. On this start, switching once and then returning to the original plan went farthest. Later offers and opponents can change. This selected hand cannot establish a general advantage for one unit.\n')


def report():
    rows, fixed = read('auto','extra'), read('route','pinned')
    timed, off = read('timed','orders'), read('offers')
    runs = [r for dataset in (rows, fixed, timed, off) for g in dataset.values() for r in g.values()]
    for dataset in (timed, off):
        for i, g in dataset.items():
            assert study['identity'](g['commit']) == study['identity'](rows[i]['commit'])
    print('# Bannerfolk · Should I commit to one company?\n')
    print(f"{len(runs):,} simulated Marches · {sum(len(r['events']) for r in runs):,} fights including Regroup · "
          f"{sum(bool(r.get('censored')) for r in runs)} companies still marching at field 100.\n")
    print("""[Play the local prototype](../pages/company-builds.html) · [Compare all six approaches](../../output/builds/outcomes.png) · [See an offer](../../output/builds/offer.png)

**Verdict.** Investing in a pair beat the literal one-upgrade rule on average. Commitment lost its advantage against a planner that takes first promotions whenever available and still builds pairs when it can. Flexibility and taking any available link performed similarly. Both pulled away from commitment in later fields. The manual comparison was inconclusive.

**Why.** A first-promotion planner still used special moves in 73 of the 96 main runs. Compatible moves can coexist and surviving rosters keep expanding. The extra opportunity cost of adding a different pair is small. I would keep the reactions, improve access to Pursuit and Rescue, and test whether one veteran working closely with the same partner can change the way they fight. These results give no reason to require players to declare a build.

**How to play.** Train two compatible allies once each and train either one again along a compatible branch. The promotion card names a partner. The existing assist triggers automatically in battle. The normal commander controls, three-card limit and Regroup rules are unchanged. The local prototype uses its own March and journal, initially copying discoveries from the normal journal.

- Counter-shot lets an archer shoot through an attacker who hits a nearby guard.
- Sweep lets a heavy melee ally follow a stun with a wider swing.
- Pursuit lets a mobile ally rush a pinned or bleeding enemy and hit harder as it weakens.
- Rescue lets a healer answer a hit on an injured frontliner and heal up to two nearby allies.

Each drafting strategy started with the same five fighters, journal, captain, banner and banner upgrade on a given seed. Auto controlled every fight in the main test. Regroup always mirrored the formation. Hands followed the real company, with a maximum of three options and no previews. Discovery can change later opponents. The fixed-route test removes that difference.

The score counts fields cleared through defeat or field 100. One hundred is a testing limit, with the enemy budget eventually flattening. The lead is Commit minus the listed strategy in fields. Brackets show a 95% interval from 5,000 paired resamples of whole starts. Farther, tied and shorter all describe Commit. A tie includes two companies still alive at the limit. Intervals are exploratory, with no adjustment for multiple comparisons. Bots measure these decision rules, not how much fun people have.

## Main test · 96 paired starts, half fresh
""")
    table(rows, ['commit','once','novice','wide','pivot','collect']+KINDS)
    print("""- **Commit** invests in the first compatible kind of partnership it chooses and keeps pursuing that kind. It considers actual paid training, separate pairs, promotion paths, rank balance and marginal strength. It can still use incidental combinations.
- **One each, then hire** always trains someone new if possible, otherwise hires, and only repeats training if forced. **First promotions** is the previous baseline. It strongly prefers first promotions, then picks by marginal health and hit power. Both use that same stat measure to break ties between first promotions.
- **Planner prioritizing first promotions** runs Commit with one restriction. If a first promotion exists it must take one. It can still make strong pairs later. **Flexible planner** uses Commit’s exact scoring, reconsidering all four directions each time.
- **Take any link** values every kind of available pairing with extra credit for an active move, without staying with one kind or counting separate pairs. The last four rows give Commit a fixed goal from field one, regardless of fit.
- The literal one-each and flexible comparisons were added after the first batches began. Their results use the same 96 starts and unchanged game rules.
""")
    for label, sample in [('main', rows), ('fixed-route', fixed)]:
        difference = diffs(sample, 'collect', 'pivot')
        print(f"In the {label} test, the flexible planner’s lead over taking any link was {paired(difference)} fields. It went farther, tied or fell short on {record(difference)} starts respectively.\n")
    diagnosis(rows)
    slices(rows)
    print('## Same enemies · 64 separate starts\n')
    print('A separate journal updated by enemies alone holds each field and boss roster fixed. Each actual company keeps its own hand and discoveries. All use Auto.\n')
    table(fixed, ['commit','once','novice','wide','pivot','collect']+KINDS)
    print('## Same manual commands · 48 of the main starts\n')
    print('Move the same designated captain to (620, 440) at 1 second. Attempt the banner at 4 and 14 seconds. Death, cooldowns or an early finish can prevent a command. All policies share this schedule.\n')
    table(timed, ['commit','once','novice','wide','pivot'])
    print('## Same offers system, new reactions disabled · all 96 main starts\n')
    print('Ordinary assists and follow-ups stay on. The same policies still look for partners and the same draft rules apply. A changed result can lead to different subsequent picks.\n')
    table(off, CORE)
    for k in CORE:
        d = [rows[i][k]['cleared'] - g[k]['cleared'] for i,g in off.items()]
        print(f'- {NAMES[k]} changed by {paired(d)} fields with the new reactions.')
    print()
    for k in ['novice','wide']:
        d = [a-b for a,b in zip(diffs(rows,k,'commit'),diffs(off,k,'commit'))]
        print(f'- Change in Commit’s lead over {NAMES[k]} with reactions enabled was {paired(d)} fields.')
    fork(rows)
    print("""
## Watching the comparisons

[Four fights in the game](../../output/builds/company-builds.mp4) · 2× playback. Each segment pairs the same first attempt at a field. These were chosen to show the moves and include losses and a tie. The last columns include Regroup and every later battle.

| Time | Start | Field | Response | Uses | First attempt survivors, build / first promotions | Full fields, build / first promotions |
|---|---:|---|---|---:|---:|---:|""")
    for stamp, group, i, n, k in [('0:00',rows,63037,20,'wall'),('0:26',fixed,65043,20,'down'),
                                   ('0:49',fixed,65041,13,'bleed'),('1:09',fixed,65035,10,'heal')]:
        a, b = group[i][k], group[i]['novice']
        e, f = [next(ev for ev in r['events'] if ev['n']==n) for r in [a,b]]
        assert e['foes']==f['foes'] and e['land']==f['land']
        print(f"| {stamp} | {i} | {n} · {e['land']} | {NAMES[k]} | {e['moves'][k]} | {e['left']} / {f['left']} | {a['cleared']} / {b['cleared']} |")
    print("""
[The Vanguard, start 63024](../../output/builds/vanguard.mp4) follows the picks and outcomes from the recorded simulation. This reconstruction shows 26 fields cleared for commitment, 13 for first promotions and 14 for the planner prioritizing first promotions. The one-each rule makes exactly the same choices as the middle company on this start. The main table gives the distribution across starts.

## Reproduce

From the game folder, run the following commands. The first command validates the existing archives and produces this report. Others regenerate the data in the current directory. Row order does not matter. The large test used the same game scripts with Node’s unwrapped VM global for throughput. The regular lab loader and browser replays check equivalence on examples.

```sh
python3 lab/build-report.py""")
    for key,(lo, count, control, rules, policies) in SPECS.items():
        print(f"node lab/build-study.js {lo} {count} {control} {rules} {','.join(policies)} | gzip > {key}.jsonl.gz")
    print('node lab/build-study.js fork 63022 11 | gzip > fork.jsonl.gz')
    print('```')


if __name__ == '__main__':
    report()
