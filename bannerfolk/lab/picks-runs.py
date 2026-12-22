"""Whole games from lab/picks-study.js: how far, first tries won, standing after a win, tries a field.
python3 -I lab/picks-runs.py a.jsonl b.jsonl"""
import json,sys
from statistics import mean
print(f"{'':16} n  mean  clear 5/10/15/20/25 | first tries won: 2-5 6-10 11-20 21+ boss | standing after a win | walkovers (85%+) | tries a field")
for f in sys.argv[1:]:
    A={}
    for l in open(f):
        r=json.loads(l);A.setdefault(r['policy'],[]).append(r)
    for p,R in A.items():
        F=[x for r in R for x in r['fights']];one=[x for x in F if not x[1]]
        c=lambda g:f"{100*mean(x[2] for x in g):.0f}" if g else '-'
        cl=[round(100*mean(r['cleared']>=k for r in R)) for k in(5,10,15,20,25)]
        b=lambda lo,hi:[x for x in one if lo<=x[0]<=hi]
        won=[x for x in F if x[2] and x[0]>1]
        print(f"{f.split('/')[-1][:-6]:10}{p:6}{len(R):4} {mean(r['cleared'] for r in R):5.1f}  {cl} | {c(b(2,5))} {c(b(6,10))} {c(b(11,20))} {c(b(21,99))} {c([x for x in one if x[0]%5==0])} | {mean(x[3] for x in won):.2f} | {100*mean(x[3]>=.85 for x in won):.0f}% | {len(F)/max(1,len({(i,x[0]) for i,r in enumerate(R) for x in r['fights']})):.2f}")
