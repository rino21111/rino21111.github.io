// The road in the rough journey: the title scene's picture (js/home-scene.js),
// with two more lands, your band on the ridge and Vale ahead, nearer every time.
(function (FO) {
'use strict';
const D=FO.draft, P=FO.homeScene, v=FO.view, {round:q,max}=Math, list=s=>s.split(' ').map(c=>'#'+c);
// The title has four lands. The last two stretches are darker than any of them.
const night={name:'night',drift:'fireflies',night:true,
  sky:list('05081a 080d24 0c1530 11203f 172c4e 1f3a5d 2a4a6b 385b78 4a6d84 60808f 7b959b 9dada8'),
  sun:list('fdfff6 e8f0ea c4d4d6'),cloud:list('0f1c36 182c4a 27445f 41637a 6d8c98'),
  rock:list('0f1c38 172a4a 26435f 47697f 8aa7b0'),haze:'#4f7284',far:'#1b3550',host:'#0c1830',edge:'#9cc8e8',
  home:list('0d1a30 142a40 214454'),homeEdge:'#7fb0c0',tree:list('0a1428 10243a 1c3d4e 4d7f86'),
  turf:list('a9d4d0 5c97a0 3a7286 2a586f 204659 183647 112837 0c1d2b 081420 060e18'),flower:list('d6f2ff 9fd4f0 e8e0ff')};
const ash={name:'ash',drift:'motes',
  sky:list('120a18 1d0e20 2c1228 401830 5a2036 782b38 983a38 b84f38 d46c3e e88f4c f4b264 ffd48a'),
  sun:list('fff2c8 ffd894 ffb45e'),cloud:list('2a1226 4a1c30 742c36 a8463a dc7a48'),
  rock:list('24121f 3a1a28 5c2830 8f4438 d07a4a'),haze:'#a44c3a',far:'#4a2030',host:'#1c0f1e',edge:'#ff8a4c',
  home:list('22131f 351c28 53302f'),homeEdge:'#c8734a',tree:list('1a0f18 2c1822 4c2628 a04c34'),
  turf:list('d08a58 96563f 6e3c38 512c32 3e232c 2e1b26 22151f 190f18 120b13 0c080f'),flower:list('ff8a4a ffb35c ff6a3a')};
const looks={4:night,5:ash};
// Any pose drawn k times as large, corners and all.
const grown=new WeakMap();
D.near=(pose,k=2)=>{
  let by=grown.get(pose.cv); if (!by) grown.set(pose.cv,by={});
  if (!by[k]) { const cv=document.createElement('canvas'); cv.width=q(pose.w*k); cv.height=q(pose.h*k); const c=cv.getContext('2d'); c.imageSmoothingEnabled=false; c.drawImage(pose.cv,0,0,pose.w,pose.h,0,0,cv.width,cv.height); by[k]=cv; }
  return {cv:by[k],left:pose.left*k,top:pose.top*k,w:by[k].width,h:by[k].height};
};
// Who Vale has raised, standing before him in a violet light.
const scrap=document.createElement('canvas').getContext('2d');
D.host=(c,t,show,hill,at,land,frame)=>{
  const l=show.host||[], step=Math.min(15,(show.boss?46:60)/Math.max(1,l.length-1||1));
  l.forEach((id,i)=>{
    const d=FO.units[id]; if (!d) return;
    const p=frame(d,Math.floor(t*6)*4+i*7), x=q(at-(show.boss?34:24)+i*step-(l.length-1)*step*.25), y=hill(x)+4+(i%2)*2;
    scrap.canvas.width=p.w; scrap.canvas.height=p.h; scrap.save(); scrap.translate(p.w,0); scrap.scale(-1,1); scrap.drawImage(p.cv,0,0,p.w,p.h); scrap.restore();
    scrap.globalCompositeOperation='source-atop'; scrap.fillStyle='#4a2a8ca8'; scrap.fillRect(0,0,p.w,p.h); scrap.globalCompositeOperation='source-over';
    c.globalAlpha=.28; c.fillStyle='#a878ff'; c.fillRect(x-6,y,12,2); c.globalAlpha=1;
    c.drawImage(scrap.canvas,x-p.left-p.w,y+p.top-(d.flying?5:0));
  });
};
let show, panel;
function fit(again) {
  P.layout({vw:v.vw,vh:v.vh,nav:panel.offsetHeight+22,button:0,best:false});
  P.set(show,{x:0,y:0,w:0,h:0});
  const now=performance.now()/1000;
  if (again) P.arrived(now); else P.begin(now);
}
// land, crew (hero first), boss, near, host. The panel lies over the grass.
function open(box,next,body) {
  FO.draftStage.close(); document.body.classList.add('march-open','drafting');
  show={banner:null,bare:true,...next,look:looks[next.land]}; panel=body;
  box.replaceChildren(P.canvas,body); fit(false);
  D.frame=()=>P.frame(performance.now()/1000);
}
FO.journeyRoad={open,fit:()=>fit(true),fade:()=>P.fade()};
})(window.FO);
