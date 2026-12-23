// The game's rules in Node, with the one change the draft's page makes to a
// fight (build.py): no training, and the same rules for both sides.
'use strict';
const fs=require('fs'),read=fs.readFileSync;
const CHANGES=[
  ['function train(u,p) {','function train(u,p) {\n  return;'],
  ['return FO.startBattle(battleSeed(s),units=>{','return FO.startBattle(battleSeed(s),units=>{\n    FO.draftRules.rally(units,FO.draftMatch);'],
];
fs.readFileSync=(f,...a)=>{
  let text=read(f,...a);
  if (String(f).endsWith('march-company.js')) for (const [old,now] of CHANGES) {
    text=String(text);
    if (text.split(old).length!==2) throw Error('march-company.js no longer has exactly one: '+old);
    text=text.replace(old,now);
  }
  return text;
};
const {engine,battle}=require('../discovery'),{F}=engine('answers');
global.FO=F; require('./rules.js');
const R=F.draftRules, known=F.discovery.snapshot(F.discovery.read());
// One fight between two drafted squads. Won by mine?
function fight(mine,foe,seed,banner,n=1,match={}) {
  F.draftMatch=match;
  const land={...F.marchFields.route(3,seed+n,known),boss:false,foes:R.ranks(foe,match.captain,match.aides)}; delete land.bossId;
  const crew=R.crew(mine), captain=crew.find(p=>R.leads(p.id))||crew[0];
  const s={seed:(seed^Math.imul(n,0x2545f491))>>>0,field:3,crew,history:[],regroup:0,discovery:known,captain:captain.uid,leader:null};
  if (banner) s.banner=banner;
  return !!battle(F,s,land,false,185).win;
}
module.exports={F,R,fight};
