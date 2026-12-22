// A company can make one second stand per chapter. Only a victory at the
// gate repairs its flag. Keep the decision at a loss across reloads, not a
// running battle or another copy of the whole campaign.
(function (FO) {
'use strict';
if (!FO.flags.marchRegroup) return;
const closer = FO.marchCloser;       // three a chapter, and the enemy comes back thinner
const $ = id=>document.getElementById(id);
const sec = t=>t.toFixed(1)+'s';
const name = id=>FO.units[id]?.name || 'Fighter';
function restore(s) {
  // Saves from before Regroup have no pre-draft snapshot. Allow a new
  // formation for the same battle without manufacturing a second reward.
  s.regroup=closer?closer.left(s.regroup):s.regroup!==false&&s.regroup!==0;
  if (!closer || !Number.isInteger(s.tried) || s.tried<1 || s.tried>closer.tune.tries) delete s.tried;
  const p=s.lastPick;
  if (p && (!s.regroup || p.field!==s.field || !Array.isArray(p.history) ||
      !Array.isArray(p.crew) || p.crew.length<5 || p.crew.length>s.crew.length ||
      !p.crew.every((m,i)=>m?.uid===i+1 && FO.units[m.id]?.tree && m.x>0 && m.x<700 && m.y>0 && m.y<880 &&
         Number.isInteger(m.steps) && m.steps>=0 && m.steps<=3))) delete s.lastPick;
  if (!s.rout) return;
  if (s.regroup && s.rout.field===s.field && Array.isArray(s.rout.kills) &&
      s.rout.kills.length===s.crew.length && s.rout.kills.every(Number.isSafeInteger) &&
      Number.isFinite(s.rout.time) && s.rout.captain && Number.isFinite(s.rout.calls) &&
      Array.isArray(s.rout.graves) && Array.isArray(s.rout.survivors) &&
      s.rout.graves.every(g=>g && Number.isFinite(g.x) && Number.isFinite(g.y)) &&
      (!s.rout.first || Number.isFinite(s.rout.first.at)) &&
      (s.rout.down==null || Number.isFinite(s.rout.down))) s.locked=false;
  else delete s.rout;
}
function checkpoint(s) {
  if (!s.regroup) return;
  const {field,crew,history,captain,leader,pick,spent}=s;
  // The draft depends on its original formation (including room to hire),
  // last promotion, and recent offers. The banner and its upgrades stay put.
  s.lastPick={field,crew:crew.map(p=>({...p})),history:history.slice(),captain,leader,pick,spent};
}
function plan(s) {
  return JSON.stringify([s.captain,!!s.leader,s.crew.map(p=>[p.id,p.x,p.y,p.order,p.guard])]);
}
function spend(s,repick) {
  s.retryPlan=plan(s);
  if (repick && s.lastPick) {
    const {crew,history,captain,leader,pick,spent}=s.lastPick;
    Object.assign(s,{crew,history,captain,leader,pick,spent,draft:true,report:null});
  }
  delete s.rout;
  // Keep the pick open for the next loss, while there is another try.
  if (closer) closer.lost(s);
  else s.regroup=false;
  if (repick || !s.regroup) delete s.lastPick;
  s.locked=false;
}
// Keep one observation the player can act on. A charge is recorded at
// impact, before the attacker's charging flag resets. Never infer the hit
// from the name of the battlefield or the enemy lineup.
if (FO.flags.marchTeamwork && FO.flags.marchOrders) FO.on('hit',(u,n,src,o)=>{
  if (!u.marchSlot || !u.tag || !src || src.side===u.side ||
      !o?.isCharge || o.marchHeld || o.braced || !o.direct) return;
  const damage=Math.round(n+Math.min(0,u.hp));
  if (damage>(u.marchCharge?.damage||0)) u.marchCharge={damage,id:src.def.id};
});
function lesson(s,seen,casualties) {
  if (!FO.flags.marchTeamwork || !FO.flags.marchOrders) return;
  const miss=FO.marchAnswers?.missed(s,FO.marchFields.route(s.field,s.seed,s.discovery));
  if(miss)return miss;
  const g=FO.objectives?.active;
  if(g)return {
    stand:'Held '+Math.floor(g.count)+' of '+g.goal+'s. Keep two in the ring and match the red count.',
    ambush:'Keep '+g.goal+' alive. Move a defender behind your archers.',
    breakthrough:g.count+' of '+g.goal+' across. Spread fast fighters out on the wings.',
    siege:g.count+' of '+g.goal+' destroyed. Click a marked catapult to send your captain after it.'
  }[g.kind];
  const p=FO.encounters?.active;
  if (p?.resolved==='hit') {
    const event={rush:'Rush',volley:'Volley',flank:'Flank'}[p.kind];
    const ally=p.target.def.name;
    return event+' hit '+ally+' at '+p.at+'s. Pause and queue cover on the marked fighter.';
  }
  if (p?.fell) return p.target.def.name+' fell before impact. Drag a sturdier fighter into that spot.';
  const eligible=p=>FO.units[p.id].speed && !FO.units[p.id].flying && !FO.units[p.id].attack.range;
  if (s.crew.some(eligible)) {
    let worst;
    for (const u of seen.values()) {
      const hit=u.marchCharge;
      if (hit && hit.damage>(worst?.damage||0)) worst=hit;
    }
    if (worst) return name(worst.id)+' charged for '+worst.damage+' damage. Use Hold to brace before impact.';
  }
  for (const [uid] of casualties) {
    const p=s.crew[uid-1], d=FO.units[p.id];
    if (!d.attack.range || s.crew.some(a=>a.order==='guard' && a.guard===uid)) continue;
    if (!s.crew.some(q=>q!==p && FO.units[q.id].speed)) continue;
    const action=d.ai==='support'?'healing':'attack';
    return 'Keep a guard near the '+d.name+' to double their '+action+' rate.';
  }
}
// Count losses among real company members, not summons or Phoenix echoes.
// Use IDs, timestamps and KO totals so this also works after a reload.
function summary(s,r,seen,casualties) {
  const captain=seen.get(s.captain);
  const fallen=casualties.get(s.captain);
  const kills=s.crew.map(p=>seen.get(p.uid)?.kills || 0);
  const attackers=new Map();
  let first;
  for (const [uid,{at,killer}] of casualties) {
    if (!first) first={id:s.crew[uid-1].id,at};
    if (killer) attackers.set(killer,(attackers.get(killer)||0)+1);
  }
  const [foe,losses]=[...attackers].sort((a,b)=>b[1]-a[1])[0]||[];
  const survivors=FO.world.units.filter(u=>u.alive).map(({def,x,y,team,face})=>({id:def.id,x,y,team,face}));
  const left=survivors.filter(u=>u.team===0).length;
  const graves=Array.from(casualties,([uid,{x,y}])=>({uid,x,y}));
  const missed=!!FO.marchAnswers?.missed(s,FO.marchFields.route(s.field,s.seed,s.discovery));
  return {missed,field:s.field,time:r.time,objective:FO.objectives?.active?.reason,tip:lesson(s,seen,casualties),draw:r.kind!=='win',left,first,kills,foe,losses,survivors,graves,
    captain:captain?.def.id || s.crew[0].id,down:fallen?.at,calls:captain?.banner?.uses||0};
}
// Reopen the board at the last hit even if the fight included manual
// input. Replaying the seed would lose that input and can change the result.
function restoreBoard(r,land) {
  const w=FO.world;
  FO.clearField();
  w.ground={scene:land.scene};
  w.touchTiles();
  w.nextId=1;
  if (Array.isArray(r.survivors)) for (const u of r.survivors) {
    if (!u || !FO.units[u.id] || ![0,1].includes(u.team) || !Number.isFinite(u.x+u.y)) continue;
    const actor=FO.spawn(u.id,u.x,u.y,u.team);
    if (actor) actor.face=u.face===-1?-1:1;
  }
  w.time=r.time;w.mode='paused';w.rebuildGrid();
}
function mark(pen,s,time) {
  let leader;
  for (const p of s.rout.graves||[]) {
    if (!p || !Number.isFinite(p.x+p.y)) continue;
    const {uid,x,y}=p;
    if (uid===s.captain) { leader=p; continue; }
    pen.fillStyle='#17223591';
    pen.fillRect(x-4,y+7,10,3);
    pen.fillStyle='#bdedf7';
    pen.fillRect(x-1,y-2,2,11);
    pen.fillRect(x-4,y+1,8,2);
  }
  if (!leader) return;
  pen.save();
  pen.translate(leader.x,leader.y+8);
  pen.imageSmoothingEnabled=false;
  pen.rotate(-.58);
  FO.bannerArt?.standard(pen,s.banner,0,-39,0,0,time,0,1,0,s.field>5,0,0,true);
  pen.restore();
}
function captainFact(r) {
  const end=r.down!=null?'Down at '+sec(r.down):'Standing';
  return end+' · '+r.calls+(r.calls===1?' call':' calls');
}
function final(node,r) {
  node.hidden=false;
  node.textContent=r.foe?name(r.foe)+' · '+r.losses+(r.losses===1?' KO':' KOs'):'Battle lasted '+sec(r.time);
  if ((r.objective || r.missed) && r.tip) node.textContent=r.tip;
  else if (!r.calls) node.append(document.createElement('br'),'No banner call');
}
function present(box,s,field,act) {
  const r=s.rout;
  // What the next try is like. The same words whichever way they go back in.
  let terms='Restores after a boss';
  if (closer) {
    const next=closer.muster({...s,tried:(s.tried||0)+1},FO.marchFields.route(s.field,s.seed,s.discovery));
    const fewer=field.foes.length-next.foes.length,more=closer.left(s.regroup)-1;
    terms=(fewer>0?fewer+' fewer '+(fewer===1?'enemy':'enemies')+' · ':'')+(more?more+(more===1?' Regroup':' Regroups')+' left after this':'Your last Regroup'+(field.boss?'':' until the boss'));
  }
  box.innerHTML=`<section class="mg-panel" aria-labelledby="mg-title">
    <header>
      <div>${FO.marchBanners.icon(s.banner,70,true)}</div>
      <div><small id="mg-land"></small><h2 id="mg-title">${r.draw?'Stalemate':'Routed'}</h2></div>
    </header>
    <div id="mg-tally"></div>
    <div id="mg-facts"></div>
    <label id="mg-change" hidden><input type="checkbox" id="marchRepick">Change last pick <span></span></label>
    <button id="marchRegroup" aria-describedby="mg-again">Regroup</button>
    <div id="mg-again">${closer?terms:'Try this field again · '+terms}</div>
    <button id="marchEndRun">Give up</button>
  </section>`;
  if(r.objective)$('mg-title').textContent=r.objective;
  $('mg-land').textContent='Field '+s.field+' · '+field.name;
  $('mg-tally').textContent=sec(r.time)+'   ·   '+r.left+(r.left===1?' enemy left':' enemies left');
  const row=(id,team,fact)=>{
    const line=document.createElement('div'), title=document.createElement('b');
    title.textContent=name(id);
    line.append(FO.tokenImg(FO.units[id],team),title,fact);
    $('mg-facts').append(line);
  };
  if (r.foe && FO.units[r.foe]) row(r.foe,0,r.losses+(r.losses===1?' KO':' KOs'));
  if (r.first && FO.units[r.first.id]) row(r.first.id,1,'First down · '+sec(r.first.at));
  row(FO.units[r.captain]?r.captain:s.crew[0].id,1,'Leader · '+captainFact(r));
  if (r.tip && FO.flags.marchTeamwork && FO.flags.marchOrders) {
    const advice=document.createElement('p');
    advice.id='mg-tip';
    advice.textContent=r.tip;
    $('mg-facts').append(advice);
  }
  const change=$('mg-change');
  if (s.lastPick && s.pick) {
    change.hidden=false;
    change.querySelector('span').textContent=name(s.crew[s.pick-1].id);
    $('marchRepick').onchange=()=>{
      $('mg-again').textContent=closer?terms:$('marchRepick').checked?'Same field · Same offers · Choose again':'Try this field again · '+terms;
    };
  }
  $('marchRegroup').onclick=()=>act($('marchRepick').checked?'repick':'keep');
  const end=$('marchEndRun');
  end.onclick=()=>{
    if (end.textContent==='Confirm: give up') act('finish');
    else end.textContent='Confirm: give up';
  };
}
function update(s,phase,land) {
  const root=$('march');
  const routed=phase==='routed', over=routed || phase==='defeat';
  // No keyboard access through the battlefield overlay.
  root.querySelector('.march-head').inert=over;
  if (over) {
    if (routed) {
      $('marchLive').textContent=land.name+' · '+(s.rout.draw?'Stalemate':'Routed')+' · Regroup available';
      // Don't capture a held action key and inadvertently spend Regroup.
      $('marchResult').tabIndex=-1;
      $('marchResult').focus({preventScroll:true});
    }
    return;
  }
  if (phase==='passage' || phase==='won') return;
  if (land.boss) {
    const boss=document.createElement('span');
    boss.className='mg-boss';
    boss.textContent=' · Boss';
    $('marchField').textContent='Field '+s.field;
    $('marchField').append(boss);
  }
  const badge=document.createElement('span');
  badge.className='mg-stock';
  badge.dataset.full=String(!!s.regroup);
  const info=closer?s.regroup+(s.regroup===1?' Regroup':' Regroups')+' left. Each is another try after a loss. Beat the boss to refill them.':s.regroup?'One Regroup available. Retry this field after a loss.':'Regroup spent. Defeat the boss to restore it.';
  badge.title=info;
  badge.setAttribute('aria-label',info);
  badge.innerHTML='<span>Regroup </span><i aria-hidden="true">↻</i>'+Number(s.regroup);
  $('marchField').append(badge);
}
FO.marchRegroup={restore,checkpoint,spend,summary,restoreBoard,mark,present,final,update,plan};
})(window.FO);
