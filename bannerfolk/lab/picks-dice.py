"""Does the pick matter, or was it the dice? Reads hands replayed with dice=K (each card on K sets of dice):
python3 -I lab/picks-dice.py a.jsonl b.jsonl"""
import json,random,sys
from statistics import mean
random.seed(1)
for f in sys.argv[1:]:
    H=[h for l in open(f) for h in json.loads(l)['hands']]
    K=max(c['wins'] for h in H for c in h['cards'])
    p=lambda c:c['wins']/K
    print(f.split('/')[-1],len(H),'hands,',K,'dice a card')
    print('  fields hands | split on one roll, real split* | best-worst best-chosen chosen-random | card is a sure thing | standing after a win')
    for a,b in((2,5),(6,10),(11,20),(21,35),(2,35)):
        g=[h for h in H if a<=h['n']<=b]
        if not g: continue
        one=mean(len({c['win'] for c in h['cards']})>1 for h in g)
        # A real split: two cards at least three wins in eight apart, more than
        # chance gives. chance: the same, had every card in the hand been equal.
        gap=lambda ws:(max(ws)-min(ws))/K
        real=mean(gap([c['wins'] for c in h['cards']])>=.375 for h in g)
        luck=mean(mean(gap([sum(random.random()<q for _ in range(K)) for _ in h['cards']])>=.375 for _ in range(40)) for h in g for q in [mean(map(p,h['cards']))])
        same=mean(gap([c['wins'] for c in h['cards']])==0 for h in g)
        bw=mean(max(map(p,h['cards']))-min(map(p,h['cards'])) for h in g)
        bc=mean(max(map(p,h['cards']))-p(h['cards'][h['chosen']]) for h in g)
        cr=mean(p(h['cards'][h['chosen']])-mean(map(p,h['cards'])) for h in g)
        cs=[c for h in g for c in h['cards']]
        print(f"  {a:2}-{b:2} {len(g):5} |  {100*one:3.0f}%  {100*real:3.0f}% (luck alone {100*luck:.0f}%), no difference {100*same:.0f}% |  {100*bw:.0f}  {100*bc:.0f}  {100*cr:+.1f} | {100*mean(c['wins'] in (0,K) for c in cs):.0f}% ({100*mean(c['wins']==K for c in cs):.0f}% always win) | {100*mean(c['stand'] for c in cs if c['wins']==K):.0f}%")
