// Run with Node, Playwright and local Chrome. Every profile is isolated.
'use strict';
const assert = require('node:assert/strict');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const home = pathToFileURL(resolve(__dirname,'../index.html')).href;
const base = 'knight shielder archer pikeman viking medic crossbow goblin peasant'.split(' ');
// What a new sandbox shows: one card a family, in the tab it belongs to.
const people = 'peasant knight archer viking shielder pikeman medic'.split(' ');
const errors = [];
const cards = '#cards .unitcard[data-kind=unit]';
async function create(browser,mobile=false) {
  const viewport=mobile?{width:390,height:820}:{width:1440,height:900};
  const p=await browser.newPage({viewport,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'});
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,route=>route.abort());
  return p;
}
async function visit(p,query='') {
  await p.goto(home+'?home=off&answers=off'+query.replace('?','&'));
  await p.waitForFunction(()=>window.FO?.test);
}
const ids = (p,selector=cards)=>p.locator(selector).evaluateAll(bb=>bb.map(b=>b.dataset.id));

async function sandbox(browser) {
  const p=await create(browser);
  await visit(p);
  assert.deepEqual(await ids(p),people);
  assert.deepEqual(await p.locator('#tabs button').allTextContents(),['People','Myths','Orders','Terrain','Powers']);
  // The crossbow waits in the archer's corner. The rest of that tree are shadows, never named.
  assert.deepEqual(await p.locator('#cards .drawbtn').allTextContents(),['+1']);
  await p.click('#cards [data-base=archer] .drawbtn');
  assert.deepEqual(await p.locator('.drawer .unitcard:not(.unmet) .nm').allTextContents(),['Archer','Crossbowman']);
  assert.equal(await p.locator('.drawer .unmet').count(),await p.evaluate(()=>FO.unitList.filter(u=>u.variantOf==='archer' && !u.hidden).length-1));
  assert.deepEqual([...new Set(await p.locator('.drawer .unmet').allInnerTexts())].map(t=>t.trim()),['?']);
  await p.click('.drawer .unmet >> nth=0');
  assert.equal(await p.locator('#fgGrid .unmet[aria-pressed=true]').count(),1);
  await p.click('#fgClose');
  await p.click('#cards [data-base=archer] .drawbtn');
  await p.click('.drawer .unitcard[title]:has-text("Crossbowman")');
  assert.equal(await p.evaluate(()=>FO.ui.sel.id),'crossbow');
  assert.deepEqual(await ids(p),people.map(id=>id==='archer'?'crossbow':id));
  await p.click('#tabs button:text("Myths")');
  assert.deepEqual(await ids(p),['goblin']);
  await visit(p);
  assert.equal(await p.evaluate(()=>{FO.select('unit','dragon');return FO.ui.sel.id;}),'knight');
  for (const query of ['Gorer','standard bearer','raven banner','Paladin']) {
    await p.fill('#findUnit',query);
    assert.deepEqual(await ids(p),[]);
  }
  await p.press('#findUnit','Escape');
  await p.locator('#fieldGuideBtn').press('Space');
  assert.deepEqual((await ids(p,'#fgGrid button:not(.unmet)')).sort(),[...base].sort());
  assert.equal(await p.getAttribute('#fgAll','aria-checked'),'false');
  await p.click('button[data-page=banners]');
  assert.deepEqual(await ids(p,'#fgGrid button:not(.unmet)'),['oak','horn']);
  await p.click('button[data-page=feats]');
  assert.equal(await p.locator('#fgGrid img').count(),0);
  await p.locator('button[data-page=fighters]').press('Space');
  assert.equal(await p.evaluate(()=>FO.world.mode),'edit');
  await p.click('#fgGrid [data-id=crossbow]');
  await p.click('#fgPick');
  assert.equal(await p.evaluate(()=>FO.ui.sel.id),'crossbow');
  await p.mouse.click(600,400);
  assert.deepEqual(await p.evaluate(()=>FO.world.units.map(u=>u.def.id)),['crossbow']);
  await p.click('#fieldGuideBtn');
  await p.click('#fgAll');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#cards .drawbtn');
  await p.fill('#findUnit','Gorer');
  await p.press('#findUnit','Enter');
  assert.equal(await p.evaluate(()=>FO.ui.sel.id),'mino_gorer');
  await p.mouse.click(820,400);
  assert.deepEqual(await p.evaluate(()=>FO.world.units.map(u=>u.def.id)),['crossbow','mino_gorer']);
  // Sandbox placement cannot earn a discovery.
  assert.deepEqual(await p.evaluate(()=>FO.discovery.read().known),base);
  await visit(p);
  assert.equal(await p.evaluate(()=>FO.discovery.full()),true);
  await p.fill('#findUnit','Gorer');
  await p.press('#findUnit','Enter');
  await p.click('#fieldGuideBtn');
  await p.click('#fgAll');
  await p.click('#fgClose');
  await p.waitForSelector('#cards [data-id=knight][aria-pressed=true]');
  assert.deepEqual(await ids(p),people);

  // A promoted enemy can be encountered before its family. Load that exact
  // journal shape, plus a feat and the next banner milestone.
  await p.evaluate(()=>{
    const profile=structuredClone(FO.discovery.read());
    profile.known.push('mino_gorer','ninja','boar','longbow');
    profile.fresh=['mino_gorer'];
    profile.feats=['behind'];
    localStorage.setItem('bannerfolk.discovery.1',JSON.stringify(profile));
  });
  await visit(p);
  assert.deepEqual(await ids(p),['peasant','knight','archer','ninja',...people.slice(3)]);
  assert.deepEqual(await p.locator('#cards .drawbtn').allTextContents(),['+2']);
  await p.click('#tabs button:text("Beasts")');
  assert.deepEqual(await ids(p),['boar']);
  // The minotaur is still a stranger, so its family's card is the form you know.
  await p.click('#tabs button:text("Myths")');
  assert.deepEqual((await ids(p)).sort(),['goblin','mino_gorer']);
  assert.equal(await p.locator('#cards .drawbtn').count(),0);
  await p.click('#cards [data-id=mino_gorer]');
  await p.click('#selBtn');
  assert.deepEqual(await p.locator('#info .tpath b').allTextContents(),[await p.evaluate(()=>FO.units.mino_gorer.name)]);
  await p.click('#selBtn');
  await p.click('#fieldGuideBtn');
  await p.fill('#fgFind','minotaur');
  assert.equal(await p.isVisible('#fgPick'),false);
  await p.fill('#fgFind','gor');
  assert.deepEqual(await ids(p,'#fgGrid button'),['mino_gorer']);
  assert.equal(await p.isVisible('#fgScene canvas'),true);
  await p.click('button[data-page=banners]');
  assert.equal((await ids(p,'#fgGrid button:not(.unmet)')).length,3);
  await p.click('button[data-page=feats]');
  assert.deepEqual(await ids(p,'#fgGrid .earned'),['behind']);
  await p.click('#fgPick');
  assert.deepEqual(await ids(p,'#fgGrid [aria-pressed=true]'),['ninja']);
  await p.click('#fgPick');
  assert.equal(await p.evaluate(()=>FO.ui.sel.id),'ninja');
  await p.click('#marchBtn');
  await p.click('#marchGuide');
  assert.equal(await p.isVisible('#fgPick'),false);
  const phase=await p.evaluate(()=>FO.march.phase);
  await p.keyboard.press('Escape');
  assert.deepEqual(await p.evaluate(()=>[FO.march.active,FO.march.phase]),[true,phase]);
  await p.close();
}

async function mobileAndLegacy(browser) {
  const p=await create(browser,true);
  await visit(p);
  await p.tap('#menuBtn');
  await p.tap('#fieldGuideBtn');
  for (const [width,height] of [[390,820],[320,560],[760,380]]) {
    await p.setViewportSize({width,height});
    for (const tab of ['feats','banners','fighters']) {
      await p.tap('button[data-page='+tab+']');
      assert.ok(await p.evaluate(()=>['fieldGuide','fgGrid','fgDetail'].every(id=>{
        const el=document.getElementById(id),r=el.getBoundingClientRect();
        return r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight && el.scrollWidth<=el.clientWidth+1;
      })),tab+' at '+width);
    }
  }
  await p.tap('#fgGrid [data-id=archer]');
  await p.tap('#fgPick');
  assert.equal(await p.evaluate(()=>FO.ui.sel.id),'archer');
  await p.close();
  const old=await create(browser);
  await old.addInitScript(()=>localStorage.setItem('svgwars.hints','0'));
  await visit(old);
  assert.equal(await old.evaluate(()=>FO.discovery.full()),true);
  assert.deepEqual(await old.evaluate(()=>FO.discovery.read().known),base);
  await old.click('#fieldGuideBtn');
  await old.click('#fgAll');
  await old.click('#fgClose');
  await visit(old);
  assert.deepEqual(await ids(old),people);
  await visit(old,'?discovery=off');
  assert.equal(await old.locator('#fieldGuideBtn').count(),0);
  assert.ok(await old.locator('#cards .drawbtn').count());
  await old.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    await sandbox(browser);
    await mobileAndLegacy(browser);
    assert.deepEqual(errors,[]);
    console.log('Discovery Sandbox passed. Exact forms, search, placement, guide, feats, banners, March, touch and legacy access.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e,errors);process.exitCode=1;});
