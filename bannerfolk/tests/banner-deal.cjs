// node tests/banner-deal.cjs (needs Playwright). A game offers three banners of
// mixed styles and one redraw, on a desktop and a phone.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href+'?home=off&blank=1&march=1';
const steady=['oak','phoenix','lantern'];
async function check(browser,touch) {
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1366,height:800},hasTouch:touch}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  const click=async s=>{const b=p.locator(s).first();if(touch)await b.tap();else await b.click();};
  const shown=()=>p.locator('#mbFlags button').evaluateAll(bs=>bs.map(b=>b.dataset.banner));
  const state=()=>p.evaluate(()=>({phase:FO.march.phase,banner:FO.march.state.banner,redrawn:!!FO.march.state.redrawn}));
  await p.goto(url);
  // Every deal and redraw, for each number of banners a player can have.
  const deals=await p.evaluate(()=>{
    const B=FO.marchBanners,D=FO.discovery,base=D.clean(),out=[];
    const more=FO.discoveryFields.fighters().filter(id=>!base.known.includes(id));
    for(let n=2;n<=7;n++) for(let i=0;i<400;i++) {
      const s={seed:(i*2654435761)>>>0,discovery:D.clean({known:more.slice(0,(n-2)*4)})};
      const ids=()=>B.dealt(s).map(d=>d.id),can=B.canRedraw(s),first=ids(),same=ids();
      s.redrawn=true;
      out.push({n,own:D.banners(s.discovery),can,first,same,second:ids(),again:B.canRedraw(s)});
    }
    return out;
  });
  const met={};
  for(const {n,own,can,first,same,second,again} of deals){
    assert.equal(own.length,n);
    assert.deepEqual(first,same);
    assert.equal(can,n>3);assert.equal(again,false);
    for(const three of [first,second]){
      assert.equal(new Set(three).size,Math.min(3,n));
      assert(three.every(id=>own.includes(id)));
      assert(three.some(id=>steady.includes(id))&&three.some(id=>!steady.includes(id)),three.join());
    }
    if(n>3)assert.notDeepEqual(first,second);
    if(n===7){assert(!first.some(id=>second.includes(id)));for(const id of first)met[id]=(met[id]||0)+1;}
  }
  assert.equal(Object.keys(met).length,7);
  assert(Object.values(met).every(n=>n>400*.25),JSON.stringify(met));
  // A new player has two banners and nothing to redraw.
  await click('.march-start');
  assert.deepEqual(await shown(),['oak','horn']);
  assert.equal(await p.locator('#mbRedraw').count(),0);
  // The same screen with everything unlocked.
  await p.evaluate(()=>{
    const j=FO.discovery.clean();
    j.known.push(...FO.discoveryFields.fighters().filter(id=>!j.known.includes(id)).slice(0,40));
    localStorage.clear();
    localStorage.setItem('bannerfolk.discovery.answers.1',JSON.stringify(j));
  });
  await p.goto(url);
  await click('.march-start');
  const first=await shown();
  assert.equal(first.length,3);
  // Choose one, go back to change it, and find the same three.
  await click('#mbFlags button:nth-child(2)');await click('#mbRaise');
  assert.deepEqual(await state(),{phase:'ready',banner:first[1],redrawn:false});
  await click('#mbCall');
  assert.deepEqual(await shown(),first);
  if(touch)await click('#mbRedraw');
  else {await p.locator('#mbRedraw').focus();await p.keyboard.press('Space');}
  const second=await shown();
  assert(!second.some(id=>first.includes(id)));
  assert.deepEqual(await state(),{phase:'banner',banner:undefined,redrawn:true});
  assert.equal(await p.locator('#mbRedraw').count(),0);
  await p.keyboard.press('r');
  assert.deepEqual(await shown(),second);
  await p.goto(url);
  assert.deepEqual(await shown(),second);
  assert.equal(await p.locator('#mbRedraw').count(),0);
  await p.keyboard.press('3');await p.keyboard.press('Space');
  assert.deepEqual(await state(),{phase:'ready',banner:second[2],redrawn:true});
  // A new game has its redraw back.
  await click('#marchNew');await click('#marchConfirm');await click('.march-start');
  assert.equal(await p.locator('#mbRedraw').count(),1);
  assert.deepEqual(errors,[]);
  await p.close();
}
(async()=>{
  const browser=await chromium.launch();
  try{await Promise.all([check(browser,false),check(browser,true)]);}finally{await browser.close();}
  console.log('Banner deal passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
