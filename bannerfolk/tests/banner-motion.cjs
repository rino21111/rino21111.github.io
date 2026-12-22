// Playwright + Chrome. Exercise the picker with every standard unlocked,
// including the narrow landscape width that used to force a third row.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const home=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
async function check(browser,mode) {
  const p=await browser.newPage({viewport:{width:1440,height:900},hasTouch:!!mode,deviceScaleFactor:1.25});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route(/^https?:/,r=>r.abort());
  await p.addInitScript(()=>{
    // Step the portrait clock ourselves. Suppress only the game loop.
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=fn=>fn.name==='frame'&&fn.toString().includes('FO.render(view)')?0:raf(fn);
  });
  await p.goto(home+'?home=off&blank=1');
  await p.evaluate(()=>{
    const journal=FO.discovery.read();
    journal.known=[...new Set([...journal.known,...FO.unitList.slice(0,55).map(x=>x.id)])];
    localStorage.setItem('bannerfolk.discovery.1',JSON.stringify(journal));
  });
  await p.goto(home+'?home=off&blank=1&march=1'+mode);
  assert.equal(await p.evaluate(()=>FO.flags.marchBuilds),!!mode);
  assert.equal(await p.evaluate(()=>FO.flags.marchSpecialize),mode==='&specialize=on');
  await p.locator('.march-start').first().click();
  assert.equal(await p.locator('#mbFlags button').count(),7);
  for(const [width,height] of [[1440,900],[884,1040],[680,390],[568,320],[601,875],[320,568],[390,844]]) {
    await p.setViewportSize({width,height});
    const issues=await p.evaluate(()=>{
      const draft=document.getElementById('mbDraft'),errors=[];
      const flags=document.getElementById('mbFlags');
      const top=flags.getBoundingClientRect().top;
      for(const button of flags.children){
        button.focus();
        const selected=document.querySelectorAll('#mbTraits .mb-effect[aria-hidden=false]');
        const def=FO.banners.get(button.dataset.banner);
        if(selected.length!==1 || !selected[0].innerText.includes(def.active))errors.push(def.id+' detail');
        if(flags.getBoundingClientRect().top!==top || draft.scrollTop)errors.push(def.id+' moved');
        if(draft.scrollHeight>draft.clientHeight+1 || draft.scrollWidth>draft.clientWidth+1)errors.push(def.id+' overflow');
      }
      return errors;
    });
    assert.deepEqual(issues,[],width+'×'+height+' '+issues.join(', '));
  }
  const oak=p.locator('#mbFlags [data-banner=oak]');
  if(mode)await oak.tap();else await oak.click();
  // Twenty-four real cels must pass under one stationary staff. Compare
  // the bottom of the staff separately from the moving folds and ties.
  const motion=await p.evaluate(()=>{
    const active=document.querySelector('#mbFlags [aria-pressed=true] .bfCloth');
    const still=[...document.querySelectorAll('#mbFlags [aria-pressed=false] .bfCloth')];
    const poses=new Set(),staff=new Set(),blank=document.createElement('canvas');
    blank.width=blank.height=44;
    FO.bannerArt.begin(10000);
    for(let n=0;n<=24;n++){
      FO.bannerArt.begin(10000+n*2000/24+20);
      if(active.style.backgroundSize!=='0px 0px' && active.style.backgroundSize!=='0px')throw Error('Duplicate fallback');
      const strip=active.getContext('2d').getImageData(36,35,8,9).data;
      if(!strip.some(x=>x))throw Error('Missing staff');
      staff.add(strip.join(','));
      poses.add(active.toDataURL());
    }
    return [poses.size,staff.size,still.every(c=>c.toDataURL()===blank.toDataURL()&&c.style.backgroundImage)];
  });
  assert.deepEqual(motion,[24,1,true]);
  await p.keyboard.press('ArrowRight');
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await p.evaluate(()=>{
    FO.bannerArt.begin(13000);
    return [...document.querySelectorAll('#mbFlags .bfCloth')].every(c=>
      c.style.backgroundSize.includes('100%') && c.getAnimations().length===0);
  }),true);
  await p.locator('#mbRaise').click();
  assert.equal(await p.evaluate(()=>FO.march.state.banner),'horn');
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    for(const mode of ['','&marchBuilds=on','&specialize=on'])await check(b,mode);
    console.log('Banner motion passed. Seven previews, seven viewport sizes, a fixed staff across 24 frames and reduced motion.');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
