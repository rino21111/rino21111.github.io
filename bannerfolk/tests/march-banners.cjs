// The same fixed, legal route through the first boss on a desktop and phone.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href+'?home=off&blank=1&discovery=off';
async function check(browser,touch) {
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch});
  page.setDefaultTimeout(7000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());
  await page.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>fn.name==='frame'&&fn.toString().includes('FO.render(view)')?0:raf(fn);
  });
  const tick=()=>page.evaluate(()=>FO.march.frame(1/30));
  const click=async sel=>{const b=page.locator(sel).first();if(touch) await b.tap();else await b.click();await tick();};
  const key=async k=>{await page.keyboard.press(k);await tick();};
  const phase=async want=>{
    await tick();
    assert.equal(await page.evaluate(()=>FO.march.phase),want);
    const off=await page.evaluate(()=>[...document.querySelectorAll('#mbDraft button,#mbCall,#marchLead,#marchFight,#marchNew,#marchCancel,#marchConfirm')].filter(b=>{
      const r=b.getBoundingClientRect();return r.width && (r.x<0 || r.y<0 || r.right>innerWidth+1 || r.bottom>innerHeight+1);
    }).map(b=>b.id||b.textContent));
    assert.deepEqual(off,[]);
  };
  const reopen=async name=>{await page.goto(url+'&march=1');await phase(name);};
  const newLink=url+'&march=1&new=1';
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bannerfolk.march.banners.1')));
  const dialog=page.locator('#marchRestart');
  const flag=()=>page.evaluate(()=>{
    const units=FO.world.units.filter(u=>u.banner);
    if(units.length!==1)throw Error('Unexpected flags '+units.length);
    const u=units[0],b=u.banner;
    return [u.tag,b.id,b.manual,b.uses,b.upgrade,b.veteran];
  });
  await page.goto(url);
  await page.evaluate(()=>{
    localStorage.setItem('svgwars.march.strategy.1','preserved');
    const random=Math.random;
    try{Math.random=()=>35/2**32;FO.march.enter();}finally{Math.random=random;}
  });
  await phase('company');
  await click('#marchNew');
  await key('1');await phase('company'); // No shortcuts through the dialog.
  assert.ok(await dialog.isVisible());
  await key('Escape');await phase('company');
  assert.ok(await dialog.isHidden());
  await click('.march-start');await phase('banner');
  for(const id of ['oak','phoenix','wolf','raven','lantern','storm','horn']){
    await click('#mbFlags [data-banner='+id+']');
    assert.equal((await flag())[1],id);
  }
  await click('#mbRaise');await phase('ready');
  assert.deepEqual(await flag(),[1,'horn',true,0,null,false]);
  // Assign by pointing at a different fighter and check the saved identity.
  const coord=await page.evaluate(()=>{
    const u=FO.world.units[1],c=FO.view.cam;
    return [(u.x-c.x)*c.z,(u.y-u.def.r*.5-c.y)*c.z];
  });
  if(touch) await page.touchscreen.tap(...coord);else await page.mouse.click(...coord);
  await reopen('ready');
  assert.equal((await flag())[0],2);
  await click('#marchFight');await phase('fight');
  if(touch) await click('#mbCall');else await key('Space');
  const cast=[2,'horn',true,1,null,false];
  assert.deepEqual(await flag(),cast);
  await key('Space');await phase('fight');
  assert.deepEqual(await flag(),cast);
  await key('p');await phase('paused');await click('#marchFight');
  await click('#marchLead');assert.deepEqual(await flag(),[2,'horn',false,1,null,false]);
  await reopen('fight');
  assert.deepEqual(await flag(),[2,'horn',false,0,null,false]);
  // A locked save must be restartable before the battle plays out.
  const locked=await save();
  await click('#marchNew');
  assert.ok(await dialog.isVisible());
  const time=await page.evaluate(()=>FO.world.time);
  await key('p');await tick();
  assert.equal(await page.evaluate(()=>FO.world.time),time);
  await click('#marchCancel');
  assert.ok(await dialog.isHidden());
  assert.deepEqual(await save(),locked);
  if(await page.evaluate(()=>FO.march.phase==='paused'))await click('#marchFight');
  await phase('fight');
  // On a locked reload the full battle restarts, including the ability clock.
  await page.evaluate(()=>FO.test.run(2));
  assert.equal((await flag())[3],1);
  await page.evaluate(()=>FO.test.run(181));
  await phase('won');await click('#marchSkip');await phase('choice');
  assert.equal(await page.locator('.march-tactic').count(),0);
  // A new player following the same link lands directly on the picker.
  await page.evaluate(()=>localStorage.removeItem('bannerfolk.march.banners.1'));
  await page.goto(newLink);await phase('company');
  assert.ok(await dialog.isHidden());
  // Start the same route with its first carrier to exercise both milestones.
  await page.evaluate(()=>{
    localStorage.removeItem('bannerfolk.march.banners.1');
  });
  await page.goto(url);
  await page.evaluate(()=>{
    const random=Math.random;
    try{Math.random=()=>35/2**32;FO.march.enter();}finally{Math.random=random;}
  });
  await key('1'); await key('2'); await key('Space');await phase('ready');
  await click('#marchLead');
  for(let n=1;n<=5;n++){
    assert.equal((await flag())[2],false);
    await click('#marchFight');await phase('fight');
    assert.equal(await page.evaluate(()=>FO.world.units.some(u=>u.def.marchOrder || u.def.tree?.base==='bearer')),false);
    await page.evaluate(()=>FO.test.run(181));
    await phase('won');
    if(n===1){
      await page.evaluate(()=>{FO.march.frame(.75);FO.march.frame(.95);});await phase('passage');
    }
    await click('#marchSkip');
    if(n===3){
      await phase('upgrade');await reopen('upgrade');await click('.mb-upgrades button');
    }
    await phase('choice');
    if(n===3)await reopen('choice');
    await click('.march-choice');await phase('ready');
    assert.deepEqual(await flag(),[1,'horn',false,0,n>=3?0:null,n>=5]);
  }
  await reopen('ready');
  const details=await page.locator('#mbDetail').textContent();
  assert.match(details,/Trample/);
  assert.match(details,/Veteran.*20%/);
  assert.doesNotMatch(details,/12%/);
  // Opening a restart link alone must never replace a real saved run.
  const veteran=await save();
  assert.equal(veteran.best,5);
  await page.goto(newLink);
  assert.ok(await dialog.isVisible());
  await click('#marchCancel');await phase('ready');
  assert.deepEqual(await save(),veteran);
  await click('#marchNew');await click('#marchConfirm');await phase('company');
  assert.ok(await dialog.isHidden());
  const fresh=await save();
  assert.equal(fresh.best,veteran.best);
  assert.equal(fresh.plan.field,1);
  assert.notEqual(fresh.plan.seed,veteran.plan.seed);
  assert.ok(!fresh.plan.banner && !fresh.plan.locked && fresh.plan.picking);
  await reopen('company');
  assert.deepEqual(await save(),fresh);
  await click('#marchExit');
  assert.equal(await page.evaluate(()=>localStorage.getItem('svgwars.march.strategy.1')),'preserved');
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{for(const touch of [false,true])await check(browser,touch);}
  finally{await browser.close();}
  console.log('March banners passed. All seven previews, assignment, manual and automatic control, cooldown, recovery, upgrades, boss, saves, confirmed restarts and touch.');
})().catch(e=>{console.error(e); process.exitCode=1;});
