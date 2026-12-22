// Two legal drafts on desktop and touch. Set SHOTS to save the choices.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=pathToFileURL(resolve(__dirname,'../index.html')).href+'?home=off&blank=1&discovery=off&march=1';
const drafts=[
  {name:'knockdown',seed:1724759259,banner:'storm',train:['shield_basher','frostwizard_glacier','skunk','cub'],
    uid:7,choice:'Lioness',ally:'Shield-basher',kind:'down',hits:3,left:5},
  {name:'wound',seed:1098131974,banner:'lantern',train:['netter','waterwizard','monkey','monkey_baboon','dryad','dryad_briar','cub','cub_tiger','monkey'],
    uid:9,choice:'Baboon',ally:'Briar-witch',kind:'bleed',hits:4,left:7}
];
async function draft(browser,mobile,example,prior=false){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile});
  page.setDefaultTimeout(20000);
  await page.route(/^https?:/,r=>r.abort());
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await page.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='frame'&&f.toString().includes('FO.render(view)')?0:raf(f);
  });
  const destination=url+(prior?'&marchOpenings=off':'');
  await page.goto(destination);
  await page.evaluate(({seed,banner,train})=>{
    const C=FO.marchCompany,co=C.starts(seed)[0];
    const s={seed,company:co.name,banner,bannerUpgrade:banner==='storm'?0:1,leader:null,crew:co.crew,history:[],captain:1,
      field:2,draft:true,regroup:true};
    for(const id of train){
      const pool=C.options(s,FO.marchFields.route(s.field,seed));
      const o=pool.find(a=>a.id===id);
      if(!o)throw Error('Missing '+id);
      C.apply(s,o,pool);s.field++;
    }
    localStorage.setItem('bannerfolk.march.banners.1',JSON.stringify({best:s.field-1,plan:s}));
  },example.kind==='down' ? {...example,train:example.train.slice(0,-1)} : example);
  await page.goto(destination);
  const tick=()=>page.evaluate(()=>FO.march.frame(.04));
  await tick();
  const click=async selector=>{
    const node=page.locator(selector).first();
    if(mobile)await node.tap();else await node.click();
    await tick();
  };
  const shot=async name=>{
    await tick();
    assert.deepEqual(errors,[]);
    if(process.env.SHOTS)await page.screenshot({path:resolve(process.env.SHOTS,name+(mobile?'-touch':'')+'.png'),animations:'disabled'});
  };
  assert.equal(await page.evaluate(()=>FO.march.phase),'choice');
  if(example.kind==='down'){
    await click('#marchSelect [data-uid="0"]');
    const hire='.march-choice:has-text("Lion Cub")';
    if(!prior){
      assert.match(await page.locator(hire+' .march-future').first().innerText(),/Lioness \+ Shield-basher/);
      if(!mobile)await page.locator(hire).first().hover();
      await shot('prospect');
    }
    await click(hire);
    await click('#marchFight');
    await page.evaluate(()=>FO.test.run(181));
    assert.equal(await page.evaluate(()=>FO.march.phase),'won');
    await click('#marchSkip');
    assert.equal(await page.evaluate(()=>FO.march.phase),'choice');
  }
  await click('#marchSelect [data-uid="'+example.uid+'"]');
  const selector='.march-choice:has-text("'+example.choice+'")';
  const card=page.locator(selector).first();
  if(!mobile)await card.hover();
  await shot(example.name+(prior?'-before':'-after'));
  if(prior){
    assert.equal(await page.locator('.march-pair').count(),0);
    await page.close();return;
  }
  if(!mobile && example.kind==='down'){
    assert.match(await page.locator('#marchNext').innerText(),/Ends knockdown follow-up/);
    assert.equal(await page.locator('#marchNext .march-projection').count(),1);
  }
  assert.ok((await card.locator('.march-pair').innerText()).includes(example.ally));
  const clipped=await card.evaluate(c=>[c,c.querySelector('.march-pair')].some(e=>e.scrollWidth>e.clientWidth+1||
    e.getBoundingClientRect().right>innerWidth||e.getBoundingClientRect().left<0));
  assert.equal(clipped,false);
  await click(selector);
  await page.reload();
  await tick();
  assert.equal(await page.evaluate(()=>FO.march.phase),'ready');
  await page.evaluate(()=>{
    window.replies=[];
    FO.on('march-follow',(u,v,t,k)=>replies.push([u.def.name,v.def.name,t.def.name,k]));
  });
  await click('#marchFight');
  const result=await page.evaluate(()=>{
    for(let i=0;i<22;i++)FO.march.frame(.08);
    FO.test.run(181);
    return {phase:FO.march.phase,left:FO.world.units.filter(u=>u.alive&&u.tag).length,replies};
  });
  console.log(example.name,mobile?'touch':'desktop',result.phase,result.left,result.replies.length);
  assert.equal(result.phase,'won');
  assert.equal(result.left,example.left);
  assert.equal(result.replies.length,example.hits);
  assert.ok(result.replies.some(([u,v,t,k])=>u===example.ally&&v===example.choice&&k===example.kind));
  await click('#marchSkip');
  assert.match(await page.evaluate(()=>FO.march.state.report),/Followed /);
  await shot(example.name+'-report');
  if(example.kind==='down'){
    await click('#marchSelect [data-uid="7"]');
    assert.match(await page.locator('.march-pair').first().innerText(),/Ends follow-up with Shield-basher/);
    await shot('lion');
  }
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const ex of drafts){
      await draft(browser,false,ex,true);
      for(const touch of [false,true])await draft(browser,touch,ex);
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
