// Both the starter draw and the hand use the field's frozen guide.
// Selecting, previewing and retrying never consume the battle RNG.
(function(FO){
'use strict';
const C=FO.marchCompany;
if(!C)return;
const recruits=C.roles.flat().concat(C.heavy.flat());
function dice(seed){
  return ()=>{
    let x=seed=(seed+0x9e3779b9)|0;
    x=Math.imul(x^x>>>16,0x7feb352d);
    x=Math.imul(x^x>>>15,0x846ca68b);
    return ((x^x>>>16)>>>0)/4294967296;
  };
}
const styles=[
  ['The Wardens','Shield line','shielder'],
  ['The Vanguard','Heavy front','viking'],
  ['The Order','Hold & heal','medic'],
  ['The Watch','Crossfire','crossbow'],
  ['Wild Hunt','Fast flank',null]
];
function starts(seed,profile){
  const rand=dice(seed^0x30b72d10);
  const known=new Set(profile.known);
  const [line,flank,shots,help]=C.roles.map(ids=>ids.filter(id=>known.has(id)));
  const pick=pool=>pool[Math.floor(rand()*pool.length)];
  const anchor=line.filter(id=>['knight','shielder','viking'].includes(id));
  const fresh=(profile.fresh||[]).filter(id=>C.roles.some(group=>group.includes(id))).slice(-3);
  const menu=styles.filter(([,,id])=>id?known.has(id):flank.length);
  const options=[];
  const size=profile.battles>=5?3:2;
  while(options.length<size && menu.length){
    const index=Math.floor(rand()*menu.length);
    const [name,style,fixed]=menu.splice(index,1)[0];
    let best,high=-Infinity;
    for(let draw=0;draw<28;draw++){
      const front=[],rear=[];
      function add(set,pool){
        const choices=pool.filter(id=>!set.includes(id));
        if(choices.length)set.push(pick(choices));
      }
      // Two fighting ranks, a flexible wing and two backliners. A small,
      // familiar core remains available even with a very large collection.
      if(fixed) (line.includes(fixed)?front:rear).push(fixed);
      add(front,front.length||line.length<=4?line:anchor);
      if(front.length<2)add(front,line);
      add(front,!fixed?flank:[...line,...flank]);
      add(rear,rear.length?shots:[...shots,...help]);
      if(rear.length<2)add(rear,rear.some(id=>shots.includes(id))?[...shots,...help]:shots);
      if(front.length!==3 || rear.length!==2)continue;
      const ids=front.concat(rear);
      const overlap=options.map(o=>o.crew.filter(p=>ids.includes(p.id)).length);
      if(overlap.includes(5))continue;
      const cost=ids.reduce((n,id)=>n+FO.units[id].cost,0);
      const novelty=fresh.reduce((n,id,i)=>n+(ids.includes(id)&&!options.some(o=>o.crew.some(p=>p.id===id))?i+1:0),0);
      // Keep the opening near the strength of the original formations,
      // without repeatedly selecting the one closest to an exact cost.
      const outlier=Math.max(0,Math.abs(cost-192)-31);
      const score=rand()*24+novelty*15-overlap.reduce((n,v)=>n+v*v*4,0)-outlier*.45;
      if(score>high){
        high=score;
        best=C.formation(ids);
      }
    }
    if(best)options.push({name,style,crew:best});
  }
  return options;
}
function options(s,ups,field){
  const p=s.discovery,known=new Set(p.known),fresh=p.fresh||[];
  const rand=dice(s.seed^Math.imul(s.field,0x6adae727));
  const prior=p.offers||[],history=s.history||[],crew=s.crew;
  const rear=id=>!!FO.units[id].attack.range;
  const team=crew.filter(u=>u.steps);
  const last=crew[s.pick-1],back=crew.filter(u=>rear(u.id)).length;
  const owned=new Set(crew.map(u=>u.id));
  const opening=(id,other)=>FO.marchOpenings?.links(id,other).length||FO.marchOpenings?.links(other,id).length;
  const recency=(a,id)=>a.lastIndexOf(id)<0?0:Math.max(0,1-(a.length-1-a.lastIndexOf(id))/9);
  const hires=[];
  if(crew.length<200)C.roles.forEach((group,role)=>{
    for(const id of (s.field>=4?group.concat(C.heavy[role]):group)){
      if(!known.has(id) || !FO.treeChildren(id).length)continue;
      const pos=C.place(crew,id);
      if(!pos)continue;
      const untried=fresh.includes(id)&&!prior.includes(id)&&!history.includes(id)&&!owned.has(id);
      const gap=rear(id)?2*crew.length-5*back:5*back-2*crew.length;
      const score=rand()*32+Math.min(12,Math.max(-12,gap*2))
        +(untried?90+fresh.lastIndexOf(id):0) - (owned.has(id)?12:0)
        -recency(prior,id)*41-recency(history,id)*31;
      // An old recruit with a remembered path brings continuity to a new crew.
      const practiced=FO.treeChildren(id).some(child=>known.has(child));
      hires.push({card:{id,role,...pos,steps:0},score:score+(practiced?10:0),untried});
    }
  });
  const upgrades=ups.map(card=>{
    const {id,steps,uid}=card;
    let value=0;
    // A follow-up needs a different, trained partner. Prefer a real
    // opening or an assister reaching the same promotion level.
    for(const u of team)if(u.uid!==uid){
      const partner=opening(id,u.id);
      const helper=rear(id)!==rear(u.id) && u.steps>=steps;
      if(partner||helper)value=Math.max(value,(partner?38:15)+(u===last?12:0));
    }
    const score=rand()*36+value+(last?.uid===uid?21:0)-recency(prior,id)*30;
    if(!FO.marchBuilds?.offer)return {card,score};
    const fit=FO.marchBuilds.offer(team,card);
    return {card,score:score*.65+fit-recency(prior,id)*15,fit};
  });
  let hand=[];
  const best=(pool,adjust=()=>0)=>{
    let winner,high=-Infinity;
    for(const {card,score} of pool){
      if(hand.some(o=>o.id===card.id))continue;
      const v=score+adjust(card);
      if(v>high){high=v;winner=card;}
    }
    if(winner)hand.push(winner);
  };
  // Introduce forms on quieter fields. Keep the familiar branches in
  // rotation while a recruit or an enemy is making its first appearance.
  const land=field || FO.marchFields.route(s.field,s.seed,p);
  const guest=land.foes?.some(a=>!known.has(a.id));
  const arrival=hires.some(o=>o.untried);
  const ahead=FO.discovery.paceLead(p);
  const chance=Math.max(.14,Math.min(.94,.79-ahead*.08));
  const explore=!guest && !arrival && rand()<chance;
  const familiar=upgrades.filter(o=>known.has(o.card.id));
  const training=familiar.filter(o=>!prior.slice(-3).includes(o.card.id));
  if(!training.length && !last?.steps && !explore)training.push(...familiar);
  // If all promotions are new, a hire-only rest can follow a promotion.
  // Never stack two of those rests. Always keep a way to start training.
  const develop=FO.marchBuilds?.offer && !guest && upgrades.some(o=>o.fit&&!known.has(o.card.id))
    && (p.dry>=1 || (FO.marchSpecialize && !arrival && p.dry===0)) && ahead<=1;
  if(explore || develop || (!training.length && (!last?.steps || hires.length<3))){
    const unseen=upgrades.filter(o=>!known.has(o.card.id));
    if(unseen.length){
      const next=unseen.reduce((a,b)=>a.score>=b.score?a:b);
      training.push(next);
    }
  }
  // An Archer can train into a Crossbowman or recruit one outright.
  // Avoid spending both cards on that one silhouette.
  best(hires,o=>training.length && training.every(t=>t.card.id===o.id)?-Infinity:0);
  const T=FO.marchTradeoffs;
  // Keep the hire. With a training hand already due, both promotion
  // slots can compete. Only a quiet draft with an unseen promotion
  // already scheduled may show an unfamiliar alternative.
  let fork;
  if(T?.choices && p.battles>=3 && hand.length===1 && training.length){
    const discover=!guest && training.some(o=>!known.has(o.card.id));
    fork=T.fork(team,upgrades.filter(o=>o.card.id!==hand[0].id &&
      !prior.slice(-3).includes(o.card.id) &&
      (discover || known.has(o.card.id))));
  }
  if(fork)hand.push(...fork);
  else best(training);
  // The third slot can continue a branch or add a different role.
  // A fully promoted company still gets a complete hand of hires.
  const size=p.battles>=3?3:2;
  while(hand.length<size){
    const n=hand.length;
    const a=hand.find(o=>o.uid);
    // Show real forks on one fighter without adding another card or
    // forcing a second discovery. Only use the existing training pool.
    const S=FO.marchSpecialize;
    if(S && a && n===2){
      // A quiet draft can compare two futures in the same slot. As
      // always, only the one form actually chosen enters the journal.
      const source=S.role(a.id);
      const choices=upgrades.filter(o=>o.card.id!==a.id && S.role(o.card.id) &&
        (known.has(o.card.id) || (!guest && !known.has(a.id))));
      const sibling=choices.filter(o=>a.steps===1 && a.uid===o.card.uid && S.role(o.card.id).k!==source?.k);
      const next=choices.filter(o=>o.card.steps===2 && o.fit>0);
      const start=choices.filter(o=>o.card.steps===1 && o.fit>0);
      if(sibling.length && rand()<.68)best(sibling);
      else if(a.steps===1 && next.length)best(next);
      else if(a.steps>1 && start.length)best(start);
      if(hand.length>n)break;
    }
    const alternative=()=>best(training,o=>o.uid===a?.uid?-25:o.uid===last?.uid?24:0);
    const recruit=()=>best(hires,o=>hand.some(q=>q.role===o.role)?-15:0);
    const develop=rand()<.68;
    (develop?alternative:recruit)();
    if(hand.length===n)(develop?recruit:alternative)();
    if(hand.length===n)best(upgrades);
    if(hand.length===n)break;
  }
  if(FO.marchAnswers)hand=FO.marchAnswers.deal(crew,hand,land,s.field,hires,upgrades.filter(o=>known.has(o.card.id)),o=>FO.marchBuilds.links(crew,o).length>0);
  for(let i=hand.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1));
    [hand[i],hand[j]]=[hand[j],hand[i]];
  }
  return hand;
}
FO.discoveryCompany={starts,options,recruits};
})(window.FO);
