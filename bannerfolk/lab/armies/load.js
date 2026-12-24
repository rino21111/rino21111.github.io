// The game's rules in Node with these on top, as the page has them (build.py): no
// training, and one line that makes the leaders stronger.
'use strict';
const fs=require('fs'), read=fs.readFileSync;
const CHANGES=[
  ['function train(u,p) {','function train(u,p) {\n  return;'],
  ['return FO.startBattle(battleSeed(s),units=>{','return FO.startBattle(battleSeed(s),units=>{\n    FO.draftRules.rally(units,FO.draftMatch);'],
];
fs.readFileSync=(f,...a)=>{
  let text=read(f,...a);
  if (String(f).endsWith('/standards.js')) text=String(text).replace('phoenix:{time:6,up:3,say','phoenix:{time:6,get up(){return FO.draftRules.fallen;},say');
  if (String(f).endsWith('march-company.js')) for (const [old,now] of CHANGES) {
    text=String(text);
    if (text.split(old).length!==2) throw Error('march-company.js no longer has exactly one: '+old);
    text=text.replace(old,now);
  }
  return text;
};
const {engine,battle}=require('../discovery'), {F}=engine('answers');
global.FO=F; require('./groups.js'); require('./rules.js');
const R=F.draftRules, known=F.discovery.snapshot(F.discovery.read());
// One fight. Groups are [{id,n}]. How it ended: who won, and how much of the
// winner's health was left, as a share of what they came with.
function fight(mine,foe,seed,match={},banner) {
  F.draftMatch=match;
  const land={...F.marchFields.route(3,seed,known),boss:false,foes:R.ranks(foe,0,[match.captain,...(match.aides||[])].filter(Boolean))}; delete land.bossId;
  const crew=R.crew(mine,match.hero), captain=match.hero?crew[0]:crew.find(p=>R.leads(p.id))||crew[0];
  const s={seed:(seed^0x2545f491)>>>0,field:3,crew,history:[],regroup:0,discovery:known,captain:captain.uid,leader:null};
  if (banner) s.banner=banner;
  const end=battle(F,s,land,false,185), left=[0,0], had=[0,0];
  for (const u of F.world.units) if (u.alive && u.team<2) left[u.team]+=u.hp*(u.fit||1);
  const all=(list,side)=>list.reduce((h,g)=>h+g.n*F.units[g.id].hp,0)+(side?match.hero:[match.captain,...(match.aides||[])]&&null,0);
  had[1]=all(mine); had[0]=all(foe);
  const lead=l=>l?F.units[l.id].hp*l.might*l.might*(l.body||1):0;
  had[1]+=lead(match.hero); had[0]+=lead(match.captain)+(match.aides||[]).reduce((h,l)=>h+lead(l),0);
  const share=left.map((h,i)=>Math.min(1,h/had[i]));
  return {win:!!end.win,done:end.win!=null,time:end.time,margin:share[1]-share[0]};
}
module.exports={F,R,fight};
