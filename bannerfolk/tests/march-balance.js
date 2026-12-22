// The preview and the field use exactly the same legal formation. Verify
// all early bosses, later veterans and long runs at real collision radii.
'use strict';
const assert=require('node:assert/strict');
const {load,seedAt}=require('../lab/marchsim');
const {FO}=load({banners:true});
const seen=new Set(),edited=new Set();
for(let i=0;i<128;i++){
  const seed=seedAt(i);
  for(let n=1;n<=100;n++){
    const land=FO.marchFields.route(n,seed);
    assert.ok(land.foes.length);
    if(land.boss)seen.add(land.name);
    FO.flags.marchBalance=false;
    const old=FO.marchFields.route(n,seed);
    FO.flags.marchBalance=true;
    assert.equal(old.name,land.name);
    if(JSON.stringify(old.foes)!==JSON.stringify(land.foes))edited.add(land.name);
    for(const [i,p] of land.foes.entries()){
      const radius=FO.units[p.id].r;
      assert.ok(p.x-radius>700 && p.x+radius<=1400 && p.y>=radius && p.y+radius<=880,land.name);
      for (const q of land.foes.slice(i+1))
        assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=radius+FO.units[q.id].r,land.name);
    }
  }
}
assert.equal(seen.size,14);
assert.deepEqual(edited,new Set(['Ivory Pass','The Long Winter','The Mire','The Stomper','The Pride','The Ossuary','Frost Teeth']));
console.log('March balance passed. 12,800 legal deployments, 14 bosses, 7 revised encounters, route names preserved.');
