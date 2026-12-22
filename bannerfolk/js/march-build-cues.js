// The March · company responses. Only resolved actions leave a mark.
// Keep the space between allies clear, even on a long return shot.
(function (FO) {
'use strict';
if(!FO.marchBuilds)return;
const fx=FO.fine?.vfx;
if(!fx)return;
const {max,min,round,hypot,sin,PI}=Math, w=FO.world;
const {steel,gold,blood,grace}=fx.palette;
const colors={wall:steel,down:gold,bleed:blood,heal:grace};
const marks={
  wall:fx.tile('3322233/2112111/2102101/2112111/.21211./..211../...0...',steel),
  down:fx.tile('33...33/122.221/.12221./..121../...0...',gold),
  bleed:fx.tile('..3..3/.23.23/.21.21/21.21./1..1..',blood),
  heal:fx.tile('..22../..33../223322/113311/..32../..10..',grace)
};
const active=[];
const clear=()=>{active.length=0;};
FO.on('start',clear);
FO.on('reset',clear);
function point(u){return {x:u.x,y:u.y-(u.z||0),r:u.def.r};}
FO.on('march-build',(u,v,t,k)=>{
  if(!marks[k])return;
  const at=w.time;
  // A cluster of simultaneous hits reads as a single gesture.
  if(active.some(m=>m.k===k && at-m.at<.12 && hypot(t.x-m.t.x,t.y-m.t.y)<34))return;
  if(active.length===8)active.shift();
  const veteran=FO.marchSpecialize && u.assist.rank>=2 && v.assist.rank>=2;
  active.push({u:point(u),v:point(v),t:point(t),at,k,veteran});
});
function draw(g,z,reduced){
  if(!active.length)return;
  g.save();
  g.imageSmoothingEnabled=false;
  // Snap the tile grid to screen pixels, including at wide desktop zoom.
  g.scale(1/z,1/z);
  const s=max(2,round(1.35*z)), alpha=g.globalAlpha;
  for(let i=active.length-1;i>=0;i--){
    const {u,v,t,at,k,veteran}=active[i],age=w.time-at;
    const life=k==='heal'?.55:.42;
    if(age<0 || age>=life){active.splice(i,1);continue;}
    const p=age/life, ease=1-(1-p)**2, ink=colors[k];
    const x=t.x*z,y=(t.y-.35*t.r)*z,foot=(t.y+.64*t.r)*z;
    const a=v.x*z,b=(v.y-.5*v.r)*z,len=max(1,hypot(x-a,y-b));
    const dx=(x-a)/len,dy=(y-b)/len,face=dx<0?-1:1;
    const radius=max(s*4,t.r*z);
    function dot(X,Y,c,width=1,height=1){
      g.fillStyle=ink[c];
      g.fillRect(round(X-s*width/2),round(Y-s*height/2),width*s,height*s);
    }
    // The opening layer already marks a wounded or stunned foe. Echo
    // that signal on the ally who set up the response, clear of the hit.
    const tile=marks[k]();
    const lift=reduced?0:(k==='heal'?5:1.5)*s*ease;
    const top=(u.y-1.65*u.r)*z-lift;
    g.globalAlpha=alpha*min(1,(1-p)*2.2);
    g.drawImage(tile,round(u.x*z-s*tile.width/2),round(top-s*tile.height),s*tile.width,s*tile.height);

    // A glint at the actual responder's weapon echoes the colour on impact.
    if(reduced || p<.55){
      const d=min(len*.35,v.r*z*.92),xx=a+dx*d,yy=b+dy*d;
      dot(xx,yy,2,3);dot(xx,yy,2,1,3);dot(xx,yy,3);
    }
    // A real veteran response leaves a second mark on the affected
    // fighter. Anchor it to the contact, leaving silhouettes readable.
    if(veteran){
      const q=reduced?.65:ease;
      const across=radius*(.75+q*.45),h=y-radius*.9;
      if(k==='wall'){
        // Two steel stakes driven into the ground beside the target.
        for(const side of [-1,1])for(let j=0;j<6;j++){
          dot(x+side*(across+.5*j*s),foot-s*(j+3*(1-q)),j<2?1:3,1,2);
        }
      }else if(k==='down'){
        for(let j=0;j<3;j++){
          const angle=j*2*PI/3+q*3.8;
          const px=x+Math.cos(angle)*across,py=h-3*s+sin(angle)*s*2;
          dot(px,py,2,3);dot(px,py,2,1,3);dot(px,py,3);
        }
      }else if(k==='bleed'){
        // A red fleck returns to the hunter, then a green cross.
        dot(x+(a-x)*q,y+(b-y)*q-4*s*sin(q*PI),2,2,2);
        if(q>.55){
          const yy=b-v.r*z-q*3*s;
          g.fillStyle=grace[2];
          g.fillRect(round(a-2.5*s),round(yy-s*.5),5*s,s);
          g.fillRect(round(a-s*.5),round(yy-2.5*s),s,5*s);
        }
      }else{
        // A curved rim closes over a shielded ally.
        for(let j=-6;j<=6;j++){
          const xx=x+across*j/6,yy=h+s*round(j*j/10)-s*q;
          dot(xx,yy,1,2,2);dot(xx,yy-s,Math.abs(j)<3?3:2,2);
        }
      }
    }
    if(reduced)continue;
    if(k==='wall'){
      // A sharp, vanishing shaft continues through the attacker.
      const head=radius*(.24+2*ease);
      for(let j=0;j<15;j++){
        const q=head-j*s;
        if(q < -len)break;
        dot(x+dx*q,y+dy*q+s,0);
        dot(x+dx*q,y+dy*q,j<4?3:j<10?2:1,j<4?2:1);
      }
      for(const side of [-1,1]){
        const q=head-2*s;
        dot(x+dx*q+side*dy*s,y+dy*q-side*dx*s,2);
      }
    }else if(k==='bleed'){
      // Two short claw strokes rake the near shoulder, then peel away.
      const cut=min(1,age/.13);
      for(const offset of [-1,2])for(let j=0;j<8;j++){
        if(j>8*cut || j<12*p-5)continue;
        const q=(j-4)*s;
        const xx=x+face*(q*.65+offset*s-radius*.55+ease*radius*.45);
        dot(xx,y+q,1,1,2);
        dot(xx,y+q-s,j>8*cut-3?3:2);
      }
    }else{
      // Ground shock kicks out clods. Recovery sends a low ripple and
      // floats a pair of small lights up beside the restored fighter.
      const heal=k==='heal', span=radius*.56+ease*(heal?38:31)*z;
      for(const side of [-1,1]){
        for(let j=0;j<7;j++){
          const q=j-3,xx=x+side*(span-round(q*q/4)*s);
          const yy=foot+q*s;
          dot(xx,yy+s,heal?1:0);
          dot(xx,yy,j===3?3:2);
        }
        for(let j=0;j<2;j++){
          const rise=heal?ease*radius*1.6:sin(p*PI)*(j?6:3)*s;
          const xx=x+side*span*(j?.68:.93),yy=foot-rise-(j?2:0)*s;
          dot(xx,yy,j?2:3,heal?1:2);
        }
      }
    }
  }
  g.restore();
}
FO.buildCues={draw};
})(window.FO);
