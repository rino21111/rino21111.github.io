// A banner is part of the Sandbox unit ID. Snapshots, undo and replays
// can use the ordinary unit path without serialising the ability's clock.
(function (FO) {
'use strict';
if (!FO.flags.banners || !FO.banners) return;
const bearer = FO.units.bearer;

// The old evolutions remain playable in the War drum drawer. variantOf
// only controls grouping in the Sandbox. Preserve the original Run tree.
if (FO.units.bearer_drummer) {
  for (const u of FO.unitList) if (u.variantOf === bearer.id)
    u.variantOf = u.id === 'bearer_drummer' ? undefined : 'bearer_drummer';
}

for (const flag of FO.banners.list) {
  // Old maps refer to 'bearer' directly. Give that slot the Oak standard.
  const first = flag.id === 'oak', name = flag.name + ' Bearer';
  const desc = flag.passive + ' ' + flag.active;
  FO.defineUnit({
    ...bearer, id:first ? bearer.id : 'bearer_' + flag.id,
    variantOf:first ? undefined : bearer.id, tree:first ? bearer.tree : undefined,
    name, plural:name + 's', bannerId:flag.id, cost:flag.cost, speed:78,
    desc, rule:desc, descRework:undefined, desc0:undefined,
    // Only the shared banner simulation supplies buffs. Never inherit
    // the old attack aura, panic hooks or keyword badges on top of them.
    traits:[], kw:{writes:[], reads:[], weak:[], stops:[]}
  });
}
})(window.FO);
