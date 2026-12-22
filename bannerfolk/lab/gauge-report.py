"""How strong the armies of lab/gauge-study.js really are. Fields read twice (twice=1) give the reading error, whole hands (cards=1) how much a card is worth.
python3 -I lab/gauge-report.py a1.jsonl t1.jsonl c1.jsonl"""
import json,sys,math
from statistics import mean,pstdev,median
from collections import defaultdict
for f in sys.argv[1:]:
    R=[json.loads(l) for l in open(f)]
    O=[o for r in R for o in r['out']]
    print(f.split('/')[-1],len(R),'runs',len(O),'fields; cleared mean',round(mean(r['cleared'] for r in R),1),
      'clear 5/10/20:',[round(100*mean(r['cleared']>=k for r in R)) for k in(5,10,20)])
    L=lambda o:math.log(o['cards'][o['took']]['m'])
    print('  fields   n   middle  spread(log)  10%..90%   | left over after odds alone | share under 1, 1-1.2, 1.2-1.5, 1.5-2, 2+ | standing')
    for name,g in [('2-5',[o for o in O if o['n']<=5]),('6-10',[o for o in O if 6<=o['n']<=10]),('11-20',[o for o in O if 11<=o['n']<=20]),('21-30',[o for o in O if 21<=o['n']<=30]),('bosses',[o for o in O if o['boss']])]:
        if len(g)<9: continue
        y=[L(o) for o in g];x=[math.log(o['cards'][o['took']]['odds']) for o in g]
        mx,my=mean(x),mean(y);b=sum((a-mx)*(c-my) for a,c in zip(x,y))/sum((a-mx)**2 for a in x)
        res=pstdev([c-my-b*(a-mx) for a,c in zip(x,y)])
        m=sorted(math.exp(v) for v in y);q=lambda p:m[int(p*(len(m)-1))]
        sh=lambda lo,hi:round(100*mean(lo<=v<hi for v in m))
        print(f"  {name:7}{len(g):4}   {q(.5):.2f}   {pstdev(y):.2f}      {q(.1):.2f}..{q(.9):.2f}   | {res:.2f} (slope {b:+.2f}) | {sh(0,1)} {sh(1,1.2)} {sh(1.2,1.5)} {sh(1.5,2)} {sh(2,99)} | {mean(o['cards'][o['took']]['stand'] for o in g):.2f}")

# Reading error, and cards against each other.
def corr(a,b):
    x,y=mean(a),mean(b);return mean((p-x)*(q-y) for p,q in zip(a,b))
for f in sys.argv[1:]:
    O=[o for l in open(f) for o in json.loads(l)['out']]
    if 'm2' in O[0]['cards'][0]:
        a=[math.log(o['cards'][0]['m']) for o in O];b=[math.log(o['cards'][0]['m2']) for o in O]
        t=math.sqrt(corr(a,b));e=math.sqrt(mean((p-q)**2 for p,q in zip(a,b))/2)
        print(f"{len(O)} fields read twice: spread {pstdev(a):.3f} = real {t:.3f} + reading error {e:.3f}")
        continue
    H=[o for o in O if len(o['cards'])>1]
    if not H: continue
    print(len(H),'hands')
    for lo,hi in((2,5),(6,10),(11,22),(2,22)):
        g=[o for o in H if lo<=o['n']<=hi]
        w=[[math.log(c['m']) for c in o['cards']] for o in g]
        within=math.sqrt(mean(sum((x-mean(v))**2 for x in v)/(len(v)-1) for v in w))
        between=pstdev([mean(v) for v in w])
        lit=[mean(math.log(c['m']) for c in o['cards'] if c['lit'])-mean(math.log(c['m']) for c in o['cards'] if not c['lit']) for o in g if not o['cards'][0]['held'] and 0<sum(c['lit'] for c in o['cards'])<len(o['cards'])]
        up=[mean(math.log(c['m']) for c in o['cards'] if c['up'])-mean(math.log(c['m']) for c in o['cards'] if not c['up']) for o in g if 0<sum(c['up'] for c in o['cards'])<len(o['cards'])]
        print(f"  {lo}-{hi} n={len(g)} fields differ {between:.2f}, cards in a hand differ {within:.2f} (reading error included); lit card +{mean(lit):.2f} over the rest ({len(lit)}); training vs hiring {mean(up):+.2f} ({len(up)})")
