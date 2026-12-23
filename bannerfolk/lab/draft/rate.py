#!/usr/bin/env python3
"""Reads the fights from rate.js and evens the fighters out.

    python3 rate.py STEP FILES...

Works out how much each fighter adds to a squad once the matchups are taken
into account, prints it, and moves the strengths in rules.js against it. STEP
is how far to move them: .6 is a good size, and 0 only prints.
"""
import json, math, re, sys
from pathlib import Path
import numpy as np

RULES = Path(__file__).with_name('rules.js')
ROW = re.compile(r"(\w+):\['(\w+)','([\w ]+)',([\d.]+)\]")

step = float(sys.argv[1])
fights = [json.loads(line) for name in sys.argv[2:] for line in open(name)]
rules = RULES.read_text()
strength = {m[1]: float(m[4]) for m in ROW.finditer(rules)}
ids = sorted(strength)
at = {name: n for n, name in enumerate(ids)}

# One column a fighter, then the matchups, then which side of the field.
X = np.zeros((len(fights), len(ids) + 2))
won = np.array([f['win'] for f in fights], float)
for row, f in zip(X, fights):
    for name in f['mine']:
        row[at[name]] += 1
    for name in f['foe']:
        row[at[name]] -= 1
    row[-2:] = f['edge'], 1
ridge = np.full(X.shape[1], 3.)
ridge[-2:] = .01
w = np.zeros(X.shape[1])
for _ in range(30):
    p = 1 / (1 + np.exp(-X @ w))
    H = (X * (p * (1 - p))[:, None]).T @ X + np.diag(ridge)
    w += np.linalg.solve(H, X.T @ (won - p) - ridge * w)
error = np.sqrt(np.diag(np.linalg.inv(H)))

print(f'{len(fights)} fights. A matchup is worth {w[-2]:.3f} +- {error[-2]:.3f}.')
print(f'Fighters differ by {w[:-2].std():.2f}, of which about {error[:-2].mean():.2f} is luck.')
order = sorted(ids, key=lambda name: -w[at[name]])
for word, some in ('Strongest', order[:6]), ('Weakest', order[-6:]):
    print(word + ':', ', '.join(f'{name} {w[at[name]]:+.2f}' for name in some))
if step:
    def move(m):
        k = min(3, max(.08, strength[m[1]] * math.exp(-step * w[at[m[1]]])))
        return f"{m[1]}:['{m[2]}','{m[3]}',{k:.2f}]"
    RULES.write_text(ROW.sub(move, rules))
