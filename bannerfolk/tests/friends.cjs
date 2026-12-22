// Optional integration test. Run with node tests/friends.cjs, Playwright and Chrome.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { chromium } = require('playwright');
const home = pathToFileURL(resolve(__dirname, '../index.html')).href;

async function main() {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}, reducedMotion:'no-preference'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    async function capture(suffix) {
      await page.goto(home+'?home=off&blank=1'+suffix);
      await page.waitForFunction(()=>window.FO?.test);
      return page.evaluate(()=>{
        const {fine, world} = FO;
        const friends = FO.unitList.filter(d=>d.category==='friends').map(d=>d.id);
        const art = Object.fromEntries(FO.unitList.map(d=>[d.id,fine.portrait(d,0).toDataURL()]));

        // Read the actual sprite transform at draw time. A nonzero spawn
        // phase must not leave Brandon on his side while placing him.
        const u = FO.spawn('brandon',100,80,0), c = document.createElement('canvas').getContext('2d');
        const draw = c.drawImage;
        let angle;
        c.drawImage = function(...args) {
          const {a,b} = this.getTransform();
          angle ??= Math.atan2(b,a);
          draw.apply(this,args);
        };
        function sample(mode,time,phase,moving=false) {
          world.mode=mode; world.time=time; u.phase=phase; u.moving=moving;
          angle=undefined;
          fine.unit(c,u,time,0,1);
          return angle;
        }
        const roll = [sample('edit',0,2), sample('running',0,2), sample('running',.1,2.7,true),
          sample('running',.1,2.7,true), sample('running',.4,2.7)];
        world.mode='edit';

        // The ring and muffin should leave the hand on the release frame,
        // with the same pixels and inks in flight.
        const glyphs = {};
        for (const [id,symbol] of [['tessa','💍'],['sierra','🧁']]) {
          const tile = fine.action.glyph(symbol,16);
          glyphs[id] = tile.toDataURL();
          if (!FO.flags.likeness) continue;
          const pattern = fine.friendItems[symbol], def = FO.units[id];
          for (const swing of [0,.45]) {
            let held = false;
            const brush = {box(){},line(){},stamp(x,y,s){if(s===pattern)held=true}};
            fine.registry.get(id).draw(brush,id,{def,time:0,stride:0,walk:0,swing,hit:0});
            if (held !== (swing===0)) throw Error(id+' held item at swing '+swing);
          }
          const data = tile.getContext('2d').getImageData(0,0,tile.width,tile.height).data;
          pattern.split('/').forEach((row,y)=>[...row].forEach((ink,x)=>{
            if (ink==='.') return;
            const i = 4*((y+1)*tile.width+x+1);
            const rgb = data[i]*65536+data[i+1]*256+data[i+2];
            if (data[i+3]!==255 || rgb!==parseInt(fine.inks[ink].slice(1),16))
              throw Error(id+' projectile mismatch at '+x+','+y);
          }));
        }
        return {enabled:FO.flags.likeness,art,friends,roll,glyphs};
      });
    }
    const current = await capture(''), prior = await capture('&likeness=off');
    assert.deepEqual(errors,[]);
    assert.deepEqual([current.enabled,prior.enabled],[true,false]);
    assert.equal(current.friends.length,15);
    assert.deepEqual(Object.keys(current.art),Object.keys(prior.art));
    const changed = Object.keys(current.art).filter(id=>current.art[id]!==prior.art[id]);
    assert.deepEqual(changed,current.friends);
    for (const id of ['sierra','tessa']) assert.notEqual(current.glyphs[id],prior.glyphs[id]);
    const [placed,start,moving,repeated,rest] = current.roll;
    assert.deepEqual([placed,start,rest],[0,0,0]);
    assert.ok(Math.abs(moving)>.1 && repeated===moving);
    assert.ok(Math.abs(prior.roll[0]-1)<1e-6);
    console.log('Friends passed,',changed.length,'restored,',Object.keys(current.art).length-changed.length,'unchanged');
  } finally { await browser.close(); }
}
main().catch(e=>{ console.error(e); process.exitCode=1; });
