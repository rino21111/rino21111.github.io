// node tests/banner-moment.cjs (needs Playwright). Raising the banner may only
// change how a battle looks: the same raise at the same step must leave every
// fighter exactly where the quiet version (?bannerMoment=off) leaves them.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href+'?home=off&blank=1&march=1';
async function open(browser,{phone=false,calm=false,flags='',id='horn'}={}) {
  const page=await browser.newPage({viewport:phone?{width:360,height:740}:{width:1280,height:800},hasTouch:phone,isMobile:phone,reducedMotion:calm?'reduce':'no-preference'});
  page.errors=[];
  page.on('pageerror',e=>page.errors.push(e.message));
  await page.route(/^https?:/,r=>r.abort());
  await page.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>fn.name==='frame'&&fn.toString().includes('FO.render(view)')?0:raf(fn);
    // One fixed game, so every page opens on the same field.
    let n=7;Math.random=()=>(n=n*16807%2147483647)/2147483647;
  });
  await page.goto(url+flags);
  await page.evaluate(()=>FO.march.frame(1/30));
  await page.locator('.march-start').first().click();
  await page.evaluate(()=>{FO.march.frame(1/30);document.querySelector('#mbRaise').click();});
  for(let i=0;i<9 && await page.evaluate(()=>FO.march.phase)!=='ready';i++)
    await page.evaluate(()=>{if(FO.march.phase==='choice')document.querySelector('#marchCards button').click();for(let j=0;j<20;j++)FO.march.frame(1/30);});
  await page.locator('#marchFight').click();
  await page.evaluate(id=>{window.lead=FO.world.units.find(u=>u.tag&&u.banner);lead.banner.id=id;lead.banner.manual=true;},id);
  return page;
}
// Frames no longer than a step, so both pages can be stopped on the same step.
const until=(page,t)=>page.evaluate(t=>{let n=0;while(FO.march.phase==='fight'&&FO.world.time<t-1e-6&&n++<9000)FO.march.frame(FO.DT/2);return n;},t);
const state=page=>page.evaluate(()=>JSON.stringify([FO.world.time.toFixed(4),FO.world.units.map(u=>[u.id,u.x,u.y,u.hp])]));
(async()=>{
  const browser=await chromium.launch();
  const ids=['oak','horn','phoenix','wolf','raven','lantern','storm'];
  try {
    for(const id of ids){
      const at=3, got=[];
      for(const flags of ['','&bannerMoment=off']){
        const page=await open(browser,{id,flags});
        await until(page,at);
        await page.evaluate(id=>{
          // Someone has to fall before the Phoenix can answer.
          if(id==='phoenix')FO.kill(FO.world.units.find(u=>u.tag&&u!==lead&&u.def.ai==='fighter'&&Math.hypot(u.x-lead.x,u.y-lead.y)<200),null);
          document.querySelector('#mbCall').click();
        },id);
        const uses=await page.evaluate(()=>lead.banner.uses);
        const frames=await until(page,at+4);
        got.push({s:await state(page),uses,frames});
        assert.deepEqual(page.errors,[]);
        await page.close();
      }
      assert.equal(got[0].s,got[1].s,id+' changed the battle');
      assert.equal(got[0].uses,got[1].uses);
      assert.equal(got[0].uses,1,id+' was not raised');
      assert.ok(got[0].frames>got[1].frames,id+' never slowed the page');
      console.log(id,'raised, same battle');
    }
    // The invitation, the call and the way back, on a phone, with a raise every
    // ten seconds. tests/one-raise.cjs has the button for one raise a fight.
    const page=await open(browser,{phone:true,id:'oak',flags:'&oneRaise=off'});
    const button=()=>page.evaluate(()=>{const r=mbCall.getBoundingClientRect(),o=marchLead.getBoundingClientRect();return {state:mbOrder.dataset.state,text:mbStatus.textContent,hint:marchHint.textContent,in:r.x>=0&&r.right<=innerWidth&&mbStatus.scrollWidth<=mbStatus.clientWidth+1,clear:o.right<=r.x};});
    let b;
    for(let i=0;i<200;i++){await page.evaluate(()=>FO.march.frame(1/30));b=await button();if(b.state==='hot')break;}
    // It has to stay up, not flash by.
    await page.evaluate(()=>{for(let i=0;i<3;i++)FO.march.frame(1/60);});b=await button();
    assert.equal(b.state,'hot');assert.match(b.text,/^\d+ to brace$/);
    assert.match(b.hint,/^Tap the banner/);assert.ok(b.in && b.clear,JSON.stringify(b));
    await page.locator('#mbCall').tap();
    const cam=await page.evaluate(()=>{const c=JSON.stringify(FO.view.cam);FO.march.frame(1/30);return FO.view.cam.z===JSON.parse(c).z;});
    assert.ok(cam,'the push stayed on the camera');
    b=await button();assert.equal(b.state,'live');assert.doesNotMatch(b.hint,/banner/);
    await until(page,await page.evaluate(()=>FO.world.time+3.2));
    assert.ok(['won','wait'].includes((await button()).state));
    assert.deepEqual(page.errors,[]);await page.close();
    // Reduced motion keeps the words and leaves the clock alone.
    const calm=await open(browser,{calm:true,id:'horn'});
    await until(calm,3);
    assert.equal(await calm.evaluate(()=>{mbCall.click();const t=FO.world.time;for(let i=0;i<6;i++)FO.march.frame(FO.DT);return Math.round((FO.world.time-t)/FO.DT);}),6);
    await calm.close();
    console.log('Banner moment passed');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
