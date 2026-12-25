// The cloth the patches are sewn on: a hanging banner on a pole, painted once in
// the game's own pixels. The patches lie over it (banner.css).
(function (FO) {
'use strict';
const wide=cols=>cols>2?136:100;
const H=112, dark='#451d3a', field=['#692239','#7f2539','#91253a','#a42a3c'], gold=['#8e5040','#bf762d','#f9c55d','#fff6cb'], wood=['#5c302a','#96472f','#f2bf73'];
// cols: how many patches lie side by side.
function paint(cols=2) {
  const W=wide(cols);
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; cv.className='b-cloth'; const c=cv.getContext('2d');
  const box=(x,y,w,h,ink)=>{ c.fillStyle=ink; c.fillRect(x,y,w,h); };
  // The pole, its ends and the cords.
  box(2,5,W-4,1,wood[0]); box(2,6,W-4,3,wood[1]); box(2,6,W-4,1,wood[2]); box(2,9,W-4,1,wood[0]);
  for (const x of [0,W-5]) { box(x,4,5,7,gold[1]); box(x+1,3,3,9,gold[1]); box(x+1,5,2,3,gold[3]); box(x,10,5,1,gold[0]); }
  const L=9, R=W-9, top=9, foot=x=>{ const k=Math.abs((x-W/2)/(W/2-9)); return H-15+Math.round(12*k)-(x%2?0:1); };
  for (let x=L;x<R;x++) {
    // Long folds, a little darker at the sides.
    const f=Math.sin(x*.36)*.5+Math.sin(x*.13+1)*.6, k=Math.max(0,Math.min(3,Math.round(1.5+f))), end=foot(x);
    box(x,top,1,end-top,field[k]);
    if (x===L||x===R-1) box(x,top,1,end-top,dark);
    box(x,end-4,1,1,gold[0]); box(x,end-3,1,2,gold[2]); box(x,end-1,1,1,x%3?gold[1]:gold[2]);
  }
  for (let x=L+3;x<R-2;x+=9) { box(x,top-2,4,4,dark); box(x+1,top-2,2,4,field[3]); }
  // A thin gold line inside the edge.
  c.globalAlpha=.8; box(L+3,top+4,1,H-34,gold[1]); box(R-4,top+4,1,H-34,gold[1]); box(L+3,top+4,R-L-6,1,gold[1]); c.globalAlpha=1;
  return cv;
}
FO.cloth={paint,wide,H};
})(window.FO);
