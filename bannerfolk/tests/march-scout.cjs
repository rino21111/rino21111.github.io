// node tests/march-scout.cjs
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const url=require('node:url').pathToFileURL(resolve(__dirname,'../index.html')).href+'?home=off&blank=1&marchScout=on';
const key='bannerfolk.march.scout.1';
async function check(browser,touch){
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch});
  p.setDefaultTimeout(14000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  await p.goto(url);
  await p.evaluate(()=>{
    for(const k of ['banners','finishers'])localStorage.setItem('bannerfolk.march.'+k+'.1','{"best":17}');
    const random=Math.random;
    try{ Math.random=()=>122/2**32; FO.march.enter(); }
    finally{ Math.random=random; }
  });
  const shot=async name=>{
    if(process.env.SHOTS)await p.screenshot({path:resolve(process.env.SHOTS,name+(touch?'-touch':'')+'.png'),animations:'disabled'});
  };
  const click=async sel=>touch?p.locator(sel).first().tap():p.locator(sel).first().click();
  const rows=()=>p.locator('#marchRecruits tr').evaluateAll(lines=>lines.map(row=>
    [+row.dataset.field,...Array.from(row.querySelectorAll('td'),c=>c.dataset.id)]));
  const scout=async name=>{
    await click('#marchBoss');
    await p.locator('#marchScout').waitFor();
    assert.ok(await p.locator('#marchScout').evaluate(el=>{
      const box=el.getBoundingClientRect();
      return box.left>=0&&box.right<=innerWidth+1&&box.bottom<=innerHeight+1&&el.scrollWidth<=el.clientWidth+1;
    }));
    const result=await rows();
    if(name)await shot(name);
    await click('#marchBoss');
    return result;
  };
  assert.ok(await p.evaluate(()=>FO.flags.marchScout && FO.flags.marchFinishers));
  const road=await scout('road');
  assert.deepEqual(road.map(r=>r[0]),[2,3,4,5]);
  await click('#marchBoss');
  const plan=await p.evaluate(k=>localStorage.getItem(k),key);
  const monkey='#marchRecruits td[data-id="monkey"] button';
  await click(monkey);
  const info=p.locator('#marchTraining');
  assert.match(await info.innerText(),/Train from field 3/);
  assert.deepEqual(await info.locator('b').allTextContents(),['Chimp','Baboon']);
  await shot('training');
  if(touch)await click(monkey);
  else await p.locator(monkey).press('Space');
  assert.ok(await info.isHidden());
  await click('#marchRecruits tr[data-field="5"] button');
  assert.match(await info.innerText(),/after the boss/);
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),plan);
  await click('#marchBoss');
  await click('#marchRoute [data-field="4"]');
  assert.deepEqual(await rows(),[road[2]]);
  await click('#marchRoute [data-field="4"]');
  await click('.march-start');await click('#mbRaise');
  await shot('ready');
  assert.deepEqual(await scout(),road);
  // Isolate the next draft from the first battle's outcome.
  const jump=async field=>p.evaluate(field=>{
    const s=FO.march.state;FO.march.exit();
    Object.assign(s,{field,draft:true,bannerUpgrade:0});FO.march.enter();
  },field);
  await jump(2);
  const actual=()=>p.evaluate(()=>FO.marchCompany.options(FO.march.state).filter(o=>!o.uid).map(o=>o.id));
  assert.deepEqual(await actual(),road[0].slice(1));
  assert.deepEqual(await scout('choice'),road);
  await click('.march-choice');
  assert.deepEqual(await scout(),road.slice(1));
  await p.reload();
  await p.evaluate(()=>FO.march.enter());
  assert.deepEqual(await scout(),road.slice(1));
  await jump(6);
  assert.deepEqual((await scout('chapter')).map(r=>r[0]),[6,7,8,9,10]);
  await jump(11);
  assert.deepEqual((await scout('third')).map(r=>r[0]),[11,12,13,14,15]);
  assert.deepEqual(await p.evaluate(()=>['banners','finishers'].map(k=>localStorage.getItem('bannerfolk.march.'+k+'.1'))),['{"best":17}','{"best":17}']);
  assert.ok(await p.evaluate(k=>!!localStorage.getItem(k),key));
  await p.goto(url.replace('Scout=on','Finishers=on'));
  await p.evaluate(()=>FO.march.enter());
  assert.equal(await p.evaluate(()=>FO.flags.marchScout),false);
  await click('#marchBoss');
  assert.deepEqual(await rows(),[]);
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {for(const touch of [false,true])await check(browser,touch);}
  finally {await browser.close();}
  console.log('March scouting passed on desktop and touch');
})().catch(e=>{console.error(e);process.exitCode=1;});
