// Sandbox encounters. All the routes, hazards and sight lines here are
// ordinary editable terrain. Positions are in tiles like the map kit.
(function (FO) {
'use strict';
if (!FO.flags.atlas) return;
function file(type, team, x, y, count, dx, dy) {
  for (let n = 0; n < count; n++) {
    const i = n - (count - 1) / 2;
    FO.spawn(type, (x + i * dx) * FO.TILE, (y + i * dy) * FO.TILE, team);
  }
}

FO.defineScenario({
  id: 'kilns', name: 'The Kilns', fresh: true,
  blurb: 'The golems hold the iron floor. Imps pour in along the flanks.',
  build(b) {
    b.seed(527);
    b.box('metal', 26, 17, 44, 27);
    for (const d of [-1, 1]) {
      const y = n => 22 + d * n;
      b.stroke('lava', [[33,y(23)],[33,y(16)],[37,y(11)],[37,y(9)]], 3.2);
      b.stroke('lava', [[17,y(12)],[24,y(11)],[31,y(8)],[41,y(8)],[51,y(12)]], 3.1);
      b.blotch('lava', 27, y(10), 4, 3, .26).blotch('lava', 45, y(10), 4, 3, .26);
      b.fringe('rock', 'lava', {on:null, patches:.22});
      b.box('road', 30, y(16)-1, 37, y(16)+1);
      for (const x of [9, 61]) {
        b.box('floor', x-5, y(16)-3, x+5, y(16)+3);
        b.box('wall', x-4, y(17)-1, x+4, y(17)+1);
        b.box('wall', x-5, y(16)-2, x-3, y(16)+2);
        b.box('wall', x+3, y(16)-2, x+5, y(16)+2);
      }
      file('viking', 0, 21, y(17.25), 4, 0, 1.65);
      file('crossbow', 0, 17, y(17.25), 3, 0, 2);
      file('imp', 1, 48, y(17.7), 6, 0, 1.28);
      file('imp', 1, 52, y(17.7), 6, 0, 1.28);
      file('firearcher', 1, 56, y(17.25), 3, 0, 2);
    }
    file('golem', 0, 26, 22, 3, 0, 3.5);
    file('knight', 0, 22, 22, 7, 0, 1.75);
    file('crossbow', 0, 18, 22, 6, 0, 1.8);
    file('waterwizard', 0, 14, 22, 4, 0, 2.4);
    file('minotaur', 1, 45, 22, 2, 0, 8); file('ogre', 1, 45, 22, 1, 0, 0);
    for (const x of [49, 52, 55]) file('imp', 1, x, 22, 9, 0, 1.5);
    file('firewizard', 1, 59, 22, 7, 0, 2);
  }
});

FO.defineScenario({
  id: 'crowns', name: 'Four Crowns', fresh: true,
  blurb: 'Four companies meet in a sunken court. Each leaves a flank exposed.',
  build(b) {
    b.seed(210);
    // Broken colonnades along the axes separate the four approaches.
    b.loop('wall', 35, 22, 17, 14, {gaps:[[41,10],[139,10],[221,10],[319,10]]});
    b.loop('paving', 35, 22, 12, 10);
    for (const x of [5, 65]) b.blotch('water', x, 22, 8, 4, .25);
    for (const y of [2, 42]) b.blotch('water', 35, y, 9, 4, .22);
    for (const [team,sx,sy,front,back] of [
      [0,-1,-1,'knight','viking'], [1,1,1,'knight','ninja'],
      [2,-1,1,'viking','knight'], [3,1,-1,'ninja','knight']
    ]) {
      const x = i => 35 + sx*i, y = i => 22 + sy*i;
      b.blotch('trees', x(30), y(19), 5, 3, .3);
      b.blotch('grass', x(11), y(19), 3.4, 1.8, .2);
      b.stroke('paving', [[x(30),y(20)],[x(17),y(11)],[x(8),y(5)]], 2.1);
      const rank = (id, i, n) => file(id, team, x(i), y(i*.63), n, sx*.96, -sy*1.52);
      rank(front, 15, 7); rank(back, 17.6, 7);
      rank('archer', 20.3, 7); rank('crossbow', 23, 4);
      rank('bearer', 25.8, 1);
    }
  }
});

FO.defineScenario({
  id: 'tide', name: 'High Water', fresh: true,
  blurb: 'Two packs close on a stranded watch. The frogs can pull defenders off the island.',
  build(b) {
    b.seed(812);
    b.blotch('water', 35, 22, 22, 18, .2);
    b.stroke('water', [[20,0],[28,8],[40,37],[49,44]], 7, {wobble:.22});
    b.blotch(null, 35, 22, 10.5, 12, .13);
    b.fringe('mud', 'water', {on:null, patches:.22});
    b.blotch('hill', 35, 22, 5, 8, .14);
    for (const d of [-1, 1]) {
      const x = n => 35 + d*n, y = n => 22 + d*n;
      b.blotch('trees', x(27), y(16), 7, 5, .3);
      b.blotch('trees', x(25), y(-18), 8, 3, .22);
      b.blotch('grass', x(29), y(-7), 5, 4, .4);
      b.stroke('road', [[x(26),y(5)],[x(19),y(5)],[x(13),y(3)],[x(7),y(3)]], 2.2);
      file('knight', 0, x(7), 22, 7, 0, 1.8);
      file('pikeman', 0, x(5), 22, 7, 0, 1.8);
      file('archer', 0, x(3), 22, 7, 0, 1.8);
      b.one('medic', 0, 35, y(5));
      file('frog',2,x(22),22,7,0,2.4);
      file('gator',2,x(26),22,3,0,4.2);
      file('snake',2,x(30),22,8,0,1.8);
    }
    file('waterwizard',0,35,22,3,0,2.3);
  }
});
})(window.FO);
