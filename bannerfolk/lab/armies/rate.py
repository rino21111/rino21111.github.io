"""How many of each fighter are one group, from fights between random groups.

python3 rate.py OUT.jsonl... [--write]     reads what rate.js wrote

A side is worth the sum of its groups. What the winner has left says how far
apart the two were: with A against B, about sqrt(1-(B/A)^2) of A is left. Fights
of several sizes also say who gets better in a crowd: for every fighter that is
how much more one is worth, as a log, when all groups are twice as big."""
import json, math, re, sys
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
PRIOR, LATE = .55, .22     # how far from the last guess anyone is likely to be
MIDDLE = 2                 # the counts are even at this size
ROW = r"(\w+):\['(\w+)',([\d.]+)(?:,(-?[\d.]+))?\]"


def table():
    text = (HERE / 'groups.js').read_text()
    return {i: float(n) for i, _k, n, _l in re.findall(ROW, text)}


def fit(fights, many, rounds=14):
    ids = sorted(many); at = {x: i for i, x in enumerate(ids)}; N = len(ids)
    seen = np.zeros(N); t = np.zeros(2 * N); noise = .4
    apart = np.array([math.copysign(-.5 * math.log(1 - min(.98, abs(f[2])) ** 2), f[2]) for f in fights])
    size = [math.log2((f[4] if len(f) > 4 else MIDDLE) / MIDDLE) for f in fights]
    pull = np.diag(np.r_[np.full(N, 1 / PRIOR ** 2), np.full(N, 1 / LATE ** 2)])
    for f in fights:
        for i, _n in f[0] + f[1]:
            seen[at[i]] += 1
    for _ in range(rounds):
        X = np.zeros((len(fights), 2 * N)); base = np.zeros(len(fights))
        for q, f in enumerate(fights):
            for side, sign in ((f[0], 1), (f[1], -1)):
                w = [n / many[i] * math.exp(t[at[i]] + size[q] * t[N + at[i]]) for i, n in side]; all_ = sum(w)
                base[q] += sign * math.log(all_)
                for (i, _n), x in zip(side, w):
                    X[q, at[i]] += sign * x / all_; X[q, N + at[i]] += sign * x / all_ * size[q]
        y = apart - base + X @ t
        t = np.linalg.solve(X.T @ X / noise ** 2 + pull, X.T @ y / noise ** 2)
        t[:N] -= np.average(t[:N], weights=seen + .01); t[N:] -= np.average(t[N:], weights=seen + .01)
    return ids, t[:N], t[N:], seen, float(np.std(apart - base))


if __name__ == '__main__':
    files = [f for f in sys.argv[1:] if not f.startswith('--')]
    fights = [json.loads(l) for f in files for l in open(f) if l.endswith(']\n')]
    many = table(); ids, t, late, seen, left = fit(fights, many)
    print(len(fights), 'fights,', round(seen.mean()), 'each; time', round(np.mean([f[3] for f in fights])), 's; spread before', round(float(np.std([f[2] for f in fights])), 2), 'left over', round(left, 2), 'moved', round(float(np.std(t)), 2))
    show = lambda t, o: ', '.join(f'{ids[i]} {t[i]:+.2f}' for i in o[:16])
    print('worth less than thought:', show(t, np.argsort(t)), '\nworth more:', show(t, np.argsort(-t)))
    print('best in small armies:', show(late, np.argsort(late)), '\nbest in big ones:', show(late, np.argsort(-late)))
    if '--write' in sys.argv:
        by = dict(zip(ids, zip(t, late)))
        def row(m):
            d, l = by[m[1]]
            n = float(np.format_float_positional(many[m[1]] * math.exp(-d), 3, fractional=False))
            return f"{m[1]}:['{m[2]}',{n:g}{f',{l:.2f}' if abs(l) >= .005 else ''}]"
        (HERE / 'groups.js').write_text(re.sub(ROW, row, (HERE / 'groups.js').read_text()))
        print('written')
