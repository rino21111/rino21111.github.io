// Exercise the same spawned units, movement and battle clocks as the game.
'use strict';
const assert=require('node:assert/strict');
const {load,seedAt}=require('../lab/marchsim');
const {FO:F,fight}=load({banners:true});
const C=F.marchCompany,w=F.world;
const run=t=>F.test.run(t);
const member=(id,x,y,order,guard)=>({id,x,y,order,guard,joined:1,steps:0});
function start(crew,red=[['knight',1200,440]],banner) {
  F.clearField();
  w.nextId=1;
  for (const [i,p] of crew.entries()) {
    p.uid=i+1;
    F.spawn(p.id,p.x,p.y,1).tag=p.uid;
  }
  for (const [id,x,y] of red) F.spawn(id,x,y,0);
  w.rebuildGrid();
  assert.equal(C.fight({crew,banner,field:1,seed:seedAt(62)}),'ok');
  return w.units.slice();
}
const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

// An individual Hold opens a gap in a column. It cannot stop the rest.
{
  const [post,free]=start([member('knight',420,440,'hold'),member('knight',420,505)]);
  run(2);
  assert.equal(post.x,420);
  assert.ok(free.x>490 && !free.marchTactic);
  run(8.6);
  assert.ok(post.x>430 && !post.marchTactic,'Hold never timed out');
}
{
  const [ranged]=start([member('archer',600,440,'hold')],[['knight',792,440]]);
  ranged.cd=.1;
  run(1);
  assert.equal(ranged.x,600);
  assert.ok(ranged.firedT<1 && ranged.marchTactic);
  run(3.2);
  assert.ok(!ranged.marchTactic,'A close enemy breaks the hold');
}
{
  const [u]=start([member('archer',618,440,'reserve')],[['archer',784,440]]);
  u.cd=0;
  run(2.8);
  assert.ok(u.hp<u.maxHp && u.firedT==null && u.x===618);
  run(3.1);
  assert.ok(!u.marchTactic && u.firedT>=3 && u.firedT<3.1);
}
{
  const [u]=start([member('boar',618,440,'reserve')]);
  run(2.9);
  assert.equal(u.x,618);
  run(3.6);
  assert.ok(!u.marchTactic && u.x>640,'Reserves join combat');
}
// The guard closes with the ally rather than chasing the front rank.
{
  const [u,ward,flank,other]=start([
    member('shielder',640,440,'guard',2),member('archer',490,440,'hold')
  ],[['lion',569,544],['knight',716,440]]);
  flank.target=ward;
  run(.1);
  assert.equal(u.target,flank);
  assert.ok(near(u,ward)<150 && u.wantY>0);
  assert.notEqual(u.target,other);
  F.damage(ward,1e5,flank,{pure:true});
  run(.2);
  assert.ok(!ward.alive && !u.marchTactic);
}
{
  const [u,ward]=start([member('shielder',640,440,'guard',2),member('archer',490,440,'hold')]);
  run(3);
  assert.ok(u.x>ward.x && near(u,ward)<55 && u.marchTactic);
  ward.side=0;
  run(3.1);
  assert.ok(!u.marchTactic,'Possessed ward became an enemy');
}
{
  const [u,ward,other]=start([
    member('medic',500,440,'guard',2),member('knight',555,440,'hold'),member('knight',500,500,'hold')
  ]);
  u.cd=0; ward.hp-=30; other.hp-=200;
  run(.2);
  assert.ok(ward.hp>ward.maxHp-30 && other.hp===other.maxHp-200);
}
// Player steering, pursuit orders and involuntary movement take priority.
{
  const [u]=start([member('knight',470,440,'hold')]);
  F.flags.leader=true; // The Node lab does not load the keyboard controller.
  u.marchOrder={x:0,y:-1};
  run(.75);
  assert.ok(u.y<414);
  u.marchOrder=null;
  run(1.5);
  assert.ok(u.marchTactic && Math.abs(u.vy)<1);
  F.applyStatus(u,'fear',1,w.units[1]);
  run(2);
  assert.ok(u.x<460,'Fear overrides Hold');
}
{
  const [u]=start([member('knight',541,440,'hold')],[['knight',780,440]],'wolf');
  run(1);
  assert.ok(u.banner.uses && u.x>560,'Wolf pursuit overrides Hold');
}
// Same rhino, company and combat seed. The order only softens the first
// impact after the frontliner actually plants both feet.
{
  function firstHit(order) {
    const [u]=start([member('knight',570,440,order),member('archer',520,440,'hold')],
      [['rhino',810,440]]);
    while (w.time<4 && u.hp===u.maxHp) F.step(F.DT);
    assert.ok(u.alive && u.hp<u.maxHp && u.buckle);
    return [u.maxHp-u.hp,Math.hypot(u.buckle.x,u.buckle.y)];
  }
  const [damage,push]=firstHit();
  const [braced,skid]=firstHit('hold');
  assert.equal(braced,damage/2);
  assert.ok(skid<push*.55 && skid>push*.45);
}
// Being idle alone or issuing a manual movement command is not bracing.
const melee={direct:true,charge:1};
for (const state of ['idle','early','manual','expired','hold']) {
  const [u,foe]=start([member('knight',570,440,state==='idle' ? null : 'hold')]);
  if (state==='manual') u.marchOrder={x:0,y:1};
  if (state!=='early') run(.65);
  u.marchOrder=null;
  foe.x=u.x+53; foe.y=u.y; foe.cd=5;
  F.step(F.DT);
  if (state==='expired') run(2.2);
  assert.equal(F.damage(u,25,foe,{direct:true,shot:true}),20);
  assert.equal(F.damage(u,25,foe,{...melee}),state==='hold'?10:20,state);
  assert.equal(F.damage(u,25,foe,{...melee}),20,'Second hit did not lose brace');
}
// Nearby allied guards share a direct hit once per ward, not once per
// guard. Existing armour is already counted, and poison does not spread.
{
  const [ward,g,h,foe]=start([member('knight',510,320,'guard',2),
    member('viking',565,320,'guard',1),member('viking',510,375,'guard',1)]);
  assert.equal(F.damage(ward,45,foe,{...melee,inflict:['poison',1]}),20);
  assert.equal(ward.hp,ward.maxHp-20);
  assert.equal(g.hp,g.maxHp-20);
  assert.equal(h.hp,h.maxHp);
  assert.equal(foe.dmg,40);
  assert.ok(F.hasStatus(ward,'poison') && !F.hasStatus(g,'poison'));
  assert.equal(F.damage(ward,45,foe,{...melee}),40,'Multiple guards bypassed cooldown');
  w.time+=2.1;
  g.hp=3;
  assert.equal(F.damage(ward,45,foe,{direct:true,shot:true}),37);
  assert.ok(!g.alive && foe.kills===1);
}
for (const state of ['far','stunned','manual','converted','quiet','pure','splash','friendly']) {
  const [u,g,foe]=start([member('knight',510,320),member('knight',560,320,'guard',1)]);
  const hit={...melee};
  if (state==='far') g.x=610;
  if (state==='stunned') F.applyStatus(g,'stun',1,foe);
  if (state==='manual') g.marchOrder={x:1,y:0};
  if (state==='converted') g.side=foe.side;
  if (state==='quiet') hit.quiet=true;
  if (state==='pure') hit.pure=true;
  if (state==='splash') delete hit.direct;
  assert.equal(F.damage(u,25,state==='friendly'?g:foe,hit),hit.pure?25:20,state);
  assert.equal(g.hp,g.maxHp);
}
// Saved malformed or stale references never command the wrong fighter.
{
  const crew=[member('knight',510,340,'guard',1),member('catapult',480,410,'guard',1),
    member('medic',510,490,'guard',22),member('medic',510,560,'invalid')];
  assert.ok(start(crew).every(u=>!u.marchTactic));
}
// March-only state is never part of the sandbox snapshot.
{
  const [u]=start([member('boar',618,440,'reserve')]);
  assert.ok(u.marchTactic);
  assert.ok(F.resetBattle());
  assert.ok(w.units.every(a=>!a.marchTactic));
  assert.equal(F.startBattle(25),'ok');
  run(1);
  assert.ok(w.units[0].x>650 && !w.units[0].marchTactic);
}
// A field replay after a browser reload and a rematch after playing the
// preceding fields must agree. The base Zombie has a different role from
// its trained copy. Keep the two original cases, plus two routes that
// still draft a Zombie under the mixed melee/ranged upgrade rotation.
for (const [i,banner,assists] of [[3006,'raven',false],[3049,'oak',false],
                                  [3027,'raven',true],[3032,'oak',true]]) {
  const lab=load({banners:true,balance:false,assists}), f=lab.FO, c=f.marchCompany;
  const seed=seedAt(i), crew=c.starts(seed)[i%3].crew;
  const s={seed,crew,history:[],banner,leader:null,bannerUpgrade:i%2};
  for (s.field=2;s.field<=10;s.field++) {
    const land=f.marchFields.route(s.field,seed);
    const pool=c.options(s,land);
    c.apply(s,lab.choose('mixed',s,pool,land),pool);
  }
  s.field=10;
  const land=f.marchFields.route(s.field,seed);
  const cold=lab.fight(structuredClone(s),land);
  assert.equal(f.roleOf(f.units.zombie),'line');
  assert.deepEqual(lab.fight(structuredClone(s),land),cold,'Cached role changed the replay');
  const recruit=crew.find(p=>p.id==='zombie');
  assert.ok(recruit);
  const u=f.spawn('zombie',100,200,1);
  c.train(u,recruit);
  assert.equal(f.roleOf(u.def),'tank');
  assert.equal(f.roleOf(f.units.zombie),'line');
}
const off=load({banners:true,orders:false});
for (let i=0;i<6;i++) {
  const seed=seedAt(i),land=F.marchFields.route(5,seed);
  const s={seed,field:5,crew:C.starts(seed)[i%3].crew,banner:F.banners.list[i].id};
  const attempted=structuredClone(s);
  for (const [k,p] of attempted.crew.entries()) {
    p.order=['hold','reserve','guard'][k%3];
    p.guard=1;
  }
  assert.deepEqual(fight(structuredClone(s),land),off.fight(structuredClone(attempted),land));
  assert.deepEqual(fight(structuredClone(attempted),land),fight(structuredClone(attempted),land));
}
console.log('March orders passed. Hold, Reserve, Guard, AI and manual priority, isolation and deterministic replay.');
