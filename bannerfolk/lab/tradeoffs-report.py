"""Check the actual runs, including the first meaningful promotion fork."""
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median, mean
import gzip
import json
import runpy

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / 'output' / 'tradeoffs'
old = runpy.run_path(str(ROOT / 'specialize-report.py'))
pct, record, paired, identity, check, used, catalog = (
    old[k] for k in ('pct', 'record', 'paired', 'identity', 'check', 'used', 'CATALOG'))
NAMES = dict(plan='Commit to a build', collect='Take any synergy',
             matched='Collector favoring its first move', prior='Earlier planner',
             finish='Finish any partnership', once='Upgrade everyone once', random='Random picks')
CORE = ['plan', 'collect', 'matched']
SPEC = {
    'main': (81000,192,'auto','tradeoffs',list(NAMES)),
    'route': (82000,96,'fixed','tradeoffs',CORE),
    'timed': (81000,96,'manual','tradeoffs',CORE),
    'old': (81000,96,'auto','old',CORE),
    'power': (81000,64,'auto','noExchange',CORE[:2]),
    'cards': (81000,64,'auto','oldHands',CORE[:2]),
    'recovery': (81000,64,'auto','oldRecovery',CORE[:2]),
    'ranks': (81000,64,'auto','oldRanks',CORE[:2]),
}
MOVES = old['MOVES']


def same(a,b,field=None):
    assert identity(a)==identity(b)
    for x,y in zip(a['events'],b['events']):
        if x['pick']!=y['pick']:
            assert all(x[t]==y[t] for t in ['hand','n','foes','land','scene'])
            if field is not None:
                assert x['n']==field
            return x,y
        assert x==y
    assert a['events']==b['events'] and field is None


def controls(r):
    # Rebuild candidate links from the roster BEFORE each choice, checking
    # actual member IDs and ranks rather than trusting the scoring policy.
    check(r)
    decisions=[]
    offered=accepted=0
    prev=r['start']
    ranks=[0]*5
    for e in r['events']:
        if e['retry']:
            continue
        sides = defaultdict(lambda:[0,0])
        for rank,unit in zip(ranks,prev):
            k,j,_ = catalog[unit]
            if k and rank:
                sides[k][j]=max(sides[k][j],rank)
        choices=[]
        for uid,unit in e['hand']:
            k,j,_ = catalog[unit]
            option=None
            if uid and k and sides[k][1-j]:
                rank=ranks[uid-1]+1
                option=dict(k=k,rank=rank,newMove=not min(sides[k]),
                            veteran=min(sides[k])<2<=min(rank,sides[k][1-j]))
            choices.append(option)
        if any(choices):
            offered+=1
            accepted+=int(bool(choices[e['hand'].index(e['pick'])]))
        if sum(map(bool,choices))>=2:
            decisions.append(dict(n=e['n'],options=choices,chosen=e['hand'].index(e['pick'])))
        prev,ranks=e['crew'],e['ranks']
    assert decisions==r.get('decisions',[]), r['index']
    return offered,accepted


def read(name):
    lo,n,control,rules,keys=SPEC[name]
    want={(i,k) for i in range(lo,lo+n) for k in keys}
    groups=defaultdict(dict)
    with gzip.open(OUT/(name+'.jsonl.gz'),'rt') as f:
        for line in f:
            r=json.loads(line)
            i,k=r['index'],r['policy']
            assert (r['control'],r['rules'])==(control,rules)
            want.remove((i,k))
            controls(r)
            groups[i][k]=r
    assert not want and len({g['plan']['seed'] for g in groups.values()})==n
    for g in groups.values():
        enemies={}
        for r in g.values():
            same(g['plan'],r)
            if control=='fixed':
                for e in r['events']:
                    sig=[e['scene'],e['land'],e.get('boss'),e['foes']]
                    assert enemies.setdefault(e['n'],sig)==sig
        if 'matched' in g:
            split=same(g['matched'],g['collect'])
            if split:
                a,b=split
                hand=next(d for d in g['matched']['decisions'] if d['n']==a['n'])
                assert all(hand['options'][a['hand'].index(t['pick'])] for t in split)
    return dict(groups)


def first_fork(r):
    for d in r.get('decisions',[]):
        if d['n']<=r['firstAt']:
            continue
        depth=next((j for j,c in enumerate(d['options']) if c and c['rank']==2),None)
        width=next((j for j,c in enumerate(d['options']) if c and c['newMove']),None)
        if depth is not None and width is not None and d['chosen'] in (depth,width):
            return d,depth,width


