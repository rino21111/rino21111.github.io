// A real two-field March through the picker, defeat, Regroup and Guard UI.
// No injected saves or forced wins. The sole change is Knight → Healer.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href+'?home=off&blank=1&discovery=off';
async function play(browser,mobile){
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{
    const frame=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='frame'&&f.toString().includes('FO.render(view)')?0:frame(f);
  });
  const tick=()=>p.evaluate(()=>FO.march.frame(.04));
  async function shot(file) {
    await tick();
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+file+(mobile?'-phone':'')+'.png',animations:'disabled'});
  }
  const click=async selector=>{
    const b=p.locator(selector).first();
    if(mobile)await b.tap();else await b.click();
    await tick();
  };
  const fighter=async(tag,preview=false)=>{
    const [x,y]=await p.evaluate(id=>{
      const u=FO.world.units.find(u=>u.tag===id),c=FO.view.cam;
      return [(u.x-c.x)*c.z,(u.y-u.def.r*.36-c.y)*c.z];
    },tag);
    if(preview)await p.mouse.move(x,y);
    else if(mobile)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
    await tick();
  };
  async function fight(phase){
    await click('#marchFight');
    const out=await p.evaluate(()=>{
      FO.test.run(181);
      return {phase:FO.march.phase,heals:window.heals};
    });
    assert.equal(out.phase,phase);
    return out.heals;
  }
  await p.goto(url);
  await p.evaluate(()=>{
    const random=Math.random;
    try {Math.random=()=>750360739/2**32;FO.march.enter();} finally {Math.random=random;}
    window.heals=0;
    FO.on('start',()=>window.heals=0);
    FO.on('heal',u=>{if(u.tag===5)window.heals++;});
  });
  await click('.march-start:has-text("The Order")');
  await click('#mbFlags [data-banner=storm]');
  await click('#mbRaise');await click('#marchLead');
  await fight('won');await click('#marchSkip');
  assert.match(await p.locator('.march-future').first().innerText(),/HP.* \/ [\d.]+s/);
  await shot('draft');
  await click('.march-choice:has-text("Alchemist")');
  assert.equal(await fight('routed'),5);
  await shot('regroup');
  await click('#marchRegroup');await click('#moToggle');await click('[data-order=guard]');
  assert.match(await p.locator('#moGuide').innerText(),/half as often/);
  await fighter(2);
  assert.match(await p.locator('#moGuide').innerText(),/twice as often/);
  await shot('choosing');
  if(!mobile){
    await fighter(5,true);
    assert.match(await p.locator('#moGuide').innerText(),/Protect Healer.*21 healing every 0.45s/);
    await shot('compare');
  }
  await fighter(5);
  assert.match(await p.locator('#moGuide').innerText(),/Knight guards Healer.*0.9s → 0.45s/);
  await shot('guard');
  await click('#moDone');
  assert.equal(await fight('won'),65);
  assert.equal(await p.evaluate(()=>FO.world.units.filter(u=>u.alive&&u.tag).length),3);
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{for(const m of [false,true])await play(b,m);}
  finally{await b.close();}
  console.log('Teamwork passed. Desktop and touch, same Palisade fight, 5 → 65 heals and three survivors.');
})().catch(e=>{console.error(e);process.exitCode=1;});
