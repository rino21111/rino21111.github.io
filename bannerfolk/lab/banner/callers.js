// Who uses the banner how: for the bots, and to see what good use is worth.
//   none    nobody is ever called
//   hasty   as soon as they can, at anybody
//   quick   as soon as they can, each where it does most
//   any     at any time, at anybody
//   wise    each where it does most, once that is worth it
'use strict';
const {F,P}=require('./load'), w=F.world, {foes,mates,near,closest,NEAR}=P, sum=(l,f)=>l.reduce((s,x)=>s+f(x),0);
const hits=u=>(u.def.attack.dmg||0)/(u.def.attack.cd||1)*(u.fit||1)*1.4, far=u=>(u.def.attack.range||0)>=100, HALF=.5;
const share=(u,n)=>u.maxHp*n/100*(u.chief?.25:u.boss?HALF:1), takes=(l,n)=>sum(l,u=>Math.min(u.hp,share(u,n))), still=u=>u.stunned||u.st.some(s=>s.impl.stun);
const holds=(l,s)=>sum(l.filter(u=>!still(u)),u=>hits(u)*(u.boss?s*HALF:s)), busy=u=>u.target?.alive&&u.target.side!==u.side&&Math.hypot(u.x-u.target.x,u.y-u.target.y)<u.def.r+u.target.def.r+(u.def.attack.range||0)+14;
const on=u=>foes().filter(e=>e.target===u&&busy(e)), under=(u,s)=>sum(on(u),hits)*s, lack=u=>u.maxHp-u.hp;
const row=(q,r)=>foes().filter(u=>Math.abs(u.y-q.y)<r+u.def.r), usual=()=>{ const l=w.units.filter(u=>u.side!==1&&!u.boss&&u.start); return l.length?sum(l,u=>u.start)/l.length:100; };
// What a call at q would do, in health.
const worth={
  bomber:(q,n)=>takes(near(foes(),q),n), catapult:(q,n)=>takes(near(foes().filter(u=>busy(u)||far(u)||still(u)),q,80),n), babydragon:(q,n)=>takes(row(q,42),n), alchemist:(q,n)=>takes(near(foes().filter(u=>busy(u)||far(u)),q),n*4.5),
  wizard:(q,n)=>{ const l=foes().sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y)).filter(u=>Math.hypot(u.x-q.x,u.y-q.y)<220).slice(0,5); return takes(l,n); },
  ninja:(q,n)=>takes([closest(foes(),q)],n)+hits(closest(foes(),q))*6, pikeman:(q,n)=>{ const u=closest(foes(),q); return Math.min(u.hp,u.maxHp*n/100*(u.chief?HALF:1))+hits(u)*2; },
  boar:(q,n)=>holds(row(q,38),n)+takes(row(q,38),6), minotaur:(q,n)=>takes(near(foes(),q),n)+holds(near(foes(),q),2), cub:(q,n)=>sum(near(foes(),q).filter(u=>u.hp<share(u,n)),u=>u.hp+hits(u)*4),
  archer:(q,n)=>{ const u=closest(foes(),q), l=mates().filter(m=>Math.hypot(m.x-u.x,m.y-u.y)<130+(m.def.attack.range||0)); return Math.min(u.hp,sum(l.filter(m=>m.target===u),hits)*8*n/100); },
  troll:(q,n)=>sum(near(mates(),q),u=>Math.min(lack(u),u.maxHp*n/100)), vampire:(q,n)=>{ const t=takes(near(foes(),q),n); return t+Math.min(t,sum(mates(),lack)); },
  valkyrie:(q,n)=>P.next?P.next.hp*n/100*(P.next.first?4:1.6):0, necromancer:(q,n)=>sum(P.fallen.slice(-n),x=>x.hp*.4)*1.5,
  werewolf:(q,n)=>usual()*n*1.4, 'The Hydra':()=>usual()*3, Vale:()=>usual()*3,
  golem:(q,n)=>sum(near(mates(),q),u=>u.maxHp*n/100)*.8, knight:(q,n)=>sum(near(mates(),q),u=>Math.min(u.hp*1.5,under(u,6)))*n/100, shielder:(q,n)=>under(closest(mates(),q),n),
  hedgehog:(q,n)=>{ const u=closest(mates(),q), t=sum(near(foes(),u,150),hits)*7; return Math.min(t,u.hp*1.5)*n/100; }, monkey:(q,n)=>sum(near(mates(),q).filter(busy),hits)*7*n/100, viking:(q,n)=>{ const u=closest(mates(),q); return busy(u)&&u.hp>u.maxHp*.35?hits(u)*8*n/100:0; },
  witch:(q,n)=>{ const u=closest(foes(),q); return holds([u],n); }, snowman:(q,n)=>holds(near(foes(),q),n), dryad:(q,n)=>sum(near(foes(),q,130).filter(u=>!busy(u)&&!far(u)),u=>hits(u)*n*.8), ghost:(q,n)=>holds(near(foes(),q),n),
  mummy:(q,n)=>{ const u=closest(foes(),q); return u.hp<u.maxHp*.5?takes(near(foes(),u).filter(x=>x!==u),n):0; },
  'The Ogre':q=>takes(near(foes(),q,150),10)+holds(near(foes(),q,150),3), Medusa:q=>holds([closest(foes(),q)],15),
};
const spots=f=>{ const a=P.line(f).aim; return a==='mates'||a==='mate'?mates():a==='spot'?[closest(mates(),{x:w.units.reduce((s,u)=>Math.max(s,u.side===1&&u.alive?u.x:0),0),y:440})].filter(Boolean):foes(); };
const best=(f,n)=>{ let q=null,v=-1; for (const u of spots(f)) { const x=worth[f](u,n); if (x>v) { v=x; q=u; } } return [q,v]; };
const pickOf=(l,r)=>l[Math.floor(r()*l.length)];
const plans={
  none:()=>()=>{},
  hasty:r=>{ let t=1; return dt=>{ if (w.time<t) return; const f=P.left()[0], q=f&&pickOf(spots(f),r); if (q&&P.call(f,q)) t=w.time+.6; }; },
  // As soon as they can too, but each where it does most.
  quick:r=>{ let t=1; return dt=>{ if (w.time<t||!foes().length||!mates().length) return; let top=null; for (const f of P.left()) { const [q,v]=best(f,P.on[f]); if (q&&(!top||v>top[2])) top=[f,q,v]; } if (top&&P.call(top[0],top[1])) t=w.time+.6; }; },
  // Nobody before the rest of them have come, or the first half of the calls at most.
  saver:r=>{ const p=plans.quick(r); return dt=>{ if (!P.away.length) p(dt); }; },
  half:r=>{ const p=plans.quick(r); return dt=>{ if (!P.away.length||P.left().length>Object.keys(P.on).length/2) p(dt); }; },
  // As many as groups of them have come: a third of the calls for each of three.
  even:r=>{ const p=plans.quick(r); return dt=>{ const n=Object.keys(P.on).length, here=P.groups-new Set(P.away.map(u=>u.late)).size; if (n-P.left().length<Math.ceil(n*here/P.groups-.01)) p(dt); }; },
  any:r=>{ const at={}; return dt=>{ for (const f of P.left()) if (w.time>(at[f]??=2+r()*18)) { const q=pickOf(spots(f),r); if (q) P.call(f,q); } }; },
  // Right moment, wrong place, and the other way round: to tell the two apart.
  when:r=>wise(r,{place:false}), where:r=>wise(r,{time:false}), wise:(r,again,m)=>wise(r,{again,m}),
  // Keeps nothing for the next battle; as much as can be kept, always; or only for the boss.
  spend:(r,again)=>wise(r,{again,keep:false}), hoard:(r,again,m)=>wise(r,{again,m,safe:m?.last?null:0}), eve:(r,again,m)=>wise(r,{again,m,safe:m&&m.n%6===5?0:null}),
};
const WAIT=process.env.WAIT?+process.env.WAIT:1.5; let came=0;
const PAR=process.env.PAR?+process.env.PAR:1.6, LAST=process.env.LAST?+process.env.LAST:22;
// again: the second time round they are a little more or less patient.
// What a call is worth waiting for: more while the rest of them have yet to come, less and less after that.
const fade=()=>{ if (w.time<.5) came=0; if (P.away.length) { came=w.time; return WAIT; } return Math.max(0,1-(w.time-came)/(LAST-came*.4)); };
// How far ahead they are, whoever is still to come included. From SAFE on they win without
// calling anybody, and keep it for the next battle. SAVE: how much more a call has to be worth
// as long as it can be kept.
const SAFE=process.env.SAFE?+process.env.SAFE:1.2, SAVE=process.env.SAVE?+process.env.SAVE:2.5, power=l=>sum(l,u=>u.hp)*sum(l,hits), ahead=()=>Math.sqrt(power(mates())/(power([...foes(),...P.away])||1));
function wise(r,{place=true,time=true,again,m,keep=!!m&&!m.last,safe=null}={}) {
  const PATIENT=PAR*(again?.5+r():1); let t=1; const at={}; return dt=>{
    if (w.time<t) return; t=w.time+.25; const u=usual(), h=P.leader(); let top=null;
    if (!foes().length||!mates().length) return; const won=keep&&P.leader()&&ahead()>(safe??SAFE);
    for (const f of P.left()) { const save=keep&&P.spare()<=(P.KEPT||2); if (save&&won) continue; const [q,v]=best(f,P.on[f]); if (!q) continue; const par=time?PATIENT*u*fade()*(!h?0:h.hp<h.maxHp*.35?.3:1)*(save?SAVE:1):0; // Once the hero has fallen it is now or never.
      if (time?v>=par&&v>0:w.time>(at[f]??=2+r()*18)) if (!top||v/(par+1)>top[2]) top=[f,q,v/(par+1)]; }
    if (top&&P.call(top[0],place?top[1]:pickOf(spots(top[0]),r))) t=w.time+.6;
  };
}
module.exports={plans,worth,best,spots,ahead};
