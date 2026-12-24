"""What boss.js found: what a leader and every kind are worth against each boss."""
import json, math, sys
import numpy as np
kinds = 'foot armour fast flyer shooter caster giant'.split()
rows = [json.loads(l) for f in sys.argv[1:] for l in open(f) if l.endswith(']\n')]
for boss in sorted({r[0] for r in rows}):
    mine = [r for r in rows if r[0] == boss]; t = np.zeros(9)     # kinds, the boss, the hero
    y0 = np.array([math.copysign(-.5 * math.log(1 - min(.98, abs(r[5])) ** 2), r[5]) for r in mine])
    for _ in range(15):
        X = np.zeros((len(mine), 9)); base = np.zeros(len(mine))
        for q, r in enumerate(mine):
            w = np.zeros(9); b = r[3] * math.exp(t[7])
            for k, _i, n in r[1]: w[kinds.index(k)] += n * math.exp(t[kinds.index(k)])
            w[8] = r[4] * math.exp(t[8]); a = w.sum()
            base[q] = math.log(a) - math.log(r[2] + b); X[q] = w / a; X[q, 7] = -b / (r[2] + b)
        t = np.linalg.solve(X.T @ X / .16 + np.eye(9) * 6, X.T @ (y0 - base + X @ t) / .16)
    print(boss, len(mine), 'won', round(sum(r[5] > 0 for r in mine) / len(mine), 2), 'time', round(np.mean([r[6] for r in mine])), 'left', round(float(np.std(y0 - base)), 2), ' '.join(f'{k} {x:+.2f}' for k, x in zip(kinds + ['BOSS', 'HERO'], t)))
