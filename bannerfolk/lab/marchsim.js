// The March in the game's own simulation. Automatic combat, default deployment,
// no rerolls or player orders. Each line is one run, including its final defeat.
//
// node lab/marchsim.js <policy> [from] [count] [depth] [starter] [--legacy]
//   node lab/marchsim.js random 0 20 10
//   node lab/marchsim.js mixed  0 20 10 2
// Use the same from/count to compare policies on the same seeds. Starter is a
// one-based slot in the opening draft. Omit it to rotate through all three.
// scout     counter the next field using the two revealed troop types
// blind     same logic, but read a different march's scouting report
// plan      also value a follow-up promotion against the following field
// match     take the first option that answers the top group
// plan-blind use the same horizon on a different march
// probe     follow random, replay each reward from the same state with
//           scout and blind. Each field's forks give all three results.
// --legacy  disable the new counter rules for a pre-change baseline
// random    flip a coin for a hire or promotion, then draw from the whole pool
// first     take the leftmost card
// recruit   hire for the biggest visible stat gain
// upgrade   promote for the biggest visible stat gain
// mixed     alternate recruiting and promoting for stats
// In legacy mode recruit and upgrade use sandbox points, featured takes
// the old suggested promotion and mixed alternates hires with featured.
// focus     as above, but finish one branch before starting another
// value     maximize stat gain across all cards (sandbox price in legacy)
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function load({legacy=false,banners=false,orders=banners,balance=banners,teamwork=banners,assists=teamwork,openings=assists,finishers=false,commander=false,rally=false,encounters=false,objectives=false}={}) {
  const old = process.env.SVG_FLAGS;
  // As in a normal browser session, enable the Fine simulation hooks before
  // loading the units. The campaign scripts then defer to the sandbox.
  process.env.SVG_FLAGS = 'fine:on,buckle:on,exchanges:on,ranks:on,coherence:on,meleeRead:on,march:on,marchPicks:on,marchRoads:on,marchStrategy:'+(legacy?'off':'on');
  if (banners) process.env.SVG_FLAGS+=',banners:on,marchBanners:on';
  process.env.SVG_FLAGS+=',marchTeamwork:'+(banners && teamwork?'on':'off');
  if (banners && teamwork && assists) process.env.SVG_FLAGS+=',marchAssists:on';
  if (banners && teamwork && assists && openings) process.env.SVG_FLAGS+=',marchOpenings:on';
  process.env.SVG_FLAGS+=',marchFinishers:'+(banners && teamwork && assists && openings && finishers?'on':'off');
  if (banners && commander) process.env.SVG_FLAGS+=',leader:on,marchCommander:on';
  if (banners && commander && rally) process.env.SVG_FLAGS+=',marchRally:on';
  if (objectives && rally) process.env.SVG_FLAGS+=',marchObjectives:on';
  if (encounters && rally) process.env.SVG_FLAGS+=',marchEncounters:on';
  if (orders) process.env.SVG_FLAGS+=',marchOrders:on';
  if (balance) process.env.SVG_FLAGS+=',marchBalance:on';
  let FO;
  try { ({ FO } = require('./node/sim.js').load()); }
  finally {
    if (old === undefined) delete process.env.SVG_FLAGS;
    else process.env.SVG_FLAGS = old;
  }
  const context = vm.createContext({window:{FO},Math});
  const modules = ['march-fields', 'march-company'];
  if (banners) modules.unshift('standards');
  if (objectives) modules.push('march-objectives');
  if (encounters) modules.push('march-encounters');
  if (assists) modules.push('march-assists');
  if (assists && openings) modules.push('march-openings');
  if (orders) modules.push('march-orders');
  if (!legacy && fs.existsSync(path.resolve(__dirname,'../js/march-strategy.js'))) modules.push('march-strategy');
  for (const name of modules) {
    const file = path.resolve(__dirname, '../js', name + '.js');
    vm.runInContext(fs.readFileSync(file, 'utf8'), context, {filename:file});
  }
  const w = FO.world, company = FO.marchCompany;
  w.resize(1400,880);
  FO.setMode('teams');

  function fight(s, field) {
    FO.clearField();
    w.nextId = 1;
    w.ground = {scene:field.scene};
    w.touchTiles();
    w.rebuildGrid();
    for (const p of s.crew) {
      const u = FO.spawn(p.id,p.x,p.y,1);
      u.tag = p.uid;
      company.train(u,p);
    }
    for (const p of field.foes) FO.spawn(p.id,p.x,p.y,0);
    w.rebuildGrid();
    if (company.fight(s) !== 'ok')
      throw Error('Cannot start ' + s.seed + ' field ' + s.field);
    w.dusk = 180;
    for (const u of w.units) u.face = u.team === 1 ? 1 : -1;
    FO.test.run(181);
    if (!w.result) throw Error('Unfinished field ' + field.name);
    const left = w.units.filter(u=>u.team===1 && u.alive && u.tag).length;
    return {win:w.result.winnerTeam===1,draw:w.result.kind!=='win',left,t:Math.round(w.time)};
  }

  // Read only the two groups shown by the scout. A blind comparison gets
  // the same amount of information from an independent road at the same
  // depth. Coincidental matches are allowed. Never alter the actual road,
  // available cards, starter or battle seed for this comparison.
  function forecast(s,field,blind,plan) {
    const seed=blind ? (s.seed ^ 0xba6f71cf) >>> 0 : s.seed;
    function read(land) {
      const groups=FO.marchStrategy.threats(land).slice(0,2);
      return new Map(groups.map(({id,count},i)=>[id,(i===0 ? 2 : 1)*Math.sqrt(count)]));
    }
    const now=read(blind ? FO.marchFields.route(s.field,seed) : field);
    const next=plan && !field.boss ? read(FO.marchFields.route(s.field+1,seed)) : null;
    return {now,next};
  }

  // Estimate a fighter's contribution using only the health and base
  // hit shown on the card. This deliberately ignores hidden cooldowns,
  // targeting and prices. Compare the gain over the existing fighter.
  function strength(p) {
    const {hp,power}=company.stats(p);
    const hit=Math.round(company.attack(p).dmg*power)||0;
    return Math.sqrt(hp*Math.max(1,hit));
  }
  function pick(s,options,weights) {
    function score(o) {
      const old=o.uid ? s.crew[o.uid-1] : null;
      const gain=strength({...o,joined:old?.joined ?? s.field})-(old?strength(old):0);
      if (!weights) return gain;
      // Only this stop's pick leads the manoeuvre. Prefer a match for
      // the largest visible threat, then the better permanent stat gain.
      const id=FO.marchStrategy.counter(o.id)?.id;
      // The same fighter will return for training. Only its children
      // can bring an order to the following battle, not its current form.
      const follow=weights.next ? Math.max(0,...FO.treeChildren(o.id).map(
        child=>weights.next.get(FO.marchStrategy.counter(child).id)||0)) : 0;
      return (weights.now.get(id)||0) + .2*follow + Math.max(-1,Math.min(1,gain/140));
    }
    let best, high=-Infinity;
    for (const o of options) {
      const scoreNow=score(o);
      if (scoreNow>high) {best=o; high=scoreNow;}
    }
    return best;
  }

  function choose(policy, s, options, field) {
    const hires = options.filter(o=>!o.uid), ups = options.filter(o=>o.uid);
    const gain = o=>FO.units[o.id].cost - (o.uid ? FO.units[s.crew[o.uid-1].id].cost : 0);
    const best = list=>{
      if (!list.length) list=options;
      return legacy ? list.reduce((a,b)=>gain(a)>=gain(b)?a:b) : pick(s,list);
    };
    switch (policy) {
      case 'match': {
        if (legacy) throw Error('Scouting requires March strategy');
        const first=FO.marchStrategy.threats(field)[0];
        return options.find(o=>FO.marchStrategy.counter(o.id).id===first.id) || options[0];
      }
      case 'scout':
      case 'blind':
      case 'plan':
      case 'plan-blind': {
        if (legacy) throw Error('Scouting requires March strategy');
        return pick(s,options,forecast(s,field,policy.endsWith('blind'),policy.startsWith('plan')));
      }
      case 'random': return FO.withSeed(s.seed ^ Math.imul(s.field,0x531acc3d), ()=>{
        const pool = hires.length && ups.length ? (Math.random()<.5 ? hires : ups) : options;
        return pool[Math.floor(Math.random()*pool.length)];
      });
      case 'first': return options[0];
      case 'mixed':
        if (s.field%2===0) return best(hires);
        return legacy ? company.featured(s,field,options).at(-1) : best(ups);
      case 'featured':
        if (!legacy) throw Error('The featured upgrade is only available with --legacy');
        return company.featured(s,field,options).at(-1);
      case 'recruit': return best(hires);
      case 'upgrade': return best(ups);
      case 'focus': {
        // Finish one branch before spending the next promotion elsewhere.
        const follow = ups.find(o=>o.uid===s.pick);
        return follow || best(ups);
      }
      case 'value': return best(options);
      default: throw Error('Unknown policy ' + policy);
    }
  }

  // Counterfactuals are diagnostics only. Commit all picks before
  // simulating any result. A random pick carries the expedition onward
  // so neither scout policy gets to select which decisions are tested.
  function probe(s,field,options) {
    const policies=['random','scout','blind'];
    const cards=policies.map(policy=>choose(policy,s,options,field));
    const trials=new Map(), forks={};
    for (let i=0; i<cards.length; i++) {
      const o=cards[i];
      if (!trials.has(o)) {
        const branch=structuredClone(s);
        company.apply(branch,o,options);
        trials.set(o,{id:o.id,uid:o.uid||0,...fight(branch,field)});
      }
      forks[policies[i]]=trials.get(o);
    }
    return {card:cards[0],forks};
  }

  function play(seed, policy='random', depth=10, starter=1) {
    const start = company.starts(seed)[starter-1];
    const s = {seed,company:start.name,crew:start.crew,field:1,history:[]};
    const route = [];
    for (; s.field<=depth; s.field++) {
      const field = FO.marchFields.route(s.field,seed);
      const row = {i:s.field,name:field.name};
      if (s.field>1) {
        const options = company.options(s,field);
        if (options.length) {
          let card;
          if (policy==='probe') {
            const result=probe(s,field,options);
            card=result.card;
            row.forks=result.forks;
          } else card=choose(policy,s,options,field);
          row.hires = options.filter(o=>!o.uid).map(o=>o.id);
          row.chosen = card.id;
          row.up = !!card.uid;
          company.apply(s,card,options);
        }
      }
      row.crew = s.crew.map(p=>p.id);
      row.foes = field.foes.map(p=>p.id);
      const result=row.forks?.random;
      if (result) Object.assign(row,{win:result.win,draw:result.draw,left:result.left,t:result.t});
      else Object.assign(row,fight(s,field));
      route.push(row);
      if (!row.win) break;
    }
    return {seed,policy,start:start.name,starter,cleared:route.filter(r=>r.win).length,route};
  }
  return {FO,play,choose,fight};
}

const seedAt = index=>(4717889 + Math.imul(index,0x9e3779b9)) >>> 0;
module.exports = {load,seedAt};
if (require.main === module) {
  const args=process.argv.slice(2);
  const legacy=args.includes('--legacy');
  const [policy='random',...nums]=args.filter(arg=>arg!=='--legacy');
  const [from=0,count=10,depth=10,starter] = nums.map(Number);
  if (![from,count,depth,from+count].every(v=>Number.isSafeInteger(v) && v>=0) || !depth ||
      (starter!==undefined && ![1,2,3].includes(starter))) throw Error('Invalid range or starter');
  const {play} = load({legacy});
  for (let i=from; i<from+count; i++)
    console.log(JSON.stringify(play(seedAt(i),policy,depth,starter ?? (1+i%3))));
}
