"""Does the draft keep asking questions? Hands by stretch of the March, a policy at a time:
python3 -I lab/picks-late.py a.jsonl b.jsonl"""
import json,sys
from statistics import mean
pc=lambda a:'%4.0f%%'%(100*mean(a)) if a else '   - '
split=lambda h:len({c['win'] for c in h['cards']})>1
for f in sys.argv[1:]:
    R={}
    for r in map(json.loads,open(f)): R.setdefault(r['policy'],[]).append(r)
    for k,rs in R.items():
        print(f"{f.split('/')[-1]} {k}: {len(rs)} runs, mean {mean(r['cleared'] for r in rs):.1f}")
        print('  fields  hands covered offered  split | open: lit wins others win | none wins  1st tries | best word: Even Risky Long')
        for a,b in((2,5),(6,10),(11,15),(16,20),(21,25),(26,30),(31,40)):
            g=[h for r in rs for h in r['hands'] if a<=h['n']<=b]
            ft=[x[2] for r in rs for x in r['fights'] if a<=x[0]<=b and not x[1]]
            if len(g)<8: continue
            o=[h for h in g if not h['held']]
            L=[c['win'] for h in o for c in h['cards'] if c['rank']==0];U=[c['win'] for h in o for c in h['cards'] if c['rank']!=0]
            off=[any(c['rank']==0 for c in h['cards']) and any(c['rank']!=0 for c in h['cards']) and not h['held'] for h in g]
            word=lambda h:min((lambda v:0 if v<1.1 else 1 if v<1.3 else 2)(c['odds']+(.1 if h['boss'] else 0)) for c in h['cards'] if c['rank']!=0)
            W=[word(h) for h,x in zip(g,off) if x]
            print(f"  {a:2}-{b:2} {len(g):6} {pc([h['held'] for h in g])}   {pc(off)}  {pc([split(h) for h in g])} |     {pc(L)}      {pc(U)}  |   {pc([not any(c['win'] for c in h['cards']) for h in g])}      {pc(ft)} |           {pc([w==0 for w in W])} {pc([w==1 for w in W])} {pc([w==2 for w in W])}")
