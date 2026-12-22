// From the project root: node tests/march-intel.cjs
// Jump between checkpoints to isolate scouting from battle outcomes.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve('index.html')).href+'?home=off&discovery=off';
async function check(browser,mobile) {
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());
  await page.goto(url);
  await page.evaluate(()=>{
    const rand=Math.random;
    try {Math.random=()=>122/2**32;FO.march.enter();}
    finally {Math.random=rand;}
  });
  const click=async sel=>mobile?page.locator(sel).first().tap():page.locator(sel).first().click();
  const preview=async(phase,n)=>{
    assert.equal(await page.evaluate(()=>FO.march.phase),phase);
    const marker=page.locator('#marchBoss');
    assert.equal(await marker.getAttribute('data-field'),String(n));
    assert.ok(await marker.isVisible());
    const raw=await page.evaluate(n=>{
      const land=FO.marchFields.route(n,FO.march.state.seed);
      const counts={};
      for(const f of land.foes) counts[f.id]=(counts[f.id]||0)+1;
      const troops=Object.entries(counts).map(([id,num])=>FO.units[id].name+(num>1?' ×'+num:''));
      return {title:land.name,troops};
    },n);
    const label=await marker.innerText();
    assert.ok(label.includes(raw.title));
    if(raw.title==='Ivory Pass') {assert.match(label,/Charge/);assert.match(label,/Frost/);}
    if(raw.title==='The Golden Lion') assert.match(label,/Flank/);
    await click('#marchBoss');
    assert.equal(await marker.getAttribute('aria-expanded'),'true');
    assert.deepEqual(await page.locator('#marchScout div').allTextContents(),raw.troops);
    await click('#marchBoss');
    assert.ok(await page.locator('#marchScout').isHidden());
  };
  const jump=async(field,draft)=>page.evaluate(([field,draft])=>{
    const s=FO.march.state;
    FO.march.exit();
    Object.assign(s,{field,draft});
    FO.march.enter();
  },[field,draft]);
  await preview('company',5);await click('.march-start');
  await preview('banner',5);await click('#mbRaise');await preview('ready',5);
  await jump(4,true);await preview('upgrade',5);await click('.mb-upgrades button');
  await jump(6,true);await preview('choice',10);
  await click('#marchRoute button[data-field="7"]');
  assert.match(await page.locator('#marchScout').innerText(),/Lions ignore fear/);
  await click('#marchRoute button[data-field="7"]');await click('.march-choice');
  for (let n=10;n<=40;n+=5) {await jump(n,false);await preview('ready',n);}
  await click('#marchExit');
  const targets=await page.evaluate(()=>{
    const reasons=[];
    for (const upgrade of [null,0,1]) for (const id of ['lion','lion_nemean','cub_lioness']) {
      FO.clearField(); FO.setMode('teams');
      FO.spawn('knight',400,410,1); FO.spawn(id,450,410,0);
      FO.world.rebuildGrid();
      if (FO.startBattle(123)!=='ok') throw Error('Cannot check Raven');
      const u=FO.world.units[0];
      FO.banners.attach(u,'raven',upgrade,true);
      reasons.push(FO.banners.reason(u));
    }
    return reasons;
  });
  assert.deepEqual(targets,Array(3).fill(['Immune to fear','Immune to fear','']).flat());
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {for (const mobile of [false,true]) await check(browser,mobile);}
  finally {await browser.close();}
  console.log('March scout passed. Five planning phases, eight chapters, exact rosters, Raven immunity and touch.');
})().catch(e=>{console.error(e);process.exitCode=1});
