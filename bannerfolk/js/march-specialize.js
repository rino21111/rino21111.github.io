// A tree branch carries one job through every later form. Training and
// partners come from the March roster, never from a new save field.
(function(FO){
'use strict';
if(!FO.flags.marchSpecialize)return;
const roles={
  wall:['Guard','Shooter'], down:['Stunner','Sweeper'],
  bleed:['Trapper','Hunter'], heal:['Protector','Healer']
};
const upgrades={
  wall:'Counter-shots pin enemies in their path.',
  down:'Sweeps stun the group they hit.',
  bleed:'Pursuit heals the hunter on contact.',
  heal:'Rescue shields healed allies against shots and blasts.'
};
// The job describes this form in combat. A folded tree such as Crossbowman
// still has to earn its training after joining a new March.
const paths=new Map();
function line(k,side,ids){
  for(const id of ids.split(' ')){
    const tree=FO.units[id]?.tree;
    if(!tree?.branch)continue;
    const key=tree.base+'.'+tree.branch;
    paths.set(key,{k,side,example:id,job:roles[k][side]});
  }
}
line('wall',0,'shield_pavise hoplite golem_kiln troll_stone');
line('wall',1,'longbow firearcher archer_hook');
line('down',0,'shield_basher lancer golem_quake valk_diver catapult_trebuchet');
line('down',1,'axeman pike_halberd monkey_chimp mino_keeper cub_lioness skunk_badger');
line('bleed',0,'crossbow netter boar_warthog vamp_drinker dryad_briar');
line('bleed',1,'viking_berserker ninja_smoke ninja_poison monkey_baboon cub_tiger vamp_wing harpy_gale harpy_snatcher mino_bull');
line('heal',0,'knight_paladin rhino mummy_embalmed zombie_bloat valk_maiden troll_rain slime_ooze');
line('heal',1,'priest medic_herbal dryad_blossom');
function role(id){
  const tree=FO.units[id].tree;
  return paths.get(tree.base+'.'+tree.branch);
}
function profile(id){
  const r=role(id);
  const jobs={wall:[false,false],down:[false,false],bleed:[false,false],heal:[false,false]};
  if(r)jobs[r.k][r.side]=true;
  return jobs;
}
// Two first promotions give a lighter response. A second promotion on
// both sides adds a physical effect. One veteran cannot buy it alone.
function level(a,b){
  if(!a.steps||!b.steps)return 0;
  if(FO.marchSpecialize.basic)return 1;
  if(FO.marchTradeoffs?.shared){
    // The less trained partner sets the pace. A single third
    // promotion can no longer stand in for training the other ally.
    const rank=Math.min(a.steps,b.steps);
    return rank===1?1:rank+3;
  }
  return Math.min(a.steps,b.steps)>=2 ? a.steps+b.steps : Math.max(a.steps,b.steps);
}
function fit(team,card){
  const r=role(card.id);
  if(!r)return 0;
  const partners=team.filter(u=>u.uid!==card.uid && role(u.id)?.k===r.k && role(u.id).side!==r.side);
  if(partners.length)return card.steps===2 ? 39 : card.steps===1 ? 27 : 4;
  return card.steps===1 ? 8 : 0;
}
// Traps and wounds provide the same opening for a hunter. Crossbowmen
// use a light wound until the Arbalest's native pin replaces it.
FO.on('hit',(t,n,u,o)=>{
  if(!u || !t.alive || t.hp<=0 || u.side===t.side || u.team!==u.side)return;
  const p=o.action?.opening;
  if(p?.build?.level>=4 && p.k==='down' && o.action.source===u && !o.bonus){
    FO.applyStatus(t,'stun',.68,u);
  }
  if(o.direct && o.shot && !o.bonus && u.def.id==='crossbow' && u.openers?.some(q=>q.build?.k==='bleed' && q.v.alive))
    FO.applyStatus(t,'bleed',1.35,u);
});
FO.on('march-build',(u,v,t,k)=>{
  if(FO.marchSpecialize.basic||k!=='bleed'||!v.alive||v.hp<=0||v.assist.rank<2||u.assist.rank<2)return;
  if(FO.heal(v,Math.min(130,v.maxHp*.24)))FO.fx.ring(v.x,v.y,v.def.r+4,'#92edb3',2);
});
FO.marchSpecialize={role,profile,level,fit,roles,upgrades};
if(!FO.flags.marchTradeoffs)return;
// One exchange per path, applied to the ordinary stats of THIS form.
// Recruits that happen to enter on a branch have paid no promotion.
function stance(p){
  const k=p.steps && role(p.id)?.k;
  if(k)return k==='wall'||k==='heal'?'guard':'attack';
}
function exchangeText(p){
  return stance(p)==='guard'?'+35% HP, −30% power':'+35% power, −30% HP';
}
function adjust(p,base){
  const mode=stance(p);
  if(!mode||!FO.marchTradeoffs.exchange)return base;
  const guard=mode==='guard';
  return {hp:Math.max(1,Math.round(base.hp*(guard?1.35:.70))),
    power:Math.max(.01,Math.round(base.power*(guard?.70:1.35)*100)/100)};
}
// Offer a genuine decision in the two existing promotion slots. Each
// choice has to be legal in this field's discovery window. Compare
// distinct moves before offering an extra copy of the same partnership.
function fork(team,options){
  const B=FO.marchBuilds;
  const active=new Set(),veteran=new Set();
  for(const u of team)for(const l of B.links(team,u)){
    active.add(l.k);
    if(l.level>=4)veteran.add(l.k);
  }
  const rated=options.map(o=>({...o,link:B.links(team,o.card)[0]}));
  const starts=rated.filter(o=>o.card.steps===1 && o.link);
  let best,high=-Infinity;
  for(const a of rated){
    if(a.card.steps!==2 || !a.link)continue;
    for(const b of starts){
      if(a.card.id===b.card.id||a.link.k===b.link.k)continue;
      const score=a.score+b.score+(!active.has(b.link.k)?120:0)+
        (!veteran.has(a.link.k)?120:0)+(a.link.level>=4?90:0);
      if(score>high){high=score;best=[a.card,b.card];}
    }
  }
  return best;
}
// Only the veteran move sees the shorter window, even if a normal
// assist spent the last turn. Ordinary attacks and assists stay unchanged.
function readyAt(u,move){
  const saved=FO.marchTradeoffs.fast && move?.level>=4 ? FO.marchAssists.recovery/2 : 0;
  return u.assist.next-saved;
}
FO.marchTradeoffs={stance,exchangeText,adjust,fork,readyAt,exchange:true,shared:true,choices:true,fast:true};
})(window.FO);
