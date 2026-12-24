"""Build the journey with full-strength groups: python3 lab/armies/build.py OUT

It changes the same lines of the game as the journey does (lab/journey/build.py)
and shares its road, its places and what it says about every fighter."""
import importlib.util, sys
from pathlib import Path

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / 'draft'))
from build import build
spec = importlib.util.spec_from_file_location('journey_build', here.parent / 'journey' / 'build.py')
journey = importlib.util.module_from_spec(spec); spec.loader.exec_module(journey)

# Nobody is marked as somebody's match: there is no such rule here.
changes = journey.changes + [
    ('js/march.js', "if (answers && s.field>1 && (phase==='choice'||phase==='ready')) {", 'if (false) {'),
    # The Phoenix raises more of the fallen when armies are bigger.
    ('js/standards.js', "phoenix:{time:6,up:3,say:'Raise up to 3 fallen fighters", "phoenix:{time:6,get up(){return FO.draftRules.fallen;},say:'Raise fallen fighters"),
    # Hundreds of fighters share their pictures: idle movement loops after 1.25
    # seconds, so the same few pictures come back, and more of them are kept.
    ('js/fine/pixels.js', 'const tick=Math.floor(s.time*12);', 'const tick=1.5*(Math.floor(s.time*8)%10);'),
    ('js/fine/pixels.js', 'if(frames.size>=1200){', 'if(frames.size>=2400){'),
    ('js/march.js', 'if (actor && (!answers || s.field>1 && answers.answer(actor.def?.id || actor.id,field))) {', 'if (false) {'),
]

if __name__ == '__main__':
    build(Path(sys.argv[1]), changes, ('groups.js', 'rules.js', 'abilities.js', 'journey.js', 'stage.js', 'places.js', 'road.js', 'screen.js', 'type.css', 'journey.css'),
          (here, here.parent / 'journey', here.parent / 'draft'), 'Bannerfolk armies',
          'A rough playable adventure for the game Bannerfolk. You choose a banner and a hero, and take them through two chapters. In each one you take turns with a rival to call groups of fighters to your side, from a lone troll to a horde of goblins, fight three battles, make quick stops to recruit or evolve a group, and meet a boss. Armies get bigger along the way. Pixel art. Also called an auto battler, a draft or a roguelite.')
