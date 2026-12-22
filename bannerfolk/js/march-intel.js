// Scout the same seeded field that the March deploys, even while drafting
// the first company. The final route marker stays a normal scout button.
(function (FO) {
'use strict';
if (!FO.flags.marchBanners) return;
const captains = {
  'The Gorer':'mino_gorer', 'The Blood Count':'vamp_count', 'Ivory Pass':'rhino',
  'The Stone King':'golem_quake', 'The Stomper':'ogre_stomper', 'The Black Tide':'slime_mother',
  'The Mammoth':'rhino_mammoth', 'The Golden Lion':'lion_nemean', 'The Hydra':'hydra',
  'The Brazen Bull':'mino_brazen', 'The Last Herd':'rhino_mammoth', 'The Dragon':'dragon',
  'The Ice Queen':'valk_queen', 'Nine Heads':'hydra_fire'
};
const descriptions = {
  mino_gorer:'A charge throws the first fighter back onto their allies.',
  vamp_count:'The Count heals on hit and turns kills into bats.',
  rhino:'A long run gives the rhino a crushing first hit.',
  golem_quake:'Quake’s blows knock nearby fighters down.',
  ogre_stomper:'The Stomper knocks nearby enemies down every 5 seconds.',
  slime_mother:'The mother spawns slimes and splits in three on death.',
  rhino_mammoth:'Tusks fling the front fighter back into the line.',
  lion_nemean:'The Nemean lion takes 70% less damage from shots.',
  hydra:'Severed heads grow back unless seared by fire.',
  mino_brazen:'The bull burns its attackers on contact.',
  dragon:'The dragon flies over the line and leaves burning ground.',
  valk_queen:'The queen revives allies with extra health and damage.',
  hydra_fire:'Fire cannot stop this hydra from regrowing heads.'
};
const has=(d,trait)=>d.traits.some(t=>t.id===trait);
function threat(d) {
  if (has(d,'charge') || has(d,'lance')) return 'Charge';
  if (has(d,'lunge') && has(d,'pack') && d.role==='skirmisher') return 'Flankers';
  if (has(d,'lunge')) return 'Pounce';
  if (has(d,'heads')) return 'Regrowth';
  if (has(d,'raiseFallen') || has(d,'raiseDead')) return 'Revival';
  if (has(d,'lifesteal')) return 'Lifesteal';
  if (has(d,'split')) return 'Splitting';
  if (has(d,'curse')) return 'Curse';
  if (has(d,'kw-glue')) return 'Glue';
  if (has(d,'kw-quake') || d.id==='ogre_stomper') return 'Knockdown';
  if (d.element==='cold') return 'Frost';
  if (d.attack.type==='shout') return 'Fear';
  if (d.flying) return 'Flyers';
  if (d.element==='fire' || d.attack.el==='fire') return 'Fire';
  return FO.marchStrategy.tactics[FO.marchStrategy.role(d)].target;
}
function report(land) {
  const troops=land.foes.map(p=>FO.units[p.id]);
  // A veteran escort can be worth more than its boss. Keep the face
  // consistent, with a fallback when a tree is disabled.
  const chief=land.boss && (troops.find(d=>d.id===(land.bossId||captains[land.name]))
    || troops.reduce((a,b)=>a.cost>=b.cost?a:b));
  const groups=new Map();
  for (const d of troops) {
    const label=threat(d);
    if (!groups.has(label)) groups.set(label,{label,count:0,weight:0});
    const g=groups.get(label);
    g.weight+=Math.max(18,d.cost); g.count++;
  }
  const ranked=[...groups.values()].sort((a,b)=>b.weight-a.weight);
  if (chief) {
    const first=groups.get(threat(chief));
    ranked.splice(ranked.indexOf(first),1);
    ranked.unshift(first);
  }
  const top=ranked.slice(0,2);
  return {troops,chief,top};
}
function summary(land) {
  return report(land).top.map(g=>g.label+' ×'+g.count).join(' · ');
}
function detail(land) {
  const {troops,chief}=report(land);
  const notes=[];
  if (chief && descriptions[chief.id]) notes.push(descriptions[chief.id]);
  if (troops.some(d=>has(d,'roar') && d.immune.includes('fear'))) {
    notes.push(troops.some(d=>d.id==='cub_lioness') ?
      'Lions ignore fear. Scatter the lionesses to break their pack bonus.' : 'Lions ignore fear.');
  } else if (chief && chief.immune.includes('fear')) {
    notes.push(chief.name+' is immune to fear.');
  } else if (!chief && troops.some(d=>d.id==='rhino')) notes.push(descriptions.rhino);
  return notes.join(' ');
}
let root, route;
function init(march) {
  root=march;
  route=root.querySelector('#marchRoute');
  // A focused scout control should respond to Space without starting
  // a battle or raising a banner underneath it.
  route.addEventListener('keydown',e=>{
    if (e.key===' ' && e.target.matches('button:focus-visible')) e.stopPropagation();
  });
}
function update(s) {
  const button=route.querySelector('button.boss');
  root.classList.toggle('march-preview',!!button);
  if (!button) return;
  const n=Number(button.dataset.field);
  const boss=FO.marchFields.route(n,s.seed,s.discovery);
  const {chief,top}=report(boss);
  button.id='marchBoss';
  const badge=document.createElement('em');
  badge.textContent=n;
  const info=document.createElement('div'), name=document.createElement('b'), hints=document.createElement('small');
  name.textContent=boss.name;
  // The boss's own trick, then the group its answer has to meet.
  const A=FO.marchAnswers;
  hints.textContent=(A?[...new Set([threat(chief),A.mark(boss).label])]:top.map(g=>g.label)).join(' · ');
  info.append(name,hints);
  button.replaceChildren(badge,FO.tokenImg(chief,0),info);
  button.title='Scout field '+n+' · Boss · '+boss.name+' · '+hints.textContent;
  button.setAttribute('aria-label',button.title);
}
FO.marchIntel={init,update,summary,detail,threat};
})(window.FO);
