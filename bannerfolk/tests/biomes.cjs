// Local Chrome + Playwright. The sandbox restyles the current board in place.
'use strict';
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const {chromium}=require('playwright');
const home=pathToFileURL(resolve(__dirname,'../index.html')).href;

async function check(browser,mobile) {
  const viewport=mobile?{width:390,height:844}:{width:1440,height:900};
  const p=await browser.newPage({viewport,hasTouch:mobile,reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  await p.route(/^https?:/,r=>r.abort());
  const click=sel=>mobile?p.tap(sel):p.click(sel);
  const visit=async (query='')=>{
    await p.goto(home+'?home=off'+query.replace('?','&'));
    await p.waitForFunction(()=>window.FO?.test);
  };
  const empty=async ()=>{
    assert.deepEqual(await p.evaluate(()=>{
      const w=FO.world;
      return [w.mode,w.units.length,w.tiles.some(Boolean),w.props.length,w.orders.length];
    }),['edit',0,false,0,0]);
  };
  const state=()=>p.evaluate(()=>{
    const w=FO.world,{tiles,units,props,orders}=w.snapshot();
    return {tiles:Array.from(tiles),units,props,orders,mode:w.fightMode,width:FO.W,height:FO.H};
  });
  const current=()=>p.evaluate(()=>FO.fine.biomes.selected());
  const open=async ()=>{
    if (mobile) await click('#menuBtn');
    assert.ok(await p.isHidden('#battlesBtn'));
    await click('#biomeBtn');
    assert.ok(await p.isVisible('#biomePop'));
    assert.equal(await p.getAttribute('#biomeBtn','aria-expanded'),'true');
  };
  const choose=async id=>{
    await open();
    await click('#biomeChoices [data-biome="'+id+'"]');
    assert.ok(await p.isHidden('#biomePop'));
    assert.equal(await current(),id);
  };

  await visit();
  await empty();
  assert.equal(await current(),'meadow');
  assert.equal(await p.locator('#battles .sc').count(),0);
  await open();
  const choices=p.locator('#biomeChoices button');
  const ids=await choices.evaluateAll(buttons=>buttons.map(b=>b.dataset.biome));
  assert.equal(ids.length,12);
  assert.equal(new Set(ids).size,12);
  assert.equal(await p.locator('#biomeChoices [aria-pressed=true]').getAttribute('data-biome'),'meadow');
  assert.ok(await p.isHidden('#biomeOriginal'));
  assert.ok(await p.locator('#biomePop').evaluate(box=>{
    const r=box.getBoundingClientRect();
    return r.left>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1 && box.scrollWidth<=box.clientWidth;
  }));
  // Every card must show a different region of the local preview atlas.
  assert.equal(await choices.evaluateAll(async buttons=>{
    const styles=buttons.map(b=>getComputedStyle(b));
    const image=new Image();
    image.src=styles[0].backgroundImage.slice(5,-2);
    await image.decode();
    if (!image.naturalWidth || styles.some(s=>s.backgroundImage!==styles[0].backgroundImage)) return 0;
    return new Set(styles.map(s=>s.backgroundPosition)).size;
  }),12);
  if (mobile) await click('#biomeClose');
  else await p.keyboard.press('Escape');
  assert.equal(await p.getAttribute('#biomeBtn','aria-expanded'),'false');
  await empty();
  if (mobile) {
    await choose(ids.at(-1));
    await choose('meadow');
    await empty();
  } else {
    // Leave a known route, painted ground, props and opposing fighters on the field.
    await p.evaluate(()=>{
      const w=FO.world;
      FO.spawn('knight',335,440,0);
      FO.spawn('viking',1040,440,1);
      FO.placeProp('barrel',580,200);
      w.paintTiles(705,660,30,FO.terrainById.water.index,false);
      w.orders.push({pts:[[335,440],[490,420]]});
      w.rebuildGrid();
      FO.syncUI();
    });
    const original=await state();
    assert.ok(original.tiles.some(Boolean) && original.props.length && original.orders.length && original.units.length===2);
    for (const id of ids) {
      await choose(id);
      assert.deepEqual(await state(),original,id);
    }
    // Selecting the active biome should not consume another undo step.
    await choose(ids.at(-1));
    await click('#undoBtn');
    assert.equal(await current(),ids.at(-2));
    assert.deepEqual(await state(),original);
    await choose('desert');
    await click('#railClear');
    await click('#clearYes');
    await empty();
    assert.equal(await current(),'desert');
    await p.keyboard.press('z');
    assert.deepEqual(await state(),original);
    await click('#fightBtn');
    assert.ok(await p.isDisabled('#biomeBtn'));
    await click('#resetBtn');
    assert.equal(await current(),'desert');
    assert.deepEqual(await state(),original);

    await click('#railClear');
    await click('#clearYes');
    await click('#sizeBtn');
    await empty();
    assert.equal(await current(),'desert');
    assert.notEqual((await state()).width,original.width);
    assert.ok(await p.evaluate(()=>{
      const art=FO.fine.atlas.ground();
      return art.width===FO.W/2 && art.height===FO.H/2;
    }),'landscape did not resize with the field');

    // Use a fixed generated map. Switching twice must retain its original
    // biome mix and seed, not just the most recent override.
    await visit();
    await p.evaluate(()=>{ FO.mapgen.randomSeed=()=>533; });
    await click('#genBtn');
    const generated=await state();
    const ground=()=>p.evaluate(()=>JSON.stringify(FO.world.ground));
    const terrain=await ground(), code=await p.innerText('#mapCode');
    assert.ok(code && generated.tiles.some(Boolean));
    await choose('night');
    await choose('meadow');
    assert.deepEqual(await state(),generated);
    assert.equal(await p.innerText('#mapCode'),code);
    await open();
    await click('#biomeOriginal');
    assert.equal(await ground(),terrain);
    assert.deepEqual(await state(),generated);
    await click('#undoBtn');
    assert.equal(await current(),'meadow');
    await click('#mapTag');
    await p.fill('#mpSeed',code);
    await p.press('#mpSeed','Enter');
    assert.equal(await ground(),terrain);
    assert.deepEqual(await state(),generated);

    await visit('?scene=night');
    assert.deepEqual(await p.evaluate(()=>FO.test.state().byTeam),[55,55,0,0]);
    assert.ok(await p.isHidden('#battlesBtn'));
    await visit('?scene=night&blank=1');
    await empty();
    await visit('?scene=unknown');
    await empty();
    await visit('?biomes=off');
    assert.deepEqual(await p.evaluate(()=>FO.test.state().byTeam),[55,55,0,0]);
    assert.ok(await p.isHidden('#biomeBtn') && await p.isVisible('#battlesBtn'));
  }
  assert.deepEqual(errors,[]);
  await p.close();
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    await check(browser,false);
    await check(browser,true);
    console.log('Biomes passed. Empty start, 12 previews, desktop and touch, edits, undo, reset, seed restoration and legacy links.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
