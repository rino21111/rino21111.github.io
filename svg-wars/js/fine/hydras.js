// Serpents grow extra heads during a fight. New necks fan out in two ranks,
// leaving a lane over the front foot for the last (biting) head.
;(function(F){
'use strict'
if(!F?.redraw)return
const painted=window.FO.flags.painted
const {round:q,sin,cos,min,max,abs}=Math
// Adult stance, jaw centerlines, neck radii, head count limit and skin ramps.
const kinds={
  hydraling:{feet:8,back:10,neck:3,max:4,col:'ABCDlF',heads:[[-10,-35],[11,-27]]},
  hydra:{feet:16,back:19,neck:6,max:9,col:'ABCDlF',heads:[[-28,-52],[-4,-72],[28,-48]]},
  hydra_venom:{feet:15,back:16,neck:5,max:6,col:'2zpvDl',heads:[[-30,-36],[5,-63],[29,-32]]},
  hydra_fire:{feet:18,back:22,neck:6,max:9,col:'GHIIJg',heads:[[-39,-54],[-21,-74],[20,-69],[30,-39]]},
  hydra_great:{feet:21,back:25,neck:7,max:12,col:'Adbtcw',heads:[[-48,-47],[-28,-72],[0,-85],[33,-73],[43,-41]]},
  hydra_undying:{feet:24,back:26,neck:8,max:12,col:'kdfscw',heads:[[-48,-64],[-20,-87],[4,-58],[19,-94],[49,-55]]}
}
function draw(p,s,m,id){
  const {line:L,stamp:S,oval:O,poly:P}=p
  const {feet:f,back:b,neck:n,heads,col,max:limit}=kinds[id]
  const [deep,shade,mid,lit,ridge,eye]=col
  const {step,lift,other,wind:w,hurt:h,returning:r}=m
  const t=s.time*3,jet=s.breath||0,a=max(jet,m.strike),j=s.backhit?-h:h
  const count=min(limit,s.unit?.ts?.heads||heads.length)
  const small=id==='hydraling',venom=id==='hydra_venom',fire=id==='hydra_fire'
  const king=id==='hydra_undying',great=id==='hydra_great'
  const x=q(2*step+3*a-2*w-3*j),bob=-b+q(2*h+2*w-abs(2*step)-m.breath)
  const y=painted?min(-n-9,bob):bob
  // A tapered tail loops behind the haunches.
  let px=x-f,py=y+3
  for(let i=1;i<=9;i++){
    const u=x-f-i*(small?2:great||king?4:3),sway=q(y+3+i*.6+sin(t-i*.45)*i*.48+i*(.65*a-.7*w-1.5*(i/9)**3))
    const z=max(1,q((n+1)*(1-i/10))),v=painted?min(-z-2,sway):sway
    L(px-z,py-z,u-z,v-z,painted?shade:deep,2*z+1)
    L(px-z,py-z,u-z,v-z,mid,max(1,2*z-1))
    if(painted)L(px-z+1,py-z,u-z+1,v-z,lit,max(1,z-1))
    L(px,py-z,u,v-z,lit)
    px=u;py=v
  }
  if(venom)S(px-5,py-4,'...l/..lDD/.lDDDC/lDDCCB/.CBBB')
  // Each row of the fan has a different posture. Heads crest in sequence.
  const jaws=[]
  for(let i=0;i<count;i++){
    const lead=i===count-1,tier=count>heads.length,back=tier&&(count-i)%2===0
    const phase=t+1.52*i,delay=lead?0:.04*(1+(s.alt?count-i:i)%4)
    const arc=max(0,1-abs((s.swing||0)-.45-delay)/.24)
    const stab=lead?a:arc*arc*(3-2*arc)
    let hx,hy
    if(!tier){
      const index=lead?heads.length-1:i
      ;[hx,hy]=heads[index]
    }else{
      const range=small?18:min(62,16+count*4)
      const width=back?Math.floor(count/2):Math.ceil(count/2)
      const u=width===1?0:2*Math.floor(i/2)/(width-1)-1
      hx=u*range+(back?-6:3)
      hy=-(small?(back?41:26):b*2.6+(back?29:4))+abs(u)*8
    }
    hx=q(hx+x+(lead?(small?12:venom?24:30):7)*stab+2*sin(phase)+step*3-4*j-5*w)
    hy=q(hy+2*sin(phase*1.4)+3*h-(lead?6:2)*w+(lead?(small?8:14):-5)*stab+3*r)
    if(painted)hy=min(hy,small?-14:-23+q(4*stab-2*w))
    const ox=x+(i/max(1,count-1)-.5)*f,oy=y+2
    const curl=(i%2?1:-1)*(small?6:11)+4*cos(phase)+4*step+(painted?3*sin(phase-1)-3*j:0)
    const neck=back?n-1:n
    const mx=q((ox+hx)*.5+curl-6*w),my=q((oy+hy)*.5+(lead?2-10*stab:2))
    // Three shoulder-to-jaw sections bend independently as the head uncoils.
    const spine=F.ridge([[ox,oy,neck+3],[mx,my,neck+1],
      [hx-5-q(curl*.42+9*stab),hy+6,neck],[hx,hy,max(2,neck-1)]])
    if(painted){
      // Shade across the bend. A narrow crest follows the lit plane,
      // leaving the far row cooler and the striking throat exposed.
      F.sweep(p,spine,[
        [back?deep:shade,0,0,0],[back?shade:mid,-1,-1,1],
        [back?mid:fire?ridge:lit,-2,-2,3],[back?shade:mid,0,-1,3],
        [back?deep:shade,3,2,6]
      ])
      if(!back)for(let k=2;k<8;k+=2){
        const [u,v,z]=spine[q(k*spine.length/9)]
        L(u-z+2,v-2,u-z+3,v-1,ridge)
      }
    }else F.sweep(p,spine,[[deep,0,0,0],[back?shade:mid,0,0,1],[back?mid:lit,1,0,2],[back?shade:mid,-1,0,2]])
    if(!small)for(let k=2;k<=6;k++){
      const [u,v,z]=spine[q(k*spine.length/8)]
      L(u-z+2,v-1,u-z+4,v,painted&&!back?ridge:lit)
      L(u+z-4,v-1,u+z-2,v,shade)
    }
    if(venom)P('D',[mx-2,my-3],[mx-10,my-10],[mx-6,my])
    jaws.push({hx,hy,i,lead,stab,back,phase})
  }
  O(x,y+3,f+6,n+4,painted?shade:deep);O(x-2,y,f+4,n+3,mid)
  if(painted)O(x-4,y-3,f+1,n-1,lit)
  O(x+1,y+4,f-3,n,shade)
  for(let i=0;i<3;i++){
    L(x-f+4+i*5,y-4,x-f+7+i*5,y-5,lit,2)
    L(x-4,y+1+3*i,x+4,y+3*i,mid,2)
  }
  for(const side of [-1,1]){
    const up=side<0?lift:other
    const toe=q(side*(f+2)+side*step*4+3*side*a),floor=-q(up*4)
    const knee=q(x+side*(f-4)+3*up+(painted?side*2+3*a-2*w:0)),ky=q(y*.58-2*up)
    if(painted){
      // A taper into the ankle keeps the big serpents' blocky shins
      // clear of the claws. All sizes share the same planted baseline.
      const ankle=max(2,q(n*.62)),joint=min(ky-1,floor-n-4)
      const leg=F.ridge([[x+side*(f-4),y+2,n+1],[knee,joint,n+1],[toe,floor-ankle-2,ankle]])
      F.sweep(p,leg,[[shade,0,0,0],[mid,-1,-1,1],[lit,-2,-2,4]])
      O(knee,joint,n+1,n,shade)
      O(knee-1,joint-2,n,n-1,mid)
      O(knee-2,joint-3,n-2,max(1,n-4),lit)
      L(knee-3,joint-n+1,knee+1,joint-n,ridge)
      L(knee-2,joint-1,knee+1,joint-2,fire?ridge:lit)
      L(knee+2,joint-1,knee+4,joint-3,shade)
      O(toe+1,floor-3,n+2,2,shade)
      O(toe,floor-4,n+1,2,mid)
      L(toe-2,floor-5,toe+1,floor-6,lit,2)
      S(toe-2,floor-4,'..a..a..a/.ww.ww.ww/y..y..y')
      continue
    }
    L(knee-n,ky-n,toe-n,floor-n-3,shade,2*n)
    O(knee,ky-1,n+2,n+1,deep);O(knee-1,ky-2,n+1,n,mid)
    L(knee-3,ky-n,knee,ky-n-1,lit,2)
    O(toe,floor-4,n+2,2,shade)
    L(toe-n+2,floor-5,toe+1,floor-6,lit,2)
    S(toe-3,floor-4,'..w..w..w/.ww.ww.ww')
  }
  for(const {hx:u,hy:v,i,lead,stab,back,phase} of jaws){
    const gape=q(2*h+4*stab+3*w+3*jet)
    if(small){
      S(u-5,v-6,'l...l/.lDDDl/.lDFDDD/DDDkkDDDD/CDDkgkDDCC/BCDCCCCCCkk/..BCwwkwkw')
      S(u-2,v+2+q(gape*.6),'Bwwkkww/BCCCCCC/.BBBBB')
      continue
    }
    if(king&&i===min(3,count-1))S(u-7,v-17,'......w/w....gyg....w/gg..ggyg...gg/gyg.gwywg.gyg/.ggggggggggg/.gggrryrrggg/..yyyyyyyyy')
    if(venom){
      P('z',[u-3,v],[u-17,v-11],[u-12,v+4],[u-2,v+7])
      P('v',[u-6,v],[u-15,v-8],[u-10,v+2])
      L(u-12,v+2,u-6,v+4,'l',2)
    }else if(king||great){
      P(ridge,[u-4,v],[u-12,v-13],[u-3,v-6])
      P(lit,[u+1,v-2],[u+4,v-12],[u+5,v-5])
    }else if(fire){
      S(u-10,v-12+q(sin(phase)*2),'....J/...JJ/J..ggJ/JJ.gggJ/.JgyygJ/.JJggggI/..JIIIII')
    }else S(u-8,v-9,'E.....E/.E....DE/.DE..DDE/..DDDDD')
    const dye=back?shade:mid
    O(u+2,v+4+gape/2,6,3+gape/2,'k')
    L(u-2,v+3,u+3,v+5+gape,shade,3)
    L(u+1,v+5+gape,u+11,v+5+gape,dye,2)
    if(gape>2)L(u+2,v+4+gape,u+8,v+4+gape,fire?'o':'n',2)
    P(painted?shade:deep,[u-8,v-1],[u-4,v-7],[u+5,v-6],[u+9,v-2],[u+13,v-1],[u+14,v+3],[u+1,v+4],[u-6,v+3])
    P(dye,[u-7,v-2],[u-3,v-6],[u+5,v-5],[u+9,v-1],[u+12,v],[u+12,v+1],[u-3,v+2])
    L(u-4,v-4,u-1,v-3,lit,2)
    S(u-4,v,'.kk/k')
    L(u-3,v-6,u+5,v-5,lit,2);L(u+6,v-2,u+12,v,lit)
    if(painted){
      L(u-5,v-4,u-2,v-6,back?mid:lit,2)
      L(u-2,v-6,u+4,v-5,back?lit:ridge)
      L(u+7,v-1,u+10,v-1,back?mid:lit,2)
      L(u+1,v+6+gape,u+7,v+6+gape,back?mid:lit)
    }
    S(u,v-4,'kkkkkk/.kkkkk/..kkk')
    L(u+2,v-3,u+3,v-3,eye,2);S(u+10,v,'kk')
    S(u+3,v+3,venom?'ww.....ww/.w.....ww/.......w/.......l':'ww...w.ww/.w......w')
    if(venom&&lead)S(u+10,v+7+sin(t*3),'l/D/.E')
    if(fire&&jet>.2)S(u+7,v+5,'orr/oygggo/..oyygggo/..ooo')
    if(lead)return {x:u+14,y:v+4+q(gape/2)}
  }
  return {x:jaws.at(-1).hx+6,y:jaws.at(-1).hy+2}
}
for(const id of Object.keys(kinds))F.redraw(id,draw)
})(window.FO.fine)
