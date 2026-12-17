// The March. Everything offered at a stop follows from the saved plan.
// A new company, an enemy draw and the battle dice use separate streams.
(function (FO) {
'use strict';
if (!FO.flags.march) return;
const {max,min,round,hypot} = Math;
const banners=FO.flags.marchBanners;
function mix(n) {
  n = Math.imul(n ^ n >>> 16, 0x7feb352d);
  n = Math.imul(n ^ n >>> 15, 0x846ca68b);
  return (n ^ n >>> 16) >>> 0;
}
function draw(seed) {
  return pool => pool[(seed=mix(seed+1)) % pool.length];
}
const battleSeed = s => mix(s.seed + 0x40a7 + Math.imul(s.field,65537));
const formations = [
  ['The Wardens','Shield line',banners?'knight shielder pikeman snowman crossbow':'knight shielder bearer snowman crossbow'],
  ['Winter Wolves','Charge & chill','viking boar archer frostwizard snowman'],
  ['The Order','Hold & heal','pikeman knight wizard crossbow medic'],
  ['Black Watch','Flank & raise','knight viking ninja necromancer wizard'],
  ['Wild Hunt','Dive the back line','boar viking crossbow firewizard harpy'],
  ['The Hex','Split & hex','shielder slime snowman witch archer'],
  ['Grave Guard','Raise the fallen','mummy viking ghost crossbow necromancer'],
  ['The Vanguard','Rally & charge',banners?'shielder boar viking frostwizard archer':'shielder boar viking frostwizard bearer'],
  ['Red Knives','Flank & burn','knight ninja dryad firewizard vampire']
];
const ranks = [[638,404],[629,487],[556,352],[522,433],[549,517]];
function member(id,x,y,uid,joined) {
  return {id,x,y,uid,joined,kills:0,returns:0,steps:0};
}
function starts(seed) {
  const take = draw(seed ^ 0xb9764);
  const pool = formations.filter(f=>f[2].split(' ').every(id=>FO.units[id]?.tree));
  const choices = [];
  while (pool.length && choices.length<3) {
    const f=take(pool);
    pool.splice(pool.indexOf(f),1);
    const [name,style,ids]=f;
    choices.push({name,style,crew:ids.split(' ').map((id,i)=>member(id,...ranks[i],i+1,1))});
  }
  return choices;
}

// One hire from a different role in each slot. Don't bury the new trees
// behind a late boss or offer the same pair again on the next field.
const roles = [
  'knight shielder pikeman viking mummy slime zombie',
  'boar ninja harpy ghost vampire cub monkey lizard',
  'archer crossbow firewizard frostwizard snowman wizard witch',
  'medic necromancer bearer banshee dryad alchemist skunk'
].map(row=>row.split(' ').filter(id=>!banners || id!=='bearer'));
function fits(crew,id,x,y,except) {
  const r=FO.units[id].r;
  return x>=100+r && x<=690-r && y>=90+r && y<=790-r &&
    crew.every(p=>p===except || hypot(p.x-x,p.y-y)>=r+FO.units[p.id].r+5);
}
function place(crew,id,prior) {
  const d=FO.units[id], back=d.attack.range>95 || ['medic','bearer','banshee','dryad'].includes(id);
  const x=prior?.x ?? (back?485:635), y=prior?.y ?? 439;
  if (fits(crew,id,x,y,prior)) return {x,y};
  let spot, score=Infinity;
  for (let j=0;j<15;j++) for (let i=0;i<13;i++) {
    const a=642-i*42, b=438+(j-7)*44;
    const cost=hypot((a-x)*1.75,b-y);
    if (cost<score && fits(crew,id,a,b,prior)) {score=cost; spot={x:a,y:b};}
  }
  return spot;
}
function options(s,field) {
  const take=draw(s.seed+7919*s.field), cards=[];
  const strategy=FO.marchStrategy;
  let ups=[];
  for (const p of s.crew) for (const id of FO.treeChildren(p.id)) {
    const spot=place(s.crew,id,p);
    if (spot) ups.push({uid:p.uid,id,...spot,steps:(p.steps||0)+1});
  }
  if (strategy) {
    // Last pick can keep developing. Rotate the other place(s) through
    // the company, leaving every branch of a drawn fighter open.
    const owners=[...new Set(ups.map(o=>o.uid))];
    const slots=owners.includes(s.pick)?[s.pick]:[];
    const start=mix(s.seed+127)+s.field;
    for (let i=0;i<owners.length && slots.length<2;i++) {
      const uid=owners[(start+i)%owners.length];
      if (!slots.includes(uid)) slots.push(uid);
    }
    ups=slots.flatMap(uid=>ups.filter(o=>o.uid===uid));
  }
  const history=s.history || [];
  const roster=new Set(s.crew.map(p=>p.id));
  const groups=roles.map(a=>a.slice());
  if (s.field>=4) {
    groups[0].push('golem','troll');
    groups[1].push('minotaur','valkyrie');
    groups[2].push('catapult');
  }
  const available=groups.flatMap((ids,role)=>ids.filter(id=>FO.units[id]?.tree && FO.treeChildren(id).length)
    .map(id=>({id,role,spot:place(s.crew,id)})).filter(o=>o.spot));
  function hire(pool) {
    if (!pool.length) return;
    const newRole=o=>cards.every(c=>c.role!==o.role);
    const unowned=o=>!roster.has(o.id);
    const oldest=strategy && min(...pool.map(o=>history.lastIndexOf(o.id)));
    const tests=banners ? [o=>history.lastIndexOf(o.id)===oldest,newRole,unowned] : strategy ? [o=>history.lastIndexOf(o.id)===oldest,newRole,
      o=>cards.every(c=>strategy.counter(c.id)!==strategy.counter(o.id)),unowned]
      : [o=>!history.includes(o.id),unowned,newRole];
    for (const test of tests) {
      const fresh=pool.filter(test);
      if (fresh.length) pool=fresh;
    }
    const {id,role,spot}=take(pool);
    cards.push({id,role,...spot,steps:0});
  }
  if (s.crew.length<200) {
    if (strategy) {
      // Guarantee access to the leading threat somewhere in the whole
      // draft. Never pin the answer to a specific card or tab.
      if (!banners) {
        const next=field || FO.marchFields.route(s.field,s.seed);
        const main=strategy.threats(next)[0].id;
        const matches=o=>strategy.counter(o.id).id===main;
        if (!ups.some(matches)) hire(available.filter(matches));
      }
      while (cards.length<3 && cards.length<available.length)
        hire(available.filter(o=>!cards.some(c=>c.id===o.id)));
      for (let i=cards.length-1;i>0;i--) {
        const k=cards.indexOf(take(cards.slice(0,i+1)));
        [cards[k],cards[i]]=[cards[i],cards[k]];
      }
    } else {
      hire(available);
      hire(available.filter(o=>o.id!==cards[0]?.id));
    }
  }
  return cards.concat(ups);
}
// Only the old roads show a suggested promotion alongside the two hires.
function featured(s,field,pool) {
  const hires=pool.filter(o=>!o.uid);
  const ups=pool.filter(o=>o.uid);
  if (FO.marchStrategy) return hires.length ? hires : ups.filter(o=>o.uid===ups[0].uid);
  const foes=field.foes.map(p=>FO.units[p.id]), answers=new Set();
  if (foes.some(d=>d.flying)) answers.add('archer_skeet').add('netter');
  if (foes.some(d=>d.undead)) answers.add('knight_paladin').add('priest');
  if (foes.some(d=>d.r>=17)) answers.add('pike_halberd').add('archer_marksman').add('crossbow_arbalest');
  if (foes.some(d=>d.attack.type==='shoot')) answers.add('shield_pavise').add('shield_mirror').add('archer_hook');
  if (foes.length>=7) answers.add('axeman').add('firewizard_wildfire').add('crossbow_ballista');
  const take=draw(s.seed ^ (3571*s.field));
  const cards=hires.slice();
  while (cards.length<3 && ups.length) {
    const counters=ups.filter(o=>answers.has(o.id)), recent=ups.filter(o=>o.uid===s.pick);
    const choice=take(counters.length?counters:recent.length?recent:ups);
    cards.push(choice); ups.splice(ups.indexOf(choice),1);
  }
  return cards;
}
function apply(s,option,pool=options(s)) {
  if (FO.marchStrategy && s.spent===s.field) throw Error('Reward already taken');
  const card=pool.find(o=>o.uid===option.uid && o.id===option.id);
  if (!card) throw Error('Not a March reward');
  if (FO.marchStrategy) s.spent=s.field;
  const {id,x,y,uid}=card;
  const seen=pool.filter(o=>!o.uid).map(o=>o.id);
  s.history=(s.history||[]).concat(seen).slice(-14);
  const p=uid?s.crew[uid-1]:member(id,x,y,s.crew.length+1,s.field);
  if (uid) Object.assign(p,{id,x,y,steps:(p.steps||0)+1});
  else s.crew.push(p);
  s.pick=p.uid;
  return p;
}

// One reward buys one body or a promotion. Calibrate by the rewards paid,
// since some recruits enter on a branch (e.g. a crossbowman). Price is
// only an estimate of field strength. Keep each form's own ability kit.
function budget(p) {
  const d=FO.units[p.id], steps=p.steps||0;
  if (!steps && p.joined===1) return {hp:d.hp,power:1};
  const target=[50,126,216,330][steps];
  const limit=[2.4,3,3.7,4.4][steps];
  let power=max(.33,min(limit,(target/max(13,d.cost))**.7));
  let hp=min([500,680,870,1100][steps],round(d.hp*power));
  // A support promotion still needs to survive long enough to help.
  // Prices sometimes spike on utility alone or barely move between tiers.
  const from=d.tree.from;
  if (steps && from) {
    const prior=budget({id:from,joined:p.joined,steps:steps-1});
    const a=FO.units[from].attack,b=d.attack;
    hp=max(hp,round(prior.hp*1.12));
    if (a.type===b.type && b.dmg && a.cd && b.cd)
      power=max(power,prior.power*min(1.05,a.dmg*b.cd/(b.dmg*a.cd)));
  }
  return {hp,power:round(power*100)/100};
}
// Sandbox prices measure entire armies against equal-cost armies. In a
// small company a single durable charger or summoner is worth more, and
// support units have far fewer allies to protect. Apply once per branch,
// not once per generation. lab/marchsim.js runs the actual fights.
const adjustments={
  troll:[.65,.65], minotaur:[.78,.78], lizard:[.79,.82],
  'cub.B':[.82,.83], 'boar.A':[.83,.88], 'valkyrie.A':[.8,.86],
  witch:[.79,.78], 'necromancer.A':[.83,.84],
  'archer.A':[1.29,1.25], 'harpy.A':[1.17,1.13], alchemist:[1.17,1.13],
  'ninja.B':[1.2,1.12], 'catapult.B':[1.15,1.15]
};
function stats(p) {
  const {base,branch}=FO.units[p.id].tree, steps=p.steps||0;
  if (!steps && p.joined===1) return budget(p);
  const line=base+'.'+branch;
  let {hp,power}=budget(p);
  const [life,hit]=adjustments[line] || adjustments[base] || [1,1];
  // Promoting keeps the same head count. Give promoted fighters a
  // little staying power to compensate for the missing second body.
  hp=round(hp*life*(steps?1.08:1));
  if (steps) power*=1.06;
  if (line==='skunk.A') hp+=125*steps;
  return {hp,power:round(power*hit*100)/100};
}
function attack(p) {
  const d=FO.units[p.id],a=d.attack;
  if (d.tree.base==='skunk' && d.tree.branch==='A')
    return {...a,dmg:4+4*p.steps,cd:a.cd/(1+.35*p.steps)};
  return a;
}
// Smaller formations need a wider banner to reach the enemy and a
// shorter hex. Six seconds as a frog can consume a boss's entire fight.
function traits(d,steps) {
  const R=160+45*steps;
  return d.traits.map(({id,p})=>{
    if (id==='hex') {
      const time=2.5+.3*steps;
      p={...p,time,rework:{...p.rework,time}};
    } else if (id==='aura' || id==='standard') p={...p,radius:R};
    else if (id==='kw-blackflag') p={...p,R,r2:110+20*steps,time:1.6};
    else if (id==='kw-skulls'||id==='kw-aura') p={...p,R};
    return {id,p};
  });
}
function train(u,p) {
  const {hp,power}=stats(p);
  // A revival spawns from the fallen fighter's definition. A private
  // definition keeps the training on that life and off other copies.
  const {base,branch}=u.def.tree;
  const marchLine=base==='shielder'||base==='pikeman'||(base==='knight'&&branch!=='A');
  const revise=base==='witch' || (base==='bearer'&&branch==='B');
  if (hp!==u.def.hp || power!==1 || marchLine || revise) {
    u.def={...u.def,hp,attack:attack(p),marchPower:power,marchLine};
    if (revise) {
      u.def.traits=traits(u.def,p.steps);
      u.def._ready=false;
      FO.prepUnit(u.def);
    }
  }
  u.hp=u.maxHp=hp;
}
// The captain keeps the standard even when steering is delegated to the AI.
// A promotion can change the fighter's AI. Keep the flag on a steerable unit.
function equip(s,units,id=s.banner) {
  if (!banners || !id) return;
  const eligible=u=>u.tag && u.alive && u.def.ai==='fighter' && u.def.attack.dmg>0;
  const captain=units.find(u=>u.tag===s.captain && eligible(u))
    || (id==='phoenix' && units.find(u=>eligible(u) && u.def.attack.range>95)) || units.find(eligible);
  for (const u of units) if (u.tag && u!==captain && u.banner) delete u.banner;
  if (!captain) return;
  s.captain=captain.tag;
  if (s.leader) s.leader=s.captain;
  FO.banners.attach(captain,id,s.bannerUpgrade??null,!!s.leader,s.field>5);
  return captain;
}
function fight(s) {
  return FO.startBattle(battleSeed(s),units=>{
    for (const u of units) if (u.tag) train(u,s.crew[u.tag-1]);
    if (banners) equip(s,units);
    else FO.marchStrategy?.prepare(units,s.pick);
  });
}
FO.marchCompany={starts,options,featured,apply,stats,attack,train,battleSeed,fight,fits,place,equip};
})(window.FO);
