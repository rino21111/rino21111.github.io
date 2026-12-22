"""Summarise lab/picks-study.js output: python3 -I lab/picks-report.py a.jsonl b.jsonl"""
import json,sys,random
from statistics import mean,median
def load(f): return [json.loads(l) for l in open(f) if l.strip()]
def pct(a,b): return f'{100*a/b:5.1f}%' if b else '    - '
print(f'{"":26}{"runs":>5}{"hands":>6} {"split":>6} {"none":>6} {"all":>6} {"swing":>6} | {"answer":>6} {"other":>6} {"right":>6} | {"1st try":>7} {"clr5":>6} {"clr10":>6} {"clr20":>6} {"mean":>5} {"med":>4}')
for f in [a for a in sys.argv[1:] if a!="-v"]:
    rows=load(f); groups={}
    for r in rows: groups.setdefault(r['policy'],[]).append(r)
    for k,rs in groups.items():
        hs=[h for r in rs for h in r['hands']]; n=len(hs)
        split=sum(len({c['win'] for c in h['cards']})>1 for h in hs)
        none=sum(not any(c['win'] for c in h['cards']) for h in hs)
        alls=sum(all(c['win'] for c in h['cards']) for h in hs)
        sw=mean(max(c['left'] for c in h['cards'])-min(c['left'] for c in h['cards']) for h in hs) if hs else 0
        # Cards that answer one of the two enemy types on the scout line, against the rest of the same hand.
        a=[c['win'] for h in hs for c in h['cards'] if c['rank']>=0]; o=[c['win'] for h in hs for c in h['cards'] if c['rank']<0]
        # Of split hands holding both sorts, how often the answers did better: is the reason readable?
        good=bad=0
        for h in hs:
            A=[c['win'] for c in h['cards'] if c['rank']>=0]; O=[c['win'] for c in h['cards'] if c['rank']<0]
            if A and O and mean(A)!=mean(O):
                if mean(A)>mean(O): good+=1
                else: bad+=1
        ft=[x[2] for r in rs for x in r['fights'] if not x[1]]
        c=[r['cleared'] for r in rs]
        name=f.split('/')[-1].replace('.jsonl','')+' '+k
        print(f'{name:26}{len(rs):5}{n:6} {pct(split,n)} {pct(none,n)} {pct(alls,n)} {sw:6.2f} | {pct(sum(a),len(a))} {pct(sum(o),len(o))} {pct(good,good+bad)} | {pct(sum(ft),len(ft)):>7} {pct(sum(x>=5 for x in c),len(c))} {pct(sum(x>=10 for x in c),len(c))} {pct(sum(x>=20 for x in c),len(c))} {mean(c):5.1f} {median(c):4.0f}')
print('split: some card wins and another loses. none: every card loses. swing: gap in share standing. right: when answers and other cards differ, answers did better.')
if '-v' in sys.argv:
    for f in [a for a in sys.argv[1:] if a!='-v']:
        hs=[h for r in load(f) for h in r['hands']]
        print(f)
        def line(t,g):
            if not g: return
            A=[c['win'] for h in g for c in h['cards'] if c['rank']>=0]; O=[c['win'] for h in g for c in h['cards'] if c['rank']<0]
            print(f'  {t:14}{len(g):5} split {pct(sum(len({c["win"] for c in h["cards"]})>1 for h in g),len(g))}  answer wins {pct(sum(A),len(A))}  other {pct(sum(O),len(O))}  linked and answer {pct(sum(any(c["link"] and c["rank"]>=0 for c in h["cards"]) for h in g),len(g))}  none {pct(sum(not any(c["win"] for c in h["cards"]) for h in g),len(g))}')
        for t,lo,hi in(('fields 2-4',2,4),('boss 5',5,5),('6-9',6,9),('boss 10',10,10),('11-14',11,14),('boss 15',15,15),('16-25',16,25)): line(t,[h for h in hs if lo<=h['n']<=hi])
        for k in sorted({h.get('kind') or '' for h in hs}): line(k,[h for h in hs if (h.get('kind') or '')==k])
        line('covered',[h for h in hs if h.get('held')]); line('open',[h for h in hs if not h.get('held')])
