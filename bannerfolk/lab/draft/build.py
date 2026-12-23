"""Build the rough draft as its own page: python3 lab/draft/build.py OUT

The game's files stay as they are. This copies the page, joins its scripts and
styles into a few files, and changes the handful of lines the draft needs. It
stops if one of those lines is no longer there."""
import re, sys
from pathlib import Path

here = Path(__file__).resolve().parent
game = here.parent.parent

# (file, the line as it is, the line in the draft)
CHANGES = [
    # A drafted squad fights as it is: no training, so both sides are equal.
    ('js/march-company.js', 'function train(u,p) {', 'function train(u,p) {\n  return;'),
    # Strengths and weaknesses count on both sides, from the first blow.
    ('js/march-company.js', 'return FO.startBattle(battleSeed(s),units=>{',
     'return FO.startBattle(battleSeed(s),units=>{\n    FO.draftRules.rally(units,FO.draft.match);'),
    ('js/march.js', 'const battlefield = roads ? FO.marchFields.route : FO.marchFields.make;',
     'const battlefield = (n,seed,known) => ({...FO.marchFields.route(n,seed,known),boss:false,bossId:undefined,foes:FO.draft.foes});'),
    ('js/march.js', 'function advance() {', "function advance() {\n  phase='drafted'; $('marchSkip').hidden=true; return FO.draft.won(outcome,s);"),
    ('js/march.js', 'function result() {', 'function result() {\n  return FO.draft.lost(outcome,s);'),
    ('js/march.js', 'function exit() {', 'function exit() {\n  return;'),
    ('js/march.js', 'function heading(n,land) {', "function heading(n,land) {\n  $('marchField').textContent=FO.draft.title; $('marchName').textContent=land.name; return;"),
    ('js/march.js', 'FO.march = {enter,', """function play(plan) {
  if (!editor) { saved=plan; enter(); return; }
  impact?.clear(); s=plan; save(s); deploy(); root.focus({preventScroll:true});
}
FO.march = {play,enter,"""),
    ('js/main.js', '  const dt = Math.min(0.1, (now - last) / 1000); last = now;',
     '  const dt = Math.min(0.1, (now - last) / 1000); last = now;\n  if (FO.draft.frame || FO.draft.wait) { acc = 0; FO.draft.frame?.(dt); requestAnimationFrame(frame); return; }'),
]

def build(out, changes=CHANGES, files=('rules.js', 'stage.js', 'screen.js', 'screen.css'), folders=(here,), title='Bannerfolk draft', about=''):
    """Write the page to `out`. `files` are looked for in `folders`, in order."""
    out.mkdir(parents=True, exist_ok=True)

    def read(name):
        text = (game / name).read_text()
        for file, old, new in changes:
            if file == name:
                if text.count(old) != 1:
                    sys.exit(f'{file} no longer has exactly one: {old}')
                text = text.replace(old, new)
        return text

    page = (game / 'index.html').read_text()
    scripts = re.findall(r'<script src="([^"?]+)[^"]*"></script>', page)
    sheets = re.findall(r'<link rel="stylesheet" href="([^"?]+)[^"]*">', page)
    css = '\n'.join(read(f) for f in sheets)
    # The two pictures in the styles belong to the sandbox, which is out of sight.
    css = re.sub(r'url\((?!["\']?(?:data:|#))[^)]*\)', 'none', css)
    (out / 'game.css').write_text(css)

    mode = "\n;window.FO.flags.home=false;window.FO.draft={wait:true,title:''};\n"
    parts = [[], [], [], []]
    for i, f in enumerate(scripts):
        code = f'/* {f} */\n{read(f)}\n;\n'
        if f == 'js/core.js':
            code += mode
        parts[min(3, i * 4 // len(scripts))].append(code)
    for i, p in enumerate(parts):
        (out / f'game{i + 1}.js').write_text(''.join(p))
    for f in files:
        (out / f).write_text(next(d / f for d in folders if (d / f).exists()).read_text())

    def tags(kind, form):
        return '\n'.join(form.format(f) for f in files if f.endswith(kind))

    body = re.search(r'<body>(.*?)<script src=', page, re.S).group(1)
    (out / 'index.html').write_text(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="claude:search" content="{about}">
<meta name="theme-color" content="#101826">
<link rel="stylesheet" href="game.css">
{tags('.css', '<link rel="stylesheet" href="{}">')}
</head>
<body>
{body}
<section id="draft" aria-label="{title}"><p class="d-load">Loading the fighters…</p></section>
{''.join(f'<script src="game{i + 1}.js"></script>' + chr(10) for i in range(4))}{tags('.js', '<script src="{}"></script>')}
</body>
</html>
''')
    print('built', out, [(p.name, p.stat().st_size) for p in sorted(out.iterdir())])


if __name__ == '__main__':
    build(Path(sys.argv[1]), about='A rough playable test of a draft for the game Bannerfolk. You and an enemy captain take turns picking fighters who stand on the battlefield, each good against one kind of fighter. Then the two squads fight and you keep a few for the next match. Pixel-art fighters on autumn, snow and forest fields. Also called an auto battler or a football-style draft.')
