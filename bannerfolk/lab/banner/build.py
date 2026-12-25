"""Build the test with patches as its own page: python3 lab/banner/build.py OUT

Three chapters of five battles and a boss. After a battle you may give up a
fighter for good, and they become a patch of your banner: you can call them back
once in every battle. It is built like the rough journey (lab/journey/build.py),
with fewer rules and none of its signs."""
import importlib.util, sys
from pathlib import Path

here = Path(__file__).resolve().parent
journey, draft = here.parent / 'journey', here.parent / 'draft'
sys.path.insert(0, str(draft))
spec = importlib.util.spec_from_file_location('journey_build', journey / 'build.py')
theirs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(theirs)

STANDARDS, RING, MARCH = 'js/standards.js', 'js/fine/standard-fx.js', 'js/march.js'
changes = theirs.changes + [
    # The hero carries a banner, but it does nothing by itself: the patches do.
    (STANDARDS, 'function tick(dt) {', 'function tick(dt) {\n  return;'),
    (STANDARDS, 'function activate(u) {', 'function activate(u) {\n  return false;'),
    (STANDARDS, 'function lastCall(u) {', 'function lastCall(u) {\n  return;'),
    (RING, 'function range(c,z,u) {', 'function range(c,z,u) {\n  return;'),
    (RING, 'const bearer=FO.flags.oneRaise &&', 'const bearer=false &&'),
    # Time nearly stops while you aim, and hand.js draws on the field.
    (MARCH, 'const step = dt*speed*(FO.bannerMoment?.pace(dt,speed) ?? 1);', 'const step = dt*speed*(FO.draft.slow?.() ?? 1);'),
    (MARCH, '  lead?.draw(pen,v,reduced.matches);', '  lead?.draw(pen,v,reduced.matches);\n  if (phase===\'fight\') FO.draft.draw?.(pen,v);'),
    # Whoever is sent somebody's way goes there and stays, also in the middle of friends.
    ('js/march-leader.js', 'const w = FO.world, commander=FO.flags.marchCommander;', 'const w = FO.world, commander=true;'),
    ('js/march-leader.js', "destination.hold=w.time+(FO.flags.marchRally?5:2.5);", 'destination.hold=Infinity;'),
    # Also where the way ends sooner: at the edge of the field, or behind somebody.
    ('js/march-leader.js', 'destination = u ? null : {x:FO.clamp(point.x,0,FO.W),y:FO.clamp(point.y,0,FO.H),until:w.time+8};', 'destination = u ? null : {...FO.patches.within(point,20),until:w.time+8};'),
    ('js/march-leader.js', '} else if (w.time>destination.until || w.time>=destination.stalled) destination=null;', '} else if (w.time>destination.until || w.time>=destination.stalled) { destination.x=body.x; destination.y=body.y; destination.hold=Infinity; }'),
    # A blow that knocks them down doesn't make them forget where they were sent.
    ('js/march-leader.js', '    destination=order.target=null;\n    release();\n    return;', '    if (!actor.alive || w.mode!==\'running\') destination=order.target=null;\n    release();\n    return;'),
    (MARCH, '      focus=focus===pointer.unit?null:pointer.unit;', '      focus=null;'),
    # No rings from the game's own hints before a fight.
    (MARCH, 'if (answers && s.field>1 && (phase===\'choice\'||phase===\'ready\')) {', 'if (false) {'),
    # No numbers over whoever the hero hits.
    ('js/march-leader.js', '  if (!actor || source!==actor || victim.side===actor.side || !amount) return;', '  return;'),
    # Fighters as large as the screen allows: the camera also comes closer again.
    (MARCH, 'const z = min(target.z,cam.z);\n  let x = cam.x, y = cam.y;', 'const z = target.z;\n  let x = target.x, y = target.y;'),
    (MARCH, 'const k=phase===\'won\'?min(1,dt*10):min(1,dt*6);', 'const k=min(1,dt*(phase===\'won\'?10:target.z<cam.z?4:.9));'),
    # The picture stands still while you aim.
    (MARCH, 'if (manual || pointer || reduced.matches && phase!==\'won\') return;', 'if (manual || pointer || FO.hand?.aim || reduced.matches && phase!==\'won\') return;'),
    # Whoever has yet to come is not in the picture.
    (MARCH, 'const pad = max(u.banner?72:45,(u.def?.r||16)*2.4+10);', 'if (FO.draft.waiting?.(u)) continue;\n    const pad = (u.def?.r||16)*1.7+12;'),
    (MARCH, 'const z = min(v.vw*.91/max(490,x1-x0),height/max(330,y1-y0),2.55);', 'const z = min(v.vw*.97/max(300,x1-x0),height/max(250,y1-y0),2.2);'),
    (MARCH, 'banners && v.vw<=680 && v.vh>480 ? 164', 'banners && v.vw<=680 && v.vh>480 ? 76+(FO.draft.handHeight?.()||88)'),
]

if __name__ == '__main__':
    theirs.build(Path(sys.argv[1]), changes,
        ('rules.js', 'roster.js', 'strength.js', 'abilities.js', 'calls.js', 'even.js', 'chapter.js', 'stage.js', 'road.js', 'cloth.js', 'hand.js', 'screen.js', 'type.css', 'journey.css', 'banner.css'),
        (here, journey, draft), 'Bannerfolk patches',
        'A rough playable test for the game Bannerfolk: three chapters of five battles and a boss each. You take turns with a rival to pick fighters. After a battle you may give up one fighter for good, who becomes a patch of your banner, and you can call them back once in every battle, where you point. The other side comes in groups, one after another. Every boss you beat leaves a power on the banner. Pixel art. Also called an auto battler, a draft or a roguelite.')
