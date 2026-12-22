// Local Chrome + Playwright. Exercise the actual renderer at fractional desktop
// zoom. Compare the board boundary with nearby texture, not a fixed palette.
'use strict';
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {resolve} = require('node:path');
const {chromium} = require('playwright');

async function main() {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const p = await browser.newPage({viewport:{width:1772,height:1116}, reducedMotion:'reduce'});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route(/^https?:/, r => r.abort());
    const home = pathToFileURL(resolve(__dirname, '../index.html')).href;
    async function visit(query) {
      await p.goto(home + '?home=off&blank=1&director=off&moments=off' + query);
      await p.waitForFunction(() => window.FO?.test);
      return p.evaluate(() => !!FO.fine.horizon);
    }
    assert.equal(await visit('&horizon=off'), false);
    assert.equal(await visit(''), true);
    const samples = await p.evaluate(() => {
      const w = FO.world, v = FO.view, canvas = document.getElementById('stage');
      const ctx = canvas.getContext('2d'), {width, height} = canvas;
      const results = [];
      function inspect(id, z) {
        Object.assign(v.cam, {x:FO.W/2-894/z, y:FO.H/2-567/z, z});
        FO.render(v);
        const data = ctx.getImageData(0, 0, width, height).data;
        const x0 = Math.round(-v.cam.x*z), x1 = Math.round((FO.W-v.cam.x)*z);
        const y0 = Math.round(-v.cam.y*z), y1 = Math.round((FO.H-v.cam.y)*z);
        if (x0 < 1 || y0 < 1 || x1 >= width || y1 >= height) throw Error(id+' exceeds viewport');
        // Mean absolute colour change between adjacent pixels all the way
        // around the rectangle. Exclude corners where two sides meet.
        function contrast(inset) {
          let sum = 0, n = 0;
          function pair(x,y,stride) {
            const start = 4*(x + y*width);
            for (let j = start; j < start+3; j++) sum += Math.abs(data[j]-data[j-4*stride]);
            n += 3;
          }
          for (let x = x0+12; x < x1-12; x++) {
            pair(x,y0+inset,width); pair(x,y1-inset,width);
          }
          for (let y = y0+12; y < y1-12; y++) {
            pair(x0+inset,y,1); pair(x1-inset,y,1);
          }
          return sum/n;
        }
        const texture = [2,4,6,8,10].reduce((sum,i) => sum+contrast(i), 0)/5;
        const opaque = [0,width-1,width*(height-1),width*height-1].every(i => data[4*i+3] === 255);
        results.push({id,z,opaque,texture,edge:contrast(0)});
      }
      for (const id of ['blank','crossing','night','storm','kilns','generated','cleared','painted','erased']) {
        FO.clearField();
        FO.withSeed(533, () => {
          if (id === 'generated') FO.mapgen.apply(FO.mapgen.make(533, {biome:'meadow',layout:'river'}));
          else if (id === 'painted') {
            for (const [i,tile] of ['water','lava','ice','road','pit'].entries()) {
              const x = FO.W*(i+1)/6, y = FO.H*(i+1)/6;
              for (const [u,v] of [[0,y],[FO.W,y],[x,0],[x,FO.H]]) {
                w.paintTiles(u,v,66,FO.terrainById[tile].index,false);
              }
            }
          } else if (!['blank','cleared','erased'].includes(id)) {
            FO.loadScenario(FO.scenarios.find(s => s.id === id), {mapOnly:true});
          }
        });
        inspect(id,.422);
        inspect(id,.663);
        inspect(id,.12);
      }
      return results;
    });
    for (const sample of samples) {
      const {id,z,opaque,texture,edge} = sample;
      assert.ok(opaque, id+' at '+z+' exposes the page behind the scenery');
      assert.ok(texture > 1 && edge < texture*1.65+3, JSON.stringify(sample));
    }
    // Clearing a generated map or removing perimeter edits should invalidate
    // any cached margins, even when the camera returns to the same location.
    const edges = name => samples.filter(s => s.id === name).map(s => s.edge);
    assert.deepEqual(edges('cleared'), edges('blank'));
    assert.deepEqual(edges('erased'), edges('blank'));
    assert.deepEqual(errors, []);
    console.log(samples.length+' horizon samples passed');
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
