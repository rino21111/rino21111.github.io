// Run in a clean Chrome profile. Hold each game frame until the next
// input so this also checks the exact tick on which a queued call lands.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const rally=process.argv.includes('--rally');
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href+(rally?'?home=off&march=1&marchRally=on':'?home=off&march=1&marchCommander=on');
async function check(browser,touch){
  const errors=[];
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch});
  p.setDefaultTimeout(18000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript((rally)=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='frame'&&f.toString().includes('FO.render(view)')?0:raf(f);
    for(const k of ['banners','finishers','scout',rally?'commander':'rally'])localStorage.setItem('bannerfolk.march.'+k+'.1','{"best":18}');
  },rally);
  const tick=()=>p.evaluate(()=>FO.march.frame(0));
  const click=async s=>{await (touch?p.locator(s).first().tap():p.locator(s).first().click());await tick();};
  const shot=async n=>{
    await p.evaluate(()=>{FO.march.frame(0);FO.render(FO.view);});
    if(process.env.SHOTS)await p.screenshot({path:path.resolve(process.env.SHOTS,n+(touch?'-touch':'')+'.png'),animations:'disabled'});
  };
  await p.goto(url);
  await tick();
  assert.equal(await p.evaluate(()=>!!FO.flags.marchRally),rally);
  assert.deepEqual(await p.evaluate(()=>[FO.flags.marchCommander,FO.flags.marchScout,FO.flags.marchFinishers]),[true,false,false]);
  assert.deepEqual(await p.locator('#marchRoute button').evaluateAll(bs=>bs.map(b=>b.dataset.field)),['1','5']);
  await click('#marchBoss');
  assert.equal(await p.locator('#marchRecruits').count(),0);
  await click('#marchBoss');
  await click('.march-start');await click('#mbFlags [data-banner="oak"]');await click('#mbRaise');
  await p.reload();await tick();
  assert.equal(await p.evaluate(()=>FO.march.phase),'ready');
  if(rally && !touch){
    await p.keyboard.press('p');
    assert.deepEqual(await p.evaluate(()=>[FO.march.phase,FO.world.time]),['paused',0]);
  }
  await click('#marchFight');
  await p.evaluate(()=>{for(let i=0;i<12;i++)FO.march.frame(FO.DT);});
  const time=await p.evaluate(()=>FO.world.time);
  await click('#marchFight');
  assert.equal(await p.evaluate(()=>FO.march.phase),'paused');
  await shot('pause');
  if(touch)await p.touchscreen.tap(172,500);
  else await p.mouse.click(680,500,{button:'right'});
  assert.ok(await p.evaluate(()=>!!FO.marchLeader.destination));
  const queued=()=>p.locator('#mbCall').getAttribute('aria-pressed');
  await click('#mbCall');assert.equal(await queued(),'true');
  await shot('order');
  if(rally){
    assert.match(await p.locator('#mbStatus').innerText(),/Queued/);
    if(touch)await click('#marchFight');else await p.keyboard.press('p');
    assert.equal(await p.evaluate(()=>!!FO.marchLeader.destination.signal),true);
    assert.equal(await p.evaluate(()=>FO.marchLeader.actor.banner.uses),0);
    await click('#marchFight');
    assert.equal(await queued(),'true');
  }
  await p.keyboard.press('Space');assert.equal(await queued(),'false');
  await click('#mbCall');await click('#marchLead');assert.equal(await queued(),'false');
  assert.equal(await p.evaluate(()=>FO.march.state.leader),null);
  await click('#marchLead');await click('#mbCall');assert.equal(await queued(),'true');
  assert.equal(await p.evaluate(()=>FO.world.time),time);
  assert.equal(await p.evaluate(()=>FO.marchLeader.actor.banner.uses),0);
  if(touch)await click('#marchFight');else await p.keyboard.press('p');
  assert.deepEqual(await p.evaluate(()=>[FO.march.phase,FO.world.time,FO.marchLeader.actor.banner.uses]),['fight',time,1]);
  if(rally) {
    const left=()=>p.evaluate(()=>FO.banners.rallyRemaining(FO.marchLeader.actor));
    assert.equal(await left(),4);
    await click('#marchFight');
    await p.evaluate(()=>FO.march.frame(.1));
    assert.equal(await left(),4);
    assert.match(await p.locator('#mbStatus').innerText(),/Rally 4s/);
    await click('#marchFight');
  }
  await click('#marchFight');await click('#mbCall');
  assert.equal(await queued(),'false');
  await click('#marchFight');
  await p.evaluate(()=>{for(let i=0;i<90;i++)FO.march.frame(FO.DT);});
  await shot('fight');
  assert.deepEqual(await p.evaluate(r=>['banners','finishers','scout',r?'commander':'rally'].map(k=>localStorage.getItem('bannerfolk.march.'+k+'.1')),rally),Array(4).fill('{"best":18}'));
  assert.deepEqual(errors,[]);
  console.log(touch?'Touch':'Desktop',rally?'Rally passed':'Commander passed');
  await p.close();
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{for(const touch of [false,true])await check(b,touch);}
  finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
