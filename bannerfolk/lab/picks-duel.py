"""Bots against the always-lit bot, start by start: python3 -I lab/picks-duel.py a.jsonl b.jsonl"""
import json,sys,random
from statistics import mean
random.seed(1)
def ci(d):
    m=sorted(mean(random.choices(d,k=len(d))) for _ in range(3000)); return '[%+.2f,%+.2f]'%(m[75],m[2924])
for f in sys.argv[1:]:
    R={}
    for r in map(json.loads,open(f)): R.setdefault(r['policy'],{})[r['index']]=r
    print(f.split('/')[-1])
    for k,v in R.items():
        c=[r['cleared'] for r in v.values()]
        ds=[(d,next(x[2] for x in r['fights'] if x[0]==d['n'] and not x[1])) for r in v.values() for d in r['dares']]
        sk=[w for d,w in ds if d['skip']]; lt=[w for d,w in ds if not d['skip']]
        ft=[x[2] for r in v.values() for x in r['fights'] if not x[1]]
        p=lambda a:'%3.0f%%(%d)'%(100*mean(a),len(a)) if a else '  -  '
        line=f"  {k:8}{len(c):4} mean {mean(c):5.2f}  clr5/10/20 {100*mean(x>=5 for x in c):3.0f}/{100*mean(x>=10 for x in c):3.0f}/{100*mean(x>=20 for x in c):3.0f}  1st {100*mean(ft):4.1f}%  open: skip {p(sk)} lit {p(lt)}"
        if 'answer' in R and k!='answer':
            d=[v[i]['cleared']-R['answer'][i]['cleared'] for i in v if i in R['answer']]
            line+=f"  vs lit {mean(d):+.2f} {ci(d)} {sum(x>0 for x in d)}/{sum(x==0 for x in d)}/{sum(x<0 for x in d)}"
        print(line)
