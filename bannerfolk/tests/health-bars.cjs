// node tests/health-bars.cjs (needs Playwright). Health bars are on in the game
// until Settings turns them off. The sandbox keeps its own button.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({viewport:{width:360,height:640}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/^https?:/,r=>r.abort());
    await page.addInitScript(()=>{
      // Only this test moves the clock.
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='frame'&&fn.toString().includes('FO.render(view)')?0:raf(fn);
    });
    // Bars drawn in one picture, with one fighter hurt.
    const bars=()=>page.evaluate(()=>{
      const u=FO.world.units[0],hp=u.hp,bar=FO.fine.bar;
      let n=0;
      u.hp=u.maxHp/2;FO.fine.bar=(...a)=>{n++;bar(...a);};
      FO.render(FO.view);
      u.hp=hp;FO.fine.bar=bar;
      return n;
    });
    const fight=async()=>{
      await page.goto(url+'?march=1');
      const phase=await page.evaluate(()=>{
        const M=FO.march,see=q=>[...document.querySelectorAll(q)].find(e=>e.offsetParent);
        for(let i=0;i<200&&M.phase!=='fight';i++){
          if(M.phase==='choice')document.querySelector('.march-choice')?.click();
          else see('.march-start,#mbRaise,#marchFight')?.click();
          for(let k=0;k<4;k++)M.frame(.05);
        }
        return M.phase;
      });
      assert.equal(phase,'fight');
    };
    const flip=async want=>{
      await page.goto(url);
      await page.locator('#homeSettings').click();
      const at=()=>page.locator('#setBars').getAttribute('aria-checked');
      assert.equal(await at(),String(!want));
      await page.locator('#setBars').click();
      assert.equal(await at(),String(want));
      const box=await page.locator('#homeSet').evaluate(d=>d.scrollHeight<=d.clientHeight+1);
      assert.ok(box,'Settings has to scroll');
    };
    await fight();
    assert.ok(await bars()>0,'no bars in a new game');
    await page.keyboard.press('h');
    assert.ok(await bars()>0,'H turned the bars off in the game');
    await flip(false);
    await fight();
    assert.equal(await bars(),0,'Settings did not turn them off for good');
    await flip(true);
    await fight();
    assert.ok(await bars()>0,'Settings did not turn them back on');
    // The sandbox starts without them, whatever the game does.
    await page.goto(url+'?scene=night');
    assert.ok(await page.evaluate(()=>FO.world.units.length)>0);
    assert.equal(await bars(),0,'the sandbox followed the game');
    await page.keyboard.press('h');
    assert.ok(await bars()>0,'H does nothing in the sandbox');
    assert.deepEqual(errors,[]);
    console.log('health bars: on in the game, off only from Settings, sandbox separate');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
