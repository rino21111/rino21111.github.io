// Optional local integration test. Like fine-browser.cjs this uses Playwright
// and installed Chrome. No network access or build step is needed.
'use strict';
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {resolve} = require('node:path');
const {chromium} = require('playwright');
const home = pathToFileURL(resolve(__dirname, '../index.html')).href;
const fresh = {kilns:[34,67,0,0], crowns:[26,26,26,26], tide:[47,0,36,0]};

async function main() {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const p = await browser.newPage({viewport:{width:1600,height:1000}, reducedMotion:'reduce'});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(15000);
    await p.route(/^https?:/, r => r.abort());
    async function visit(q) {
      await p.goto(home + '?home=off&director=off&moments=off&biomes=off&' + q);
      await p.waitForFunction(() => window.FO?.test);
    }
    const layouts = () => p.evaluate(() => {
      const table = {};
      for (const sc of FO.scenarios) if (!sc.fresh) {
        FO.withSeed(177, () => FO.loadScenario(sc));
        const {tiles, units, props, orders} = FO.world.snapshot();
        table[sc.id] = [Array.from(tiles).join(','), units, props, orders];
      }
      return table;
    });
    await visit('atlas=off');
    assert.equal(await p.evaluate(() => !!FO.fine.atlas), false);
    const original = await layouts();
    assert.equal(Object.keys(original).length, 23);
    await visit('scene=kilns');
    assert.deepEqual(await p.evaluate(() => FO.test.state().byTeam), fresh.kilns);
    assert.deepEqual(await layouts(), original);
    const click = selector => p.locator(selector).click();
    const open = () => p.evaluate(() => FO.openBattles('scenarios'));
    await open();
    assert.equal(await p.locator('#battles .sc').count(), 26);
    await click('.atlasFilters button:has-text("100+")');
    const big = await p.locator('.sc').evaluateAll(els => els.map(el => el.dataset.scene));
    assert.deepEqual(big.sort(), await p.evaluate(() => FO.scenarios.filter(s=>s._size>=100).map(s=>s.id).sort()));
    await click('.atlasFilters button:has-text("New")');
    assert.equal(await p.locator('.sc').count(), 3);
    await p.keyboard.press('Escape');
    assert.ok(await p.locator('#battles').isHidden());
    await open();
    await click('[data-scene="refinery"]');
    const arrival = () => p.evaluate(() => {
      const {tiles,units,props,orders,ground} = FO.world.snapshot();
      return [ground.atlas, Array.from(tiles), props, units.length, orders.length];
    });
    const initial = await arrival();
    assert.ok(initial[2].length && initial[3]);
    await open();
    await click('.atlasMode button:has-text("Map only")');
    await click('[data-scene="refinery"]');
    assert.deepEqual(await arrival(), [...initial.slice(0,3), 0, 0]);
    await click('#undoBtn');
    assert.deepEqual(await arrival(), initial);
    await p.setViewportSize({width:390,height:844});
    await open();
    assert.equal(await p.evaluate(() => {
      const list = document.querySelector('#battles');
      return list.scrollWidth <= list.clientWidth && document.body.scrollWidth <= innerWidth;
    }), true);
    await click('.atlasFilters button:has-text("New")');
    await click('[data-scene="crowns"]');
    assert.deepEqual(await p.evaluate(() => FO.test.state().byTeam), fresh.crowns);
    await p.setViewportSize({width:1440,height:900});
    const results = await p.evaluate(() => {
      const w=FO.world, results={};
      FO.pickSeed=()=>86;
      for(const sc of FO.scenarios.filter(s=>s.fresh)){
        FO.withSeed(17,()=>FO.loadScenario(sc));
        const teams=FO.test.state().byTeam;
        if(w.units.some(u=>w.terrainAt(u.x,u.y)?.hazard || !w.fits(u.x,u.y,u.def.r*.95)))
          throw Error(sc.id+' unsafe deployment');
        if(w.units.some((u,i)=>w.units.some((v,j)=>j<i&&Math.hypot(v.x-u.x,v.y-u.y)<v.def.r+u.def.r-1)))
          throw Error(sc.id+' overlapping deployment');
        const field=w.snapshot();
        if(FO.test.start()!=='ok')throw Error(sc.id+' cannot start');
        FO.test.run(120);
        results[sc.id]={teams,result:w.result?.kind,seconds:Math.round(w.time)};
        FO.resetBattle();
        const current=w.snapshot();
        if(JSON.stringify(current.units)!==JSON.stringify(field.units)||current.ground!==field.ground)
          throw Error(sc.id+' reset changed the field');
      }
      return results;
    });
    for(const [id,teams] of Object.entries(fresh)){
      assert.deepEqual(results[id].teams,teams);
      assert.equal(results[id].result,'win',id);
    }
    console.log('Seed 86',results);
    // Large generated maps must use the real native field dimensions. Do
    // not stretch a normal-sized picture over a different grid of tiles.
    const checked = await p.evaluate(() => {
      const w=FO.world, L=FO.landscape, f=FO.fine.atlas;
      const sizes=[[2100,1320],[2800,1760],[4200,2640],[1400,880]];
      const ids=FO.mapgen.BIOMES.map(b=>b.id);
      for(const [n,biome] of ids.entries()){
        FO.clearField();w.resize(...sizes[Math.min(n,3)]);
        const map=FO.mapgen.make(898+n,{biome,tries:1});
        FO.mapgen.apply(map);
        const cv=document.createElement('canvas');
        cv.width=FO.W/2;cv.height=FO.H/2;
        const g=cv.getContext('2d');
        L.invalidate('all');
        L.paint(g,null,.5,0,0);
        const field=f.ground();
        if(field.width!==cv.width||field.height!==cv.height||field!==f.ground())throw Error(biome+' field cache');
        const outer=document.createElement('canvas').getContext('2d');
        if(!f.edges(outer,FO.W,FO.H,cv))throw Error(biome+' margins');
        const tiles=w.tiles.slice();
        w.tiles[0]=FO.terrainById.water.index;w.touchTiles();
        f.edges(outer,FO.W,FO.H,cv);
        w.tiles.set(tiles);w.touchTiles();
      }
      return ids.length;
    });
    assert.equal(checked,11);
    assert.deepEqual(errors,[]);
    console.log('Atlas passed. 23 original layouts, 3 new battles, preview filters, map-only, undo, phone layout, 11 biomes and 4 field sizes.');
  } finally {
    await browser.close();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
