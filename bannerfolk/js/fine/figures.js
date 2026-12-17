// The small skeleton giant, basalt giant, masks and lightning hatchling.
// The skeleton grows in play. Its first pose is already taller than a skeleton.
;(function(F){
'use strict'
if(!F?.redraw)return
const {sin,cos,round:q,max,min,abs}=Math
const painted=window.FO.flags.painted
const frames=painted&&window.FO.flags.frames
function flinch(s,m){
  const j=frames?(s.hit||0)-.58*(s.recoil||0):m.hurt
  return s.backhit?-j:j
}

// Hip, near shoulder, elbow and closed fist, counterbalancing fist,
// lead toe. The shoulder crosses the ribs as the fist straightens.
const hookPath=[
  [-1,0, -7,-21,-13,-16,-12,-10, 10,-10,6],
  [-3,1, -9,-20,-15,-16,-17,-11, 13,-12,6],
  [-5,1,-11,-21,-18,-21,-18,-27, 15,-13,5],
  [-5,0,-11,-22,-18,-23,-17,-30, 15,-14,5],
  [-3,1, -8,-21,-13,-18, -7,-24, 11,-14,7],
  [ 0,2, -3,-19,  0,-15,  7,-18,  3,-13,9],
  [ 3,3,  4,-18, 10,-17, 17,-16, -9,-15,10],
  [ 4,4,  5,-17, 11,-16, 17,-15,-10,-17,10],
  [ 2,4,  1,-17,  4,-12, 11,-11, -6,-16,10],
  [ 1,3, -4,-18, -4,-11,  2, -9,  4,-14,9],
  [-1,1, -6,-20,-10,-14, -7, -9,  9,-11,7],
  [-1,0, -7,-21,-12,-15,-11,-10, 11,-10,6]
]
// A stone fist stays above the head until the last beat, then hits
// low and stays down while the trunk rocks back. Fist x/y, elbow x/y,
// hips x/y and front foot x/lift. The foot lands one beat before impact.
const hammerPath=[
  [-33,-19,-24,-24,-1, 0, 6,0],[-38,-30,-30,-25,-4, 1, 6,0],
  [-36,-48,-30,-36,-7,-1, 6,0],[-29,-54,-30,-39,-7,-2, 5,2],
  [ -6,-51,-17,-37,-3,-2, 9,4],[ 15,-39, -5,-33, 1, 1,12,0],
  [ 24,-18,  5,-22, 4, 5,12,0],[ 24,-17,  6,-21, 5, 7,12,0],
  [ 20,-18,  2,-21, 4, 6,12,0],[  4,-21,-10,-20, 2, 4,11,2],
  [-15,-18,-19,-21, 0, 2, 8,2],[-29,-18,-23,-23,-1, 0, 6,0]
]
const heavyStep=[[1,4],[6,2],[8,0],[4,0],[0,0],[-4,0],[-8,0],[-6,2]]

F.redraw('skel_giant',(p,s,m)=>{
  const {stamp:S,line:L}=p,{step,lift,other,wind:w,strike:a,returning:r,hurt:h}=m
  const j=flinch(s,m), hook=s.alt?a:0
  const key=frames?F.strokeFrame(s):0,cel=key?hookPath[key]:null
  const x=cel?cel[0]-q(4*j):q(-1+3*a-4*w-4*j+r+step)
  const y=cel?cel[1]+q(2*h):q(3*a-w+2*h+2*r+abs(step)-m.breath*.8)
  // Toes lift after the shin starts to swing, leaving a firm heel on impact.
  function leg(side,up){
    if(painted){
      const far=side>0,walk=(s.walk||0)*(frames?1-.93*max(a,w,h):1)
      const [sx,sy]=heavyStep[((s.gait>>2)+(far?4:0))&7]
      const ready=far&&cel?cel[10]:side*6
      const heel=far&&(key===4||key===9)?2:0
      const toe=frames?q(ready+(sx-ready)*walk+(!far?-3*(s.recoil||0):0)):
        q(side*(6*(1-walk)-7*step)+a*(far?4:-4)+side*w*2-2*up)
      const ankle=-q((frames?heel+sy*walk:4*up)+(far?1:0)+max(0,j)*Number(far)*2)
      const knee=q((x+toe)*.5+side*2+1+up*4+w+2*a)
      const ky=q(-9+ankle*.5+h+r-up)
      const bone=far?'8':'w',shadow=far?'f':'8'
      L(x+2*side-1,y-14,knee-1,ky-1,shadow,3)
      L(x+2*side-1,y-14,knee-1,ky-1,bone,2)
      L(knee-1,ky,toe-1,ankle-4,shadow,3)
      L(knee-1,ky,toe-1,ankle-4,bone)
      S(knee-2,ky-1,far?'.ss8/8ssf/fff':'.wws/wwss/s88f')
      S(toe-1,ankle-4,far?'88/ss8/88sss8/ff8ffff':up>.5?'ws/.ws/.wwss/..ssws':'sw/.wws/wwswwss/ss8s8s8')
      return
    }
    const toe=q(side*(6-5*step)+a*(side<0?-5:1)+side*w*2)
    const floor=-q(3*up+max(0,j)*Number(side>0)*2)
    const knee=toe+q(1+up*3+side*w+2*a)
    const ky=floor-8+q(h+r-2*up)
    L(x+2*side,y-13,knee,ky,'f',3);L(x+2*side,y-13,knee,ky,'w',2)
    L(knee,ky,toe,floor-5,'s',2);L(knee,ky,toe,floor-5,side<0?'w':'s')
    S(knee-1,ky,'swws/wwss/sff')
    S(toe-1,floor-5,up>.5?'ws/.ws/.wwss/..ssws':'sw/.wws/wwswwss/sssssss')
  }
  leg(1,other);leg(-1,lift)
  // The opposite arm counterbalances the stroke, then trails the returning jaw.
  const shoulder=x+3-q(5*a),ex=q(x+10-18*a+2*w+3*step),ey=y-18-q(w*2+2*r)
  const bx=cel?cel[8]-q(4*j):q(10-23*a+4*w+3*step-4*j)
  const by=cel?cel[9]-q(3*h):q(-10-8*a-3*h-5*w+2*step)
  const arm=(x1,y1,x2,y2,far=false)=>{
    if(painted){
      L(x1,y1,x2,y2,far?'f':'8',4)
      L(x1,y1,x2,y2,far?'8':'s',3)
      L(x1,y1,x2,y2,far?'s':'w',2)
      return
    }
    L(x1,y1,x2,y2,'d',4);L(x1,y1,x2,y2,'s',3);L(x1,y1,x2,y2,'w')
  }
  arm(shoulder,y-21,ex,ey,true);arm(ex,ey,bx,by,true)
  S(bx-1,by-2,a>.5?'..wsws/.wswsws/sssssds/ssswwds/.fdsss/..ffd':'.swss/.ssswws/ssfdsss/swfdsds/ssfdsds/.fffsf')
  if(painted){
    const twist=q(2*a-w-step)
    S(x-4,y-15,'..sfssff/.wsssff/wssfdff88/wwswsssss/ssss8ffff')
    S(x-6+twist,y-24,'...wwwwwwws/.wwwwwsssssss/wwssdkdswkdds/sfdkdkkwkddfs/sswwwsswwwwws/sfdkdkswkkdf/.wswsswwsss/.sfddswkdf/..ssswsss/...sfssdf/.....ws')
  }else{
    S(x-3,y-15,'fssffs/.wsds/.sssf/wwsswss/sssssff')
    S(x-5,y-23,'..sssssss/.wsswwwwwss/wwkkskkkkks/swsswwwwss/.skkskkkks/.ssswwwss/..kkskkks/..ssswss/...kskk/...sws')
  }
  S(x-1,y-25,'fwss/fss/sfs')
  const ux=cel?cel[2]-q(4*j):q(x-6+2*a),uy=cel?cel[3]:y-21-q(2*w)
  const nx=cel?cel[4]-q(3*j):q(-13-6*w+18*a+2*r-3*step-2*j)
  const ny=cel?cel[5]-q(2*hook):q(-16-7*w+2*a-4*hook+r+step)
  const fx=cel?cel[6]-q(3*j):q(-12-7*w+27*a+5*r-3*step-2*j)
  const fy=cel?cel[7]-q(4*hook+3*h):q(-10-17*w-6*a-4*hook+2*r+2*step-3*h)
  arm(ux,uy,nx,ny);arm(nx,ny,fx,fy)
  S(nx-1,ny,'.ss/wwss/sssf/fff')
  if(a>.55)S(fx-2,fy-4,'...swwwwws/..wwsssssws/.wwswwwwwws/swskswwwsss/swskswwwwss/.sskswwwsss/..skswwwwss/..skswwwsss/...fssssss')
  else S(fx-2,fy-2,'..swss/.wwsss/.sswwws/wwswssws/wswswsks/wswswsks/sssssswf/.fffffs')
  S(ux-3,uy-2,'..wwss/.wwwsss/wwsssss/wsssssf/.sfffd')
  const hx=x-2+q(2*a-2*j-w),hy=y-33-q(2*h+hook+r)
  if(painted){
    S(hx-1,hy-1,'...swwwwws/..wwWWWWwww/.swwWWwwwwws/swwwwwwwwwwss/swwwwwsssswww/swwswwwsswwss/ss8skkkkkwkkk/8ssskkcckwkck/.88skkkkwwskk/..f8ssswwkwws/...f88swkwkw/.....sskkkk')
    S(hx+3,hy+11+q(a+w+h+r),'swwwsws/.sssss')
  }else{
    S(hx,hy,'..swwwwws/.swwWWwwws/swwwwwwwwws/swwwwwwwwws/swwsswwssss/fswkkkkwwkk/.swkckkwkck/.fsskkwwskk/..fsswwkwws/...sswkwkw/....skkkk')
    S(hx+4,hy+11+q(w+h+r),'sswwws')
  }
})

F.redraw('golem_quake',(p,s,m)=>{
  const {stamp:S,line:L,poly:P,box:B}=p
  const {step,lift,other,wind:w,strike:a,returning:r,hurt:h}=m
  const j=flinch(s,m), slam=s.alt?a:0
  // Broad bevels keep each knuckle and foot legible against the other slabs.
  function block(x,y,w,h,lit='s',face='f',side='d'){
    const b=y+h-1,e=x+w-1
    if(painted){
      // One cut corner and a long raking edge, with a different plane
      // exposed on the distant facets. The gaps between slabs stay dark.
      const ridge=x+q(.62*w),deep=lit==='f'
      P(deep?'2':'d',[x,y+3],[x+4,y],[e-3,y],[e,y+3],[e,b-3],[e-3,b],[x+2,b],[x,b-3])
      P(face,[x,y+3],[x+4,y],[e-4,y],[e-3,b-5],[ridge,b-2],[x+1,b-3])
      P(deep?'f':'8',[x,y+3],[x+4,y],[ridge,y+1],[x+3,y+4],[x+1,b-3])
      P(lit,[x,y+3],[x+4,y],[e-3,y],[e-2,y+1],[x+5,y+2],[x,y+4])
      if(!deep)L(x+3,y+1,x+5,y,'w')
      return
    }
    P('k',[x,y+3],[x+3,y],[e-2,y],[e,y+2],[e,b-2],[e-2,b],[x+2,b],[x,b-2])
    P(side,[x+1,y+3],[x+4,y+1],[e-3,y+1],[e-1,y+3],[e-1,b-2],[e-3,b-1],[x+3,b-1],[x+1,b-3])
    P(face,[x+2,y+3],[x+4,y+1],[e-3,y+1],[e-2,y+3],[e-3,b-3],[x+5,b-3])
    P(lit,[x+1,y+3],[x+3,y+1],[e-3,y+1],[e-2,y+2],[x+5,y+2],[x+1,y+5])
  }
  const path=frames&&s.swing?hammerPath[F.strokeFrame(s)]:null
  const x=path?path[4]-q(4*j):q(-1+4*a-6*w-4*j+1.5*step+2*r)
  const y=path?path[5]+q(3*h):q(5*a-2*w+3*h+1.7*abs(step)+3*r)
  const n=(s.gait>>2)&7,walk=(s.walk||0)*(1-.96*max(w,a,h))
  const [nx,ny]=heavyStep[n],[fx,fy]=heavyStep[n^4],ready=path?path[6]:6
  const near=frames?q(-15+walk*(8+nx)-3*(s.recoil||0)):-13+q(6*step-9*a-2*w-2*j)-(painted?2:0)
  const far=frames?q(ready+walk*(fx-5-ready)):4-q(6*step-2*a-2*w)+(painted?2:0)
  const base=frames?-q(walk*ny):-q(4*lift)
  const heel=frames?-1-q(walk*fy+(path?path[7]:0)):-q(4*other)-(painted?1:0)
  L(far+2,heel-9,x+3,y-17,'d',7)
  block(far,heel-16,11,12,'f','d','K');block(far,heel-9,14,8,'f','d','K')
  L(near+3,base-9,x-6,y-16,'d',7)
  block(x-8,y-17,12,12)
  block((near+x-10)/2,base-14-2*lift,11,10)
  block(near,base-8,14,painted?8:7)
  block(x-6,y-21,16,9,'f','d','K')
  // Off arm describes a high arc as the torso rotates.
  const bank=4*a*(1-a)
  const backX=q(22-46*a+5*step-4*w-j*4)
  const backY=q(-17-11*a-11*bank-2*w-3*h-3*r+step)
  const ax=x+10-19*a,ay=y-30
  L(ax+1,ay+4,backX+2,backY+1,'d',8)
  block(ax,ay,12,13,'f','d','K')
  block((backX+ax)/2,backY-6+4*w,11,11,'f','d','K')
  block(backX,backY,14,12);block(backX+2,backY+5-10*a,11,9,'f','d','K')
  B(backX+6,backY+8-10*a,1,5,'k');B(backX+9,backY+8-10*a,1,5,'k')
  P('d',[x-12,y-31],[x+10,y-34],[x+14,y-25],[x+8,y-16],[x-5,y-16],[x-12,y-23])
  block(x-10,y-32,24,14)
  S(x-6,y-28,'sss.........ss/fffss.....sssf/dfdffs...ssfdd/.ddkkkccckkkd/..kkccWWcckk/...dccWWcck/....dccWck/.....kcck/.....ktk/....ktk/....tk')
  if(w>.5||h>.7)S(x-7,y-25,'cc...ccWWcc....c/..cccWWWWWcccc/.t...cWWc....t')
  const hx=x+q(3+4*a-w-3*j),hy=y-41+q(-m.breath+2*h-r)
  block(hx-5,hy,15,14)
  if(painted)S(hx-4,hy+4,'swwsss8888888/8fsssssssssss/ffddffffdddddd/.fdkkkkkkkkkkk/.fdkkcWWckkcck/.fdkkkkkkkkkkk/..d88ffdddddd/..dd8ffffddd/...ddffdddd')
  else S(hx-4,hy+4,'wwssssssssss/ffssssssssssf/dddffffdddddd/.dkkkkkkkkkkk/.dkccWcckkcck/.dkkkkkkkkkkk/..dffddddddd/..dffdddfdd/..ddffdddd')
  // The fist rises above its shoulder before it swings through the floor.
  const dx=path?path[0]-q(3*j+4*slam):q(-33+57*a-4*w-4*step-3*j+7*r-4*slam)
  const dy=path?path[1]-q(4*h):q(-19-30*w+2*a-6*bank-4*h-2*r-abs(step))
  const sx=x-20+14*a-2*w,sy=y-34+4*a-5*w
  const elbowX=path?path[2]:q(-24+22*a-7*w-2*step),elbowY=path?path[3]-q(4*h):q(-24+7*a-12*w+2*r-4*h)
  L(sx+3,sy+3,elbowX,elbowY,'d',9)
  L(elbowX,elbowY,dx+3,dy+2,'d',9)
  L(elbowX+2,elbowY+2,dx+4,dy+3,'f',3)
  block(sx,sy,16-3*a,13)
  block(elbowX,elbowY,11,10,'f','d','K')
  block(dx-6*a,dy,16,15)
  block(dx+1,dy+8-8*a-8*w,15,10+5*a)
  S(dx+2,dy+10-7*a-8*w,a>.6?'sss.sss.sss/wwsdsssdssf/sffksffksff/fffkfffkfff/ffdkffdkffd/ffdkffdkffd/fddkfddkfdd/fddkfddkfdd/dddkddkdddk':'sss.sss.sss/fffdfffdfff/fffdfffdfff/ffkdffkdffd/fdkdfdkdfdd/ddkdddkdddk')
  S(dx+5-12*a,dy+3+q(w*5),'.....tk/....cck/...tk/.kck/ktk')
})

// Two drifting masks orbit the larger porcelain face. The one that starts
// behind the crown takes the longer path when the copies trade sides.
F.redraw('dop_legion',(p,s,m)=>{
  const {stamp:S,line:L,poly:P,box:B}=p
  const {wind:w,returning:r,hurt:h,step}=m
  const a=max(m.strike,.72*m.cast),j=flinch(s,m)
  const t=s.time*4+s.variant,x=q(-4*a+2*w-4*j+step),y=q(2*a-2*w+2*h-m.breath-abs(step))
  const sweep=s.alt?-1:1
  const left=q(-13-4*a+3*w+2*step-4*h),ly=q(-19+3*a-5*w-2*h+2*sin(t))
  const right=q(13+5*a+4*w-3*r+3*h),ry=q(-15-5*a-9*w-5*r-3*h-2*sin(t)+sweep*3*a)
  // The hem is a fan of wisps. Their ends turn later than the mask.
  for(let k=0;k<3;k++){
    const curl=painted?sin(t-k*.84)*2+4*r-3*w:0
    const tipX=q(x-10+8*k-7*a-4*s.walk+sin(t-k)*3+curl)
    const tipY=min(-2,y-3-q(cos(t+k)*2)-k%2-q(abs(curl)*.5))
    P('z',[x-6+k*3,y-17],[x+k*3,y-16],[tipX+3,tipY-4],[tipX,tipY])
    L(x-4+k*3,y-14,tipX,tipY,'p')
  }
  function veil(u,v,side){
    const bx=x+side*7,by=y-9+q(2*sin(t+side)+2*h)
    L(x-2,y-14,bx-2,by-2,'z',5)
    L(bx-2,by-2,u-2,v,'z',4)
    L(bx-1,by-3,u,v,'p',2)
    L(bx-1,by-3,u,v,'v')
  }
  veil(left,ly,-1);veil(right,ry,1)
  if(a>.12){
    P('z',[x,y-16],[right,ry],[right,ry+4],[x+4,y-7])
    L(x+3,y-16,right,ry+1,'p',2)
    L(x+3,y-16,right,ry,'v')
  }
  S(left-4,ly-3,a>.5?'..ggyy/.ywwwwg/ywkkwwwg/wwwkkwkg/.wwwwkkg/..ywkkg/...sgg/..ppz/.vpz..z/.pz..z/..ppz/..z':'...yyg/..gwwwg/.gwWWwwg/.wwkkwwk/.gwkkwkg/..gwwwyg/...gggy/..pz.pz/.pv.z/.zpz')
  S(right-3,ry-3,a>.4?'..yyggg/.ywwwwyg/wwWWwwwyg/gwkkkwwkk/.ywkkwwkk/..ywwkkww/...ywkkg/....gyg':'..gyyyg/.gwwwWWg/gwwwwwyy/gwkkkwwk/.gwkkwwk/..gywwyg/...gyyg/...pz/..pz.z/.zppz/pzz')
  S(x-7,y-19,'..gpzzzzzzzpg/.gyppzzzzzppyg/ggpppvvppppppgg/gzvpppppppppvzg/zppzzgggggzzppz/..zzgjyWygjzz/..pzzjgvgjzzp/.ppzzzjgjzzzpp/ppzzpzzjzzpzzpp/z...vpzzzpv...z/...vpzzzzzpv/..ppz..zz..pp/..z....z....z')
  const hx=x-5+q(step-j+2*w),hy=y-29-q(cos(t)*.75+w)
  S(hx,hy,'y....g....y/gg..gyg..gg/gyggyyyggyg/.ggggggggg/.gwwWWwwwg/gwwWWwwwwwg/gwwwwwwwwwg/gwkkkwwwkkg/.gwkkwwwkkg/.gywwwwwwg/..gywwkwyg/...gywkgg/....gyyg/.....gg')
  if(w>.2||m.cast)S(hx+3,hy+7,'v.....v/.....v')
  if(h>.6)S(hx+3,hy+3,'z/.z/..z/.z')
  if(a>.6)B(hx+6,hy+8,1,2,'g')
})

F.redraw('drg_spark',(p,s,m)=>{
  const {stamp:S,line:L,poly:P,box:B}=p
  const {step,lift,other,wind:w,returning:r,hurt:h}=m
  const a=max(m.strike,s.breath||0),j=flinch(s,m)
  const flap=sin(s.time*5+s.variant),g=s.walk*cos(s.stride)
  const x=q(-1+4*a-3*w-4*j+step),y=min(4,q(3*a-2*w+2*h-2*abs(g)-m.breath))
  // The trailing point and tail bend clear the planted toes even when
  // a stride coincides with recoil and the end of a cast.
  const bendX=x-16-q(4*a),bendY=min(-7,q(-9-2*step+2*cos(s.time*4)-w+h))
  const tx=q(-27-4*a+3*g+3*w),ty=min(-8,q(-15-4*w+5*r+4*step-4*h+2*flap))
  P('z',[tx,ty],[bendX,bendY],[x-6,y-14],[x,y-8],[bendX,bendY+5],[tx+4,ty+6])
  L(tx,ty,bendX,bendY,'p',2);L(bendX,bendY,x-6,y-14,'p',2)
  L(tx,ty,bendX,bendY,'v')
  S(tx-2,ty-5,step<0?'..ct/.ctt/.ct/ctt/.ccct/..tcct/..tpvpp':'c/ctt/cctt/..ctt/...cttt/..cttc/..ctvvp')
  // The off hind foot kicks back as the neck drives out.
  const off=q(-4-12*a-6*step),sole=-q(3*other+2*a)
  L(x-6,y-12,off,sole-6,'d',4)
  S(off-1,sole-6,'zppp/zzpp/zzzp/zzzzss/zzzzzds')
  const far=q(6+6*step-2*w)
  L(x+6,y-13,far,-6-4*lift,'z',4)
  S(far,-5-4*lift,'zpp/zzp/zzppss/zzzzdds')
  P('z',[x-12,y-13],[x-4,y-21],[x+10,y-21],[x+13,y-14],[x+5,y-7],[x-10,y-6])
  P('p',[x-10,y-13],[x-3,y-20],[x+10,y-18],[x+5,y-13])
  S(x-5,y-14,'.............vv/............vv/...........iv/zzzzzzzzzivv/..zzzpvvvvi/....zzpiii')
  const hx=q(7+7*a-6*w-6*j+2*g-r),hy=q(-33+6*a-5*w+3*h-2*abs(g)-m.breath+2*r+max(-4,min(4,(s.aimY||0)*a*.4)))
  // The neck narrows below the jaw and opens into the chest.
  P('z',[x+3,y-17],[hx+3,hy+6],[hx+10,hy+8],[hx+8,hy+13],[x+8,y-9])
  P('p',[x+5,y-18],[hx+4,hy+7],[hx+8,hy+8],[hx+5,hy+12],[x+8,y-12])
  L(hx+8,hy+10,x+8,y-11,'v',2)
  L(hx+9,hy+10,x+10,y-11,w>.4?'w':'c')
  // Front ankle reaches into the landing, keeping the talons planted.
  const fx=q(9+6*a-4*step+2*w),fy=-q(4*other)
  if(painted){
    const ex=q(.5*(x+fx)+1+4*other-2*w),ey=q(-10-3*other+2*h)
    L(x+6,y-15,ex,ey,'z',5);L(ex,ey,fx,fy-6,'z',4)
    L(x+7,y-15,ex,ey,'p',3);L(ex+1,ey,fx+1,fy-6,'p',2)
    S(x+5,y-16,'..vvv/.vvppp/vpppppz/pppppzz/pppzzz/.zzz')
    S(ex,ey,'.vpp/vppz/ppzz')
  }else{L(x+6,y-14,fx,fy-6,'z',5);L(x+7,y-13,fx+1,fy-6,'p',3)}
  S(fx,fy-6,'zppp/zppvv/zpppp/zzpppss/zzzzzzss/.dddddd')
  // The middle finger of the wing folds late and leaves a notch in the trailing edge.
  const wx=q(-8+6*a+3*flap-2*step),wy=q(-31-4*a-7*w+4*h+3*flap+2*g)
  const lag=painted?sin(s.time*5+s.variant-.9)-flap:0
  const tip=wx-13+q(6*a-2*w+2*lag),top=wy-2+q(4*h+3*r-2*w+4*lag)
  P('z',[x+6,y-16],[wx,wy],[tip,top],[tip+6,top+6],[tip,top+9],[wx-3,wy+7],[wx-3,wy+14],[wx+2,wy+10],[x+3,y-14])
  P('p',[x+4,y-17],[wx,wy+1],[tip+3,top+1],[tip+9,top+6],[tip+4,top+8],[wx-2,wy+6],[wx-2,wy+11],[wx+1,wy+8])
  L(tip+1,top,wx,wy,'c');L(wx,wy,x+4,y-17,w>.45?'c':'v',2)
  L(wx,wy+2,wx-2,wy+9,'z')
  if(painted){
    P('v',[wx-2,wy+1],[tip+3,top+1],[tip+8,top+4])
    L(wx-1,wy,tip+1,top,'c')
    S(wx-2,wy-1,w>.45?'..w/.wcc/wcc/.c':'..c/.cv/cvp/.v')
  }
  S(x-11,y-16,'....vvv/...vppppp/..vppppppp/.vppppppzz/pppppppzzz/pppppppzzz/zppppppzz/.zpppppp/..zzppppp/....zzzpp')
  const ankle=q(-8+5*a+6*step),base=-q(4*lift)
  L(x-7,y-10,ankle+1,base-6,'z',4)
  S(ankle,base-7,'...pppp/.pppppz/ppppzz/zppppv/.zzppppwww/..zzzzzzsss/...ddddddd')
  S(hx,hy,'ct......t/...c....cc/.ccct..pccct/..tcccppppvvpp/....tvppppppppp/...ppppppzzzzpvv/.zppppzzzccccppppp/...zppppzkkWckppppppp/....zzpppzzzzppppzkpp/..zzzzpppppppzzzzzzz')
  if(h>.5)B(hx+10,hy+7,4,1,'k')
  if(a>.55){
    S(hx+6,hy+10,'zzzzkkwwkkwkw/zzzzk.w..kw.k/..zzk.....k/..zzkcct/..zppvccct/....zppvvcccww/.....zzzzzzzzs')
  }else if(w>.35||r>.25||a>.23){
    S(hx+6,hy+10,'ppzzkkkkwkkwk/zzzzkcck..k/.zppvccctt/..zppvvvvwww/...zzzzzzzz')
  }else S(hx+6,hy+10,'ppzzkkkkwkkwk/.zppppvvwvvwv/..zppppvvvvv/...zzzzzzz')
  return {x:hx+20,y:hy+(a>.55?12:10)}
})
})(window.FO.fine)
