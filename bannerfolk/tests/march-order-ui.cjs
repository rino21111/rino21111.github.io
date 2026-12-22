// Exercise controls through the real input path and isolated saves.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href+'?home=off&blank=1&discovery=off&march=1';
async function check(b,touch){
 const page=await b.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch});
 page.setDefaultTimeout(6500);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(/^https?:/,r=>r.abort());
 await page.addInitScript(()=>{
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name==='frame'&&fn.toString().includes('FO.render(view)')?0:raf(fn);
  if(!localStorage.getItem('bannerfolk.march.banners.1')){
   const original=Math.random; Math.random=()=>122/2**32;
   window.addEventListener('load',()=>{Math.random=original;});
  }
 });
 const tick=()=>page.evaluate(()=>FO.march.frame(1/30));
 const click=async sel=>{let l=page.locator(sel).first();if(touch)await l.tap();else await l.click();await tick();};
 const select=async uid=>{
   const [x,y]=await page.evaluate(id=>{
     const u=FO.world.units.find(t=>t.tag===id),c=FO.view.cam,b=document.getElementById('march').getBoundingClientRect();
     return [b.x+(u.x-c.x)*c.z,b.y+(u.y-u.def.r*.36-c.y)*c.z];
   },uid);
   if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);await tick();
 };
 const orders=()=>page.evaluate(()=>FO.march.state.crew.map(p=>[p.order||'advance',p.guard||0]));
 const shot=async name=>{
  if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+(touch?'-phone':'')+'.png'});
 };
 await page.goto(url);await tick();
 await click('.march-start');await click('#mbRaise');
 const captain=await page.evaluate(()=>FO.march.state.captain);
 await shot('deploy');
 await click('#moToggle');
 await click('[data-order=hold]');await select(1);
 await click('[data-order=guard]');await select(2);
 assert.ok(await page.locator('#marchFight').isDisabled());
 await page.keyboard.press('Space');
 assert.equal(await page.evaluate(()=>FO.march.phase),'ready');
 await select(5);
 assert.ok(await page.locator('#marchFight').isEnabled());
 await click('[data-order=reserve]');await select(3);
 const expected=[['hold',0],['guard',5],['reserve',0],['advance',0],['advance',0]];
 assert.deepEqual(await orders(),expected);
 await shot('orders');
 await click('#moDone');
 await page.reload();await tick();
 assert.deepEqual(await orders(),expected);
 assert.equal(await page.evaluate(()=>FO.march.state.captain),captain);
 await page.keyboard.press('o');await page.keyboard.press('1');await select(2);
 assert.deepEqual((await orders())[1],['advance',0]);
 await click('#moReset');
 assert.ok((await orders()).every(([k])=>k==='advance'));
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('#moTools').isVisible(),false);
 await click('#moToggle');
 await click('[data-order=reserve]');await select(3);
 await click('#marchFight');
 assert.equal(await page.evaluate(()=>FO.world.units.find(t=>t.tag===3).marchTactic?.order),'reserve');
 assert.equal(await page.locator('#moTools').isVisible(),false);
 await page.evaluate(()=>FO.test.run(3.5));
 assert.ok(await page.evaluate(()=>!FO.world.units.find(t=>t.tag===3)?.marchTactic));
 assert.deepEqual(errors,[]);
 await page.close();
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{for(const touch of [false,true])await check(b,touch);}
 finally{await b.close();}
 console.log('March orders passed. Desktop, touch, persistence, captain, Guard, clear and release.');
})().catch(e=>{console.error(e);process.exitCode=1;});
