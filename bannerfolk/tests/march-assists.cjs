// Play a real offer sequence. Keep the Raven on the original Boar, with
// automatic calls and no tactical orders. Reload with an assist active.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href+'?home=off&blank=1&discovery=off';
async function play(browser,mobile,prior) {
  const url=base+(prior?'&marchOpenings=off':'');
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile});
  const errors=[];
  p.setDefaultTimeout(8000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e);});
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{
    const frame=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='frame'&&f.toString().includes('FO.render(view)')?0:frame(f);
  });
  const tick=()=>p.evaluate(()=>FO.march.frame(.04));
  async function shot(file) {
    await tick();
    assert.deepEqual(errors,[]);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+file+(mobile?'-phone':'')+'.png',animations:'disabled'});
  }
  const click=async selector=>{
    const b=p.locator(selector).first();
    if(mobile)await b.tap();else await b.click();
    await tick();
  };
  const phase=async stage=>assert.equal(await p.evaluate(()=>FO.march.phase),stage);
  const fight=async(rout=false)=>{
    await click('#marchFight');
    const result=await p.evaluate(()=>{
      const events=[];
      FO.on('march-assist',(a,b,c,d)=>events.push([a.tag,b.tag,d]));
      FO.test.run(181);
      return {events,phase:FO.march.phase,left:FO.world.units.filter(u=>u.alive&&u.tag).length};
    });
    assert.equal(result.phase,rout?'routed':'won');
    if(rout)return result;
    await click('#marchSkip');
    return result;
  };
  await p.goto(url);
  await p.evaluate(()=>{
    const random=Math.random;
    try {Math.random=()=>3138024348/2**32;FO.march.enter();} finally {Math.random=random;}
  });
  await click('.march-start:has-text("Wild Hunt")');
  await click('#mbFlags [data-banner=raven]');await click('#mbRaise');await click('#marchLead');
  await fight();
  await shot('first');
  assert.match(await p.locator('#marchReport').innerText(),/unlock assists/);
  const picks=[[2,'Axeman'],[3,'Arbalest'],[5,'Gale'],[0,'Banshee'],[6,'Omen'],[0,'Troll'],[7,'Rain-troll']];
  for (const [uid,name] of picks) {
    if(name==='Gale')await click('.mb-upgrades button:nth-child(2)');
    await phase('choice');
    await click('#marchSelect [data-uid="'+uid+'"]');
    const card='.march-choice:has-text("'+name+'")';
    if(name==='Arbalest'||name==='Rain-troll'){
      if(!mobile)await p.locator(card).first().hover();
      await shot(name==='Arbalest'?'pair':'company');
      assert.match(await p.locator(card+' .march-assist').first().innerText(),prior?/90 piercing damage/:/72 piercing damage/);
    }
    await click(card);
    await phase('ready');
    if(name==='Arbalest'){
      await p.goto(url+'&march=1');
      await tick();
      await phase('ready');
    }
    const {events,left}=await fight(!prior && name==='Troll');
    if(!prior && name==='Troll'){
      assert.equal(left,0);
      assert.deepEqual(events,[[5,3,'pierce'],[2,6,'drain']]);
      break;
    }
    if(name==='Axeman')assert.equal(events.length,0);
    if(name==='Gale'){
      assert.ok(events.some(([a,b,k])=>a===2&&b===3&&k==='pierce'));
      assert.match(await p.evaluate(()=>FO.march.state.report),/assist/);
    }
    if(name==='Rain-troll'){
      assert.equal(left,4);
      assert.ok(events.some(([a,b,k])=>a===7&&b===6&&k==='drain'));
      assert.ok(events.some(([a,b,k])=>a===7&&b===3&&k==='pierce'));
      await shot('report');
    }
  }
  // Follow a separate opening into a second shared promotion on field 5.
  if(prior)await click('#marchExit');
  else await p.goto(url);
  await p.evaluate(()=>localStorage.removeItem('bannerfolk.march.banners.1'));
  await p.goto(url);
  await p.evaluate(()=>{
    const random=Math.random;
    try {Math.random=()=>177715245/2**32;FO.march.enter();} finally {Math.random=random;}
  });
  await click('.march-start:has-text("The Wardens")');
  await click('#mbFlags [data-banner=horn]');await click('#mbRaise');await click('#marchLead');
  await fight();
  for(const [uid,name] of [[4,'Slush-man'],[1,'Paladin'],[1,'Templar'],[4,'Icebound'],[3,'Net Fighter'],[0,'Catapult']]){
    if(name==='Templar')await click('.mb-upgrades button:first-child');
    await click('#marchSelect [data-uid="'+uid+'"]');
    const card='.march-choice:has-text("'+name+'")';
    if(name==='Templar'||name==='Icebound'){
      if(!mobile)await p.locator(card).first().hover();
      await shot(name==='Icebound'?'double':'training');
      const note=await p.locator(card+' .march-assist').first().innerText();
      if(name==='Templar')assert.match(note,prior?/60 damage/:/48 damage/);
      else assert.match(note,prior?/120 damage.*2×/s:/96 damage.*2×/s);
    }
    await click(card);
    const {events,left}=await fight(!prior && name==='Catapult');
    if(!prior && name==='Catapult'){
      assert.equal(left,0);
      assert.deepEqual(events,[[1,4,'chill']]);
      break;
    }
    if(name==='Catapult'){
      assert.equal(left,4);
      assert.equal(events.filter(([a,b,t])=>a===1 && b===4 && t==='chill').length,4);
    }
  }
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{for(const prior of [true,false])for(const m of [false,true])await play(b,m,prior);}
  finally{await b.close();}
  console.log('March assists passed on desktop and touch. Earlier and current rules, two companies, solo and shared promotions, save, resume and field reports.');
})().catch(e=>{console.error(e);process.exitCode=1;});
