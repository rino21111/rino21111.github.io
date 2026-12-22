// Discovery routes are sampled from a frozen pre-battle notebook. A new
// sighting can change the next encounter, never a preview or a retry.
(function (FO) {
'use strict';
if(!FO.flags.march)return;
const U=FO.units;
const names=[
  ['Foxwood','Red Orchard','The Ember Road','Hearthwood','Russet Hill'],
  ['Lost Cairn','Blood Fen','The Mire','Saltmere','Bone Marsh'],
  ['The Ice Road','Rimewatch','White Pines','Crow Peak','Glacier'],
  ['Mill Green','High Meadow','The Warren','The Palisade','Linden Vale']
];
// Native companies have a recognizable mix of local beasts and troops.
// Nearby biomes can still lend fighters, particularly in a long drought.
const native=[
  'boar monkey cub skunk imp firearcher firewizard alchemist bomber ninja dryad troll minotaur catapult',
  'slime lizard frog skeleton ghost zombie vampire mummy witch banshee necromancer harpy skunk waterwizard',
  'snowman frostwizard wizard ghost wolf_howler boar valkyrie troll golem harpy werewolf gargoyle catapult',
  'cub dryad boar monkey lizard ninja wizard lancer hoplite alchemist golem minotaur valkyrie catapult'
].map(s=>s.split(' ').filter(id=>U[id]));
const common=['knight shielder archer viking','goblin peasant archer','pikeman viking crossbow','knight shielder pikeman medic'].map(s=>s.split(' '));
const visitors=[...new Set(native.flat())];
// The longer the journey, the more of the regional wildlife can turn up.
// Noncombatants and gimmick units stay in the Sandbox.
const settled=14;
const wildlife=()=>FO.unitList.filter(u=>u.tree?.tier===0 && u.ai==='fighter' && (u.category==='beasts'||u.category==='myths')).map(u=>u.id);
// Keep achievement recruits as satisfying alternatives to a later sighting.
const later=new Set(['necromancer','ninja','harpy','frostwizard']);
const bosses=[
  [0,'mino_gorer','The Gorer','charge'],
  [1,'vamp_count','The Blood Count','wings'],
  [2,'rhino','Ivory Pass','charge'],
  [3,'golem_quake','The Stone King','wall'],
  [1,'slime_mother','The Black Tide','pack'],
  [3,'lion_nemean','The Golden Lion','wings'],
  [2,'rhino_mammoth','The Mammoth','charge'],
  [0,'ogre_stomper','The Stomper','guard'],
  [1,'hydra','The Hydra','guard'],
  [0,'mino_brazen','The Brazen Bull','charge'],
  [2,'valk_queen','The Ice Queen','guard'],
  [3,'dragon','The Dragon','wings'],
  [1,'hydra_fire','Nine Heads','guard']
].filter(a=>U[a[1]]);
const chiefIds=new Set(bosses.map(a=>a[1]));
const back=id=>!!U[id].attack.range||U[id].ai==='engine';
const worth=id=>Math.max(10,U[id].cost);
const shapes=['charge','guard','wall','pack','wings','battery'];
function random(seed) {
  return ()=>{
    let x=seed=seed+0x9e3779b9|0;
    x=Math.imul(x^x>>>16,0x7feb352d);
    x=Math.imul(x^x>>>15,0x846ca68b);
    return ((x^x>>>16)>>>0)/4294967296;
  };
}
function weighted(pool,rand,score) {
  let best,top=-Infinity;
  for(const id of pool){
    const w=score(id);
    if(w<=0)continue;
    const t=Math.log(rand()||1e-9)/w;
    if(t>top){best=id;top=t;}
  }
  return best;
}
// Only field depth buys power. An extensive Field Guide can change who
// spends the budget but never how much strength the enemy gets to spend.
function budget(field) {
  if(field<=10)return [0,79,174,232,294,415,377,433,491,554,756][field];
  return Math.min(6700,Math.round((field*61+Math.max(0,field-22)**1.55*6.4)*(field%5?1:1.25)));
}
function chief(seed,chapter,profile) {
  const history=profile.chapterBosses||profile.bosses||[], known=profile.chapterKnown||profile.known;
  const rand=random(seed ^ Math.imul(chapter+1,0x6c8e9cf5));
  const limit=budget((chapter+1)*5)*.82;
  const pool=bosses.filter(a=>worth(a[1])<=limit);
  const fresh=pool.filter(a=>!history.slice(-Math.min(3,pool.length-1)).includes(a[1]));
  return weighted(fresh.length?fresh:pool,rand,([,id])=>
    (known.includes(id)?1:4)*Math.min(1,worth(id)*3/limit));
}
function localTo(scene,id){return native[scene].includes(id)||common[scene].includes(id)||native[scene].includes(U[id].tree?.base);}
function stranger(profile,scene,field,total,rand) {
  // Count promoted allies, feat rewards and visible summons against the
  // same soft pace as opponents. A busy Guide needs fewer introductions.
  // Keep the first fight mostly familiar and the next sighting in reach.
  const played=profile.battles||0;
  const surplus=FO.discovery?.paceLead(profile)??(profile.known.length-9-.60*played);
  const pace=.31-.17*Math.min(1,played/50);
  const pressure=Math.max(-.14,Math.min(.11,-surplus*.048));
  const chance=Math.max(.065,Math.min(field===1?.14:.40,pace+pressure));
  if((profile.dry||0)<4 && rand()>=chance)return;
  const {roles,heavy}=FO.marchCompany;
  const recruits=new Set(roles.flat().concat(heavy.flat()));
  const pool=new Set([...visitors,...recruits]);
  if(profile.battles>=settled)for(const id of wildlife())pool.add(id);
  for(const id of profile.known){
    if(U[id]?.tree)for(const child of FO.treeChildren(id))pool.add(child);
  }
  const fresh=[...pool].filter(id=>U[id]&&!U[id].hidden&&!profile.known.includes(id)&&!chiefIds.has(id)
    && worth(id)<=total*.60 && (!later.has(id)||(profile.battles||0)>=settled)
    && (!['minotaur','troll','golem','valkyrie'].includes(id)||field>=4));
  return weighted(fresh,rand,id=>{
    let w=localTo(scene,id)?5:1;
    if(recruits.has(id))w*=3;
    if(id==='catapult')w*=3;
    if(field>10)w*=Math.max(.4,Math.min(4,worth(id)/80));
    return w;
  });
}
// Escort points are separate from the chief's Sandbox price. A solo
// charger can dominate a small squad. Revivers benefit from bigger armies.
// Prices affect composition only. Nobody changes stats mid-fight.
// Entries only for prices that differ from the regular troop list.
// An introductory price applies at the earliest eligible chapter, never
// according to the opponent, their win streak, or a particular formation.
const escortCosts={
  mino_gorer:{points:275}, vamp_count:{opening:108}, rhino:{points:204,opening:192},
  golem_quake:{points:131,opening:120}, lion_nemean:{points:220},
  rhino_mammoth:{points:517,opening:456}, mino_brazen:{points:495},
  dragon:{points:940}, hydra_fire:{points:1740}
};
function commandCost(id,field){
  const entry=escortCosts[id];
  if(entry?.opening && (field===5||worth(id)>.82*budget(field-5)))return entry.opening;
  const price=entry?.points??worth(id);
  // Golden resurrections inherit stronger allies as the army grows.
  if(field>5 && U[id].traits.some(t=>t.id==='raiseFallen'&&t.p.gold))
    return price+Math.round(.12*(budget(field)-price));
  return price;
}
// Rotate shapes within each chapter. One body can cost more than an entire
// rank, so build the escort after accounting for the guest's full cost.
function company(scene,shape,profile,field,chiefId,rand) {
  const boss=!!chiefId,total=Math.round(budget(field)*(FO.marchAnswers?.foe(field,boss)??1)*(FO.marchCloser?.size(field,boss)??1));
  const known=boss?(profile.chapterKnown||profile.known):profile.known;
  const seen=boss?[]:profile.recent||[];
  const guest=chiefId||stranger(profile,scene,field,total,rand);
  const troops=guest?[guest]:[];
  const revised=boss&&FO.flags.marchBosses!==false&&profile.bossVersion!==0;
  const costOf=id=>revised?commandCost(id,field):worth(id);
  let left=total-(guest?costOf(guest):0);
  const pool=known.filter(id=>U[id]?.tree&&!U[id].hidden&&U[id].tree.base!=='bearer'&&
    !['builder','crypt'].includes(U[id].tree.base)&&id!==guest&&worth(id)<=total*.55&&
    (field>10||!chiefIds.has(id))&&(field>5||U[id].tree.base!=='catapult'));
  const maxCount=Math.min(42,5+Math.ceil(field*1.25));
  // One former boss can escort the current chief. A single reviver keeps
  // a large army from cycling through multiple waves of resurrections.
  const reviver=id=>U[id].traits.some(t=>t.id==='raiseFallen');
  let revival=revised&&reviver(chiefId), veteran=false;
  const target=total/Math.min(24,5+field*.75);
  const front=shape==='battery'?.40:shape==='pack'?.81:shape==='charge'?.72:.60;
  const counts=new Map(),local=new Set(pool.filter(id=>localTo(scene,id)));
  let frontCost=guest&&!back(guest)?costOf(guest):0;
  while(troops.length<maxCount&&left>=10){
    const wantFront=!frontCost||frontCost<front*(total-left/2);
    const avg=left/(maxCount-troops.length);
    const unit=weighted(pool,rand,id=>{
      const cost=costOf(id);
      if(revised && (chiefIds.has(id)&&veteran || revival&&reviver(id)))return 0;
      if(cost>left+Math.min(10,left/3))return 0;
      if(!frontCost&&back(id))return 0;
      const copies=counts.get(id)||0;
      if(U[id].ai==='support'&&(copies||field<3||!troops.some(back)))return 0;
      if(U[id].tree.base==='catapult'&&troops.some(t=>U[t].tree.base==='catapult'))return 0;
      if(cost>105&&copies>=1&&field<16)return 0;
      let w=back(id)!==wantFront?5:1;
      if(local.has(id))w*=2;
      // Keep a siege exceptional after its first reward.
      if(U[id].tree.base==='catapult')w*=.15;
      if(seen.includes(id))w*=.52;
      if(copies)w*=copies===1?1.7:copies===2?.8:.17;
      if(cost<avg)w*=(cost/avg)**3;
      if(field>10){
        // Prefer legible lines of regular troops to repeating last
        // chapter's boss. Giants can return later as veteran escorts.
        const ratio=cost/Math.max(target,avg);
        w*=Math.min(1,1/ratio,ratio);
        if(chiefIds.has(id))w*=.22;
        if(copies&&cost>105)w*=.23;
      }
      return w;
    });
    if(!unit)break;
    troops.push(unit);counts.set(unit,(counts.get(unit)||0)+1);
    if(revised){
      if(reviver(unit))revival=true;
      if(chiefIds.has(unit))veteran=true;
    }
    left-=costOf(unit);
    if(!back(unit))frontCost+=costOf(unit);
  }
  return troops;
}
// Fighter ranks come first. Spacing respects each sprite's own radius.
// A broad double wing leaves a lane through the centre for the captain.
function deploy(troops,shape,rand) {
  const list=troops.slice().sort((a,b)=>Number(back(a))-Number(back(b))||U[b].r-U[a].r);
  const foes=[],flip=rand()<.5?-1:1;
  const width=Math.max(Math.ceil(list.length/6),shape==='pack'?6:shape==='wall'?5:3);
  const split=list.findIndex(back),rows=[];
  if(split>0&&Math.ceil(split/width)+Math.ceil((list.length-split)/width)<=6){
    for(let j=0;j<split;j+=width)rows.push(list.slice(j,Math.min(split,j+width)));
    for(let j=split;j<list.length;j+=width)rows.push(list.slice(j,j+width));
  }else for(let j=0;j<list.length;j+=width)rows.push(list.slice(j,j+width));
  let edge=722;
  rows.forEach((row,k)=>{
    const r=Math.max(...row.map(id=>U[id].r));
    const side=k===0&&shape==='wings'&&row.length<=5;
    const gap=Math.max(2*r+6,{pack:36,wall:38,battery:72,wings:61,charge:68,guard:53}[shape]);
    const x=Math.max(edge+r+6,782+k*(shape==='battery'?89:shape==='pack'?48:68));
    row.forEach((id,i)=>{
      const off=i-(row.length-1)*.5;
      const y=440+flip*(off*gap+(side?Math.sign(off)*92:0));
      const lead=k===0&&shape==='charge'?Math.round(18*Math.abs(off)):0;
      foes.push({id,x:x+lead,y});edge=Math.max(edge,x+lead+U[id].r);
    });
  });
  return foes;
}
function route(field,seed,profile,leader){
  const chapter=Math.floor((field-1)/5),index=(field-1)%5,boss=index===4;
  const [biome,bossId,title,style]=leader||chief(seed,chapter,profile);
  const deck=random(seed ^ Math.imul(chapter+1,0x6fa23c65));
  const draw=pool=>pool.splice(Math.floor(deck()*pool.length),1)[0];
  const lands=[0,1,2,3],patterns=shapes.slice(),scenes=[],styles=[];
  while(lands.length){scenes.push(draw(lands));styles.push(draw(patterns));}
  if(scenes[3]===biome)[scenes[3],scenes[1]]=[scenes[1],scenes[3]];
  const previous=bosses.find(a=>a[1]===profile.chapterBosses?.at(-1));
  if(previous&&scenes[0]===previous[0])[scenes[0],scenes[2]]=[scenes[2],scenes[0]];
  const rand=random(seed ^ Math.imul(field,0x7b14582f));
  const scene=boss?biome:scenes[index],shape=boss?style:styles[index];
  const name=boss?title:names[scene][Math.floor(rand()*names[scene].length)];
  const troops=company(scene,shape,profile,field,boss?bossId:null,rand);
  const land={name,scene,boss,shape,foes:deploy(troops,shape,rand)};
  if(boss)land.bossId=bossId;
  return land;
}
// The balance lab compares the same company against each eligible chief.
function bossField(field,seed,profile,id){
  const leader=bosses.find(b=>b[1]===id);
  if(!leader||field%5||worth(id)>budget(field)*.82)throw Error('Invalid boss field');
  return route(field,seed,profile,leader);
}
// Everyone a game can show you: the armies, the hires, the bosses, the feats'
// fighters, and all that any of them can be upgraded to. The Field Guide's total.
let everyone;
function fighters(){
  if(everyone)return everyone;
  const {roles,heavy}=FO.marchCompany;
  const found=new Set([...FO.discovery.base,...FO.discovery.feats.map(f=>f.unit),...common.flat(),...visitors,
    ...chiefIds,...roles.flat(),...heavy.flat(),...wildlife()]);
  for(const id of found)for(const next of FO.treeChildren(id))found.add(next);    // a Set visits what is added on the way
  return everyone=[...found].filter(id=>U[id]&&!U[id].hidden);
}
// Where to look for one: its own lands, and how many battles before it turns up.
function haunts(id){
  const {roles,heavy}=FO.marchCompany;
  const early=visitors.includes(id)||roles.flat().includes(id)||heavy.flat().includes(id);
  return {lands:native.flatMap((ids,i)=>ids.includes(id)?[i]:[]),after:!early||later.has(id)?settled:0};
}
FO.discoveryFields={route,budget,commandCost,bossField,fighters,haunts,chiefs:[...chiefIds]};
})(window.FO);
