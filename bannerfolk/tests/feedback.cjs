// Browser integration checks for shared contact, material and effect cues.
// Run with node tests/feedback.cjs using the same Chrome as fine-browser.cjs.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { chromium } = require('playwright');
const game = pathToFileURL(resolve(__dirname, '../index.html')).href;

async function main() {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, r => r.abort());
    const visit = async (suffix='') => {
      await page.goto(game+'?home=off'+suffix.replace('?','&'));
      await page.waitForFunction(()=>window.FO?.test);
    };
    await visit('?scene=night');
    assert.equal(await page.evaluate(()=>FO.flags.coherence), true);

    // Query the actual lights submitted to the renderer. Replace the three
    // bridges with one horizontal span, then a vertical one, then bare turf.
    const lamps = await page.evaluate(()=>{
      const f=FO,w=f.world,c=document.createElement('canvas').getContext('2d');
      function positions(){
        const lit=[];
        f.fine.light.ground(c,0,(x,y,r)=>{if(r===180)lit.push([x,y]);return false});
        return lit;
      }
      function bridge(vertical){
        w.tiles.fill(0);
        const put=(i,j,key)=>{w.tiles[vertical?j+i*w.TC:i+j*w.TC]=f.terrainById[key].index};
        for(let j=0;j<44;j++)for(let i=13;i<21;i++)put(i,j,'water');
        for(let j=12;j<15;j++)for(let i=11;i<23;i++)put(i,j,'road');
        w.touchTiles();f.landscape.invalidate('all');return positions();
      }
      const initial=positions(),across=bridge(false),down=bridge(true);
      w.tiles.fill(0);w.touchTiles();f.landscape.invalidate('all');
      return {initial,across,down,empty:positions()};
    });
    assert.equal(lamps.initial.length,16);
    assert.equal(lamps.empty.length,4);
    for(const spots of [lamps.across,lamps.down])assert.equal(spots.length,8);
    assert.ok(lamps.across.some(([x,y])=>x>390&&x<460&&y<260));
    assert.ok(lamps.down.some(([x,y])=>y>390&&y<460&&x<260));

    await visit('?blank=1&coherence=on');
    const duels = await page.evaluate(()=>{
      const F=FO,w=F.world,events=[];
      let swing;
      F.on('swing',(u,charged,result)=>{if(u.def.id==='boar'&&charged)swing=result});
      for(const seed of [1,2,3,8]){
        if(w.mode!=='edit')F.resetBattle();
        F.clearField();F.pickSeed=()=>seed;
        F.spawn('boar',490,440,0);F.spawn('ninja',910,440,1);
        F.fitView();F.startBattle();swing=null;
        for(let i=0;i<300&&!swing;i++){F.step(F.DT);F.updateFx(F.DT)}
        if(!swing)throw Error('No opening charge at seed '+seed);
        const crash=w.fx.some(e=>e.str==='CRASH');
        F.step(F.DT);
        events.push([swing.landed,!!F.fine.director.recoil(),crash]);
      }
      return events;
    });
    assert.ok(duels.some(([hit])=>hit)&&duels.some(([hit])=>!hit));
    for(const [hit,recoil,crash] of duels)assert.deepEqual([recoil,crash],[hit,hit]);

    await visit('?blank=1');
    const cues = await page.evaluate(()=>{
      const F=FO,w=F.world;
      F.clearField();F.spawn('boar',485,440,0);F.spawn('ninja',915,440,1);F.spawn('knight',955,440,1);
      F.startBattle();F.fitView();
      const [u,t,other]=w.units;
      // Drain the real mixer one frame at a time. A miss can play a swish
      // but must never queue the heavy impact heard on the following hit.
      const sounds=[],callbacks=[];
      window.requestAnimationFrame=fn=>callbacks.push(fn);
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(!this.loop)sounds.push(this.buffer.duration);
        start.apply(this,args)
      };
      F.audio.unlock();
      function flush(){
        const tick=callbacks.splice(0).find(fn=>fn.name==='tick');
        tick();return sounds.splice(0)
      }
      u.target=t;
      F.emit('swing',u,true,{target:t,landed:false});const miss=flush();
      F.emit('swing',u,true,{target:t,landed:true});const hit=flush();
      F.pushBody(t,250,0);const lone=F.fine.director.rate();
      F.pushBody(other,125,0);const line=F.fine.director.rate();
      flush();
      // A split body has the wet death sound immediately, with no delayed
      // boot landing. Its visual departure should be a splat too.
      const slime=F.spawn('slime_s',677,444,1);
      F.kill(slime,u);const wet=flush();
      const splat=w.fx.some(e=>e.depart?.kind==='splat');
      w.fx.length=0;
      F.fx.dots(40,40,'#ffffff',1600);
      const reserved=w.fx.length;
      F.fx.beam(u,t,'#aaff13','heal');
      for(let i=w.fx.length;i<1400;i++)F.fx.text(0,0,'!','#fff',10);
      F.fx.ghost(t,u);
      const fall=w.fx.find(e=>e.kind==='ghost')?.depart?.kind;
      return {miss,hit,wet,splat,lone,line,reserved,fall,count:w.fx.length,beam:w.fx.some(e=>e.effect==='heal')};
    });
    assert.ok(cues.miss.length&&Math.max(...cues.miss)<.2&&Math.max(...cues.hit)>.5);
    assert.ok(cues.wet.length&&cues.splat);
    assert.equal(cues.lone,1);assert.ok(cues.line<.3);
    assert.ok(cues.reserved<1400&&cues.beam);
    assert.equal(cues.count,1400);assert.equal(cues.fall,'fall');

    // An invulnerable middle hop still takes time. The third link, light
    // spill and travelling crackle must all use the third hop's index.
    await visit('?blank=1');
    const chain = await page.evaluate(()=>{
      const F=FO,w=F.world,indices=[];
      F.clearField();F.spawn('wizard',530,440,0);
      for(let i=0;i<3;i++)F.spawn('viking',660+i*60,440,1);
      F.startBattle();F.audio.unlock();F.step(F.DT);
      const [caster,first,middle,last]=w.units;
      F.applyStatus(middle,'mist',2,middle);
      const delay=F.chainDelay;
      F.chainDelay=i=>{indices.push(i);return delay(i)};
      F.attacks.zap.fire(caster,first,caster.def.attack);
      return {indices:indices.sort(),hurt:[first,middle,last].map(u=>u.hp<u.maxHp)};
    });
    assert.deepEqual(chain,{indices:[0,0,1,2,2,2],hurt:[true,false,true]});

    const paint = ()=>page.evaluate(()=>{
      const F=FO,w=F.world,canvas=document.createElement('canvas');
      canvas.width=240;canvas.height=180;
      const c=canvas.getContext('2d');
      function image(draw){
        c.clearRect(0,0,240,180);draw();return canvas.toDataURL()
      }
      const empty=image(()=>{});
      const u=F.spawn('medic',65,85,0),v=F.spawn('knight',165,85,0),wind=F.spawn('airwizard',40,70,1);
      const states=['oath','mist','dressing'].map(id=>{
        u.st.length=0;F.applyStatus(u,id,4,u);
        return image(()=>F.fine.vfx.over(c,u,.5,12))
      });
      v.hp-=20;F.attacks.heal.fire(u,v,u.def.attack);
      const beam=w.fx.find(e=>e.kind==='beam');
      function ray(color,effect){
        w.fx=[{...beam,life:.17,color,effect}];return image(()=>F.fine.action.over(c,.13,1));
      }
      const single=ray(beam.color,beam.effect);
      F.fx.lance(19,136,207,136,'#ff7733',6,.17);
      const separate=single!==image(()=>F.fine.action.over(c,.13,1));
      F.attacks.shoot.fire(wind,v,wind.def.attack,1,0,125);
      const shot=w.shots[0];
      const orb=(color,effect)=>image(()=>F.fine.action.shot(c,{...shot,life:shot.max-.27,color,effect},1));
      return {
        states:states.filter(s=>s!==empty).length,distinct:new Set(states).size,separate,
        heal:ray('#27c26c',beam.effect)===ray('#ab4979',beam.effect)&&ray('#27c26c',beam.effect)!==ray('#27c26c',null),
        wind:orb('#e9f7ff',shot.effect)===orb('#ab4979',shot.effect)&&orb('#e9f7ff',shot.effect)!==orb('#e9f7ff',null)
      }
    });
    await visit('?blank=1');
    assert.deepEqual(await paint(),{states:3,distinct:3,separate:true,heal:true,wind:true});
    await visit('?blank=1&coherence=off');
    assert.deepEqual(await paint(),{states:0,distinct:1,separate:false,heal:false,wind:false});
    assert.deepEqual(errors,[]);
    console.log('Feedback checks passed for edited bridges, charge outcomes, sound, camera, crowded falls, status cues and spell rendering');
  } finally {await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
