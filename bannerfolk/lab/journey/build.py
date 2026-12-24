"""Build the rough journey as its own page: python3 lab/journey/build.py OUT

It is the rough draft's page (lab/draft/build.py) with a road round it, so it
changes the same lines of the game, and a few more to borrow the title scene."""
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / 'draft'))
from build import CHANGES, build

FIELD = 'const battlefield = roads ? FO.marchFields.route : FO.marchFields.make;'
SCENE = 'js/home-scene.js'
changes = [c for c in CHANGES if c[1] != FIELD] + [
    ('js/march.js', FIELD,
     'const battlefield = (n,seed,known) => ({...FO.marchFields.route(n,seed,known),boss:false,bossId:undefined,foes:FO.draft.foes,scene:FO.draft.scene,name:FO.draft.name});'),
    # The hero is called by name in the fight too.
    ('js/march.js', "$('marchLeadName').textContent=u?u.def.name:", "$('marchLeadName').textContent=u?FO.draft.called?.(u)||u.def.name:"),
    ('js/march.js', "phase==='ready'?u.maxHp+' HP'", "phase==='ready'?(FO.draft.health?.(u)||u.maxHp)+' HP'"),
    # The road is the title's picture: no wordmark or menu, lands of its own, the
    # hero in front, and Vale larger as he gets nearer, with who he has raised.
    (SCENE, 'if (!FO.flags.home || !FO.fine) return;', 'if (!FO.fine) return;'),
    (SCENE, 'land=lands[show.land]||lands[3];', 'land=show.look||lands[show.land]||lands[3];'),
    (SCENE, '  logo(c,t);\n}', '}'),
    (SCENE, 'if (art.button) cloth(c,t,art.button);', ''),
    (SCENE, 'const pose=loom(fine.frame(def,plain(def,reduced.matches?0:floor(t*8)*3))),',
     'const pose=FO.draft.near(fine.frame(def,plain(def,reduced.matches?0:floor(t*8)*3)),show.near),'),
    (SCENE, "air.addColorStop(0,mix(land.host,land.haze,.02)+'e6');air.addColorStop(.6,mix(land.host,land.haze,.14)+'ec');",
     "air.addColorStop(0,mix(land.host,land.haze,.02)+'9c');air.addColorStop(.6,mix(land.host,land.haze,.14)+'b4');"),
    (SCENE, '  giant(c,t);\n', '  if (show.boss) giant(c,t);\n  FO.draft.host(c,t,show,x=>q(hostHill(x)),W*hostAt(),land,(d,k)=>fine.frame(d,plain(d,k)));\n'),
    (SCENE, 'picked=[bearer];\n  let used=size(bearer);', 'picked=[];\n  let used=-9;'),
    (SCENE, 'const row=[picked[0]];', 'const row=picked.slice(0,1);'),
]

if __name__ == '__main__':
    build(Path(sys.argv[1]), changes, ('rules.js', 'roster.js', 'abilities.js', 'signs.js', 'journey.js', 'stage.js', 'places.js', 'road.js', 'screen.js', 'type.css', 'screen.css', 'journey.css'),
          (here, here.parent / 'draft'), 'Bannerfolk journey',
          'A rough playable adventure for the game Bannerfolk. You choose a banner and a hero, and take them through two chapters. In each one you take turns with a rival to call fighters to your side, fight three battles, make quick stops to recruit or evolve somebody, and meet a boss. Fighters set each other up in combinations, and your team goes on to the next chapter. Pixel art. Also called an auto battler, a draft or a roguelite.')
