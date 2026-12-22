// Optional browser integration test. Run with Node, Playwright and local Chrome.
// The game itself has no build step or dependency on Playwright.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { chromium } = require('playwright');
const home = pathToFileURL(resolve(__dirname, '../index.html')).href;

async function main() {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const p = await browser.newPage({viewport:{width:1440,height:900}});
    const errors = [];
    p.setDefaultTimeout(6500);
    p.on('pageerror', e => errors.push(e.message));
    await p.route(/^https?:/, route => route.abort());
    const click = id => p.locator('#'+id).click();
    const key = k => p.keyboard.press(k);
    const state = () => p.evaluate(()=>FO.test.state());
    const visit = async (suffix='') => {
      await p.goto(home+'?home=off'+suffix.replace('?','&'));
      await p.waitForFunction(()=>window.FO?.test);
    };
    // Keep the original opening and gallery checks on the previous sandbox.
    await visit('?biomes=off&discovery=off');
    assert.deepEqual((await state()).byTeam,[55,55,0,0]);
    assert.equal(await p.evaluate(()=>FO.flags.buckle),true);
    assert.equal(await p.evaluate(()=>FO.flags.exchanges),true);
    assert.equal(await p.evaluate(()=>FO.flags.ranks),true);
    assert.equal(await p.evaluate(()=>FO.flags.painted),true);
    assert.equal(await p.evaluate(()=>FO.flags.frames),true);
    assert.equal(await p.evaluate(()=>!!FO.fine.melee),true);
    assert.equal(await p.evaluate(()=>!!(FO.run || FO.relics)),false);
    assert.equal(await p.isVisible('#levelsBtn'),false);
    const coverage = await p.evaluate(()=>FO.unitList.filter(d => {
      const cv=FO.portrait(d,0);
      return !FO.fine.has(d) || !cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data.some(x=>x);
    }).map(d=>d.id));
    assert.deepEqual(coverage,[]);
    // The ford is editable terrain. The camera, mixer and overlays must
    // follow the current encounter, including pause, a manual jump and reset.
    assert.deepEqual(await p.evaluate(()=>{
      const w=FO.world,tile=(x,y)=>FO.terrain[w.tiles[y*w.TC+x]]?.id;
      return [w.ground.scene,tile(35,10),tile(35,15),tile(35,21),tile(35,32)];
    }),[4,'road','water','road','road']);
    await click('fightBtn');
    await p.waitForFunction(()=>FO.audio.output?.context.state==='running'&&FO.world.time>.3);
    assert.equal(await p.locator('#tally .armyPennon').count(),2);
    await p.waitForSelector('#overview:visible');
    await click('fightBtn');
    const when=(await state()).t;
    // Record the actual draw, including any transforms left on the
    // context. A facing flip or rigid rotation is fine. Shear, stretch,
    // spawn pulses and crowd-dependent resizing break the pixel grid.
    assert.deepEqual(await p.evaluate(()=>{
      const c=document.createElement('canvas').getContext('2d');
      const f=FO.fine,w=FO.world,bad=[];
      for(const live of w.units.slice(0,18)){
        const u={...live,moving:true,pop:.125,firedT:w.time,face:-1};
        const scale=2.3*u.def.r*(u.size||1)/(f.registry.get(u.def.id).master+2);
        let draws=0;
        c.drawImage=(img,x,y,sw,sh,dx,dy,dw,dh)=>{
          if(!sw||!sh||x||y)return;
          const {a,b,c:skew,d}=c.getTransform();
          const near=(x,y)=>Math.abs(x-y)<1e-6;
          if(!near(Math.hypot(a,b)*dw/sw,scale)||!near(Math.hypot(skew,d)*dh/sh,scale)||
              !near(a*skew+b*d,0)) bad.push(u.def.id);
          draws++;
        };
        f.unit(c,u,w.time,0,1);
        f.unit(c,{...u,riseK:.35},w.time,0,1);
        const fallen={def:u.def,face:u.face,x:u.x,y:u.y};
        f.departure(fallen,u,null);
        if(fallen.depart.kind==='fall'){
          for(const k of [.9,.66,.49,.41,.2])f.fall(c,fallen,k);
          if(draws<7)bad.push('missing fall '+u.def.id);
        }
        if(draws<2)bad.push('missing pose '+u.def.id);
      }
      return bad;
    }),[]);
    await click('overview');
    assert.equal(await p.getAttribute('#followCam','aria-pressed'),'false');
    await key('c');
    assert.equal(await p.getAttribute('#followCam','aria-pressed'),'true');
    assert.equal((await state()).t,when);
    await click('resetBtn');
    assert.equal((await state()).alive,110);
    await click('battlesBtn');
    assert.equal(await p.locator('#battles .sc').count(),await p.evaluate(()=>FO.scenarios.length));
    await p.locator('#battles .sc').nth(3).click();
    assert.deepEqual((await state()).byTeam,[1,30,0,0]);
    await key('Space');
    await p.waitForFunction(()=>FO.world.time>.12);
    await click('fightBtn');
    assert.equal((await state()).mode,'paused');
    const before=(await state()).t;
    await key('ArrowRight');
    await click('stepTime');
    assert.ok(Math.abs((await state()).t-before-2/60)<1e-7);
    await key('h');
    assert.equal(await p.getAttribute('#showHp','aria-pressed'),'true');
    const point=await p.evaluate(()=>{
      const u=FO.world.units.find(u=>u.def.id==='dragon'), c=FO.view.cam;
      return {x:(u.x-c.x)*c.z, y:(u.y-c.y)*c.z};
    });
    await p.mouse.click(point.x,point.y);
    await p.waitForSelector('#watchUnit:visible');
    assert.match(await p.innerText('#watchUnit'), /dragon/i);
    assert.equal((await state()).alive,31);
    await key('Escape');
    assert.equal(await p.isVisible('#watchUnit'),false);
    await key('f');
    assert.equal(await p.getAttribute('#followCam','aria-pressed'),'false');
    await key('c');
    await click('dockToggle');
    await p.getByRole('tab',{name:'Powers',exact:true}).click();
    assert.equal(await p.locator('#cards [data-kind="power"] img').count(),await p.evaluate(()=>FO.powers.length));
    await click('resetBtn');
    assert.equal((await state()).mode,'edit');
    await click('railClear'); await click('clearYes');
    assert.equal((await state()).alive,0);
    await key('z');
    assert.deepEqual((await state()).byTeam,[1,30,0,0]);
    await key('/');
    await p.keyboard.type('Paladin');
    await key('Enter');
    assert.match(await p.innerText('#selBtn'),/Paladin/i);
    await p.click('#cards [data-base=knight] .drawbtn');
    assert.equal(await p.locator('.drawer .unitcard').count(),7);
    await key('Escape');
    // Hover and keyboard share one animated card. Neither adds a fighter.
    const knight=p.locator('#cards [data-base=knight]');
    await knight.hover();
    await knight.locator('.castPreview').waitFor();
    await knight.press('ArrowDown');
    await p.waitForSelector('.drawer .unitcard:focus .castPreview');
    assert.equal(await p.locator('.castPreview').count(),1);
    await key('Escape');
    assert.ok(await knight.evaluate(el=>el===document.activeElement));
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForSelector('.castPreview',{state:'detached'});
    assert.deepEqual((await state()).byTeam,[1,30,0,0]);
    await p.emulateMedia({reducedMotion:'no-preference'});
    // The same pose can appear on both teams and in a neutral portrait
    // in the same frame. Lighting must never change the silhouette or
    // recolour another copy, including the direct canvas rigs.
    await visit('?blank=1');
    for (const id of ['knight','minotaur']) {
      const colors=await p.evaluate(id=>{
        const f=FO.fine,w=FO.world;
        FO.clearField();
        for(let i=0;i<12;i++)FO.spawn(id,560+i%4*24,380+Math.floor(i/4)*24,i%2);
        if(FO.test.start()!=='ok')throw Error('start');
        w.mode='paused';FO.render(FO.view);
        const [a,b]=w.units.slice(5,7),s=f.poseState(a,w.time);
        const sample=unit=>{
          const p=f.frame(a.def,{...s,unit});
          return p.ctx.getImageData(0,0,p.w,p.h).data;
        };
        const original=sample(null),blue=sample(a),red=sample(b),again=sample(null);
        const sameMask=original.every((x,i)=>i%4!==3||(x===blue[i]&&x===red[i]));
        FO.resetBattle();
        return [blue.some((x,i)=>x!==red[i]),sameMask,original.every((x,i)=>x===again[i])];
      },id);
      assert.deepEqual(colors,[true,true,true],id);
    }
    await visit('?meleeRead=off');
    assert.equal(await p.evaluate(()=>!!FO.fine.melee),false);
    await p.getByRole('tab',{name:'Terrain',exact:true}).click();
    assert.equal(await p.locator('#cards [data-kind=prop] img').count(),await p.evaluate(()=>FO.propList.length));
    await click('genBtn');
    assert.equal(await p.isVisible('#mapTag'),true);
    await key('z');
    assert.equal(await p.isVisible('#mapTag'),false);
    await visit('?blank=1');
    assert.equal((await state()).alive,0);
    await p.mouse.click(420,320);await key('2');await p.mouse.click(800,320);
    assert.ok((await state()).byTeam.slice(0,2).every(n=>n>0));
    await key('Space');
    await p.waitForFunction(()=>FO.world.mode==='running');
    await key('r');
    assert.equal((await state()).mode,'edit');
    await visit('?scene=chain&biomes=off');
    assert.deepEqual((await state()).byTeam,[10,30,0,0]);
    const results=await p.evaluate(()=>{
      FO.pickSeed=()=>81;
      const all=[];
      let events;
      FO.on('exchange',(a,b,e)=>events?.add(e.kind));
      FO.on('rank',e=>events?.add(e.kind));
      const storm={skid:0,shield:0,'arrow-stop':0,thunder:0};
      for(const event of Object.keys(storm))FO.on(event,()=>{
        if(FO.world.ground?.storm)storm[event]++;
      });
      // Leave Crossing loaded for the replay checks below.
      for(const id of ['night','stampede','chain','thaw','firebreak','storm','snapback','faultline','breach','fork','crossing']){
        events=new Set();
        const sc=FO.scenarios.find(s=>s.id===id);
        if(FO.world.mode!=='edit')FO.resetBattle();
        FO.loadScenario(sc);FO.fitView();
        if(FO.test.start()!=='ok')throw Error('Could not start '+sc.name);
        if(id==='storm'){
          const surface=FO.fine.contact.material;
          if(FO.test.state().byTeam.join()!=='60,64,0,0'||surface(700,440)!=='deck'||surface(700,240)!=='water')
            throw Error('Expected the single bridge and both armies in Stormwatch');
        }
        let peakBurn=0;
        for(let i=0; i<180*60 && FO.world.mode==='running';i++){
          FO.step(FO.DT);FO.updateFx(FO.DT);
          peakBurn=Math.max(peakBurn,FO.world.burning.size);
          const every=sc.id==='crossing'&&i<960?5:60;
          if(i%every===0){FO.direct(every/60); FO.render(FO.view); FO.fine.replay.sample(FO.view)}
        }
        if(id==='firebreak'&&peakBurn<5)throw Error('Expected burning terrain in Firebreak');
        if(id==='storm'&&Object.values(storm).some(n=>!n))
          throw Error('Missing Stormwatch event '+JSON.stringify(storm));
        const expected={night:['split','rally','gap','filled'],breach:['gap','filled'],fork:['split','rally'],
          chain:['conduct'],thaw:['thaw'],snapback:['reel','backfire','spring','snare'],
          faultline:['catch','hammer','plant','ram']};
        for(const k of expected[id]||[])if(!events.has(k))throw Error(id+' missing '+k);
        all.push([sc.name,FO.world.result?.kind,Math.round(FO.world.time)]);
      }
      return all;
    });
    console.log('Seed 81',results);
    assert.ok(results.every(r=>r[1]));
    await p.waitForSelector('#results:visible');
    assert.ok(await p.locator('#results .score').count());
    const slider=p.locator('#results .koReplay input');
    await slider.fill('2');
    assert.equal(await slider.inputValue(),'2');
    assert.equal(await p.locator('#results .koReplay button').getAttribute('aria-label'),'Play replay');
    await p.locator('#results .row button').last().click();
    assert.equal((await state()).mode,'edit');
    await p.setViewportSize({width:390,height:844});
    await click('menuBtn');await click('battlesBtn');
    await p.locator('.sc').first().click();await click('fightBtn');
    await p.waitForFunction(()=>FO.world.time>.1);
    assert.equal(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
    await click('resetBtn');
    await visit('?scene=storm&ranks=off');
    assert.deepEqual(await p.evaluate(()=>[FO.flags.ranks,FO.flags.exchanges,FO.flags.buckle]),[false,true,true]);
    assert.equal(await p.evaluate(()=>FO.scenarios.some(s=>s.id==='breach'||s.id==='fork')),false);
    await visit('?scene=stampede&exchanges=off');
    assert.deepEqual(await p.evaluate(()=>[FO.flags.exchanges,FO.flags.buckle]),[false,true]);
    await visit('?scene=stampede&buckle=off');
    assert.equal(await p.evaluate(()=>FO.flags.buckle),false);
    assert.equal(await p.evaluate(()=>FO.flags.exchanges),false);
    assert.deepEqual((await state()).byTeam,[65,39,0,0]);
    // Original target, charge, tongue pull, spell and a summon, at real
    // simulation times. Sampling the same pose twice must be idempotent.
    const motion=await p.evaluate(()=>{
      FO.clearField();
      for(const [id,x,y,team] of [['frog_bull',647,420,0],['golem',751,420,1],
        ['crypt',866,480,1],['siren',852,363,1],['viking',640,480,0],['priest',582,480,0]]){
        FO.spawn(id,x,y,team);
      }
      FO.pickSeed=()=>81;
      if(FO.test.start()!=='ok')throw Error('Cast setup');
      FO.fitView();
      const w=FO.world,seen=new Set(),hands=new Set();
      for(let i=0;i<360&&w.mode==='running';i++){
        FO.step(FO.DT);FO.updateFx(FO.DT);
        if(i%4===0)FO.render(FO.view);
        for(const u of w.units){
          const s=FO.fine.poseState(u,w.time);
          if(u.def.id==='frog_bull'&&u.firedT===w.time){
            if(s.swing!==.45||s.stroke?.t!==w.time)throw Error('Mistimed tongue');
            hands.add(s.alt);
          }
          if(s.wound?.pull&&s.hitAge<1)seen.add('pull');
          if(s.recoil)seen.add('recovery');
          if(s.family==='crypt'&&s.casting)seen.add('summon');
          if(s.family==='siren'&&u.ts.on&&s.swing>=.45)seen.add('song');
          if(FO.fine.pose(u,w.time)!==FO.fine.pose(u,w.time))throw Error('Unstable pose');
        }
      }
      return [hands.size,...Array.from(seen).sort()];
    });
    assert.deepEqual(motion,[2,'pull','recovery','song','summon']);
    await visit('?scene=stampede&buckle=off');
    // A player-cast heal and lightning have no caster. Exercise the
    // same listeners, status layers, pause and reset as a live battle.
    for (const reducedMotion of ['no-preference','reduce']) {
      await p.emulateMedia({reducedMotion});
      const checks=await p.evaluate(()=>{
        const w=FO.world,v=FO.view;
        FO.test.start();FO.fitView();
        const u=w.units.find(u=>u.def.id==='shielder')||w.units[0];
        function cast(id){FO.powers.find(s=>s.id===id).cast(u.x,u.y);FO.render(v)}
        u.hp*=.5;
        const hp=u.hp;
        cast('mend');const healed=u.hp>hp;
        cast('freeze');const frozen=FO.hasStatus(u,'frozen');
        FO.applyStatus(u,'stun',1);FO.applyStatus(u,'poison',1);
        cast('meteor');cast('lightning');
        for(let i=0;i<36;i++){
          FO.step(FO.DT);FO.updateFx(FO.DT);
          if(i%6===0)FO.render(v);
        }
        w.mode='paused';FO.syncUI();FO.render(v);FO.glfx.frame(v);
        const time=w.time,n=w.fx.length;
        FO.glfx.shock(u.x,u.y,100,1);
        const wave=FO.glfx.waves.at(-1),life=wave.life;
        for(let i=0;i<3;i++){FO.render(v);FO.glfx.frame(v)}
        const still=w.time===time&&w.fx.length===n&&wave.life===life;
        document.getElementById('stepTime').click();
        FO.render(v);FO.glfx.frame(v);
        const stepped=Math.abs(life-wave.life-FO.DT)<1e-7;
        FO.resetBattle();FO.syncUI();
        return [healed,frozen,still,stepped,FO.fine.vfx.reduced,FO.glfx.waves.length];
      });
      assert.deepEqual(checks,[true,true,true,true,reducedMotion==='reduce',0]);
    }
    await p.emulateMedia({reducedMotion:'no-preference'});
    for (const option of ['painted','redraw','craft']) {
      await visit('?blank=1&'+option+'=off');
      assert.equal(await p.evaluate(()=>FO.flags.painted),false);
      assert.ok(await p.evaluate(()=>!!FO.fine.still(FO.units.shield_aegis)));
    }
    await visit('?fine=off');
    assert.equal(await p.evaluate(()=>FO.flags.buckle),false);
    assert.equal(await p.evaluate(()=>!!FO.run && !FO.fine),true);
    assert.equal((await state()).alive,0);
    assert.deepEqual(errors,[]);
    console.log('Fine browser tests passed');
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode=1; });
