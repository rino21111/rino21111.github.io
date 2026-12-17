// A sandbox backdrop borrows the landscape painting only. Loading an
// encounter would also place armies, obstacles, props and orders.
(function (FO) {
'use strict';
if (!FO.flags.biomes) return;
const fine=FO.fine;
const scenes={
  meadow:3, forest:'hillfort', autumn:0, marsh:1,
  moor:'ambush', tundra:2, taiga:'ice', steppe:'river',
  desert:'wormsign', volcanic:5, blight:'fen', night:4
};
const list=[...FO.mapgen.BIOMES,{id:'night',name:'Moonlit wood'}]
  // Keep the same slot in css/biomes.webp when some fields are disabled.
  .map(({id,name},thumb)=>({id,name,thumb}))
  .filter(b=>typeof scenes[b.id]==='number' || fine.atlas && scenes[b.id]);

function art(id) {
  const key=scenes[id];
  if (typeof key==='number') return {scene:key};
  // Some encounters disguise walls as cliffs. Keep hand-painted walls legible.
  const {scene,atlas}=fine.atlas.setting(key);
  return {scene,atlas};
}
function selected() {
  const g=FO.world.ground;
  return g ? g.biome : 'meadow';
}
function set(id,keepMap=true) {
  const w=FO.world;
  const original=keepMap && w.ground?.info ? w.ground.original || w.ground : null;
  // Snapshots share their ground by reference. Never edit a prior choice.
  if (!id) w.ground=original;
  else if (id==='meadow' && !original) w.ground=null;
  else {
    w.ground={...art(id),biome:id,main:id};
    if (original) Object.assign(w.ground,{original,info:original.info});
  }
  w.touchTiles();
}
fine.biomes={list,selected,set};
})(window.FO);
