"""What the odds on a card are worth: how often the lit card and the others win, on eight dice (dice=8).
python3 -I lab/picks-words.py k1.jsonl"""
import json,sys
from statistics import mean
C=[]
for f in sys.argv[1:]:
    for l in open(f):
        for h in json.loads(l)['hands']:
            K=8
            lit=[c for c in h['cards'] if c['rank']==0]
            if h['held'] or not lit or len(lit)==len(h['cards']): continue
            for c in h['cards']: C.append((h['n'],c['odds']+(.1 if h['boss'] else 0),c['wins']/K,c['rank']==0,h['boss']))
print(len(C),'cards in hands with a lit card and another')
cuts=[0,.95,1.05,1.15,1.25,1.35,1.45,1.55,1.65,1.8,9]
for name,lo,hi in(('all',2,99),('2-5',2,5),('6-10',6,10),('11-20',11,20),('21+',21,99)):
    print(name)
    for a,b in zip(cuts,cuts[1:]):
        o=[c[2] for c in C if lo<=c[0]<=hi and a<=c[1]<b and not c[3]];t=[c[2] for c in C if lo<=c[0]<=hi and a<=c[1]<b and c[3]]
        if len(o)>4: print(f"   {a}-{b}: another card {100*mean(o):.0f}% ({len(o)})   the lit card {100*mean(t or [0]):.0f}% ({len(t)})")
