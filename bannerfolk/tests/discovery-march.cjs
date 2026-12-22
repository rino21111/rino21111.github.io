// Run with Playwright and Chrome. Enter a seeded March through its normal
// menu and use the public controls, including the boss preview and Regroup.
'use strict';
const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href+'?home=off&answers=off&blank=1';
async function visit(browser,touch){
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch});
  const errors=[];
  p.setDefaultTimeout(7000);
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
    const state=await p.evaluate(()=>{FO.march.frame(.04);return FO.march.phase;});
    assert.equal(state,expected);
  };
  const shot=async name=>{
    if(process.env.MARCH_SHOTS)await p.screenshot({path:process.env.MARCH_SHOTS+'/'+name+(touch?'-phone':'')+'.png',animations:'disabled'});
  };
  const book=()=>p.evaluate(()=>FO.discovery.read());
  const hand=()=>p.locator('.march-choice').allTextContents();
  const reload=()=>p.goto(url+'&march=1');
  const versions=()=>p.evaluate(()=>{
    const {paceVersion,bossVersion}=FO.march.state.discovery;
    return [paceVersion,bossVersion];
  });
  const forecast=()=>p.evaluate(()=>{
    const {seed,discovery}=FO.march.state;
    return FO.marchFields.route(5,seed,discovery).foes.map(u=>u.id);
  });
  const deployed=()=>p.evaluate(()=>FO.world.units.filter(u=>u.team===0).map(u=>u.def.id));
  const fight=async(next,n)=>{
    await click('#marchFight');await phase('fight');
    assert(!(await p.locator('#marchGuide').isVisible()));
    if(n===2){
      const pre=await book();
      await reload();await phase('fight');assert.deepEqual(await book(),pre);
    }
    await p.evaluate(()=>FO.test.run(181));await phase(next);
    assert.equal((await book()).battles,n);
    if(next==='won')await click('#marchSkip');
  };
  await p.goto(url);
  await p.evaluate(()=>{
    const random=Math.random;
    try {Math.random=()=>3031618564/2**32; FO.march.enter();} finally {Math.random=random;}
  });
  await phase('company');
  assert.deepEqual(await versions(),[1,1]);
  const currentBoss=await forecast();
  assert(currentBoss.includes('rhino'));
  assert.equal((await book()).known.length,9);
  assert.equal(await p.locator('.march-start').count(),2);
  await shot('start');await click('.march-start:has-text("The Watch")');await phase('banner');
  assert.equal(await p.locator('#mbFlags button').count(),2);
  await p.keyboard.press('7');await phase('banner');
  await p.keyboard.press('ArrowLeft');
  assert.equal(await p.locator('#mbFlags [aria-pressed=true]').getAttribute('data-banner'),'horn');
  await p.keyboard.press('ArrowRight');
  await shot('banner');await click('[data-banner=oak]');await click('#mbRaise');
  await phase('ready');await click('#marchLead');
  const boss=await p.locator('#marchBoss').textContent();
  await click('#marchBoss');await click('#marchBoss');
  assert.equal((await book()).known.length,9);
  await fight('won',1);await phase('choice');
  assert.equal((await hand()).length,2);
  const before=await hand();
  await shot('offer');await reload();await phase('choice');
  assert.deepEqual(await hand(),before);
  await click('.march-choice');await phase('ready');
  assert.equal((await book()).known.length,9);
  await fight('won',2);await phase('choice');
  assert((await book()).known.includes('firearcher'));
  await shot('gift');await click('#marchSelect .march-found');
  assert(await p.locator('#fieldGuide').isVisible());
  await shot('guide');await p.keyboard.press('Escape');await phase('choice');
  await click('.march-choice:nth-child(2)');await phase('ready');
  await fight('won',3);await phase('upgrade');
  await click('.mb-upgrades button');await phase('choice');
  assert.equal((await hand()).length,3);
  assert.equal(await p.locator('#marchBoss').textContent(),boss);
  assert.equal(await p.locator('.march-choice small:visible').count(),3);
  await shot('three');

  // The first four fields are identical in both releases. Keep this exact
  // company and an unversioned field-four checkpoint for the old-save test.
  const offers=await hand();
  const checkpoint=await p.evaluate(()=>{
    const save=JSON.parse(localStorage.getItem('bannerfolk.march.discovery.1'));
    delete save.plan.discovery.paceVersion;
    delete save.plan.discovery.bossVersion;
    return {save,journal:localStorage.getItem('bannerfolk.discovery.1')};
  });
  const approach=async expected=>{
    assert.deepEqual(await forecast(),expected);
    await click('.march-choice:nth-child(3)');await fight('won',4);
    await phase('choice');await click('.march-choice:nth-child(2)');await phase('ready');
    assert.deepEqual(await forecast(),expected);
    assert.deepEqual(await deployed(),expected);
    assert(!(await book()).known.includes('rhino'));
  };
  await approach(currentBoss);
  await shot('revised');
  await fight('won',5);await phase('choice');
  assert((await book()).known.includes('rhino'));
  assert.deepEqual(await versions(),[1,1]);

  // An old save must preserve the promised encounter and the dealt hand.
  // Its next draft uses current pacing while the boss stays on old rules.
  await p.evaluate(({save,journal})=>{
    localStorage.setItem('bannerfolk.march.discovery.1',JSON.stringify(save));
    localStorage.setItem('bannerfolk.discovery.1',journal);
  },checkpoint);
  await reload();await phase('choice');
  assert.deepEqual(await versions(),[0,0]);
  assert.deepEqual(await hand(),offers);
  const previousBoss=['rhino','viking','viking','knight','shielder','crossbow','crossbow'];
  assert.notDeepEqual(currentBoss,previousBoss);
  await approach(previousBoss);
  assert.deepEqual(await versions(),[1,0]);
  await shot('previous');
  await fight('routed',5);
  await shot('regroup');
  const loss=await book();
  assert(loss.known.includes('rhino'));
  await reload();await phase('routed');assert.deepEqual(await book(),loss);
  if(await p.locator('#marchRepick').isChecked())await p.locator('#marchRepick').uncheck({force:true});
  await click('#marchRegroup');await phase('ready');
  assert.deepEqual(await versions(),[1,0]);
  assert.deepEqual(await deployed(),previousBoss);
  await fight('defeat',5);
  assert.deepEqual(await book(),loss);
  await click('#marchAgain');await phase('company');
  assert.deepEqual(await versions(),[1,1]);
  assert.equal(await p.locator('.march-start').count(),3);
  await click('.march-start');await phase('banner');
  assert.equal(await p.locator('#mbFlags button').count(),3);
  await click('#marchExit');
  assert(await p.evaluate(()=>FO.discovery.visible('rhino')));
  await p.goto(url+'&march=1&discovery=off');
  assert(await p.evaluate(()=>!FO.discovery && FO.march.active));
  await reload();await phase('banner');assert.deepEqual(await book(),loss);
  if(!touch){
    // A truncated bundle must never redirect the player into a different save.
    const getSaves=()=>p.evaluate(()=>[localStorage.getItem('bannerfolk.march.discovery.1'),
      localStorage.getItem('bannerfolk.march.banners.1')]);
    const saves=await getSaves();
    for(const file of ['discovery','discovery-fields','discovery-company','discovery-ui']){
      const pattern='**/js/'+file+'.js*';
      await p.route(pattern,r=>r.abort());
      await reload();await p.locator('#marchLoad').waitFor();
      assert.deepEqual(await getSaves(),saves);
      await p.unroute(pattern);
    }
  }
  assert.deepEqual(errors,[]);
  await p.close();console.log(touch?'Touch OK':'Desktop OK');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{await visit(browser,false);await visit(browser,true);}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