def forks(name,groups):
    expected={i:first_fork(g['plan']) for i,g in groups.items() if first_fork(g['plan'])}
    result={}
    with gzip.open(OUT/('single'+name+'.jsonl.gz'),'rt') as f:
        for line in f:
            r=json.loads(line)
            controls(r)
            i=r['index']
            d,deep,wide=expected.pop(i)
            a=groups[i]['plan']
            assert r['policy']=='plan' and r['rules']=='tradeoffs' and a['control']==r['control']
            assert a['firstMove']==r['firstMove'] and a['firstAt']==r['firstAt']<d['n']
            slot=wide if d['chosen']==deep else deep
            assert r['forced']==dict(field=d['n'],slot=slot,deep=deep,wide=wide)
            x,y=same(a,r,d['n'])
            assert y['pick']==x['hand'][slot]
            if name=='route':
                route={}
                for row in (a,r):
                    for e in row['events']:
                        sig=[e['scene'],e['land'],e.get('boss'),e['foes']]
                        assert route.setdefault(e['n'],sig)==sig
            if d['chosen']==wide:
                a,r,x,y=r,a,y,x
            result[i]=dict(n=d['n'],gap=a['cleared']-r['cleared'],new=d['options'][wide]['k'],
                           deep=d['options'][deep]['k'],veteran=d['options'][deep]['veteran'],
                           both=x['win'] and y['win'],wins=[x['win'],y['win']],
                           chosen=deep==d['chosen'],fields=[a['cleared'],r['cleared']])
            # Count only the replay in addition to the corresponding original.
            result[i]['extra']=r if d['chosen']==deep else a
    assert not expected
    return result


def delta(groups,k='plan',ref='collect'):
    return [g[k]['cleared']-g[ref]['cleared'] for g in groups.values()]


def table(g,keys):
    print('| Draft | Mean | Median | Clear 10 | 20 | 30 | 50 | Alive at 100 | Lead over collector [95%] | Farther / tie / shorter |')
    print('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|')
    for k in keys:
        v=[a[k]['cleared'] for a in g.values()]
        d=delta(g,k)
        rates=' | '.join(pct(x>=n for x in v) for n in (10,20,30,50))
        detail='— | —' if k=='collect' else f'{paired(d)} | {record(d)}'
        print(f'| {NAMES[k]} | {mean(v):.2f} | {median(v):g} | {rates} | {v.count(100)} | {detail} |')
    print()


def splits(groups):
    splits=Counter()
    for g in groups.values():
        split=same(g['matched'],g['collect'])
        if split:
            x,y=split
            h=next(d for d in g['matched']['decisions'] if d['n']==x['n'])
            a,b=[h['options'][x['hand'].index(t['pick'])] for t in split]
            splits['changed']+=1
            if a['rank']==2 and b['rank']==1:
                splits['depth']+=1
                splits['new']+=b['newMove']
    return splits


def chances(r):
    contested=[]
    for d in r.get('decisions',[]):
        moves=[o for o in d['options'] if o]
        if not (any(o['rank']==2 for o in moves) and any(o['rank']==1 for o in moves)):
            continue
        contested.append(d)
    return contested


def decision_table(g):
    print('| Strategy | Veteran move by 10 | Veteran move ever | Used 2+ moves | Competing hands | Chose second rank | Unique new move vs new veteran effect |')
    print('|---|---:|---:|---:|---:|---:|---:|')
    for k in CORE+['prior','finish']:
        q=[a[k] for a in g.values()]
        v10=sum(bool(used(r,'finishes',10)) for r in q)
        v=sum(bool(used(r,'finishes')) for r in q)
        wide=sum(len(used(r,'moves'))>=2 for r in q)
        hands=[d for r in q for d in chances(r)]
        took=sum((d['options'][d['chosen']] or {}).get('rank')==2 for d in hands)
        distinct=sum(any(o and o['newMove'] for o in d['options']) and
                     any(o and o['veteran'] for o in d['options']) for d in hands)
        print(f'| {NAMES[k]} | {v10} | {v} | {wide} | {len(hands)} | {took} | {distinct} |')
    print()


def read_all():
    sets={name:read(name) for name in SPEC}
    for name,g in sets.items():
        if name not in ('main','route'):
            for i,r in g.items():
                assert identity(sets['main'][i]['plan'])==identity(r['plan'])
    assert len({r['plan']['seed'] for name in ['main','route'] for r in sets[name].values()})==288
    singles={name:forks(name,sets[name]) for name in ['main','route']}
    return sets,singles


