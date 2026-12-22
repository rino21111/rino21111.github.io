// node tests/march-teamwork.js
'use strict';
const assert=require('node:assert/strict');
const {load,seedAt}=require('../lab/marchsim');
const {FO:F}=load({banners:true}), w=F.world, C=F.marchCompany, O=F.marchOrders;
const member=(id,x,y,guard)=>({id,x,y,guard,order:guard?'guard':undefined,joined:1,steps:0});
function start(crew,red=[['knight',1100,440]],seed=seedAt(8000)){
  F.clearField();
  w.nextId=1;
  crew.forEach((p,i)=>{p.uid=i+1;F.spawn(p.id,p.x,p.y,1).tag=p.uid;});
  for(const [id,x,y] of red) F.spawn(id,x,y,0);
  w.rebuildGrid();
  assert.equal(C.fight({crew,seed,field:4}),'ok');
  return w.units.slice();
}
function timing(extra,seed) {
  const crew=[member('archer',440,440)];
  if(extra)crew.push(member('shielder',220,140));
  const spawned=start(crew,[['lion',1000,200],['archer',1000,430]],seed);
  return spawned.filter(u=>u.tag!==2).map(u=>[u.marchSlot,u.cd,u.marchRoll()]);
}
assert.deepEqual(timing(false,3),timing(true,3));
assert.notDeepEqual(timing(false,3),timing(false,4));
const before=Math.random;
for (const id of ['archer','viking','medic']) {
  const [u,g,h]=start([member(id,490,380),member('knight',533,380,1),member('shielder',485,430,1)]);
  assert.equal(O.cover(u),g);
  for (const a of [u,g,h]) a.cd=3;
  F.step(F.DT);
  assert.equal(u.cd,3-2*F.DT);
  assert.equal(g.cd,3-.5*F.DT);
  assert.equal(h.cd,3-F.DT,'extra guard paid for a second boost');
  g.stunned=true;
  assert.equal(O.cover(u),h);
  h.marchOrder={x:1,y:0};
  assert.equal(O.pace(u),1,'player orders must suspend Guard');
  g.stunned=false;g.x=u.x+O.guardRange+1;g.y=u.y;
  assert.equal(O.pace(u),1,'separation must end the boost');
  g.x=u.x+50;
  assert.equal(O.pace(u),2);
  g.side=0;
  assert.equal(O.pace(u),1);
  assert.equal(O.pace(g),1);
  g.side=1;F.kill(g,null);
  assert.equal(O.pace(u),1);
}
assert.equal(Math.random,before);
{
  const [a,b]=start([member('knight',520,440,2),member('viking',565,440,1)]);
  assert.equal(O.pace(a),1);
  assert.equal(O.pace(b),1);
}
{
  const [u,r]=start([{...member('knight',570,440),order:'hold'}],[['rhino',810,440]]);
  while (w.time<4 && u.hp===u.maxHp) F.step(F.DT);
  assert.ok(u.hp<u.maxHp && F.hasStatus(r,'stun'),'rushing an established hold should stun the charger');
  F.resetBattle();F.startBattle(17);
  assert.ok(w.units.every(u=>!u.marchSlot&&!u.marchRoll&&!u.marchGuards));
  assert.equal(w.rng.withTurns,undefined);
}
const paths=new Set();
function verify(p){
  const key=[p.id,p.steps,p.joined].join('/');
  if(paths.has(key)) return;
  paths.add(key);
  const a=C.attack(p);
  for (const id of F.treeChildren(p.id)) {
    const q={...p,id,steps:p.steps+1},b=C.attack(q);
    assert.ok(C.stats(q).hp>C.stats(p).hp,key);
    if (a.type===b.type && a.cd && b.cd && a.dmg && b.dmg) {
      const rate=(o,attack)=>C.stats(o).power*attack.dmg/attack.cd;
      assert.ok(rate(q,b)+1e-6>=rate(p,a)*1.15,key+' → '+id);
    }
    verify(q);
  }
}
for(let i=0;i<80;i++){
  const seed=seedAt(i);
  for(const c of C.starts(seed)) for(const p of c.crew) verify(p);
  const s={seed,crew:C.starts(seed)[0].crew,field:5,history:[]};
  for (const o of C.options(s)) if(!o.uid)verify({...o,joined:5});
}
assert.ok(paths.size>350);
console.log('Teamwork passed. Stable openings, real attack and healing clocks, no stacking, separation, Hold, sandbox reset and '+paths.size+' training states.');
