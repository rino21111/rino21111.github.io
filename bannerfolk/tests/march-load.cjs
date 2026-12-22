// Run with node tests/march-load.cjs. Optional MARCH_URL tests a served build.
// Each case runs in an isolated Chrome profile with a disposable saved company.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const home=process.env.MARCH_URL||pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const slot='bannerfolk.march.banners.1';
const oldPaths=/\/(?:march-)?banners?([.-])/i;
const modes={
  resume:oldPaths, touch:oldPaths,
  noArt:/\/fine\/(?:standards|standard-fx)\.js/,
  noRules:/\/js\/standards\.js/,
  noPicker:/\/js\/march-standards\.js/
};
async function check(browser,mode) {
  const touch=mode==='touch',errors=[];
  const p=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1376,height:831},hasTouch:touch});
  try{
    let failed=false;
    p.setDefaultTimeout(9000);
    p.on('pageerror',e=>{errors.push(e.message);if(errors.length===1)console.error(e.stack);});
    await p.route('**/*',r=>{
      const u=new URL(r.request().url());
      if(modes[mode].test(u.pathname)){failed=true;return r.abort('blockedbyclient');}
      if(u.origin!==new URL(home).origin)return r.abort();
      return r.continue();
    });
    const click=async selector=>touch?p.locator(selector).tap():p.locator(selector).click();
    const phase=async value=>p.waitForFunction(name=>window.FO?.march?.phase===name,value);
    const screenshot=async name=>{
      if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')});
    };
    await p.goto(home+'?home=off&answers=off',{timeout:40000});
    await p.waitForFunction(()=>window.FO?.marchCompany);
    const saved=await p.evaluate(slot=>{
      const seed=9,company=FO.marchCompany.starts(seed).find(x=>x.name==='The Order');
      const plan={field:1,seed,crew:company.crew,company:company.name,history:[],draft:false,locked:false,picking:false};
      const s=JSON.stringify({best:12,plan});
      localStorage.setItem(slot,s);return s;
    },slot);
    await p.goto(home+'?home=off&answers=off&march=1&discovery=off',{timeout:40000});
    if(mode==='noRules'||mode==='noPicker'){
      await p.locator('#marchLoad').waitFor();
      assert.ok(failed);
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),slot),saved);
      if(mode==='noRules'){
        await p.unrouteAll();
        await click('#marchLoad button:first-of-type');
        await phase('banner');
        assert.equal(await p.evaluate(k=>localStorage.getItem(k),slot),saved);
      }else{
        await click('#marchLoad button:nth-of-type(2)');
        await phase('company');
        assert.equal(await p.evaluate(k=>localStorage.getItem(k),slot),saved);
        assert.equal(await p.evaluate(()=>FO.flags.marchBanners),false);
      }
    }else{
      await phase('banner');
      assert.equal(await p.locator('#mbFlags button').count(),7);
      if(mode==='noArt'){
        assert.ok(failed);
        assert.equal(await p.locator('#mbFlags .mb-swatch').count(),7);
      }else assert.equal(await p.locator('#mbFlags .bfCloth').count(),7);
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),slot),saved);
      await click('#mbFlags [data-banner="storm"]');
      assert.equal(await p.locator('#mbFlags [aria-pressed=true]').getAttribute('data-banner'),'storm');
      await screenshot(mode+'-picker');
      await click('#mbRaise');
      await phase('ready');
      assert.equal(await p.evaluate(()=>FO.march.state.banner),'storm');
      await p.reload({timeout:40000});await phase('ready');
      assert.deepEqual(await p.evaluate(()=>[FO.march.state.banner,FO.march.state.company,FO.march.state.seed]),['storm','The Order',9]);
      await screenshot(mode+'-ready');
      await click('#marchFight');await phase('fight');
      await p.waitForFunction(()=>FO.world.time>.25);
      await click('#marchFight');await phase('paused');
      await click('#marchFight');await phase('fight');
    }
    assert.deepEqual(errors,[]);console.log(mode,'passed');
  }finally{await p.close();}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{for(const mode of process.argv.length>2?process.argv.slice(2):Object.keys(modes))await check(b,mode);}
 finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
