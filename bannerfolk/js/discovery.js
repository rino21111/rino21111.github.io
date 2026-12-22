// Discovery belongs to the player. A March takes a snapshot before each draft.
// The mutable journal never participates in battle RNG or changes an open hand.
(function(FO){
'use strict';
if(!FO.flags.discovery)return;
const key=FO.flags.marchAnswers?'bannerfolk.discovery.answers.1':FO.flags.marchTradeoffs?'bannerfolk.discovery.tradeoffs.1':
  FO.flags.marchSpecialize?'bannerfolk.discovery.specialize.1':FO.flags.marchBuilds?'bannerfolk.discovery.builds.1':'bannerfolk.discovery.1';
const base=['knight','shielder','archer','pikeman','viking','medic','crossbow','goblin','peasant'];
const feats=[
  {id:'behind', name:'Behind enemy lines', unit:'ninja', desc:'Destroy the last enemy catapult while a guard still stands.'},
  {id:'alone', name:'Last one standing', unit:'necromancer', desc:'Win a field with just one company member left.'},
  {id:'wings', name:'Unbroken', unit:'harpy', desc:'Defeat a boss with every company member standing.'},
  {id:'return', name:'Turn the tide', unit:'frostwizard', desc:'Regroup and win a rematch against a boss.'}
];
// More of them, for fighters no army brings. They stay out of p.known, which
// decides the armies, the hires and the banners.
const extra=FO.featBook;
if(extra)feats.push(...extra.feats);
const gift=new Map((extra?.feats||[]).flatMap(f=>extra.family(f.unit).map(id=>[id,f])));
const won=(p,id)=>gift.has(id) && p.feats.includes(gift.get(id).id);
const has=(id,p=journal)=>p.known.includes(id)||won(p,id);
const valid=id=>typeof id==='string' && !!FO.units[id]?.id && !FO.units[id].hidden;
const list=(v,test=valid)=>Array.isArray(v)?v.filter(test):[];
const nat=v=>Number.isSafeInteger(v)&&v>0?v:0;
const unique=a=>[...new Set(a)];
function clean(p={}){
  const known=unique([...base,...list(p.known)]).filter(valid);
  return {known,battles:nat(p.battles),dry:nat(p.dry),runs:nat(p.runs),wins:nat(p.wins),
    recent:list(p.recent).slice(-16),bosses:list(p.bosses).slice(-10),offers:list(p.offers).slice(-18),
    fresh:unique(list(p.fresh,id=>known.includes(id))).slice(-16),
    feats:unique(list(p.feats,id=>feats.some(f=>f.id===id))),
    last:typeof p.last==='string'?p.last:'',full:p.full===true,
    // full was switched on for anyone who already had a sandbox. The cheat is only ever a choice.
    ...(extra && {tally:extra.tally(p.tally),cheat:p.cheat===true,newest:valid(p.newest)?p.newest:''})};
}
function snapshot(p,previous,field=1){
  const chapter=previous && (field-1)%5!==0;
  return {...clean(p),paceVersion:1,bossVersion:chapter?(previous.bossVersion??0):1,
    chapterKnown:(chapter?previous.chapterKnown:p.known).slice(),
    chapterBosses:(chapter?previous.chapterBosses:p.bosses).slice()};
}
function validSnapshot(p){
  return !!p && ['known','chapterKnown','chapterBosses','fresh','recent','offers','bosses','feats'].every(k=>Array.isArray(p[k])) &&
    Number.isSafeInteger(p.battles) && p.battles>=0 && base.every(id=>p.known.includes(id)) &&
    p.known.every(valid) && p.chapterKnown.every(valid);
}
const bannerStep=4;
function nextBanner(p){
  return banners(p).length===FO.banners.list.length?0:bannerStep-(p.known.length-base.length)%bannerStep;
}
// How many more fighters to meet before the banner in this place on the list.
const bannerNeeds=(p,i)=>Math.max(0,(i-1)*bannerStep-(p.known.length-base.length));
function banners(p){
  const n=2+Math.floor((p.known.length-base.length)/bannerStep);
  return FO.banners.list.slice(0,n).map(b=>b.id);
}
// Only taper the rate after the first 30 fields and all banner unlocks.
// Both the encounter and draft generators read this same frozen target.
// No wall clock, win streak or input speed affects it.
const openingFields=30;
function established(p){
  return FO.flags.marchPacing!==false && p.paceVersion!==0 && p.battles>openingFields && !nextBanner(p);
}
function paceLead(p){
  const played=p.battles||0, extra=p.known.length-base.length;
  if(!established(p))return extra-.6*played;
  // Halve the long-term target. The stronger correction lets familiar
  // forms recur between new sightings while sparse guides catch up.
  const target=.6*openingFields+.3*(played-openingFields);
  return 1.5*(extra-target);
}
let writable=true;
function load(){
  try{
    const store=window.localStorage,raw=store.getItem(key) ||
      (FO.flags.marchBuilds && store.getItem('bannerfolk.discovery.1'));
    if(raw)return clean(JSON.parse(raw)||{});
    // A returning Sandbox player retains the complete toy box. This switch
    // never awards a discovery and never changes the procedural pools.
    const legacy=Object.keys(store).some(k=>k!=='bannerfolk.march.answers.1' && k!=='bannerfolk.march.tradeoffs.1' && k!=='bannerfolk.march.specialize.1' && k!=='bannerfolk.march.builds.1' && /^(bannerfolk\.march\.|svgwars\.(levels|march\.|profile|sound|hints))/.test(k));
    return clean({full:legacy});
  }catch(_){return clean();}
}
let journal=load(), active=null, stored;
const listeners=new Set();
function notify(){
  for(const fn of listeners)fn(journal);
}
// A Sandbox tab might have stayed open while a separate March tab played.
// Merge discoveries before writing, even if the storage event is still queued.
// Never mutate an already dealt hand or a chapter's preview.
function reconcile(){
  try{
    const raw=window.localStorage.getItem(key);
    if(!raw||raw===stored)return false;
    const other=clean(JSON.parse(raw)||{});
    const first=other.battles>journal.battles?other:journal;
    const second=first===other?journal:other;
    Object.assign(journal,{...first,full:other.full,
      ...(extra && {cheat:other.cheat,tally:extra.merge(first.tally,second.tally)}),
      known:unique([...first.known,...second.known]),
      feats:unique([...first.feats,...second.feats]),
      fresh:unique([...first.fresh,...second.fresh.filter(id=>!first.known.includes(id))]).slice(-16),
      wins:Math.max(first.wins,second.wins)});
    stored=raw;
    return true;
  }catch(_){return false;}
}
window.addEventListener('storage',e=>{if(e.key===key && reconcile())notify();});
function publish(){
  reconcile();
  try{
    const raw=JSON.stringify(journal);
    window.localStorage.setItem(key,raw);
    stored=raw;
  }catch(_){writable=false;}
  notify();
}
publish();
function unlock(p,id,source,out){
  if(!valid(id)||p.known.includes(id))return;
  p.known.push(id);
  // Once established, any real discovery (including a boss, a promotion,
  // a summon or a feat) restarts the wait for a guaranteed sighting.
  if(established(p))p.dry=0;
  p.fresh=p.fresh.concat(id).slice(-16);
  if(extra)p.newest=id;
  out.push({id,source});
}
// A lost field, refresh or repick may reveal a new form, but it can't
// increment the field clock twice. No preview or sandbox spawn calls this.
function enter(p,s,land){
  const before=p.known.length, out=[];
  const slot=s.seed+'/'+s.field;
  for(const a of land.foes)unlock(p,a.id,'enemy',out);
  if(p.last!==slot){
    if(!land.boss||established(p))p.dry=before===p.known.length?p.dry+1:0;
    if(land.boss && land.bossId)p.bosses=p.bosses.concat(land.bossId).slice(-10);
    if(s.field===1)p.runs++;
    p.battles++;p.last=slot;
    p.recent=p.recent.concat(land.foes.map(a=>a.id)).slice(-16);
    p.offers=p.offers.concat(s.hand||[]).slice(-18);
  }
  for(const a of s.crew)unlock(p,a.id,'company',out);
  return out;
}
function reward(p,id,out){
  const feat=feats.find(f=>f.id===id);
  if(p.feats.includes(id))return;
  p.feats.push(id);
  if(feat.secret){
    p.newest=feat.unit;
    out.push({id:feat.unit,source:'feat',feat:id});
    return;
  }
  const was=p.known.includes(feat.unit);
  unlock(p,feat.unit,'feat',out);
  if(was)out.push({id:feat.unit,source:'medal'});
  out[out.length-1].feat=id;
}
function begin(s,land){
  reconcile();
  const slot=s.seed+'/'+s.field;
  const found=enter(journal,s,land);
  if(s.foundAt===slot && Array.isArray(s.found)){
    found.unshift(...s.found.filter(a=>a && has(a.id)));
  }
  s.foundAt=slot;
  const enemies=FO.world.units.filter(u=>u.team===0);
  const engines=enemies.filter(u=>u.def.tree?.base==='catapult');
  active={s,land,enemies,engines,found};
  extra?.begin(s,land);
  s.found=found;
  publish();
}
FO.on('death',u=>{
  if(!active || !active.engines.includes(u))return;
  const {engines,enemies,found}=active;
  if(!engines.some(e=>e.alive) && enemies.some(e=>e.alive&&!engines.includes(e))){
    reward(journal,'behind',found);publish();
  }
});
FO.on('end',r=>{
  if(!active)return;
  const {s,land,found}=active;
  active=null;
  if(r.kind==='win' && r.winnerTeam===1){
    const left=FO.world.units.filter(u=>u.alive&&u.team===1&&u.tag).length;
    journal.wins++;
    if(left===1)reward(journal,'alone',found);
    if(land.boss && left===s.crew.length)reward(journal,'wings',found);
    if(land.boss && s.retryPlan)reward(journal,'return',found);
  }
  // Count visible reinforcements, including ones that died during the fight.
  for(const u of [...FO.world.fallen,...FO.world.units])if(!gift.has(u.def.id))unlock(journal,u.def.id,'battle',found);
  for(const id of extra?.end(r,journal)||[])reward(journal,id,found);
  publish();
});
FO.on('reset',()=>{active=null;extra?.stop();});
// Giving up never reaches the end of a battle.
function quit(s){
  if(!extra)return;
  const found=Array.isArray(s.found)?s.found:s.found=[];
  for(const id of extra.quit(s))reward(journal,id,found);
  publish();
}
FO.discovery={base,feats,clean,snapshot,validSnapshot,banners,nextBanner,bannerNeeds,paceLead,enter,begin,read:()=>journal,
  full:()=>extra?journal.cheat:journal.full, setFull(v){reconcile();journal[extra?'cheat':'full']=!!v;publish();},
  visible:id=>FO.discovery.full()||has(id),
  has,quit,gift:id=>gift.get(id),
  progress:f=>f.tally?Math.min(f.need,extra.progress(journal,f)):0,
  // Everyone met or won, the newest first.
  roster(){
    const {fresh,known,feats:done}=journal, prizes=[...gift].filter(([,f])=>done.includes(f.id)).map(([id])=>id);
    return unique([...(gift.has(journal.newest) && won(journal,journal.newest)?[journal.newest]:[]),...fresh.slice().reverse(),...prizes.reverse(),...known])
      .filter(id=>valid(id) && has(id));
  },
  onChange(fn){listeners.add(fn);return ()=>listeners.delete(fn);},
  get persistent(){return writable;}
};
})(window.FO);
