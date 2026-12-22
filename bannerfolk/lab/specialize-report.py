"""Read and validate the complete paired study, including alternate branches."""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median, mean
import gzip
import json
import runpy
import subprocess

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / 'output' / 'specialize'
previous = runpy.run_path(str(ROOT / 'build-report.py'))
pct, record, paired, values = (previous[k] for k in ('pct','record','paired','values'))
identity = previous['study']['identity']
NAMES = dict(plan='Plan ahead', collect='Take any synergy', greedy='Best partnership now',
             flex='Reconsider every field', strict='Stay with first specialty', once='One upgrade each')
MOVES = dict(wall='Counter-shot', down='Sweep', bleed='Pursuit', heal='Rescue')
MATCH = ['plan','collect','greedy','flex']
SPEC = {
    'main': (71000,128,'auto','specialize',list(NAMES)),
    'route': (72000,64,'fixed','specialize',MATCH),
    'timed': (71000,64,'manual','specialize',MATCH),
    'basic': (71000,64,'auto','basic',MATCH[:3]),
    'without': (71000,64,'auto','offers',MATCH[:3])
}
# Use the same tree lookup as combat to cross-check every recorded rank
# and readiness flag. Rebuilding these sets does not run a battle.
CATALOG = json.loads(subprocess.check_output(['node','-e',"""
const {F}=require('./discovery').engine('specialize');
const roles={};
for(const id of Object.keys(F.units)){
  if(!F.units[id].tree)continue;
  const p=F.marchSpecialize.role(id);
  roles[id]=[p?.k,p?.side,F.units[id].tree.from||null];
}
console.log(JSON.stringify(roles))
"""],cwd=ROOT))


def check(r):
    previous['verify'](r)
    prev = r['start']
    for e in r['events']:
        if not e['retry']:
            for uid, name in e['hand']:
                if uid:
                    assert CATALOG[name][2] == prev[uid - 1]
        prev = e['crew']
        sets = defaultdict(lambda: [0,0])
        for unit, rank in zip(prev, e['ranks']):
            k, j, _ = CATALOG[unit]
            if rank and k:
                sets[k][j] = max(sets[k][j], rank)
        assert {k for k, a in sets.items() if min(a)} == set(e['online'])
        advanced = {k for k,a in sets.items() if min(a)>=2 and r['rules']!='basic'}
        assert advanced == set(e['mastered'])
        for k, n in e['finishes'].items():
            assert k in advanced and 0 < n <= e['moves'][k]


def read(name):
    start, num, control, rules, keys = SPEC[name]
    groups = defaultdict(dict)
    missing = {(i,k) for i in range(start, start+num) for k in keys}
    with gzip.open(OUT/(name+'.jsonl.gz'),'rt') as f:
        for line in f:
            r = json.loads(line)
            i, k = r['index'],r['policy']
            missing.remove((i,k))
            assert (r['control'], r['rules']) == (control,rules)
            check(r)
            groups[i][k] = r
    assert not missing
    assert len({g['plan']['seed'] for g in groups.values()}) == num
    for g in groups.values():
        first = g['plan']
        encounters = {}
        for k, r in g.items():
            assert identity(r) == identity(first)
            # Every shared decision must give the same fight up to the
            # first different pick, including the same offer at the split.
            for a, b in zip(first['events'], r['events']):
                if a['pick'] != b['pick']:
                    assert all(a[t]==b[t] for t in ['hand','n','foes','land','scene'])
                    break
                assert a == b
            else:
                assert first['events'] == r['events']
            if control == 'fixed':
                for e in r['events']:
                    team = [e['land'],e['scene'],e.get('boss'),e['foes']]
                    assert encounters.setdefault(e['n'],team) == team
    return dict(groups)


def sibling(e):
    if e['retry'] or not e['pick'] or not e['pick'][0]:
        return None
    uid, unit = e['pick']
    k = CATALOG[unit][0]
    if k:
        return next((i for i,(u,t) in enumerate(e['hand'])
                     if u==uid and CATALOG[t][0] and CATALOG[t][0]!=k),None)


