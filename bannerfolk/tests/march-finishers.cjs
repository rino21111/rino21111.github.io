// Exercise the actual card pool, draft, reload, combat and next field.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=pathToFileURL(resolve(__dirname,'../index.html')).href+'?home=off&blank=1&march=1';
const drafts=[
  {seed:3312159165,slot:2,banner:'phoenix',captain:4,
    train:['viking_berserker','frostwizard_glacier','shield_basher','monkey','monkey_baboon','pikeman','pike_halberd'],
    uid:7,choice:'Impaler',team:['shield_basher','pike_impaler','monkey_baboon'],bites:1,left:5},
  {seed:1819554267,slot:1,banner:'oak',captain:1,
    train:['crossbow_arbalest','boar_warthog','shielder','shield_basher','witch','witch_piper','monkey'],
    uid:8,choice:'Baboon',team:['boar_warthog','crossbow_arbalest','monkey_baboon'],bites:2,left:7}
];
async function test(browser,ex,mobile,old){
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile});
  try{
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(8000);
    await p.route(/^https?:/,r=>r.abort());
    await p.addInitScript(()=>{
      const raf=requestAnimationFrame.bind(window);
      window.requestAnimationFrame=f=>f.name==='frame'&&f.toString().includes('FO.render(view)')?0:raf(f);
    });
    await p.goto(url+(old?'&discovery=off':'&marchFinishers=on'));
    await p.evaluate(({seed,banner,slot,captain,train})=>{
      const C=FO.marchCompany,co=C.starts(seed)[slot];
      const s={seed,company:co.name,banner,bannerUpgrade:0,leader:null,crew:co.crew,history:[],captain,
        field:2,draft:true,regroup:true};
      for(const id of train){
        const opts=C.options(s,FO.marchFields.route(s.field,seed));
        const o=opts.find(a=>a.id===id);
        if(!o)throw Error('Unavailable '+id+' at '+s.field);
        C.apply(s,o,opts);s.field++;
      }
      const key=FO.flags.marchFinishers?'bannerfolk.march.finishers.1':'bannerfolk.march.banners.1';
      localStorage.setItem(key,JSON.stringify({best:s.field-1,plan:s}));
    },ex);
    const tick=()=>p.evaluate(()=>FO.march.frame(.04));
    const click=async node=>{if(mobile)await node.tap();else await node.click();await tick();};
    const shot=async key=>{
      assert.deepEqual(errors,[]);
      if(process.env.SHOTS)await p.screenshot({path:resolve(process.env.SHOTS,ex.choice+'-'+key+(mobile?'-touch':'')+'.png'),animations:'disabled'});
    };
    await p.reload();await tick();
    assert.equal(await p.evaluate(()=>FO.march.phase),'choice');
    await click(p.locator('#marchSelect [data-uid="'+ex.uid+'"]').first());
    const card=p.locator('.march-choice:has-text("'+ex.choice+'")').first(),note=card.locator('.march-trio');
    if(!mobile)await card.hover();
    await shot(old?'before':'after');
    if(old){assert.equal(await note.count(),0);return;}
    const names=await p.evaluate(team=>team.map(id=>FO.units[id].name),ex.team);
    assert.deepEqual(await note.locator('img').evaluateAll(images=>images.map(i=>i.alt)),names);
    assert.ok((await note.getAttribute('aria-label')).includes(names.join(' → ')));
    const clipped=await note.evaluate(el=>[el,el.closest('.march-choice')].some(e=>e.scrollWidth>e.clientWidth+1||
      e.getBoundingClientRect().right>innerWidth||e.getBoundingClientRect().left<0));
    assert.equal(clipped,false);
    await click(card);await p.reload();await tick();
    assert.equal(await p.evaluate(()=>FO.march.phase),'ready');
    await p.evaluate(()=>{
      window.bites=[];
      FO.on('march-bite',(u,p,v)=>bites.push([u.def.id,p.def.id,v.def.id]));
    });
    await click(p.locator('#marchFight'));
    const result=await p.evaluate(()=>{
      FO.test.run(181);
      return {phase:FO.march.phase,left:FO.world.units.filter(u=>u.alive&&u.tag).length,bites};
    });
    console.log(ex.choice,mobile?'touch':'desktop',result);
    assert.equal(result.phase,'won');
    assert.equal(result.left,ex.left);
    assert.equal(result.bites.length,ex.bites);
    assert.deepEqual(result.bites[0],ex.team);
    await click(p.locator('#marchSkip'));
    assert.match(await p.evaluate(()=>FO.march.state.report),/Pin → bite ×\d+ · \d+ bite damage/);
    await shot('report');
    assert.equal(await p.evaluate(()=>localStorage.getItem('bannerfolk.march.banners.1')),null);
  }finally{await p.close();}
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{for(const ex of drafts){
    await test(browser,ex,false,true);
    for(const touch of [false,true])await test(browser,ex,touch,false);
  }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
