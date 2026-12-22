// Local Chrome + Playwright. Open the real drawer, paint mixed standards,
// restore them, and exercise automatic casts after a seeded battle rebuild.
'use strict';
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {resolve} = require('node:path');
const {chromium} = require('playwright');
const home = pathToFileURL(resolve(__dirname,'../index.html')).href;
const flags = ['oak','horn','phoenix','wolf','raven','lantern','storm'];
const trigger = '#cards .standardCard';
const choice = id => '.standardChoice[data-banner="'+id+'"]';

async function check(browser,mobile) {
  const viewport = mobile ? {width:390,height:844} : {width:1366,height:858};
  const p = await browser.newPage({viewport,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'});
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  p.setDefaultTimeout(10000);
  const click = s => mobile?p.tap(s):p.click(s);
  const visit = async (query='')=>{
    await p.goto(home+'?home=off'+query.replace('?','&'));
    await p.waitForFunction(()=>window.FO?.test);
  };
  const choose = async id=>{
    await click(choice(id));
    if (mobile) {
      assert.equal(await p.innerText('.standardUse'),'Use '+id[0].toUpperCase()+id.slice(1));
      await click('.standardUse');
    }
    assert.equal(await p.locator('.drawer').count(),0);
    assert.equal(await p.evaluate(()=>FO.units[FO.ui.sel.id].bannerId),id);
    assert.equal(await p.getAttribute(trigger,'aria-pressed'),'true');
  };
  const paint = async (x,y)=>{
    const pos=await p.evaluate(({x,y})=>{
      const {canvas,cam}=FO.view,r=canvas.getBoundingClientRect();
      return {x:r.left+(x-cam.x)*cam.z,y:r.top+(y-cam.y)*cam.z};
    },{x,y});
    if (mobile) await p.touchscreen.tap(pos.x,pos.y);
    else await p.mouse.click(pos.x,pos.y);
  };
  const lineup = () => p.evaluate(()=>FO.world.units.map(u=>[u.banner?.id,u.team,u.banner?.uses]));
  await visit();
  // The complete set of standards belongs to the unrestricted Sandbox.
  if (mobile) await click('#menuBtn');
  await click('#fieldGuideBtn');
  await click('#fgAll');
  await click('#fgClose');
  await p.waitForSelector(trigger);
  assert.equal(await p.locator(trigger).count(),1);
  await click(trigger);
  assert.deepEqual(await p.locator('.standardChoice').evaluateAll(bs=>bs.map(b=>b.dataset.banner)),flags);
  assert.equal(await p.locator('.standardChoice .bfCloth').evaluateAll(icons=>
    new Set(icons.map(icon=>getComputedStyle(icon).backgroundImage)).size),flags.length);
  assert.ok(await p.locator('.standardPicker').evaluate(box=>{
    const r=box.getBoundingClientRect();
    return r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight && box.scrollWidth<=box.clientWidth;
  }));
  assert.ok(await p.evaluate(()=>FO.unitList.filter(d=>d.bannerId).every(d=>{
    const flag=FO.banners.get(d.bannerId);
    return FO.fine.has(d) && d.cost===flag.cost && !d.traits.some(t=>['standard','aura'].includes(t.id));
  })));
  if (mobile) {
    await p.setViewportSize({width:844,height:390});
    await p.waitForFunction(()=>document.querySelector('.standardPicker').getBoundingClientRect().bottom<=innerHeight);
    await p.setViewportSize(viewport);
    await p.waitForFunction(()=>document.querySelector('.standardPicker').getBoundingClientRect().right<=innerWidth);
    await click(choice('phoenix'));
    assert.match(await p.innerText('.standardDetails'),/fallen/i);
    await click('.standardClose');
    assert.equal(await p.evaluate(()=>FO.ui.sel.id),'knight');
    await click(trigger);
  } else {
    await p.hover(choice('lantern'));
    assert.match(await p.innerText('.standardDetails'),/health/i);
    await p.keyboard.press('Escape');
    await p.locator(trigger).press('ArrowDown');
    assert.equal(await p.getAttribute('.standardRow :focus','data-banner'),'oak');
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('Space');
    assert.equal(await p.evaluate(()=>FO.ui.sel.id),'bearer_horn');
    assert.equal(await p.evaluate(()=>FO.world.mode),'edit');
    await click(trigger);
  }
  await choose('storm');
  await click('#selBtn');
  assert.match(await p.innerText('#info'),/lightning/i);
  assert.doesNotMatch(await p.innerText('#info'),/Melee|panic/i);
  await click('#selBtn');
  await paint(430,365);
  assert.ok(await p.evaluate(()=>{
    const u=FO.world.units[0];
    return Math.hypot(u.x-430,u.y-365)<5;
  }));
  await click(trigger);
  await choose('horn');
  await paint(560,540);
  assert.deepEqual(await lineup(),[['storm',0,0],['horn',0,0]]);
  await click(trigger);
  await choose('oak');
  await paint(415,585);
  await click('#undoBtn');
  assert.deepEqual(await lineup(),[['storm',0,0],['horn',0,0]]);
  await p.evaluate(()=>{
    FO.spawn('knight',640,445,0);
    FO.spawn('axeman',1050,415,1);
    FO.syncUI();
  });
  await click('#fightBtn');
  await click('#resetBtn');
  assert.deepEqual((await lineup()).slice(0,2),[['storm',0,0],['horn',0,0]]);

  if (!mobile) {
    await p.fill('#findUnit','standard bearer');
    await p.press('#findUnit','Enter');
    await choose('wolf');
    await p.fill('#findUnit','raven banner');
    await p.press('#findUnit','Enter');
    assert.equal(await p.evaluate(()=>FO.ui.sel.id),'bearer_raven');
    assert.equal(await p.getAttribute(trigger,'data-id'),'bearer_raven');
    await click('#cards [data-base=bearer_drummer] .drawbtn');
    assert.ok(await p.isVisible('.drawer [data-preview=bearer_oath]'));
    await p.keyboard.press('Escape');
    // Each ability has a usable target, an injured ally and a casualty.
    const casts=await p.evaluate(()=>FO.unitList.filter(d=>d.bannerId).map(d=>{
      FO.test.clear();
      FO.spawn(d,530,430,1);
      FO.spawn('knight',590,430,1);
      FO.spawn('peasant',570,470,1);
      FO.spawn('knight',640,430,0);
      FO.startBattle(192);
      const [u,friend,casualty,foe]=FO.world.units;
      friend.hp=friend.maxHp*.4;
      FO.kill(casualty,foe);
      FO.test.run(2);
      return [u.banner.id,u.banner.uses];
    }));
    assert.deepEqual(casts,flags.map(id=>[id,1]));
    await visit('?banners=off');
    assert.equal(await p.locator(trigger).count(),0);
    assert.equal(await p.evaluate(()=>FO.units.bearer.traits.some(t=>t.id==='standard')),true);
    await click('#cards [data-base=bearer] .drawbtn');
    assert.ok(await p.isVisible('.drawer [data-preview=bearer_drummer]'));
  }
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const browser = await chromium.launch({channel:'chrome'});
  try {
    await check(browser,false);
    await check(browser,true);
    console.log('Sandbox banners passed. Seven auto abilities, mouse, keyboard, touch, info, search, mixed painting, undo, reset and legacy tree.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