def forks(groups):
    expect = {}
    for i,g in groups.items():
        for j,e in enumerate(g['plan']['events']):
            slot = sibling(e)
            if slot is not None:
                expect[i] = (j,slot)
                break
    result = {}
    with gzip.open(OUT/'fork.jsonl.gz','rt') as f:
        for line in f:
            r = json.loads(line)
            i = r['index']
            j,slot = expect.pop(i)
            original = groups[i]['plan']
            assert identity(r) == identity(original)
            assert (r['policy'],r['control'],r['rules'])==('plan','auto','specialize')
            check(r)
            a,b = original['events'],r['events']
            assert a[:j]==b[:j]
            assert r['forced']==dict(field=a[j]['n'],slot=slot)
            assert all(a[j][key]==b[j][key] for key in ('hand','foes','land','scene'))
            assert b[j]['pick']==a[j]['hand'][slot]
            result[i]=r
    assert not expect
    return result


def delta(group, k, ref='plan', limit=100):
    return [min(limit,g[ref]['cleared'])-min(limit,g[k]['cleared']) for g in group.values()]


def table(group, keys):
    print('| Draft | Mean | Median | Clear 10 | 20 | 30 | 50 | Alive at 100 | Plan lead in fields [95%] | Farther / tied / shorter |')
    print('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
    for k in keys:
        v, d = values(group,k), delta(group,k)
        rates = ' | '.join(pct(x >= n for x in v) for n in (10,20,30,50))
        detail = '— | —' if k=='plan' else f'{paired(d)} | {record(d)}'
        print(f'| {NAMES[k]} | {mean(v):.2f} | {median(v):g} | {rates} | {v.count(100)} | {detail} |')
    print()


def used(r,field,n=100):
    return {k for e in r['events'] if e['n']<=n for k in e[field]}


def opportunity(rows):
    print('## Did planners get different companies?\n')
    print('Each count covers 128 starts including early deaths. Veteran uses are a subset of reactions. Reaching more fields gives more opportunities, so the field 10 columns hold the horizon constant.\n')
    print('| Strategy | Any move by 10 | Veteran use by 10 | Veteran pair ready | Veteran use ever | Two or more kinds used | All four kinds used |')
    print('|---|---:|---:|---:|---:|---:|---:|')
    for k in NAMES:
        group = [g[k] for g in rows.values()]
        counts = [sum(len(used(r,field,n))>=min_qty for r in group)
                  for field,n,min_qty in [('moves',10,1),('finishes',10,1),('mastered',100,1),
                                           ('finishes',100,1),('moves',100,2),('moves',100,4)]]
        print('| '+NAMES[k]+' | '+' | '.join(map(str,counts))+' |')
    print('\n| Move | Chosen as focus | Focus used | Focus used by veterans | Any use by Plan | Any use by collector |')
    print('|---|---:|---:|---:|---:|---:|')
    for m in MOVES:
        focus = [g['plan'] for g in rows.values() if g['plan'].get('goal')==m]
        counts = [len(focus),sum(m in used(r,'moves') for r in focus),sum(m in used(r,'finishes') for r in focus)]
        counts.extend(sum(m in used(g[k],'moves') for g in rows.values()) for k in ('plan','collect'))
        print('| '+MOVES[m]+' | '+' | '.join(map(str,counts))+' |')
    print(f"\n{sum(not g['plan'].get('goal') for g in rows.values())} planners never formed a pair. Focus is a drafting preference only. All companies can trigger other moves.\n")
    print('## Do the same conclusions hold across starters?\n')
    groups = defaultdict(dict)
    for i,g in rows.items():
        groups[g['plan']['company']][i] = g
        groups['Fresh' if i%2==0 else 'Returning'][i] = g
    print('| Group | Starts | Plan mean | Collector mean | Best now mean | Plan vs collector | Plan vs best now |')
    print('|---|---:|---:|---:|---:|---:|---:|')
    for name,g in sorted(groups.items()):
        fields = ' | '.join(f'{mean(values(g,k)):.2f}' for k in MATCH[:3])
        print(f"| {name} | {len(g)} | {fields} | {record(delta(g,'collect'))} | {record(delta(g,'greedy'))} |")
    print('\nThe journal and starting company rows overlap. Small subgroups are descriptive.\n')


def decisions(groups, swapped):
    print('## One branch, then the same planner\n')
    print(f"On {len(swapped)} of 128 starts the planner chose a promotion while a different specialty for that same fighter was on the same hand. On each start we forced that first alternative once. Then we let the planner develop the resulting company. We verified identical earlier fights and identical offers and enemies at the split. Runs without such a fork are excluded from this diagnostic only.\n")
    d, both_win, immediate = [], [], []
    for i, alt in swapped.items():
        first = groups[i]['plan']
        a, b = (next(e for e in r['events'] if e['n']==alt['forced']['field']) for r in (first,alt))
        lead = first['cleared'] - alt['cleared']
        d.append(lead)
        immediate.append(int(a['win'])-int(b['win']))
        if a['win'] and b['win']:
            both_win.append(lead)
    print(f"- First-attempt results (original only won / same result / alternative only won) were {record(immediate)}.")
    print(f"- After playing through, the original plan went farther, tied or fell short on {record(d)} starts. Mean difference was {paired(d)} fields, with a median absolute change of {median(map(abs,d)):g}.")
    print(f"- Both choices immediately won on {len(both_win)} starts. Among these, the eventual record was {record(both_win)}. This subset is descriptive.\n")
    print('A changed branch can alter later decisions, the discovery journal and enemies. This measures the total consequence of that initial decision.\n')
    print('## Why did two policies differ?\n')
    print('| Compare Plan with | Identical paths | First split was the same fighter | Different fighters or recruit | Plan record when paths split |')
    print('|---|---:|---:|---:|---:|')
    for k in list(NAMES)[1:]:
        different, branch = {}, 0
        for i,g in groups.items():
            for a,b in zip(g['plan']['events'],g[k]['events']):
                if a['pick'] != b['pick']:
                    different[i]=g
                    branch += int(a['pick'][0] == b['pick'][0] != 0)
                    break
        print(f'| {NAMES[k]} | {len(groups)-len(different)} | {branch} | {len(different)-branch} | {record(delta(different,k))} |')
    print('\nThe main test counts every start, including identical paths and failures to form a pair.\n')


def report():
    data = {s:read(s) for s in SPEC}
    rows = data['main']
    swapped = forks(rows)
    runs = [r for g in data.values() for group in g.values() for r in group.values()]
    for name in ('timed','basic','without'):
        for i,g in data[name].items():
            assert identity(rows[i]['plan'])==identity(g['plan'])
    print('# Bannerfolk · Is it worth building around a promotion branch?\n')
    print(f"{len(runs):,} simulated Marches across {len(rows)+len(data['route'])} distinct starts, plus {len(swapped)} alternate-branch replays. {sum(len(r['events']) for r in [*runs,*swapped.values()]):,} battles including Regroup.\n")
    print("""[Play locally](../pages/specialize.html) · [Results graphic](../../output/specialize/outcomes.png) · [Side-by-side battles](../../output/specialize/branch-duels.mp4) · [Whole March](../../output/specialize/branch.mp4)

## Verdict

The particular planner tested here did **not** reliably beat collecting partnerships. On the 128 Auto starts it used a veteran move by field 10 more often (47 vs 32), yet went farther only 42 times, tied 36 and fell short 50. Its average lead was −0.45 fields. The 95% interval spans −3.59 to +2.62. This experiment cannot rule out smaller differences.

The branches have consequences. In the 88 single-choice replays, both promotions won the immediate fight 86 times. Even so, the median absolute change to the final result was 10 clears. The initial pick can change later offers and enemies. That is evidence of sensitivity to choices, with no reliable advantage demonstrated for the planner.

I would keep this optional. A collector already earns deeper partnerships when upgrading linked fighters. On 104 of 128 starts, the first disagreement with the planner involved different fighters or a hire. Before adding more effects, test making that existing choice easier to read, especially which ally gains a new ability and what the other branch gives up.

## The prototype

The [existing draft](../../output/specialize/choice.png) gives 42 participating branches one specialty each. For example, a Pikeman becoming a Hoplite guards a shooter, while becoming a Halberdier lets him sweep after a stun. Other branches retain their normal skills and basic teamwork. No extra menu, commander input or currency is needed.

Both partners must earn one promotion in this March. [Promote both twice](../../output/specialize/veterans.png) to add an effect. These moves share the ordinary assist cooldown. Range, interruptions and survival still matter.

| Move | Trained pair | Both trained twice |
|---|---|---|
| Counter-shot | A shooter fires through an attacker who hits the guard | Pins the targets |
| Sweep | A melee ally sweeps a stunned target and nearby enemies | Also stuns the group |
| Pursuit | A hunter rushes a trapped or bleeding target | Heals the hunter on contact |
| Rescue | A healer helps a hurt frontliner and nearby allies | Shields healed fighters against shots and blasts |

The third card can show a fork on the same fighter, or compete with further training on a pair. A quiet hand can show two unfamiliar promotions. Only the selected form joins the company. The prototype uses a separate save and journal, initially copying discoveries from the normal journal. The banner picker fix applies across modes.

## Main test · 128 paired starts

Same seed, journal, starter, captain, banner, banner upgrade and Auto control within each start. Regroup always mirrors the formation. Offers follow the real roster. New discoveries can change later opponents. Half the journals were fresh and half were reconstructed from saved discovery runs. Pilot starts were excluded.

Fields cleared count through defeat or 100 fields, when surviving companies are still alive. The test stops there because enemy budgets eventually plateau. All records are farther / tied / shorter for Plan relative to each row. Intervals resample entire paired starts 5,000 times. They are exploratory 95% bootstrap intervals without adjustment for multiple comparisons.
""")
    table(rows,NAMES)
    print("""- **Plan ahead** values potential partners in the current company and a second promotion toward a veteran pair. After making its first match it favors that specialty, while still considering others.
- **Take any synergy** is the previous collector. It rewards any choice linking two trained fighters, including upgrades of existing pairs.
- **Best partnership now** values the strongest immediate improvement in currently usable pairs, including completing an advanced pair. It gives no credit for possible future training.
- **Reconsider every field** uses the same prospective evaluation as Plan without favoring the first specialty. **Stay with first specialty** gives no pairing credit outside the initial specialty.
- **One upgrade each** takes a first promotion whenever offered and then prefers recruits to deeper training.

The first five use the same individual strength and formation terms. No policy simulates future choices or sees future hands. The bots test these specific strategies. They do not measure human enjoyment or prove optimal play.

## How sensitive is the result to long runs?

Mean advantage for Plan when both runs stop at the indicated number of fields.
""")
    print('| Limit | vs collector | vs best now | vs reconsidering | vs strict focus | vs one each |')
    print('|---|---:|---:|---:|---:|---:|')
    for m in (10,20,30,50,100):
        print(f'| {m} | '+' | '.join(f'{mean(delta(rows,k,limit=m)):+.2f}' for k in list(NAMES)[1:])+' |')
    print()
    opportunity(rows)
    decisions(rows,swapped)
    print('## Fixed enemy route · 64 separate starts\n')
    print('A separate discovery journal updated solely from enemies locks enemy rosters, terrain and boss order. Each draft still responds to its own roster. All use Auto.\n')
    table(data['route'],MATCH)
    print('## Matched commander inputs · first 64 main starts\n')
    print('The designated captain receives the same attempted move at 1 second toward (620, 440) and the same banner attempts at 4 and 14 seconds. Death, cooldowns or an early finish can block a command. No tactical input depends on draft policy.\n')
    table(data['timed'],MATCH)
    print('## What did the veteran effect contribute?\n')
    print('These 64 starts repeat the same primary draft rules. The first comparison freezes pair responses at their first level. The second turns off special responses entirely. Ordinary traits, teamwork and the promotion system stay on. Both checks carry forward any downstream changes to discovery and later offers.\n')
    print('| Removed for comparison | Added fields for Plan | Added for collector | Added for best now | Change in Plan vs collector |')
    print('|---|---:|---:|---:|---:|')
    for key,title in [('basic','Extra ranks and effects'),('without','All special responses')]:
        g=data[key]
        changes={k:[rows[i][k]['cleared']-q[k]['cleared'] for i,q in g.items()] for k in MATCH[:3]}
        gap=[x-y for x,y in zip(changes['plan'],changes['collect'])]
        print('| '+title+' | '+' | '.join(paired(a) for a in [*changes.values(),gap])+' |')
    print('\n### First-level responses only\n')
    table(data['basic'],MATCH[:3])
    print('### All branch responses disabled\n')
    table(data['without'],MATCH[:3])
    print('## Watch the same fights side by side\n')
    print('[Game video](../../output/specialize/branch-duels.mp4) · Plan on the left, collector on the right. Matched first attempts, 2× speed, simultaneous slow motion on contact. Full totals include the subsequent retries and fights. Examples were chosen to show contrasting outcomes.\n')
    print('| Time | Start | Field | First attempt survivors | Full clears |')
    print('|---|---:|---|---:|---:|')
    for stamp,i,n in [('0:00',72008,7),('0:19',71002,10),('0:43',72002,11),('1:06',72001,27)]:
        g=(rows if i in rows else data['route'])[i]
        a,b=[next(e for e in g[k]['events'] if e['n']==n) for k in MATCH[:2]]
        assert a['foes']==b['foes'] and a['scene']==b['scene']
        print(f"| {stamp} | {i} | {n} · {a['land']} | {a['left']} / {b['left']} | {g['plan']['cleared']} / {g['collect']['cleared']} |")
    other=swapped[71047]
    assert other['forced']['field']==6 and other['cleared']==19
    assert [rows[71047][k]['cleared'] for k in MATCH[:3]]==[29,38,14]
    assert [e for e in other['events'] if e['n']<=12]==[e for e in rows[71047]['collect']['events'] if e['n']<=12]
    print("""
[Full March reconstruction](../../output/specialize/branch.mp4) · Wild Hunt, start 71047. At 0:12 an Archer can become a Hook-shot or Crossbowman. The planner clears 29 fields, the collector 38, and the immediate-pair strategy 14. Enemy rosters can diverge after field 8.

[One Archer, three outcomes](../../output/specialize/branch-choice.png) includes an additional replay. Changing the planner’s field 6 choice to Crossbowman yielded 19 clears. The collector chose the same Crossbowman, followed that exact path through field 12 and then chose a different upgrade at 13. A single card cannot explain the collector’s result.

[Banner picker before and after](../../output/specialize/banner-scroll.mp4) shows the reserved description height and compact landscape layout. Animated icons now paint one frame at a time on a stationary canvas. The selected banner moves while other choices stay still. Reduced motion keeps every icon still.

## Reproduce

From the game folder, the first command verifies and summarizes the included archives. The remaining commands regenerate data in the current directory. The large batches used Node’s unwrapped VM global for throughput. Stock-loader and browser replays checked specific examples.

```sh
python3 lab/specialize-report.py""")
    for key,(start,n,control,rules,keys) in SPEC.items():
        print(f"node lab/specialize-study.js {start} {n} {control} {rules} {','.join(keys)} | gzip > {key}.jsonl.gz")
    print('gzip -dc main.jsonl.gz | node lab/specialize-fork.js | gzip > fork.jsonl.gz')
    print('```')


if __name__=='__main__':
    report()
