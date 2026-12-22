// Local integration test. Use the real menu, renderer, simulation and storage
// in a fresh Chrome context. No game save or browser profile is touched.
'use strict';
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {resolve} = require('node:path');
const {chromium} = require('playwright');
const home = pathToFileURL(resolve(__dirname, '../index.html')).href;

async function main() {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const p = await browser.newPage({viewport:{width:1600,height:1000}});
    p.setDefaultTimeout(12000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', msg => { if (msg.type()==='error') errors.push(msg.text()); });
    await p.route(/^https?:/, route => route.abort());
    const visit = async query => {
      // Preserve the original fixed encounters as regression fixtures.
      // march-roads.cjs exercises the default company draft and routes.
      await p.goto(home+'?home=off&blank=1&marchRoads=off&'+query);
      await p.waitForFunction(()=>window.FO?.test);
    };
    const click = selector => p.locator(selector).click();
    const phase = name => p.waitForFunction(n => FO.march?.active && FO.march.phase===n, name);
    const drag = async (unit,x,y) => {
      const [from,to] = await p.evaluate(([a,b])=>{
        const box = document.querySelector('#march').getBoundingClientRect();
        const cam = FO.view.cam;
        return [a,b].map(p=>[box.left+(p.x-cam.x)*cam.z,box.top+(p.y-cam.y)*cam.z]);
      }, [unit,{x,y}]);
      await p.mouse.move(...from);
      await p.mouse.down();
      await p.mouse.move(...to,{steps:5});
      await p.mouse.up();
    };
    const plan = () => p.evaluate(() => {
      const {seed,field,crew} = FO.march.state;
      return {seed,field,crew:crew.map(({id,uid,x,y})=>({id,uid,x,y}))};
    });
    const sandbox = () => p.evaluate(() => {
      const w = FO.world;
      const {tiles,ground,props,units,orders} = w.snapshot();
      return {field:[FO.W,FO.H,...FO.FIELD,FO.MAX_UNITS], mode:w.fightMode, speed:FO.ui.speed,
        tiles:Array.from(tiles).join(','),ground,props,units,orders};
    });
    const advanceBattle = () => p.evaluate(() => {
      if (FO.world.mode!=='running') throw Error('Battle did not start');
      FO.test.run(45);
    });

    await visit('march=off');
    assert.equal(await p.isVisible('#marchBtn'),false);
    assert.equal(await p.evaluate(()=>!!FO.march),false);
    await visit('');
    // Exercise later ranks and boss cycles without requiring hundreds of wins.
    await p.evaluate(() => {
      for (const seed of [0,17,641,2797634645]) for(let i=1;i<=120;i++){
        const field=FO.marchFields.make(i,seed);
        if (field.boss!==(i%5===0) || !field.foes.length || !field.name)
          throw Error('Invalid field '+i);
        if (JSON.stringify(field)!==JSON.stringify(FO.marchFields.make(i,seed)))
          throw Error('Scouting changed field '+i);
        for (const {id,x,y} of field.foes) {
          const r=FO.units[id]?.r;
          if (!(r>0 && x>=r && y>=r && x<=FO.W-r && y<=FO.H-r))
            throw Error('Invalid fighter '+id+' in '+field.name);
        }
      }
    });
    await click('#sizeBtn');
    await p.evaluate(() => {
      const w=FO.world;
      FO.setMode('ffa');
      FO.spawn('troll',385,545,2);
      FO.placeProp('banana',820,410);
      w.orders=[{pts:[[385,545],[735,458]],fixed:true}];
      w.ground={scene:1};
      w.paintTiles(170,130,50,FO.terrainById.road.index,false);
      w.touchTiles();
      FO.syncUI();
    });
    const before = await sandbox();
    assert.deepEqual(before.field.slice(0,2),[2100,1320]);
    await p.mouse.click(865,405);
    const edited = await sandbox();
    assert.ok(edited.units.length>before.units.length,'paint for the undo check');
    await click('#marchBtn');
    await phase('ready');
    const opening = await plan();
    assert.equal(opening.field,1);
    assert.equal(opening.crew.length,5);
    assert.equal(new Set(opening.crew.map(u=>u.uid)).size,5);
    assert.deepEqual(await p.evaluate(()=>[FO.W,FO.H,FO.world.fightMode]),[1400,880,'teams']);
    const staged = await sandbox();
    for (const k of ['Control+z','g','r']) await p.keyboard.press(k);
    assert.deepEqual(await sandbox(),staged,'sandbox shortcuts cannot mutate the march');

    // Observe the real casualty and the actors handed to the travelling scene.
    await p.evaluate(() => {
      window.blueFalls=[];
      FO.on('death',u=>{
        if (u.team===1) blueFalls.push([u.def.id,u.x,u.y]);
      });
      const create=FO.marchPassage.create;
      FO.marchPassage.create=function(data){
        window.rising=data.actors.filter(a=>a.fallen).map(a=>[a.u.def.id,a.x,a.y]);
        return create.call(this,data);
      };
    });
    await click('#marchFight');
    await phase('fight');
    await click('#marchSpeed');
    await advanceBattle();
    await phase('passage');
    const [deaths,rising] = await p.evaluate(()=>[blueFalls,rising]);
    assert.deepEqual(deaths.map(d=>d[0]),['archer']);
    assert.deepEqual(rising,deaths,'revive at the original death coordinates');
    await click('#marchSkip');
    await phase('choice');
    const next = await plan();
    assert.equal(next.field,2);
    assert.deepEqual(next.crew.map(u=>u.uid),opening.crew.map(u=>u.uid));
    assert.equal(await p.evaluate(()=>FO.world.units.filter(u=>u.team===1 && u.alive && u.hp===u.maxHp).length),5);
    assert.equal(await p.isVisible('#results'),false);
    const cards = p.locator('.march-choice');
    assert.match(await cards.nth(0).innerText(),/Shield Bearer/i);
    assert.match(await cards.nth(1).innerText(),/Hook-shot/i);
    await cards.nth(1).click();
    await phase('ready');
    const upgraded = await plan();
    const knight = upgraded.crew.find(m=>m.id==='knight');
    await drag(knight,622,380);
    const picked = await plan();
    assert.deepEqual(picked.crew.find(m=>m.uid===knight.uid),{...knight,x:622,y:380});
    assert.equal(picked.crew.length,5);
    assert.equal(picked.crew.find(u=>u.uid===opening.crew.find(a=>a.id==='archer').uid).id,'archer_hook');
    await click('#marchExit');
    await p.waitForFunction(()=>!FO.march.active);
    assert.deepEqual(await sandbox(),edited,'restore the original edited field and settings');
    await p.keyboard.press('Control+z');
    assert.deepEqual(await sandbox(),before,'preserve the original undo entry');

    // Reload from disk with the same private storage and resume after the pick.
    await visit('march=1');
    await phase('ready');
    assert.deepEqual(await plan(),picked);
    await click('#marchFight');
    await phase('fight');
    await p.keyboard.press('Space');
    await phase('paused');
    await p.keyboard.press('Space');
    await phase('fight');
    // Reload a committed battle. A refresh must not unlock another formation
    // or bring back the cards from before the purchase.
    await p.reload();
    await phase('fight');
    assert.deepEqual(await plan(),picked);
    await p.evaluate(() => {
      for (const u of FO.world.units.slice()) if (u.team===1) FO.kill(u,null);
      FO.test.run(20);
    });
    await phase('defeat');
    assert.match(await p.innerText('#marchResult'),/defeat/i);
    assert.equal(await p.isVisible('#results'),false);
    await click('#marchAgain');
    await phase('ready');
    assert.equal((await plan()).field,1);
    assert.deepEqual((await plan()).crew.map(u=>u.id),opening.crew.map(u=>u.id));
    // A natural handoff and the other reward, with a narrow viewport.
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.setViewportSize({width:390,height:844});
    await click('#marchFight');
    await phase('fight');
    await advanceBattle();
    await phase('choice');
    const pending = await plan();
    const pair = await cards.allInnerTexts();
    await p.reload();
    await phase('choice');
    assert.deepEqual(await plan(),pending,'return to the unsettled reward');
    assert.deepEqual(await cards.allInnerTexts(),pair,'a reload cannot reroll the choices');
    assert.ok(await cards.evaluateAll(choices=>choices.length>=2 && choices.every(el=>{
      const b=el.getBoundingClientRect();
      return b.width>0 && b.left>=0 && b.right<=innerWidth && b.top>=0 && b.bottom<=innerHeight;
    })),'both choices reachable on a phone');
    await cards.first().click();
    await phase('ready');
    const hired = await plan();
    assert.equal(hired.crew.length,6);
    assert.equal(new Set(hired.crew.map(u=>u.uid)).size,6);
    assert.ok(hired.crew.some(u=>u.id==='shielder'));
    assert.deepEqual(errors,[]);
    console.log('The March passed. First battle, revival, passage, both rewards, formation, saves, defeat, restart, phone and sandbox undo.');
  } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
