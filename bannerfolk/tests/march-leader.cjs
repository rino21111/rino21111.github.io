// Real March controls and saved campaigns, in isolated Chrome contexts.
'use strict';
const assert = require('node:assert/strict');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
// These targeting and revival checks rely on the original opening formation.
const home = pathToFileURL(resolve(__dirname,'../index.html')).href+'?home=off&blank=1&march=1&marchRoads=off';

async function check(browser,legacy) {
  const page = await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.route(/^https?:/,r=>r.abort());
  // Stop just main.js. Playwright and UI layout still get their normal RAF.
  await page.addInitScript(()=>{
    const raf = requestAnimationFrame.bind(window);
    window.requestAnimationFrame = fn=>{
      if (fn.name==='frame' && fn.toString().includes('FO.render(view)')) {
        window.marchClockStopped = true;
        return 0;
      }
      return raf(fn);
    };
  });
  const tick = (n=1)=>page.evaluate(count=>{
    for (let i=0;i<count;i++) FO.march.frame(1/30);
  },n);
  const phase = async expected=>assert.equal(await page.evaluate(()=>FO.march.phase),expected);
  const loaded = async expected=>{
    await page.waitForFunction(()=>window.marchClockStopped && FO.march.active);
    await page.evaluate(()=>document.fonts.ready);
    await tick();
    await phase(expected);
  };
  const press = key=>page.keyboard.press(key);
  const leader = ()=>page.evaluate(()=>FO.march.state.leader || null);
  const cards = page.locator('.march-choice');
  const clickFighter = async (team,id)=>{
    const [x,y] = await page.evaluate(([team,id])=>{
      const u = FO.world.units.find(u=>u.team===team && u.def.id===id);
      const b = document.getElementById('march').getBoundingClientRect(), c = FO.view.cam;
      return [b.left+(u.x-c.x)*c.z,b.top+(u.y-u.def.r*.36-c.y)*c.z];
    },[team,id]);
    await page.mouse.click(x,y);
  };
  const finish = async ()=>{
    // Fast-forward once there is no further player input, then skip the walk.
    await page.evaluate(()=>FO.test.run(45));
    await phase('won');
    await press('Space');
    await phase('choice');
  };
  await page.goto(home+(legacy?'&leader=off&marchPicks=off':''));
  await loaded('ready');
  assert.equal(await leader(),null);
  assert.equal(await page.isVisible('#marchLead'),!legacy);
  await press('l');
  if (legacy) {
    assert.equal(await leader(),null);
    await press('Space');
    await finish();
    assert.equal(await cards.count(),2);
    await press('3');
    await phase('choice');
  } else {
    assert.equal(await leader(),2,'L selects the opening knight');
    await page.click('#marchLead');
    assert.equal(await leader(),null);
    await press('l');
    await clickFighter(1,'crossbow');
    assert.equal(await leader(),4);
    await page.reload();
    await loaded('ready');
    assert.equal(await leader(),4);
    await press('Space');
    await phase('fight');
    const actor = ()=>page.evaluate(()=>{
      const u = FO.world.units.find(o=>o.tag===4);
      return {y:u.y,vertical:u.marchOrder?.y || 0,order:u.marchOrder?.target?.def.id,
        target:u.target?.def.id,id:u.def.id};
    });
    const start = await actor();
    await page.keyboard.down('w');
    await tick(8);
    const moved = await actor();
    assert.ok(moved.vertical<0 && moved.y<start.y,'W moves the elected fighter north');
    await press('Space');
    await phase('paused');
    await press('Space');
    await tick();
    assert.equal((await actor()).vertical,0,'pause releases held input before keyup');
    await page.keyboard.up('w');
    await page.keyboard.down('s');
    await tick();
    assert.ok((await actor()).vertical>0);
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await tick();
    assert.equal((await actor()).vertical,0,'window blur clears held movement');
    await page.keyboard.up('s');
    await clickFighter(0,'imp');
    await tick();
    const aimed = await actor();
    assert.equal(aimed.order,'imp');
    assert.equal(aimed.target,'imp','the combat AI follows the selected target');
    await page.evaluate(()=>FO.test.run(8));
    await tick();
    assert.match(await page.innerText('#marchLeadInfo'),/[1-9]\d* damage/);
    await press('l');
    await tick();
    assert.equal(await leader(),null);
    assert.equal((await actor()).order,undefined);

    // Reload the committed fight. Keep the same formation for the death check.
    await page.reload();
    await loaded('fight');
    await press('l');
    const lost = await leader();
    assert.equal(lost,4,'releasing control remembers the chosen fighter');
    await page.evaluate(uid=>FO.kill(FO.world.units.find(u=>u.tag===uid),null),lost);
    await tick(6);
    await phase('fight');
    assert.ok(await page.evaluate(()=>FO.world.time>.15 && FO.world.mode==='running'));
    assert.ok(await page.isDisabled('#marchLead'),'no switching to another fighter after death');
    await press('l');
    assert.equal(await leader(),lost,'L cannot remove a fallen leader while its button is disabled');
    await page.evaluate(()=>{
      for (const u of FO.world.units.slice()) if (u.team===0) FO.kill(u,null);
    });
    await finish();
    assert.equal(await leader(),lost);
    assert.ok(await page.evaluate(uid=>FO.world.units.some(u=>u.tag===uid && u.alive && u.hp===u.maxHp),lost));
    assert.equal(await cards.count(),3);
    assert.match(await cards.nth(2).innerText(),/Arbalest/i);
    // Pin the run seed for the paired Bone Marsh regression below.
    await page.evaluate(()=>{FO.march.state.seed=152644518;});
    await press('3');
    await phase('ready');
    assert.equal((await actor()).id,'crossbow_arbalest');
    assert.equal(await leader(),lost);
    await page.reload();
    await loaded('ready');
    assert.equal((await actor()).id,'crossbow_arbalest');
    assert.equal(await leader(),lost);
    assert.equal(await page.evaluate(()=>FO.marchLeader.actor?.def.id),'crossbow_arbalest');
    // Let Foxwood resolve naturally. The new promotion should earn real
    // damage and pins, and the next draft can develop it further.
    await press('Space');
    await finish();
    const report = await page.evaluate(()=>FO.march.state.report);
    assert.match(report,/[1-9]\d* pins?\b/);
    assert.match(report,/[1-9]\d* damage/);
    const choices = await cards.allInnerTexts();
    assert.equal(choices.length,3);
    assert.ok(choices.some(text=>/Paladin/i.test(text)));
    assert.ok(choices.some(text=>/Ballista/i.test(text)));

    // The same committed lineup loses if left alone. With one early mark
    // the Ballista reaches the summoner and the entire company survives.
    await cards.filter({hasText:'Ballista'}).click();
    await phase('ready');
    const plan=await page.evaluate(()=>localStorage.getItem('svgwars.march.1'));
    await press('Space');
    await page.evaluate(()=>FO.test.run(50));
    await phase('defeat');
    await page.evaluate(plan=>localStorage.setItem('svgwars.march.1',plan),plan);
    await page.reload();
    await loaded('ready');
    await press('Space');
    await tick(15);
    await clickFighter(0,'necro_lord');
    await tick();
    assert.equal((await actor()).order,'necro_lord');
    assert.match(await page.innerText('#marchHint'),/Grave-lord/);
    await tick(9*30);
    assert.equal((await actor()).order,undefined,'release the order after the target falls');
    await page.evaluate(()=>FO.test.run(50));
    await phase('won');
    assert.equal(await page.evaluate(()=>FO.world.units.filter(u=>u.tag && u.alive).length),5);
  }
  assert.deepEqual(errors,[]);
  await page.close();
}

(async()=>{
  const browser = await chromium.launch({channel:'chrome'});
  try {
    await check(browser,true);
    await check(browser,false);
    console.log('March leader passed. Selection, movement, pause, target, revival, third card, saves and flags.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
