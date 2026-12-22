// New marches keep the company draft, scout, combat seed and pending pick
// over a reload. The original campaign has its own storage and fixtures.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href+'?home=off&answers=off&blank=1';

async function check(browser,width,height,legacy=false) {
  // Pin the two older draft formats. march-banners.cjs plays the current default.
  const pageUrl=url+'&banners=off'+(legacy?"&marchStrategy=off":"");
  const p=await browser.newPage({viewport:{width,height}});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(6500);
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='frame'&&f.toString().includes('FO.render(view)')?0:raf(f);
  });
  await p.goto(pageUrl);
  await p.waitForFunction(()=>window.FO?.test);
  const click=s=>p.locator(s).click();
  const phase=async want=>{
    await p.evaluate(()=>FO.march.frame(1/30));
    assert.equal(await p.evaluate(()=>FO.march.phase),want);
    const clipped=await p.evaluate(()=>[...document.querySelectorAll('#marchCards button,#marchSelect button')].some(b=>{
      const r=b.getBoundingClientRect();
      return r.width && (r.left<0 || r.top<0 || r.right>innerWidth+1 || r.bottom>innerHeight+1);
    }));
    assert.equal(clipped,false,'choice controls outside viewport');
  };
  const resume=async want=>{
    await p.goto(pageUrl+'&march=1');
    await p.waitForFunction(()=>window.FO?.march?.active);
    await phase(want);
  };
  const roster=()=>p.evaluate(()=>FO.world.units.map(u=>[u.def.id,u.x,u.y,u.maxHp,u.tag]));
  const offers=()=>p.locator('#marchCards button').allTextContents();
  await p.evaluate(legacy=>{
    localStorage.setItem('svgwars.march.1','classic');
    if (!legacy) localStorage.setItem('svgwars.march.roads.1','previous');
    const r=Math.random;
    try { Math.random=()=>(legacy?5:35)/2**32; FO.march.enter(); }
    finally { Math.random=r; }
  },legacy);
  await phase('company');
  const companies=await offers();
  assert.equal(new Set(companies).size,3);
  const initial=await roster();
  await click('#marchRoute button[data-field="5"]');
  assert.match(await p.innerText('#marchScout'),legacy?/Gorer/i:/Ivory Pass/i);
  await resume('company');
  assert.deepEqual(await offers(),companies);
  assert.deepEqual(await roster(),initial);
  await p.locator('.march-start').first().click();
  await phase('ready');
  await p.keyboard.press('l');
  await p.keyboard.press('Space');
  await phase('fight');
  const opening=await roster();
  await resume('fight');
  assert.deepEqual(await roster(),opening);
  await p.evaluate(()=>FO.test.run(181));
  await phase('won');
  await click('#marchSkip');
  await phase('choice');
  const cards=await offers();
  assert.equal(cards.length,3);
  assert.ok(cards.slice(0,legacy?2:3).every(s=>s.includes('Recruit')));
  if (!legacy) {
    assert.match(await p.innerText('#marchIntel'),/Rush ×5/);
    assert.equal(await p.locator('#marchSelect button').count(),3);
    assert.equal(await p.locator('#marchSelect [data-uid="1"]').count(),0);
    assert.equal(await p.locator('.march-tactic').count(),3);
    // Tap a non-offered ally on the actual battlefield.
    const point=await p.evaluate(()=>{
      const u=FO.world.units.find(u=>u.tag===1),c=FO.view.cam;
      return [(u.x-c.x)*c.z,(u.y-c.y)*c.z];
    });
    await p.mouse.click(...point);
    assert.deepEqual(await offers(),cards);
    await click('#marchRoute [data-field="3"]');
    assert.ok(await p.isVisible('#marchScout b'));
    assert.deepEqual(await offers(),cards);
  }
  await click('#marchSelect [data-uid="3"]');
  await phase('choice');
  const paths=await offers();
  assert.equal(paths.length,4);
  if (!legacy && width>=1000) {
    await p.locator('.march-choice').nth(1).hover();
    assert.match(await p.innerText('#marchNext'),/Glacier/);
    assert.match(await p.innerText('#marchNext'),/White Pines/);
    await p.mouse.move(25,180);
    assert.equal(await p.isVisible('#marchNext'),false);
  }
  await click('#marchSelect [data-uid="0"]');
  assert.deepEqual(await offers(),cards);
  await resume('choice');
  assert.deepEqual(await offers(),cards);
  await click('#marchSelect [data-uid="3"]');
  assert.deepEqual(await offers(),paths);
  await p.keyboard.press(legacy?'4':'2');
  await phase('ready');
  const crew=await roster();
  assert.equal(crew[2][0],legacy?'airwizard':'frostwizard');
  if (!legacy) {
    assert.equal(await p.isVisible('#marchSelect'),false);
    assert.match(await p.innerText('#marchIntel'),/Brace/);
  }
  assert.ok(crew[2][3]>initial[2][3]);
  await resume('ready');
  assert.deepEqual(await roster(),crew);
  await click('#marchFight');
  assert.deepEqual((await roster()).map(a=>a[3]),crew.map(a=>a[3]));
  if (!legacy) {
    await resume('fight');
    await p.evaluate(()=>{FO.test.run(2.5); FO.march.frame(1/30);});
    assert.match(await p.innerText('#marchActive'),/Brace.*×[1-9]/);
    // Replay the committed pick without manual control. Verify the last
    // fighter and its previewed branch return in the following hand.
    await p.evaluate(()=>{if (FO.march.state.leader) marchLead.click(); FO.test.run(180);});
    await phase('won');
    await click('#marchSkip');
    await phase('choice');
    assert.match(await p.innerText('#marchReport'),/stopped/);
    await click('#marchSelect [data-uid="3"]');
    assert.match((await offers())[0],/Glacier/);
    await p.locator('.march-choice').first().click();
    await phase('ready');
    await click('#marchFight');
  }
  await click('#marchFight');
  await click('#marchYield'); await click('#marchYield');
  await phase('defeat');
  await click('#marchRetry');
  await phase('company');
  assert.deepEqual(await offers(),companies);
  assert.deepEqual(await roster(),initial);
  await p.keyboard.press('2');
  await phase('ready');
  assert.notDeepEqual(await roster(),initial);
  await p.evaluate(()=>{marchFight.click();FO.test.run(180);marchSkip.click();});
  await phase('choice');
  await p.locator('.march-choice').first().click();
  await phase('ready');
  assert.equal(await p.evaluate(()=>FO.march.state.crew.length),6);
  await click('#marchExit');
  assert.equal(await p.evaluate(()=>localStorage.getItem('svgwars.march.1')),'classic');
  if (!legacy) assert.equal(await p.evaluate(()=>localStorage.getItem('svgwars.march.roads.1')),'previous');
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try {
    for (const size of [[1440,900],[390,844],[1440,900,true]]) await check(b,...size);
    console.log('March routes passed. Company preview, scout, saves, combat replay, four paths, retry and hire on desktop and phone.');
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