def compare(g,k,ref):
    d=delta(g,k,ref)
    return f'{paired(d)} fields, {record(d)} farther / tied / shorter'


def report(sets,single):
    g=sets['main']
    rows=[r for group in sets.values() for m in group.values() for r in m.values()]
    reruns=[f['extra'] for items in single.values() for f in items.values()]
    n=sum(len(r['events']) for r in rows+reruns)
    d=delta(g)
    print('# Bannerfolk · What did committing to a build buy?\n')
    print('[Results](../../output/tradeoffs/results.png) · [One changed choice](../../output/tradeoffs/one-pick.png)\n')
    print(f'{len(rows):,} full runs across 288 starting seeds, {len(reruns)} alternate paths, {n:,} battles including Regroup. The simulations end at defeat or 100 clears. {sum(bool(r.get("censored")) for r in rows+reruns)} paths reached that limit alive.\n')
    print(f'On 192 ordinary Auto starts, the planner cleared more fields {sum(x>0 for x in d)} times, tied {d.count(0)} times and cleared fewer {sum(x<0 for x in d)} times. Its paired lead over the collector was {paired(d)} fields.\n')
    print(f'Keeping the collector’s normal draft rules and changing priority only when linked cards compete yielded {compare(g,"matched","collect")}. Against simply finishing any pair, the same preference for the original move yielded {compare(g,"matched","finish")}.\n')
    print('**Verdict.** The planner brings veteran moves online earlier. Its advantage over taking any synergy is inconsistent. The best mean on Auto comes from finishing any partnership, and its lead disappears when counting only the first 50 fields. Under scripted commands, favoring the first move with the collector’s other priorities intact is worth a closer look. These results leave the case for permanent commitment unproven.\n')
    print('## What changed\n')
    print('A [Knight](../../output/tradeoffs/knight.png) can take the durable Paladin branch or the harder-hitting Lancer branch. The [third card](../../output/tradeoffs/pair.png) can now put a second promotion up against starting another partnership. [Phone preview](../../output/tradeoffs/choice-phone.png) · [Landscape](../../output/tradeoffs/landscape.png). No additional decision or commander input.\n')
    print('| Branch | Relative to the usual promoted form | Both partners trained twice |')
    print('|---|---|---|')
    print('| Counter-shot | +35% HP, −30% power | Pins enemies in the shot’s path |')
    print('| Rescue | +35% HP, −30% power | Shields healed allies |')
    print('| Sweep | +35% power, −30% HP | Stuns the group hit |')
    print('| Pursuit | +35% power, −30% HP | Heals the hunter on contact |\n')
    print('The exchange applies once to each of the 42 specialized paths. Power affects regular damage or healing. The draft shows final stats. Details explains the exchange. A recruit starts untrained even if its form already belongs to a branch. The lower paid rank now determines the response. Veteran pairs can respond after 1.25 seconds even following a regular assist. Base assist recovery stays at 2.5 seconds. Range, interruptions and survival still apply.\n')
    print('The prototype has separate progress and discovery keys. First use copies discoveries from the main journal. The launcher now uses the rules without the stat exchange. See [the handoff](../../HANDOFF.md) for the current settings.\n')
    print('## Main comparison\n')
    take=[controls(r['collect']) for r in g.values()]
    offered=sum(x for x,_ in take)
    accepted=sum(y for _,y in take)
    print(f'The collector chose a linked card in {accepted:,} of {offered:,} hands that offered one ({accepted/offered:.1%}). This includes extra partners for a known move and higher ranks. A truly new move type is measured separately below.\n')
    table(g,NAMES)
    print('The intervals are exploratory 95% paired bootstrap intervals from 5,000 resamples of entire starting seeds. Comparisons share starts. No adjustment for multiple comparisons. Long runs affect the mean, so the table also gives the median, milestones and the sign of each paired difference.\n')
    print('- **Commit** uses the earlier planner’s valuation of potential partners, roster strength and balance. After forming a partnership, when choosing between linked cards it prioritizes its first move, then completing a second rank, then training toward one.')
    print('- **Take any synergy** reuses the previous collector unchanged. It values every linked promotion equally, then weighs individual strength, first promotions and front-to-back balance. It can train veterans too.')
    print('- **Collector favoring its first move** keeps the collector’s preferences. Only when the usual pick already links and another linked promotion is available does it apply the commitment priority. This is the tighter test of commitment.')
    print('- **Finish any partnership** uses those same rules without favoring the first move. **Earlier planner** is the prior plan algorithm without the new priority. **Upgrade everyone once** takes a first promotion when possible and otherwise hires. **Random** draws uniformly from the legal hand. No drafter sees future choices or future opponents.\n')
    print('### How much do very long runs matter?\n')
    print('These are mean clears counting at most the first 20, 30, 50 or 100 fields of every March. All starts remain in every column.\n')
    print('| Strategy | First 20 | First 30 | First 50 | First 100 |')
    print('|---|---:|---:|---:|---:|')
    for k in CORE+['finish']:
        print(f'| {NAMES[k]} | '+' | '.join(f'{mean(min(r[k]["cleared"],limit) for r in g.values()):.2f}' for limit in [20,30,50,100])+' |')
    print('\n## How often was there a real choice?\n')
    print('The first three counts cover 192 starts, including early losses. Competing hands offered both a linked first promotion and a linked second promotion. The last column requires two effects the company has never unlocked. Longer runs can see more of these hands.\n')
    decision_table(g)
    s=splits(g)
    print(f'Changing only the collector’s priority changed at least one pick on {s["changed"]} of 192 starts. Of the first differences, {s["depth"]} invested in a second promotion over a first promotion. The collector would have gained an entirely new move type on {s["new"]} of those. The rest added a partner for an existing move.\n')
    print('## Change one promotion and resume the same plan\n')
    print('For each planner that had already committed, take the first hand where it picked between a second promotion for an existing partnership and a brand-new move type. Replay with the other card. Both sides use the identical planner afterward. Later recruits and decisions can differ. These are conditional results for companies that reached such a choice.\n')
    print('| Schedule | Eligible | Both win immediately | Chose depth originally | Depth / new move, mean clears | Depth lead [95%] | Farther / tie / shorter |')
    print('|---|---:|---:|---:|---:|---:|---:|')
    for key,q in single.items():
        a=list(q.values())
        diff=[f['gap'] for f in a]
        label='Live discovery' if key=='main' else 'Same foes'
        v=' / '.join(f"{mean(f['fields'][j] for f in a):.2f}" for j in [0,1])
        print(f'| {label} | {len(a)} | {sum(f["both"] for f in a)} | {sum(f["chosen"] for f in a)} | {v} | {paired(diff)} | {record(diff)} |')
    print('\nWithin those offers, separate promotions that unlock a veteran effect immediately from those that still need another pick. Numbers are small and the type of hand depends on earlier choices.\n')
    print('| Schedule | What deeper training offered | Starts | Depth lead [95%] | Farther / tie / shorter |')
    print('|---|---|---:|---:|---:|')
    for key,q in single.items():
        for unlocked in (True,False):
            gap=[r['gap'] for r in q.values() if r['veteran']==unlocked]
            label='Live discovery' if key=='main' else 'Same foes'
            kind='New veteran effect' if unlocked else 'Other second promotion'
            print(f'| {label} | {kind} | {len(gap)} | {paired(gap)} | {record(gap)} |')
    print('\n[Two field 9 forks](../../output/tradeoffs/one-pick.png) are examples from the identical-opponent control. Wild Hunt and the Wardens each have eight survivors with either promotion. At the end of the March the two companies favor opposite choices.\n')
    print('## Did it work for different starting companies?\n')
    print('Each row compares the same starting companies across policies. Small subgroups are descriptive.\n')
    print('| Start | Count | Plan | Any synergy | Collector favoring first move | Finish any pair |')
    print('|---|---:|---:|---:|---:|---:|')
    subgroups=[('Fresh journal',lambda r:r['index']%2==0),('Returning journal',lambda r:r['index']%2==1)]
    subgroups.extend((name,lambda r,n=name:r['company']==n) for name in sorted({m['plan']['company'] for m in g.values()}))
    for label,test in subgroups:
        a=[m for m in g.values() if test(m['plan'])]
        print(f'| {label} | {len(a)} | '+' | '.join(f'{mean(m[k]["cleared"] for m in a):.2f}' for k in CORE+['finish'])+' |')
    print('\n## Identical opponents · 96 independent Auto starts\n')
    print('On the main schedule, discovery changes the roster of eligible enemies. This control advances a shared journal from enemy sightings only. The encounter list matches on every shared field, including bosses. Offers still reflect the real company.\n')
    table(sets['route'],CORE)
    print('## Identical commander inputs · first 96 main starts\n')
    print('Same captain, banner and banner upgrade for each matched start. On each attempt the same script tries to move to (620, 440) at one second, then use the banner at four and fourteen seconds. Only completed commands are recorded. Death, cooldowns and early finishes can prevent a command. It does not react to the chosen build.\n')
    table(sets['timed'],CORE)
    print('## Isolating the new rules\n')
    print('The first 96 main seeds also ran under the previous branch prototype with the same decision rules.\n')
    table(sets['old'],CORE)
    print('Each component check reruns the first 64 main starts. Change is the shift in the planner’s lead caused by enabling that component, including any later differences in offers and enemies. These estimates overlap and cannot be added. The exchange can also change card valuations for both policies, so these are whole-run effects.\n')
    print('| Comparison | Seeds | Change for planner [95%] | Change for collector [95%] | Change in lead [95%] |')
    print('|---|---:|---:|---:|---:|')
    for name,label in [('old','All tradeoffs'),('power','HP and power exchange'),('cards','Competing offers'),('ranks','Shared rank strength'),('recovery','Veteran recovery')]:
        base=sets[name]
        a,b=delta(base),delta({i:g[i] for i in base})
        effect=lambda k: paired([g[i][k]['cleared']-base[i][k]['cleared'] for i in base])
        print(f'| {label} | {len(a)} | {effect("plan")} | {effect("collect")} | {paired([y-x for x,y in zip(a,b)])} |')
    print('\nThe offers check below counts hands with a linked first and second promotion competing, including additional partners for the same move. Each group uses the same 64 starts. The last column counts starts where an entirely new move could be chosen instead of deeper training and one of those two options was taken.\n')
    print('| Policy | Hand rules | Competing hands | All hands | Share | Starts with a new move fork |')
    print('|---|---|---:|---:|---:|---:|')
    old_hands=sets['cards']
    for k in ('plan','collect'):
        for label,source in [('Earlier',old_hands),('Tradeoffs',g)]:
            rows_here=[source[i][k] for i in old_hands]
            count=sum(len(chances(r)) for r in rows_here)
            n_hands=sum(1 for r in rows_here for e in r['events'] if e['hand'] and not e['retry'])
            total=sum(bool(first_fork(r)) for r in rows_here)
            print(f'| {NAMES[k]} | {label} | {count} | {n_hands} | {count/n_hands:.1%} | {total} |')
    print('\nThe draft software uses the same 60 Hz combat, retry and discovery rules as the game. A run starts with a fresh or reconstructed returning journal. All policies within each start share that journal, starting formation, captain, banner, upgrade, battle seeds and mirrored Regroup. A boss win restores Regroup. No failed openings were removed. Simulations measure performance and cannot establish how fun or readable this feels for a player.\n')
    print('## Watch the comparisons\n')
    print('The local recording `trade-duels.mp4` shows selected first attempts with the same enemies and Auto commander, at 2× speed with synchronized slow motion. Totals include later retries and choices.\n')
    print('| Time | Start | Field | Survivors, plan / collect | March clears |')
    print('|---|---:|---|---|---|')
    for stamp,i,n in [('0:00',82056,6),('0:18',82056,16),('0:41',82071,10),('1:00',82010,20)]:
        q=[sets['route'][i][k] for k in ('plan','collect')]
        p=[next(e for e in r['events'] if e['n']==n) for r in q]
        assert p[0]['foes']==p[1]['foes']
        print(f'| {stamp} | {i} | {n} · {p[0]["land"]} | {p[0]["left"]} / {p[1]["left"]} | {q[0]["cleared"]} / {q[1]["cleared"]} |')
    print('\nThe local recording `trade-run.mp4` reconstructs the decision logs on both sides. At 0:10, [Sea-wolf versus Hoplite](../../output/tradeoffs/trade-choice.png) on field 6 of start 82056. At 1:14, the same Valkyrie takes different branches on start 82009. Later picks differ as well. These examples illustrate both outcomes. The full samples above measure frequency.\n')
    print('## Reproduce\n')
    print('From the game directory, the first command validates the archives and prints this report. The others regenerate the data in the current directory. Large batches used an unwrapped Node VM global for throughput. Stock-loader replays and browser captures check selected examples.\n')
    print('```sh\npython3 lab/tradeoffs-report.py')
    for name,(lo,n,mode,rule,keys) in SPEC.items():
        print(f'node lab/tradeoffs-study.js {lo} {n} {mode} {rule} {",".join(keys)} | gzip > {name}.jsonl.gz')
    for name in single:
        print(f'gzip -dc {name}.jsonl.gz | node lab/tradeoffs-fork.js | gzip > single{name}.jsonl.gz')
    print('```')


if __name__=='__main__':
    report(*read_all())
