// Replay Crow Peak. The Mummy hire loses, a Slime promotion wins with
// exactly the same field, captain and random stream. Use isolated storage.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href+'?home=off&blank=1&discovery=off';
async function check(browser,touch) {
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch});
  const errors=[];
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e);});
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='frame'&&f.toString().includes('FO.render(view)')?0:raf(f);
  });
  const click=async selector=>{
    const b=p.locator(selector).first();
    if(touch) await b.tap();else await b.click();
  };
  const phase=async expected=>{
    assert.deepEqual(errors,[]);
    await p.evaluate(()=>FO.march.frame(.04));
    assert.equal(await p.evaluate(()=>FO.march.phase),expected);
  };
  const shot=async name=>{
    if(process.env.MARCH_SHOTS)await p.screenshot({path:process.env.MARCH_SHOTS+'/'+name+(touch?'-phone':'')+'.png',animations:'disabled'});
  };
  const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('bannerfolk.march.banners.1')));
  const state=()=>p.evaluate(()=>JSON.parse(JSON.stringify(FO.march.state)));
  const reopen=async(data,query='')=>{
    if(data)await p.evaluate(a=>localStorage.setItem('bannerfolk.march.banners.1',JSON.stringify(a)),data);
    await p.goto(url+'&march=1'+query);
  };
  const options=()=>p.evaluate(()=>{
    const s=FO.march.state;
    return FO.marchCompany.options(s,FO.marchFields.route(s.field,s.seed));
  });
  const battle=async next=>{
    await click('#marchFight');await phase('fight');
    await p.evaluate(()=>FO.test.run(181));await phase(next);
  };
  await p.goto(url);
  await p.evaluate(()=>{
    const random=Math.random;
    try {Math.random=()=>3097093874/2**32; FO.march.enter();} finally {Math.random=random;}
  });
  await phase('company');
  await click('.march-start:has-text("The Hex")');
  await click('#mbFlags [data-banner=oak]');await click('#mbRaise');
  await click('#marchLead'); // automatic calls
  await battle('won');
  await click('#marchSkip');await phase('choice');
  const initial=await state(), initialOptions=await options();
  const intact=await p.locator('#mbPortrait .bfCloth').evaluate(e=>e.style.backgroundImage);
  await click('.march-choice:has-text("Mummy")');await phase('ready');
  const plan=await state();
  await battle('routed');
  const lost=await save();
  assert.equal(lost.plan.rout.field,2);
  assert.equal(lost.plan.locked,false);
  assert.deepEqual(lost.plan.crew,plan.crew);
  assert.ok(lost.plan.rout.calls && lost.plan.rout.foe);
  await shot('rout');
  await reopen();await phase('routed');
  assert.deepEqual((await state()).rout,lost.plan.rout);
  assert.equal(await p.evaluate(()=>FO.world.units.filter(u=>u.team===0).length),lost.plan.rout.left);
  await shot('rout-return');
  await click('#marchRegroup');await phase('ready');
  assert.equal((await state()).regroup,false);
  assert.deepEqual((await state()).crew,plan.crew);
  await shot('rout-ready');
  const torn=await p.locator('#mbPortrait .bfCloth').evaluate(e=>e.style.backgroundImage);
  assert.notEqual(torn,intact);
  await reopen();await phase('ready');
  await battle('defeat');
  assert.equal((await save()).plan,null);
  assert.equal(await p.locator('#marchLast').isVisible(),true);
  assert.equal(await p.locator('#marchRegroup').count(),0);
  await reopen(lost);await phase('routed');
  await click('#marchRepick');await click('#marchRegroup');await phase('choice');
  await reopen();await phase('choice');
  assert.deepEqual((await state()).crew,initial.crew);
  assert.deepEqual((await state()).history,initial.history);
  assert.deepEqual(await options(),initialOptions);
  await click('#marchSelect [data-uid="2"]');await click('.march-choice');await phase('ready');
  assert.equal((await state()).crew[1].id,'slime_ooze');
  assert.equal((await state()).crew.length,5);
  assert.equal((await state()).spent,2);
  await battle('won');
  assert.equal((await state()).regroup,false);
  assert.equal((await state()).field,3);
  await click('#marchSkip');await phase('choice');
  // Move this spent company to the gate and isolate replenishment from
  // subsequent balance changes by ending that fight with a scripted win.
  const gate=await save();
  Object.assign(gate.plan,{field:5,bannerUpgrade:1,draft:false});
  await reopen(gate);await phase('ready');
  await click('#marchFight');
  await p.evaluate(()=>{
    for(const u of [...FO.world.units]) if(u.team===0) FO.kill(u,null);
    FO.test.run(181);
  });
  await phase('won');
  assert.equal((await save()).plan.regroup,true);
  await click('#marchSkip');await phase('choice');
  await click('.march-choice');await phase('ready');
  assert.equal(await p.locator('#mbPortrait .bfCloth').evaluate(e=>e.style.backgroundImage),intact);
  await reopen(lost);await phase('routed');
  await click('#marchEndRun');await phase('routed');await click('#marchEndRun');await phase('defeat');
  assert.equal((await save()).plan,null);
  // Saving a changed formation and orders must not revive the spent charge,
  // even when the game is closed with a locked battle.
  const orderPlan=structuredClone(lost);
  Object.assign(orderPlan.plan.crew[0],{order:'guard',guard:2});
  Object.assign(orderPlan.plan.crew[4],{order:'reserve'});
  await reopen(orderPlan);await phase('routed');
  await click('#marchRegroup');await phase('ready');
  assert.deepEqual((await state()).crew,orderPlan.plan.crew);
  await click('#marchFight');await reopen();await phase('fight');
  assert.equal((await state()).regroup,false);
  assert.equal((await state()).lastPick,undefined);
  assert.deepEqual((await state()).crew,orderPlan.plan.crew);
  // Old saves do not have a pre-pick roster. Never invent another reward.
  delete plan.lastPick;delete plan.regroup;
  await reopen({best:1,plan});await phase('ready');await battle('routed');
  assert.equal(await p.locator('#mg-change').isVisible(),false);
  await click('#marchRegroup');await phase('ready');
  assert.deepEqual((await state()).crew,plan.crew);
  await reopen({best:1,plan},'&marchRegroup=off');await phase('ready');await battle('defeat');
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {for(const touch of [false,true]) await check(browser,touch);}
  finally {await browser.close();}
  console.log('March Regroup passed. Same-seed loss, promotion reversal, saved aftermath, unchanged retry, torn flag, boss refresh, retire, migration, legacy and touch.');
})().catch(e=>{console.error(e);process.exitCode=1;});
