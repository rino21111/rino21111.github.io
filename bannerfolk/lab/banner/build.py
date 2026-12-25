"""Build the test with patches as its own page: python3 lab/banner/build.py OUT

One chapter: five battles and a boss. After a battle you may give up a fighter
for good, and they become a patch of your banner. It is built like the rough
journey (lab/journey/build.py), with fewer rules and none of its signs."""
import importlib.util, sys
from pathlib import Path

here = Path(__file__).resolve().parent
journey, draft = here.parent / 'journey', here.parent / 'draft'
sys.path.insert(0, str(draft))
spec = importlib.util.spec_from_file_location('journey_build', journey / 'build.py')
theirs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(theirs)

STANDARDS, RING = 'js/standards.js', 'js/fine/standard-fx.js'
changes = theirs.changes + [
    # The hero carries a banner, but it does nothing by itself: the patches do.
    (STANDARDS, 'function tick(dt) {', 'function tick(dt) {\n  return;'),
    (STANDARDS, 'function activate(u) {', 'function activate(u) {\n  return false;'),
    (STANDARDS, 'function lastCall(u) {', 'function lastCall(u) {\n  return;'),
    (RING, 'function range(c,z,u) {', 'function range(c,z,u) {\n  return;'),
    (RING, 'const bearer=FO.flags.oneRaise &&', 'const bearer=false &&'),
]

if __name__ == '__main__':
    theirs.build(Path(sys.argv[1]), changes,
        ('rules.js', 'roster.js', 'strength.js', 'abilities.js', 'patches.js', 'even.js', 'chapter.js', 'stage.js', 'road.js', 'cloth.js', 'screen.js', 'type.css', 'journey.css', 'banner.css'),
        (here, journey, draft), 'Bannerfolk patches',
        'A rough playable test for the game Bannerfolk: three chapters of five battles and a boss each. You take turns with a rival to pick fighters. After a battle you may give up one fighter for good, who becomes a patch of your banner, and everyone else gets a piece of what they did. Every boss you beat leaves a power on the banner. Pixel art. Also called an auto battler, a draft or a roguelite.')
