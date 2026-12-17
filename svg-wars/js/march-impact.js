// A single field's contribution from the selected company member.
// Track the spawned fighter by identity, even after it falls.
(function (FO) {
'use strict';
let pick;
function start(u) {
  pick = FO.flags.marchPicks && u ? {u, order:u.def.marchOrder, pulls:0, blocks:0, heals:0, rallied:new Set(), shielded:new Set(), states:{}} : null;
}
function clear() { pick = null; }
const count = (n, word) => n+' '+word+(n===1?'':'s');
function finish() {
  const p = pick;
  clear();
  if (!p) return '';
  const {u,states} = p, has = id => u.def.traits.some(t=>t.id===id);
  const pieces = [];
  if (p.order) {
    const n=u.marchCount||0;
    const effect={rush:'stopped',volley:n===1?'shot covered':'shots covered',swarm:'swept',flight:'snared',magic:'interrupted',heavy:'pierced'};
    pieces.push(n ? n+' '+effect[p.order.id] : p.order.label+' unused');
  }
  if (has('kw-hook')) pieces.push(count(p.pulls,'pull'));
  else if (has('shield')) pieces.push(count(p.blocks,'block'));
  else if (u.def.attack.type==='heal') pieces.push(count(p.heals,'heal'));
  else if (p.heals) pieces.push(p.heals+' revived');
  else if (has('standard')) {
    pieces.push(p.rallied.size+' rallied');
    if (states.oath) pieces.push(count(states.oath,'save'));
    else if (states.terror) pieces.push(count(states.terror,'panic'));
    else if (states.surge) pieces.push(count(states.surge,'surge'));
  } else if (p.shielded.size) pieces.push(p.shielded.size+' shielded');
  else {
    for (const [id,label] of Object.entries({pinned:'pin',named:'mark',fear:'panic',frozen:'freeze',stun:'stun',burn:'burn'})) {
      if (id==='stun' && u.marchCount) continue;
      if (states[id]) { pieces.push(count(states[id],label)); break; }
    }
  }
  // The stats ledger includes delayed damage and caps hits at remaining HP.
  const damage = Math.round(u.real||0);
  if (damage || !pieces.length) pieces.push(damage+' damage');
  if (u.kills && pieces.length<2) pieces.push(count(u.kills,'KO'));
  return pieces.slice(0,2).join(' · ');
}
FO.marchImpact = { start, finish, clear };
if (!FO.flags.marchPicks) return;

FO.on('land', (target,flight)=>{
  if (pick && flight.by===pick.u && target.side!==pick.u.side) pick.pulls++;
});
FO.on('shield-block', u=>{ if (pick && u===pick.u) pick.blocks++; });
// Medics emit once per successful cast. Valkyries emit on an actual revival.
FO.on('heal', u=>{ if (pick && u===pick.u) pick.heals++; });
FO.on('status-applied', (target,id,src)=>{
  if (!pick || src!==pick.u || target===src || target.hp<=0) return;
  if (id==='standard' || id==='rallied' || id==='rallied2') pick.rallied.add(target);
  if (id==='shielded') pick.shielded.add(target);
  pick.states[id] = (pick.states[id]||0)+1;
});
})(window.FO);
