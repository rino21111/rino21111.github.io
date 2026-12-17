// Animal bodies on the field grid. Far feet take a different stride phase
// and sit one pixel higher than the planted paw on the near side.
;(function(F){
'use strict'
if(!F?.finish||!window.FO.flags.finish)return
const {round:Q,max,min,sin,cos,abs,PI}=Math
const join=(p,knots,...planes)=>F.sweep(p,F.ridge(knots),planes)
const recoil=(s,m)=>(s.backhit?-1:1)*(m.hurt-.42*(s.recoil||0))
const beat=s=>max(0,s.beastCue||0)
const limb=(p,k,low,body)=>join(p,k,[low,0,0,0],[body,0,-1,1])
function family(ids,draw){
  ids.split(' ').forEach((id,i)=>F.finish(id,(p,s,m)=>draw(p,s,m,i)))
}
function pace(s,far,hind,lag=2.22){
  if(window.FO.flags.frames)return F.pawStep(s,!hind,far,lag)
  const a=s.stride+(far?PI:0)+(hind?lag:0)
  return [sin(a)*s.walk,max(0,cos(a))*s.walk]
}

// The wrist leads, the claws flash for two poses, and the paw catches
// the weight on landing. Reach and lift are relative to a 16px shoulder.
const claw=[
  [0,0],[-1,1],[-3,3],[-5,5],[-3,8],[2,10],[9,9],[10,5],
  [6,1],[3,0],[1,0],[0,0]
]
// Big cats. A pounce extends from the heel through the neck in a single
// arc. The paw that isn't striking stays tucked below the chest.
family('cub cub_lioness lion cub_tiger cub_sabre cub_manticore',(p,s,m,n)=>{
  const {oval:O,line:L,poly:P,stamp:S,put:D}=p
  const {strike:a,wind:w,returning:r,hurt:h,step}=m
  const cub=n===0,lion=n===2,tiger=n===3,sabre=n===4,manticore=n===5
  const [shade,fur,plane,sun]=['mjay','mjay','mjay','HIJh','mNja','GHIJ'][n]
  const q=recoil(s,m),snarl=beat(s),leap=max(0,-s.beastCue||0)
  const x=Q(step+4*a-2*w-3*q),y=Q(4*w+3*h+r-2*a-abs(step)-.62*m.breath)
  const [l,height,R]=[[7,10,4],[11,14,6],[12,16,7],[12,14,6],[16,18,8],[14,16,8]][n]
  const broad=sabre||lion||manticore
  const hx=x-l+Q(w*2-a),hy=min(-R-4,-height+Q(y*.58-3*w+a))
  const sx=x+l-3+Q(2*a),sy=min(-R-3,y-height+Q(a-w+2*h)-(sabre?2:0))
  const tx=hx-4,ty=hy-1,time=s.time||0
  if(manticore){
    const X=Q(tx+2+sin(4*time)*3+13*snarl-4*w),Y=Q(ty-18-4*a-5*w+3*h)
    join(p,[[hx,hy,4],[tx-5,ty-4,3],[tx-6,ty-14,2],[X,Y,2]],['G',0,0,0],['H',0,-1,1])
    L(tx-5,ty-12,tx-7,ty-11,'I')
    S(X-2,Y-2,'.JJJJ./JIIIII/IIHHHHJ/.HHHG.gj/.......j')
    for(let i=0;i<3;i++)L(X+3,Y,X+4+i*2,Y-5+i,'g')
  }else{
    const X=Q(tx-(cub?3:sabre?4:6)+sin(time*4)*2-4*a+3*h),Y=Q(ty-(cub?6:9)-4*w+2*step+5*a-3*h)
    const thick=cub?1:2
    join(p,[[hx,hy,thick],[tx-2,ty+3,thick],[X-2,Y+4,thick],[X,Y,1]],[fur,0,0,0],[plane,0,-1,1])
    if(tiger){L(X-1,Y+2,X-3,Y+2,'k');L(X-1,Y+6,X-3,Y+6,'k')}
    S(X-2,Y-3,tiger?'.www/wwwww/.www/.kkd':sabre?'.NNN/jjjj/.N':lion?'..g/.Jg/IIJ/.H':'.aa/aaa/ja')
  }
  function leg(front,far){
    const side=far?-1:1,[swing,lift]=pace(s,far,!front)
    const low=far?(tiger||manticore?'G':'N'):shade,c=far?fur:plane
    const u=front?sx:hx,v=front?sy:hy
    const swipe=front?max(a,leap)*(!!s.alt===far?1:.38):0
    const hand=window.FO.flags.frames&&front&&!!s.alt===far&&s.swing&&claw[F.strokeFrame(s)]
    const U=Q(u+side*(front?4:-3)+swing*(cub?4:6)+(front?1:0)+(far&&!front?3:0)+
       (hand?hand[0]*height/16:swipe*(l+1)+(front?-w*2:-a*5)))
    const V=Q(-(broad?3:2)-Number(far)-lift*4-(hand?hand[1]*height/16:swipe*(height-5))-2*leap)
    if(front){
      const ex=Q((u+U)/2-2+3*swipe),ey=Q((V+v)/2+1+(hand?1:3)*swipe)
      limb(p,[[u,v,R*.7],[ex,ey,R*.46],[U-1,V-1,cub?1:broad?3:2]],low,c)
      if(!far)L(u-1,v-2,ex-1,ey-1,sun)
    }else{
      const kx=u+3,ky=v+3
      limb(p,[[u,v,R*.8],[kx,ky,R*.52],[U-2,V-3,1.8],[U,V,1]],low,c)
      if(!far){L(u-1,v-2,kx-1,ky,sun);L(kx+1,ky,kx-2,ky+3,fur)}
    }
    O(U+1,V,cub?2:broad?4:3,broad?2:1,low)
    L(U,V-1,U+(cub?2:3),V-1,far?fur:sun)
    if(!far){D(U+2,V,'w');if(!cub)D(U+4,V,'w');if(tiger)L(U,V-1,U+3,V-1,'w');if(broad)S(U+1,V,'aaaw/ww.w')}
    if(hand&&hand[0]>=9)S(U+(cub?3:broad?5:4),V-1,far?'aa/.a':'ww./..w/.w.')
  }
  leg(false,true);leg(true,true)
  join(p,[[hx,hy,R],[x,sy-1,R-1],[sx,sy,R]],[shade,0,1,0],[fur,0,0,0],[plane,0,-2,2])
  const neckX=sx+Q((cub?3:sabre?7:5)+2*a),neckY=sy-(cub?4:lion?9:broad?8:7)+Q(-2*w+a-3*snarl-h*3)
  O(neckX-2,neckY+3,R,R,plane)
  if(!cub){
    O(sx,sy-2,R+1,R+2,fur)
    O(sx,sy-4,R,R,plane)
    L(sx-2,sy-R-2,neckX,neckY-2,sun,2)
  }
  L(hx-1,hy-R,sx,sy-R,sun);L(hx-1,hy-R+1,hx+4,hy-R+1,sun)
  leg(false,false);leg(true,false)
  if(!cub){
    O(hx,hy,R-1,R-1,fur);O(hx-1,hy-1,R-2,R-2,plane)
    if(manticore){L(hx-3,hy+2,hx+1,hy+3,'J');L(hx-1,hy+1,hx+1,hy+1,'J')}
    L(hx-3,hy-R+2,hx+1,hy-R+1,sun)
    if(tiger||sabre)S(hx-4,hy-3,tiger?'..kk/..k/.kk/k':'..M/.M./..M')
  }
  if(tiger||sabre){
    for(let i=0;i<6;i++){
      const X=hx-2+3*i,Y=Q(hy+(sy-hy)*i/6-R+1)
      L(X,Y,X+2,Y+3+i%3,tiger?'k':'m')
      L(X+1,Y,X+2,Y+1,tiger?'k':'m')
    }
  }
  if(manticore){
    const u=sx-1,v=sy-3
    P('H',[u+4,v+1],[u-1,v-8],[u-18,v-15],[u-13,v-6],[u-5,v+1])
    P('n',[u+2,v],[u-5,v-7],[u-15,v-13],[u-10,v-6])
    L(u-16,v-14,u-5,v-10,'J',2)
    for(let i=0;i<4;i++){
      const Y=v-13+4*i-Q(a*4-w*3)
      P(i%2?'H':'I',[u+4,v],[u-16+2*i,Y],[u-11+2*i,Y+5],[u-4,Y+9])
      L(u+2,v-1,u-16+2*i,Y,'J');L(u-2,v,u-7,Y+7,'I')
    }
  }
  const X=neckX,Y=neckY-Q(h*2+snarl)
  if(lion){
    // Dark cheeks fall into locks over the breast. Keep the fiery mane
    // and the light muzzle separate at the smallest camera scale.
    O(X-3,Y,12,13,'H');O(X-5,Y-2,10,11,'I')
    for(let i=0;i<5;i++){
      const v=Y-11+5*i,u=X-14-(i===2?4:0)-Q(3*a+snarl)
      P(i<2?'J':i<4?'I':'H',[X-3,v-1],[u,v+2],[X-4,v+4])
      L(X-5,v,u+2,v+2,i<2?'g':i===2?'J':'H')
    }
    S(X-8,Y-14,'...ggggg/..ggJyggg/ggJJggJJJJ/.JJIJJJJJ')
    P('H',[X-10,Y+5],[X-1,Y+14],[X+3,Y+4]);S(X-9,Y+3,'IIJJII/..IJJI/..IIJIJ/...IIJI/...I.I')
  }
  if(cub){
    S(X-6,Y-7,'.aa.....aa/ajnaayyayna/.jayyyaaaj/.aNjaaaaNN/.gykkaaykk/..yaayaaka/...aywwkk/...jwwwww/....jjam')
    return {x:X+4,y:Y+2}
  }
  // The far eye turns the brow toward the camera. Project the muzzle
  // in front of the chest so the teeth have clean sky behind them.
  const Rhead=sabre?10:broad?9:tiger?8:7
  O(X,Y,Rhead,Rhead-1,fur);O(X+1,Y-1,Rhead-1,Rhead-2,plane)
  P(sun,[X-4,Y-Rhead+2],[X,Y-Rhead],[X+6,Y-Rhead+2],[X+1,Y-Rhead+3])
  if(manticore){
    S(X-11,Y-12,'w...........w/.ww.........wy/..yy........ya/...yyyaaaaaay/....ayyyyya')
    S(X-8,Y-4,'JJJ/.JJJ/.IJ/..I')
  }else{
    S(X-8,Y-Rhead,tiger?'kkk/kwwkk/kJkk/.kJ':'..aaja/.ahhNN/ahhMN/.jhN/..j')
    S(X+4,Y-Rhead+1,tiger?'..kk/.kwwk/JJkk':'..a/.aaN/ajN')
  }
  if(tiger){
    S(X-7,Y-7,'...kk.kk./..Jk..kk/..J.k..k/kkJ...../..kkk../J.JJ/kkk/..k')
    S(X-7,Y+1,'.ww/.yy/ayy/.yy/..a')
  }
  if(sabre||lion){
    L(X-7,Y+1,X-3,Y+6,'a',2)
    S(X-8,Y+3,'..ay/..yy/ayy/.yy/..a')
  }
  const open=Q(4*a+2*w+5*snarl+r),u=X+3,v=Y+1+Q(w-a-h)
  if(open){
    P('G',[u-2,v+1],[u+7,v+1],[u+6,v+open+5],[u-1,v+4])
    L(u+1,v+4,u+5,v+open+3,'r',2)
  }
  S(u-2,v+3+open,'.yyyyyyww/.yaaaaay/.jaaaaj')
  S(X-3,Y-5,manticore?'GHHIII.HHG/.GGGHIHHG/.ygkkJygk/.JJIIIJJ':tiger?'kkJJJJJ.kkk/.kkkJwwkkk/.wwkkwywk/.yykkwykk/..yywyy':'.NN.....NN/.MMNNaaNMM/.ywkkaaakN/..ykkayyk/..ayaayy')
  S(u-3,v-1,'...yyyyyy/..yyywwwkkk/.yywwwwkkk/.wwwwwwwwy/..ywwwyyy')
  if(h>.5){L(X-2,Y-3,X+1,Y-2,shade,2);L(X+5,Y-2,X+7,Y-3,shade)}
  if(sabre||manticore){
    S(u,v+3,'ww....ww/ww....ww/ww....wy/ww....wy/.w....y/.w')
    if(sabre){S(u+1,v+7,'w....y/w....y/y');L(X-5,Y+1,X-1,Y+5,'y',2)}
  }else if(open)S(u,v+3,'ww....w/.w')
  return {x:u+7,y:v+2}
})

// Hold low in the water. The upper jaw tilts up as the hind feet plant.
// The mouth contact stays on the hinged snout throughout the roll.
family('lizard_caiman gator gator_terror',(p,s,m,n)=>{
  const {oval:O,poly:P,line:L,put:D,stamp:S}=p
  const {step,wind:w,strike:a,hurt:h,returning:r}=m
  const [low,base,coat,plate,light,tooth]=['AetBcw','ABCDly','kdetcw'][n]
  const [span,height,size,length]=[[10,15,7,14],[14,19,9,20],[14,19,9,20]][n]
  const T=n===2,q=recoil(s,m),roll=beat(s)
  const x=Q(6*a-4*w-4*q+step),y=Q(w*2+h*2+r+a+abs(step)+2*roll)
  const hx=x-span-Q(2*a),sx=x+span-3,uy=min(-size-3,Q(y*.5)-height),vy=min(-size-2,y-height)
  const sway=sin(s.time*4+(s.stride||0))*(s.walk?4:1.5)
  const end=Q(hx-span-14+2*step),tip=min(-3,Q(uy+3+sway-5*a-6*w-9*h-6*roll))
  join(p,[[hx,uy,size],[hx-7,uy+4,size*.75],[end+9,min(-5,uy+7),3.8],[end,tip,1]],[low,0,0,0],[base,0,-1,1],[coat,0,-2,2])
  L(end,tip-1,end+4,(tip+uy+6)*.5,coat)
  for(let j=1;j<=3;j++)D(hx-2*j-5,uy-size*.42+j*2,plate)
  function limbAt(front,far){
    const [drift,lift]=pace(s,far,!front,PI)
    const u=front?sx:hx,v=front?vy:uy
    const ankle=Q(u+drift*6+(front?1:-1)*(far?-4:3)+(front?5*a:-3*a))
    const Y=Q(-3-Number(far)-lift*3-2*a*Number(!front)-roll*3)
    const elbow=Q(u+(front?-6:3)+drift*3),ey=Q((v+Y)/2-1)
    limb(p,[[u,v,n?5.7:4],[elbow,ey,front?3.5:4.2],[front?ankle-2:ankle-1,Y-2,2.4],[ankle,Y,1.5]],low,far?base:coat)
    L(ankle,Y,ankle+4,Y,far?base:plate)
    if(!far){
      L(u-1,v-3,elbow-1,ey-2,plate,2);L(elbow,ey,ankle,Y-1,plate)
      L(u,v-2,u+2,v+1,light)
      for(let i=0;i<3;i++)D(ankle+1+i*2,Y+1-i%2,tooth)
    }
  }
  limbAt(false,true);limbAt(true,true)
  join(p,[[hx,uy,size],[x,vy-2,size+1],[sx+4,vy,size]],[low,0,0,0],[base,0,-1,1],[coat,0,-2,2])
  P(T?'f':n?'y':'a',[hx,uy+2],[sx+5,vy+2],[sx,vy+size-1],[x,vy+size-2])
  L(hx,uy+2,sx,vy+2,coat,3)
  for(let j=0;j<2;j++){
    for(let i=0;i<7+n;i++){
      const u=hx-6+i*4+j*2
      const v=Q(uy+(vy-uy)*(i/7))-size+Q(.28*(i-4)**2)+j*4-1
      const high=T&&!j&&i>=2&&i<=6
      P(high?'J':plate,[u-3,v+2],[u-1,v-(high?4:1)],[u+2,v+1],[u+1,v+3])
      L(u-2,v+1,u-1,v-(high?4:1),high?'o':light)
      if(j)D(u,v+3,base)
    }
  }
  limbAt(false,false);limbAt(true,false)
  const X=sx+4+Q(3*a-2*w),Y=min(-size-1,vy-2+Q(2*a-3*w-5*q+roll*3))
  const drop=Q(5+6*w+2*r+2*h-4*a+2*roll)
  const tilt=Q(2+w*(n?12:8)+3*h+2*r-2*a)
  const U=X+length,V=Y-tilt
  const chin=min(-5,Y+drop)
  O(X-2,Y,size,size,base)
  P(low,[X-5,Y],[U-4,V+1],[U-6,chin],[X-3,Y+4])
  if(drop+tilt>=5)P('H',[X,Y+2],[U-4,chin-1],[X+2,Y+3])
  P(base,[X-3,Y+3],[X+3,Y+2],[U,chin],[U,chin+2],[U-3,chin+4],[X+3,Y+5])
  L(X,Y+4,U-2,chin+2,T?'s':'E',2)
  L(U-2,chin+2,U,chin,plate)
  L(X+3,Y+2,U,chin,base)
  for(let i=5;i<length-1;i+=6){
    const v=Q(Y+2+(chin-Y-2)*i/length)
    L(X+i,v,X+i,v-2,tooth);D(X+i+1,v-1,tooth)
    D(X+i+1,v,tooth)
  }
  P(base,[X-5,Y+1],[X-5,Y-5],[X,Y-8],[X+6,Y-5],[U-4,V-4],[U+1,V-6],[U+3,V-4],[U+1,V],[X+5,Y+1])
  P(coat,[X-5,Y-4],[X,Y-8],[X+6,Y-5],[U-5,V-4],[U-2,V-5],[U,V-3],[X+7,Y-2],[X-4,Y-1])
  L(X+5,Y-5,U-3,V-4,plate);L(X+6,Y-2,U,V-2,coat)
  O(U,V-4,3,2,coat);L(U-2,V-6,U+1,V-6,light)
  L(U,V-5,U+1,V-5,'k')
  for(let i=8;i<length;i+=6){
    const v=Q(Y-tilt*i/length)
    L(X+i,v,X+i,v+2,tooth);L(X+i+1,v,X+i+1,v+1,tooth)
  }
  O(X-1,Y-6,6,6,coat)
  P(low,[X-6,Y-5],[X-3,Y-9],[X+6,Y-7],[X+4,Y-3],[X-5,Y-3])
  S(X-3,Y-6,T?'rrgkkk/.rggk':'.gywkk/.yykk/.ggkk')
  L(X-4,Y-10,X+3,Y-9,plate,2)
  L(X-3,Y-11,X+1,Y-11,light)
  L(X-4,Y-8,X+6,Y-7,'k',2)
  if(T){P('I',[X-6,Y-5],[X-10,Y-13],[X-2,Y-8]);L(X-6,Y-5,X-10,Y-13,'J')}
  return {x:U,y:Q((V+chin)/2)}
})

// A folded knee makes the short hop legible even while the whole animal
// is in the air. The sac contracts behind the tongue on the contact beat.
family('frog frog_bull frog_devil tadpole_dart tadpole_toad tadpole_gasbag',(p,s,m,n)=>{
  const {put:D,poly:P,oval:O,stamp:S,line:L}=p
  const {step,wind:w,strike:a,returning:r,hurt:h}=m
  const bull=n===1,devil=n===2,dart=n===3,toad=n===4,gas=n===5
  const [low,body,mid,bright,lit,belly]=['ABCDEy','AABCDg','GHIJog','kdbicw','kdfeDl','AetBCF'][n]
  const [wide,height,cheek]=[[9,11,8],[15,17,13],[14,16,13],[7,9,6],[12,14,10],[10,12,9]][n]
  const cue=beat(s),hop=-(s.beastCue||0),jump=hop>0?sin(hop*PI):0
  const kick=hop>0?sin(min(1,hop*1.55)*PI):0
  const x=Q(a*3-w*2-3*recoil(s,m)+step),y=Q(w*2-a+h*3-jump*3+r)
  const u=x-wide*.38,v=min(-7,-Q(wide*.78)-1,y-height)
  const X=x+Q(cheek*.71+4*a-w+2*jump),Y=v-Q((bull?6:4)+3*cue+3*w+1.5*h-2*a)
  const gape=Q(a*(devil?6:4)+cue*(gas||devil?6:1)+2*r)
  const far=Q(jump*5+2*max(0,-step))
  limb(p,[[X-1,v,2],[X+2,-4-far,1],[X+5,-3-far,1]],low,body)
  O(u,v,wide,wide*.78,body);O(u-1,v-2,wide-1,wide*.61,mid)
  P(bright,[x-wide,v-3],[X,v-1],[X+1,Y-2],[x-2,v-wide*.78])
  const radius=max(2,Q(cheek*(bull||toad ? .6 : gas ? .45 : devil ? .41 : .5)+.6*m.breath+(n>2?2:3)*w-2*a+cue*(bull?5:-2)))
  const throat=min(-radius-1,Y+Q(cheek*.53+3+gape*.3))
  O(X+1,throat,radius+2,radius,low)
  O(X+1,throat-1,radius+1,radius,devil?'m':gas?'D':bull?'o':'C')
  O(X+2,throat-2,radius,radius-1,devil?'j':belly)
  if(bull||toad){L(X+2,throat+1,X+5,throat-3,bull?'y':'E',2);D(X+5,throat,'w')}
  if(radius>3)L(X+radius,throat-4,X+radius-1,throat-2,'w')
  if(toad||gas){
    const U=x-7,V=v-6+Q(cue*3)
    const R=Q(8+m.breath+w-4*cue)
    O(U,V,R+1,R+1,low);O(U-1,V-1,R,R,'C');O(U,V-2,R-1,R-1,toad?'D':'l')
    S(U-4,V-R,'.FF/FF/.E')
    if(gas){
      O(U-6,V-3,5,5,'B');O(U-7,V-4,4,4,'D')
      S(U-9,V-6,'.EE/E')
      S(U+2,V-R-5,'.Dl/.l/..D/D')
    }
  }
  // The near hip folds over the shin. The five markings on the knee
  // remain on the thigh when the heel reaches behind the belly.
  const U=Q(u-(bull||toad?5:3)+step*2),V=Q(v-1+jump*3)
  const heel=Q(U-wide*.8-kick*10),pad=Q(-3-3*jump-2*max(0,step))
  limb(p,[[U,v+3,3],[heel,pad-2,2],[heel+3,pad+1,1]],low,mid)
  L(heel,pad,heel+5,pad,bright)
  if(!dart)S(heel-1,pad-1,toad?'ffsss/.ffss/.fff':devil?'HHIII/.IJJJ/.HII':'BBCCC/.BDDD/.BCC')
  O(U,V+2,wide*.63,wide*.61,body);O(U-1,V,wide*.5,wide*.49,mid)
  P(bright,[U+2,V-3],[U,V-wide*.5],[U-3,V-3],[U-5,V+1])
  L(U-1,V-3,U-4,V,lit)
  if(dart||bull||devil)S(U-3,V-1,'.kk../.kk.k.../....k/k')
  else{D(U,V,lit);D(U-2,V+2,bright)}
  const paw=Q(x+3+4*step+6*jump+5*a),foot=Q(-2-3*jump-2*m.other)
  limb(p,[[X-cheek+1,Y+3,dart?2:4],[x-2,foot-4,bull||toad?3:2],[paw,foot,1]],low,mid)
  L(X-cheek,Y+3,x-2,foot-5,bright);L(x-2,foot-5,paw,foot-1,lit)
  for(let i=0;i<3;i++){
    L(paw,foot,paw+i*2,foot+1,bright)
    D(paw+i*2,foot+1,dart?'o':lit);D(paw+i*2+1,foot,bright)
  }
  // Offset the far eye, preserving the wedge of brow and the turned jaw.
  const nose=X+cheek,lip=Y+2
  if(gape){
    P('G',[X-cheek+2,lip],[nose,lip-1],[nose-1,lip+gape],[X-2,lip+gape-1])
    L(X,lip+gape-2,nose-1,lip+gape-1,'r')
    P(mid,[X-cheek+2,lip],[nose,lip+gape],[nose-2,lip+gape+2],[X-3,lip+gape])
    L(X-2,lip+gape,nose,lip+gape,belly)
  }
  O(X,Y-1,cheek,devil||bull?5:3,body)
  O(X,Y-2,cheek-1,devil||bull?4:3,mid)
  if(bull||devil||toad)O(X+1,Y-2,cheek-4,4,mid)
  L(X-cheek+2,lip-2,X,lip,low)
  L(X,lip,nose-1,lip-1,low);L(X,lip+1,nose-1,lip,belly)
  function eye(far){
    const ex=X+(far?cheek-(dart?3:4):-Q(cheek*.5))
    const ey=Y-Q(cheek*(devil ? .58 : .64))-(far?1:0)
    const size=dart?2:bull?5:n===0?3:4
    O(ex,ey+1,size,size+1,body)
    O(ex,ey,size,size,body)
    O(ex,ey-1,size,size-1,bright)
    L(ex-1,ey-size,ex+1,ey-size,lit)
    if(devil){
      const side=far?1:-1
      P('o',[ex-3,ey-2],[ex+3,ey-1],[ex+6*side,ey-10])
      L(ex+side,ey-3,ex+6*side,ey-10,'y')
    }
    if(!far)L(ex-size-1,ey+1,ex-size-4,ey+4,lit)
    if(h>.5)L(ex-size+1,ey,ex+size,ey,low)
    else if(!devil){
      const sleepy=toad||bull||gas
      O(ex,ey+1,size-1,size-1,low)
      O(ex+1,ey+1,dart?2:size-2,dart?1:2,'w')
      if(sleepy){
        L(ex-size+2,ey-1,ex+size-2,ey,'k',2)
        L(ex+2,ey,ex+2,ey+1,'k')
      }else{
        L(ex+1,ey,ex+2,ey,'k',2)
        D(ex+1,ey-1,'w')
      }
    }else{
      O(ex+1,ey,size-1,2,low)
      L(ex,ey-1,ex+size-1,ey,devil?'g':'y');D(ex+1,ey,'k');D(ex+2,ey,'k');D(ex+1,ey-1,'w')
      if(!dart){
        L(ex,ey+1,ex+size-2,ey+1,devil?'o':'g')
        D(ex+size-1,ey,devil?'y':'g')
        L(ex-size,ey-3,ex+size-1,ey-2,lit);L(ex-size+1,ey-1,ex-1,ey,mid)
      }
    }
  }
  eye(true);eye(false)
  L(X-3,Y-2,X+3,Y-3,bright,2)
  D(nose-2,Y-1,low);L(X-1,Y-1,X+2,Y-2,bright)
  L(X-3,lip,nose-2,lip-1,'k')
  if(bull||toad||devil) L(X-2,lip-1,X+2,lip-1,body)
  if(gape>2){P('G',[X-4,lip+1],[nose-3,lip],[nose-4,lip+gape],[X-3,lip+gape]);L(X,lip+gape-1,nose-4,lip+gape-1,'r',2)};if(bull)S(X-5,Y-1,'C..D/.DD')
  if(devil){D(X+2,lip+1,'w');D(nose-3,lip+1,'w')}
  return {x:nose,y:lip+Q(gape*.45)}
})

// Flight is a shoulder beat, followed by the folding wrist, then by the
// outermost vanes. Opening the feet brakes the descent of the snatchers.
family('harpy harpy_snatcher harpy_roc harpy_griffin harpy_gale harpy_storm harpy_tempest',(p,s,m,n)=>{
  const {poly:P,put:D,line:L,stamp:S,oval:O}=p
  const {wind:w,strike:a,hurt:h,returning:r,step}=m
  const bird=n===2||n===3,griffin=n===3,storm=n>=4
  const [shade,feather,bar,glint,hair]=['kdfsm','GHrhm','mJhaw','mjgyw','dbicb','kdfcg','dzpvc'][n]
  const t=(s.time||0)*(bird?8.7:11)+(s.variant||0)*1.27
  const cycle=sin(t+.55*step),flap=sin(t-.65+.6*step)
  const x=Q(3*a-3*w-4*recoil(s,m)+step),y=Q(-14+2*a-2*w+2*h+r+cycle)
  const reach=[10,10,12,14,9,10,11][n]
  function wing(far){
    const side=far?1:-1
    const wristX=x+Q(side*(far?4:5)-5*a+2*w-3*h-3*s.walk)
    const wristY=y-Q(8+cycle*4+4*w-3*a-4*r+2*h)+(far?-2:0)
    const count=griffin?6:5
    for(let i=count-1;i>=0;i--){
      const u=i/(count-1),fold=sin(t-.7-.4*u+.5*step)
      const length=reach-u*3+(far?-4:0)+w*3+2*a
      const angle=.78-1.03*u+fold*.51-.48*a+.36*h+.18*w+(far?.14:0)+.12*s.walk
      const tipX=Q(wristX+side*length*cos(angle)-7*a-(far?u*6:0))
      const tipY=min(-3,Q(wristY-length*sin(angle)+u*5+h*4-r*4-(far?1:0)))
      const ex=wristX-side*i,ey=wristY+i
      const light=far?bar:i%2?bar:glint
      P(shade,[ex,ey],[tipX,tipY],[tipX,tipY+1],[ex,ey+5])
      P(far?feather:bar,[ex,ey],[tipX,tipY],[Q((tipX+ex)*.5),Q((tipY+ey)*.5)+2],[ex,ey+2])
      L(ex,ey,tipX,tipY,light)
      if(storm&&i%2===0)L(tipX,tipY,tipX+side*2,tipY-2,glint)
      if(!far&&i%2===0)L(ex,ey+1,tipX+3,tipY+1,bar)
    }
    P(feather,[x+(far?1:-4),y],[x+side*5,y+3],[wristX+side*5,wristY+4],[wristX,wristY-1])
    L(wristX,wristY-1,x+(far?1:-2),y,bar,2)
    if(!far){
      L(wristX,wristY-2,x-3,y-7,glint)
      L(wristX-1,wristY-1,x-5,y-4,glint,2)
      for(let i=0;i<3;i++){
        const X=wristX+i*2,Y=wristY+1+i*2
        L(X,Y,X-2,Y+3,shade)
        L(X-1,Y,X-4,Y+2,bar);D(X-3,Y+2,glint)
      }
    }
  }
  wing(true)
  const tail=x-Q(10+2*r),low=min(-6,y+Q(5+flap*2-5*a+5*h))
  for(let i=0;i<3;i++){
    L(x-2,y+2,tail+i*2,low+i*2,feather,2)
    L(x-2,y+2,tail+i*2,low+i*2,bar)
    D(tail+i*2,low+i*2,glint)
  }
  if(griffin){
    O(x-6,y+3,6,5,'j');O(x-7,y+2,5,4,'a')
    L(x-9,y+4,x-14,y+8-4*a,'a',2);S(x-15,y+8-4*a,'aayy/.yyy')
    join(p,[[x-8,y+3,1],[x-16,y+3,1],[x-18,y-1+flap*2,0]],['j',0,0,0])
    S(x-20,y-3+flap*2,'g/.g/ggg')
  }
  function foot(far){
    const claw=!!s.alt===far
    const X=x+Q((far?-3:3)+a*(claw?10:8)+w*2-step-2*h)
    const Y=min(-3,y+Q((far?11:10)-w*2-a*(claw?7:2)-3*h+(far?-1:1)*flap))
    const knee=x+Q((far?0:4)+5*a)
    L(x,y+2,knee,y+6,far?shade:feather,2)
    L(knee,y+6,X,Y,far?'j':'g',2)
    if(!far)L(knee+1,y+5,X+1,Y,'y')
    if(a>.3){
      S(X,Y-2,'..yyww/.gg..w/gyyy../...yww/.....w')
    }else S(X-1,Y,far?'jjgg/g.j.a/.a.a':'ggggy/y.y.w/.w.w')
  }
  foot(true)
  O(x,y+1,4,5,feather);O(x+1,y-1,3,4,bar)
  S(x,y-4,storm?'cccw/ccww/bicw/.iic':'ssww/wwww/yyss/.jjj')
  foot(false)
  wing(false)
  const X=x+Q(6+2*a-w-2*recoil(s,m)),Y=y-Q(6-2*a+2*w+3*h)
  O(X-2,Y+2,3,4,bird?'s':hair)
  if(bird){
    S(X-6,Y-6,'...w...w/..www.ww/.wwwwwww/..swwwwwww/..swwNkwww/sswwwwyggoo/.swwsww.ggoo/sswswsw...J/.swsw.w/ss.w')
  }else{
    P(hair,[X-6,Y+2],[X-10,Y+1+flap*2],[X-3,Y-5],[X+1,Y-4],[X-2,Y+4])
    O(X,Y,4,3,n===1?'h':'a')
    S(X-3,Y-4,n===1?'..JIIJ/.Jhhaa/Ihhkkh/IhhyhaN/IhhJjj/.jjhh':'.hhyy/.yhyyy/mhhkkh/mhykyya/mhhym/.jjaa')
    L(X-7,Y-2,X-1,Y-5,storm?glint:'a')
    if(storm){
      P(bar,[X-4,Y-1],[X-8,Y-9],[X-1,Y-4])
      S(X-4,Y-7,n===4?'c...c/cc..w/.ccww/..www':'y..y.y/gg.gyg/.gggyg/.ywwy')
      if(n===6)L(X-3,Y-6,X-8,Y-10,'w')
    }
    if(n===1)S(X-3,Y-8,'w...w/y...y/.g..g/.gggg')
    if(n===5||n===6)S(x-4,y-5,'.yg/yggg/.y..g/..cy/...w')
    if(n<2){S(x-1,y-2,n?'oyy/.yyg/.aj':'ssw/sww/.gg');S(X-4,Y+2,'m.m/..j')}
    L(X+1,Y-2,X+4,Y-1,n===1?'G':'d')
    L(X+3,Y,X+5,Y,'g')
  }
  return {x:X+5,y:Y+1}
})

// Quills grow in overlapping rows along the spine. A hit raises the
// rearward guard hairs. Quill and Thornback brace against the shot.
family('hedgehog hog_porcupine hog_quill hog_thornback',(p,s,m,n)=>{
  const {line:L,put:D,oval:O,stamp:S,poly:P}=p
  const {wind:w,strike:a,returning:r,hurt:h,step}=m
  const [low,back,side,tip]=['Nmja','kdfy','dfsi','GHJo'][n]
  const small=n===0,quill=n===2,fire=n===3,shot=n>1
  const l=[7,9,10,10][n],x=Q((shot?-3:3)*a-2*w+step-3*recoil(s,m))
  const y=min(-8,-l-3+Q(2*w+h+2*r-abs(step))),burst=beat(s)
  function leg(hind,far){
    const [swing,lift]=pace(s,far,hind)
    const u=x+(hind?-l+1:4)+(far?2:0),v=Q(u+swing*4-(hind?2:0)-step)
    const toe=Q(-2-2*lift-Number(far))
    limb(p,[[u,y+5,2],[v-1,toe-2,1.5],[v,toe,1]],low,far?low:'m')
    L(v-1,toe,v+2,toe,far?'N':'a');D(v+2,toe+1,'h')
  }
  leg(true,true);leg(false,true);leg(true,false);leg(false,false)
  O(x-2,y,l+1,l-1,low);O(x-3,y-2,l,l-2,back)
  O(x+1,y+1,l-1,l-2,'j')
  O(x+2,y+1,l-2,l-3,'a')
  const spread=quill ? .6*a-.49*w : fire ? .36*a-.4*w : 0
  O(x-3,y-3,l+1,l-1,low);O(x-3,y-3,l,l-2,back)
  const spikes=small?8:fire?13:10
  for(let row=0;row<2;row++){
    for(let i=0;i<spikes;i++){
      const k=i/(spikes-1)
      const A=-3.44+(fire?3.4:2.87)*k-.18+row*.12+(quill ? .4 : 0)+spread
      const R=l+(small?2:quill?6:5)+(i%3)*1.6+(fire?6*burst:0)-row*4+3*h+3*w-4*r
      const X=x-2+Q(cos(A)*R),Y=min(-5,y+Q(sin(A)*R))
      const U=x-4+Q((l*.68-3*row)*cos(A)),V=y+Q((l*.55-3*row)*sin(A))
      const ux=-sin(A)*2,uy=cos(A)*2
      P(low,[U-ux,V-uy],[X,Y],[U+ux,V+uy])
      P(i%2?back:side,[U-ux,V-uy],[X,Y],[U,V])
      const A1=Q(X*.63+U*.37),B1=Q(Y*.63+V*.37)
      if(n===1)L(A1,B1,X,Y,'w')
      else if(quill)L(U,V,A1,B1,'w')
      else if(fire)L(A1,B1,X,Y,i%2?'r':'o')
      else L(A1,B1,X,Y,tip)
      if(!small)D(A1,B1,'w')
      if(!row&&fire)L(A1,B1,X,Y,'r',2)
    }
  }
  O(x-2,y+1,l-3,l-4,low)
  O(x-3,y+1,l-4,l-5,back)
  S(x-6,y-2,fire?'JJ..J/.J.J./.o.J':quill?'ss.f/ff.s/.f.s':'aa.j/..a./.jj')
  const X=x+l-3+Q(2*a-2*h),Y=min(-6,y+Q(2+w-(shot?2:3)*a+2*h))
  O(X,Y,5,5,'j');O(X+1,Y-1,5,4,'a')
  P('y',[X-1,Y+1],[X+2,Y-2],[X+8,Y+1],[X+2,Y+4],[X-1,Y+3])
  O(X-4,Y-3,2,2,'m');O(X-3,Y-3,1,1,'h')
  S(X+1,Y-3,'mayy/.Nkk/.mkw')
  S(X+7,Y,'dkk/.kk')
  L(X+2,Y+3,X+6,Y+2,'m')
  if(fire)S(X-5,Y-7,'JJJ/.oor/..I')
  return shot?{x:x+4,y:y-l}:{x:X+7,y:Y+1}
})

// The pelvis rolls under the shoulder as the weight shifts onto the
// knuckles. A chimp launches off both feet. Baboons lead with the jaws.
family('monkey monkey_chimp monkey_baboon monkey_mandrill monkey_drill',(p,s,m,n)=>{
  const {stamp:S,line:L,put:D,poly:P,oval:O}=p
  const {strike:a,wind:w,hurt:h,returning:r,step}=m
  const young=!n,chimp=n===1,baboon=n===2,drill=n===4,mandrill=n>2
  const [low,body,coat,brow]=['MN4j','GGMN','MNja','kdf8','AetD'][n]
  const leap=max(0,-s.beastCue||0),cue=beat(s)
  const x=Q(a*4-w*3-3*recoil(s,m)+step),y=Q(3*w-abs(step)*2-a-3*leap+3*h+2*r)
  const hx=x-(young?5:chimp?7:5),hy=Q(y*.55)-(young?8:11),l=young?14:chimp?20:18
  const sx=x+1+Q(2*a-2*w),sy=y-l
  if(young||baboon){
    const X=hx-(young?9:7)+Q(3*sin(s.time*4)+2*step-a*3),Y=hy-Q((young?10:12)+2*w+step-5*a)
    join(p,[[hx,hy,1.5],[hx-7,hy+1,1],[X-3,Y+5,1],[X,Y,1],[X+4,Y+1,1],[X+2,Y+4,.5]],
      [body,0,0,0],[coat,0,-1,1])
  }
  function foot(far){
    const [dx,lift]=pace(s,far,true)
    const tx=hx+Q(4*dx+(far?6:-3)-4*a),ty=-2-Q(3*lift+Number(far)+2*leap)
    const thigh=hx+(young?3:5),knee=hy+3
    limb(p,[[hx,hy,3],[thigh,knee,2],[tx,ty-1,1],[tx+1,ty,1]],low,far?body:coat)
    L(tx,ty,tx+3,ty,far?body:brow);L(tx+1,ty+1,tx+3,ty+1,low)
    if(!far)L(hx-1,hy-1,thigh-1,knee-2,brow)
  }
  function arm(far){
    const [dx,lift]=pace(s,far,false),punch=(far===!!s.alt?1:.32)*a
    const U=sx+(far?(chimp?7:5):(chimp?-6:-4)),V=sy-1
    const X=Q(U+(far?(chimp?6:4):(chimp?-2:1))+dx*5+punch*(young?16:24)+w*(far?-2:-5)+5*leap+3*h)
    const Y=Q(-3-4*lift-(young?4:0)-punch*9-w*(far?1:5)-leap*4-cue*2)
    const ex=Q((X+U)/2+(far?4:-4)-3*w),ey=Q((Y+V)/2+1+2*w)
    const mid=far?body:coat
    limb(p,[[U,V,young?2:chimp?4.1:3.6],[ex,ey,young?1.5:chimp?3:2.5],[X-1,Y,2]],low,mid)
    if(!far){
      L(U-2,V-2,ex-1,ey-2,brow)
      L(ex-1,ey,X-2,Y-1,brow)
    }
    O(X,Y,2,2,low)
    S(X-1,Y-2,mandrill?'fff/fssf/dsdf/.f.df':'aaa/ayah/ajhj/j.jj')
    if(!far&&punch>.4){L(X,Y-1,X+2,Y-1,'a');L(X,Y+1,X+2,Y+1,'h')}
  }
  foot(true);arm(true)
  join(p,[[hx,hy,young?3:5],[x,sy+2,young?4:6],[sx,sy,young?4:6]],[low,0,0,0],[body,0,-1,1],[coat,0,-2,2])
  L(hx-3,hy-3,x-3,sy-5,brow)
  P(body,[x-1,sy],[sx+7,sy],[sx+3,sy+8],[x-3,sy+8]);L(sx+1,sy+4,sx+3,sy+8,brow,2)
  foot(false);arm(false)
  const X=sx+Q((young?3:chimp?5:4)+2*a-3*recoil(s,m)),Y=sy-Q(4-w-2*a+3*h+cue*4)
  const wide=young?5:6,open=Q(4*cue+2*a+2*w)
  O(X-1,Y,wide,wide+1,body);O(X-2,Y-1,wide-1,wide,coat)
  if(chimp){
    O(X-1,Y,7,7,'G')
    S(X-7,Y-5,'...MMMMM/.MMMNNNN/.MMNN/MMN/MMhaa/MMhya/MNhxa/MM')
    S(X-3,Y-4,'..ahhh.aaa/.ahyyyahhh/.MMMaaMMMM/.hhkkaawkk/.aNaaayahh/..ahNNhhha/...aahhhh/...ajaaaa')
    S(X-2,Y+1,'..yhhhy./.ahayyay/aaahhhh')
    if(open)O(X+3,Y+4,4,1+open,'G')
    S(X,Y+3+open,'mmmmmmm/.ahhhaa/..jjjj')
    if(h>.5)L(X-2,Y-1,X+6,Y-1,'M')
  }else if(mandrill){
    for(let i=0;i<4;i++){
      const u=X-4+i%2,v=Y-6+i*3
      P(i%2?coat:body,[u,v],[u-6,v+3],[u,v+4]);L(u-1,v,u-5,v+2,brow)
    }
    S(X-4,Y-5,'.ffsssff/ffkkkkdd/.dykkyyN/dbbiribb/dciriicc/dciriicf/.cirricf/.cJrJcc')
    if(open){
      O(X+2,Y+4,4,2+open*.4,'k')
      L(X,Y+5,X+4,Y+5,'r')
      S(X-1,Y+2,'yy....w/.w....w/.y')
    }
    S(X-1,Y+2+open,'ggggo/.gggg/..yy')
    if(drill){
      S(X-9,Y-12,'....BBCCCCC/...BCDCCCCCC/..BCCCggCCCD/.BBBCByyBCCC/.AAAABggAAAAAA/ABBBAAAAAAAAAAAA/....BBCCC')
    }else{
      S(X-5,Y-10,'..f...8/.df..fs/..fdffd/.dffssf')
    }
  }else{
    O(X-5,Y,2,2,'m');O(X-5,Y,1,1,'h')
    const dx=baboon?3:1
    if(open)O(X+3,Y+3,4,1+open,'G')
    S(X-4,Y-5,baboon?'ajaaaya/.yahhyya/.mNhhNkk/.ywkkhyk/..ahhhh/..jmm':'..jayy/.ayyhyy/.aNhhNk/.ykkhkk/.yhyhhy')
    if(baboon)S(X+1,Y,'mNNmmm/mahjmmNm/.jhhmmm')
    else S(X,Y,'ayhhy/ajMMy/yyyha')
    S(X+dx,Y+2+open,baboon?'mNNNm/.Nmmm':'maaaa/.jjj')
    if(h>.5)L(X-2,Y-2,X+2,Y-2,'N')
  }
  return {x:X+5,y:Y+2}
})

// The rear head keeps watch while the high and low heads trade bites.
// All three root in the same shoulder. The open jaw of the forward head
// is the point from which breath leaves the body.
family('cerberus cerb_hound cerb_fire cerb_three cerb_gate cerb_bay cerb_warden',(p,s,m,n)=>{
  const {oval:O,poly:P,box:B,put:D,stamp:S,line:L}=p
  const {strike:a,wind:w,returning:r,hurt:h,step}=m
  const gate=n===4,bay=n===5,crown=n===6,tri=n===3,large=tri||crown
  const [low,body,shade,lit,eye]=['kdf8o','GzdpJ','GHIno','kdf8r','kdfsw','kzdvc','kdibc'][n]
  const l=large?17:14,rad=large?11:9
  const x=Q(4*a-3*w-4*recoil(s,m)+2*step),y=Q(3*w+4*h+2*r-abs(step)*2)-(large?24:22)
  const hx=x-l-Q(a*4),hy=y-Q(2*w),sx=x+10,sy=y-1+Q(2*a)
  const time=s.time||0,howl=bay?1:0
  const tail=Q(hx-18-4*a),tip=Q(y+7+3*sin(time*3)-4*h+3*w)
  join(p,[[hx,hy,3],[hx-10,hy+9,3],[tail,tip+1,2],[tail-2,tip-5,1]],[low,0,0,0],[shade,0,-1,1])
  if(n>=1&&n<4)S(tail-5,tip-11,'..J/o.J..r/.rJ.J/.JgJJ/.JygJ/..yy')
  function paw(front,far){
    const [stride,lift]=pace(s,far,!front)
    const U=front?sx:hx,V=front?sy:hy
    const swipe=front&&!far?a:0
    const X=Q(U+8*stride+(front?(far?-4:9):far?4:-4)+(front?9*a:-5*a)-2*swipe)
    const Y=-3-Q(2*Number(far)+6*lift+3*swipe+2*Number(!front)*a)
    const K=U+(front?-2:5),Z=V+8
    const color=far?body:shade
    limb(p,[[U,V,rad-2],[K,Z,4],[X-2,Y-3,2.5],[X,Y,2]],low,far?low:body)
    if(!far){
      P(color,[U-5,V-3],[U+2,V],[K+1,Z],[X-2,Y-4],[K-3,Z])
      L(U-4,V-4,K-3,Z,lit)
      L(X-4,Y-6,X,Y-1,shade)
    }
    O(X+2,Y,5,2,low)
    O(X+2,Y-1,4,1,color)
    for(let i=0;i<3;i++){L(X+1+i*2,Y,X+2+i*2,Y+1,far?'f':'s');D(X+2+i*2,Y+2,far?'d':'w')}
    if(gate||crown)S(X-5,Y-9,'..sss/..ffwss/.gggoyy')
  }
  paw(true,true);paw(false,true)
  join(p,[[hx,hy,rad],[x-3,y,rad-2],[sx,sy-1,rad+1]],[low,0,0,0],[body,-1,-1,1],[shade,0,-3,3])
  paw(false,false)
  function head(slot){
    const rear=slot===0,high=slot===1,dir=rear?-1:1
    const fast=!!s.alt===high
    const bite=rear?(s.backhit?h:.2*a):fast?a:max(r,.28*a)
    const breath=rear||high?0:s.breath||0
    const R=large||high?8:6
    const reach=rear?-l-1:high?3:l+9
    const A=x+reach+Q(dir*(bite*10-3*w-4*h+breath*3))
    const V=high?(large?27:24):rear?(large?16:14):(large?9:7)
    const Y=Q(y-V+sin(time*3+slot*1.6)*1.5+3*bite+4*h-w*(high?5:2)-howl*3)
    const X=d=>A+dir*d
    const run=high?x:rear?x-2:sx
    const chin=Q(w*2+3*bite+4*breath+howl*2+r)
    const up=high&&bay?8:Q(2*w+2*howl+h)
    const blaze=(tri||n===2)&&slot===2
    const icy=tri&&rear,toxic=tri&&high
    const glint=icy?'c':toxic?'l':blaze?'J':eye
    join(p,[[run,y-1,rad-1],[X(-5),Y+7,R-1],[A,Y,R]],[low,0,0,0],[body,-1,-1,1],[shade,0,-2,3])
    // Fur scallops break up the back plane and keep the other necks clear.
    for(let i=0;i<3;i++){
      P(i===0?shade:body,[X(-4),Y-4+i*4],[X(-10-i%2),Y+1+4*i],[X(-3),Y+4+i*4])
      L(X(-5),Y-4+i*4,X(-9),Y+4*i,i===0?lit:shade)
    }
    P(low,[X(-6),Y-3],[X(-8),Y-12],[X(1),Y-4])
    P(shade,[X(-5),Y-4],[X(-7),Y-11],[X(-1),Y-4])
    L(X(-6),Y-11,X(-1),Y-5,lit)
    P(body,[X(0),Y-3],[X(3),Y-10],[X(5),Y-2])
    L(X(2),Y-6,X(3),Y-10,lit)
    // Taper the muzzle up into a dark nose. The lower jaw opens beneath
    // the fixed upper canines and rolls back under the eye after the bite.
    const U=X(12),snout=Y+1-up
    P('k',[A,Y+1],[U,snout+1],[X(12),snout+4+chin],[X(1),Y+6])
    P('H',[X(3),Y+3],[X(9),snout+2+chin],[X(5),Y+5+chin])
    P(body,[A,Y+3],[X(5),Y+4+chin],[X(11),snout+3+chin],[X(10),snout+6+chin],[X(1),Y+7+chin])
    L(X(5),Y+4+chin,X(11),snout+3+chin,lit);L(X(2),Y+3,X(6),Y+4,'r')
    P(shade,[X(-4),Y-5],[X(3),Y-6],[X(7),Y-3],[U,snout-3],[X(11),snout+2],[X(3),Y+1],[X(-3),Y+4])
    P(body,[X(-4),Y-1],[X(3),Y-1],[X(3),Y+1],[X(-3),Y+6])
    L(X(1),Y+2,X(-2),Y+5,lit)
    L(X(6),Y-3,X(11),snout-3,lit);P('k',[X(10),snout-3],[X(14),snout-3],[X(13),snout],[X(11),snout+1])
    D(X(11),snout-3,'f')
    L(X(4),Y+2,X(10),snout+2,low)
    for(const i of [5,10]){
      const v=Y+2-Q(up*i/13)
      L(X(i),v,X(i),v+2,'w');D(X(i-1),v,'s')
    }
    L(X(-2),Y-4,X(5),Y-1,low,2)
    L(X(1),Y-3,X(4),Y-2,glint);D(X(2),Y-2,glint)
    D(X(3),Y-2,'y')
    L(X(-1),Y-6,X(4),Y-3,lit);L(X(-2),Y-1,X(2),Y,shade);L(X(-2),Y-4,X(2),Y-5,shade)
    if(blaze){
      const t=Q(2*sin(time*9))
      P('I',[A-6,Y-5],[A-5,Y-16+t],[A-1,Y-10],[A+2,Y-14-t],[A+5,Y-5])
      S(A-4,Y-12+t,'.J...o/..Joo/..oJ.J/.ogogJ/Joygog/JgygoJ')
    }else if(n===1||n===2||icy){
      P(icy?'i':'a',[X(-3),Y-5],[X(-7),Y-12],[X(2),Y-6])
      L(X(-7),Y-12,X(-2),Y-7,icy?'c':'w')
    }else if(toxic){
      S(A-6,Y-14,'D....l.....D/.D..lll..DD/.Dl..l..Dl/..ll.DDll/..ClDClDC/..BCDDBBC')
    }else if(crown){
      S(A-6,Y-13,'g.....g.....g/yg...gyg...gy/.gg..ggg..gg/.yyyyyyyyyyy/..gggccgggg/..aggggggaa')
    }else if(gate){
      S(A-7,Y-10,'...sss...sss/...ssf...ssf/..ssfffffffs/..fffsffssff/.sgfffgfffgff')
    }
    if(high){
      for(let i=0;i<3;i++){
        L(A-9+i*3,Y+4+i,A-8+i*3,Y+11+i%2,body,2)
        L(A-9+i*3,Y+3+i,A-9+i*3,Y+7+i,shade)
      }
      L(A-10,Y+7,A-5,Y+10,low,2);L(A-5,Y+10,A+1,Y+7,low,2)
      for(let i=0;i<4;i++)D(A-8+i*3,Y+10-abs(i-1),n>=4?'g':glint)
    }
    return {x:U,y:snout+3+Q(chin*.4)}
  }
  head(0);head(1)
  paw(true,false)
  const point=head(2)
  L(sx-9,sy+3,sx-4,sy-1,shade,2);L(sx-4,sy-1,sx+2,sy,lit)
  L(hx-3,hy,hx+2,hy+3,shade)
  if(gate){
    P('d',[x-12,y-5],[x,y-10],[sx+4,y-2],[sx,y+7],[x-8,y+4])
    S(x-13,y-7,'...sss..sss..sss/..swws..sws..sws/.sssfssssfssssfss/ssfffffffffffffffs/ssffggfffsfffggffs')
  }
  // Two links cross the chest on the chained guardians. The hunting
  // hounds keep only the last broken link.
  const yoke=y+2+Q(step*.8)
  for(let j=-1;j<=1;j+=2)for(let i=0;i<(n===1?3:6);i++){
    const X=x+j*(12-2*i),Y=yoke-5+i
    L(X,Y,X-j*2,Y+2,low,2);D(X,Y,lit);D(X-j,Y+1,n>=4?'g':shade)
  }
  if(crown||gate||bay)S(x-4,yoke,'..wwwww/.wsswwws/.wkkskks/.wkkskks/..ssksw/...www')
  else if(n!==1)S(x-2,yoke,'..g/.gyg/goyog/.gog/..j')
  return point
})

// A constrictor opens one loop at a time. A spitter folds its hood as
// the jaw shoots forward, then sways back while the muzzle recoils.
family('snake snake_viper snake_cobra snake_basilisk snake_python snake_anaconda snake_titan',(p,s,m,n)=>{
  const {line:L,stamp:S,put:D,poly:P,oval:O}=p
  const {wind:w,strike:a,hurt:h,step,returning:r}=m
  const viper=n===1,cobra=n===2,basilisk=n===3,titan=n===6,big=n>=4,hood=basilisk||cobra
  const [low,body,belly,light,shine]=['ABDCy','BCEDy','kdfgy','ABtDl','Aetcw','ABCDl','dzpvw'][n]
  const R=[3,3,3,3,4,6,6][n],height=[15,16,18,18,24,36,34][n]
  const cue=beat(s),t=s.time*3+(s.stride||0)*s.walk
  const x=Q(1.5*step-3*recoil(s,m)),lift=Q(1.3*sin(t))
  const X=x+Q((n===5?9:big?6:3)+a*(big?12:9)-5*w-3*r+step),Y=min(hood?-11:-9,-height+Q(lift+(hood?-2:3)*w+5*h+5*a-5*cue))
  const tail=x-(n===5?33:big?27:15),tip=Q(-5+3*sin(t-.5)-4*h)
  const top=big?['c','D','v'][n-4]:shine
  join(p,[[tail,tip,0],[tail+6,-5+2*sin(t),1.6],[x-7,-R-2,R],[x,-R-1,R]],
    [low,0,0,0],[body,0,-1,1])
  const bands=big?2:1
  for(let i=0;i<bands;i++){
    const u=x-3+Q(i*4*a),v=-R-1-i*(2*R-1)
    const b=Q((n===5?16:big?12:5)-2*i+step*2+a*2)
    const z=Q(2*sin(t+i)+3*w*i)
    join(p,[[u-b,v-1,big?R-2:2],[u-4,v-z-1,R],[u+3,v-2,R],[u+b,v-2,2]],
      [low,0,0,0],[body,0,-1,1],[belly,0,-2,2])
    L(u-4,v-z-R,u+1,v-R-1,light)
    if(big){
      join(p,[[u-b,v-1,R-2],[u-b+5,v-1,R-1],[u+1,v-z-1,R-2]],
        [body,0,0,0],[top,0,-2,2])
      L(u-b,v-3,u-b+3,v-3,shine,2)
      L(u-b+4,v-2,u-b+3,v,belly)
      L(u-b+5,v-3,u-b+7,v-2,body)
    }
  }
  const shoulder=x+Q((n===5?11:big?9:5)+a*6),base=-R-3
  const bend=x-Q((n===5?10:big?7:3)+3*w-6*a)
  const curve=Q((base+Y)*.5)
  const spine=[[x-4,base,R],[shoulder-2,base-2,R+1],[shoulder,curve+3,R],[bend,curve-3,R*.95],[bend+1,Y+1,R*.67],[X,Y,R]]
  join(p,spine,[low,0,0,0],[body,0,-1,1],[belly,0,-2,2])
  L(shoulder-5,curve,shoulder-2,curve+3,light)
  if(big){
    const bank=[[x-2,base-1,R-2],[shoulder-3,base-2,R-1],[shoulder,curve+2,R-1],[x,curve-1,R-1],[bend+1,curve-4,R-2],[bend+1,Y+1,R-2]]
    join(p,bank,[top,0,-1,1])
    L(shoulder-6,curve+1,shoulder-3,curve+4,belly)
    L(shoulder-2,curve+1,shoulder-5,curve+4,shine,2)
    L(shoulder-4,curve-1,shoulder+1,curve-1,body)
    L(bend+3,curve-2,bend+8,curve-2,belly,2)
    L(bend+3,curve-5,bend+6,curve-4,shine)
    L(bend+1,curve-7,bend+2,curve-4,body,2)
    L(x-1,curve-1,x+1,curve-1,body,2)
    L(x+3,curve,x+5,curve,shine)
    L(shoulder+1,curve+2,shoulder-1,curve+5,belly)
    L(shoulder+3,curve+4,shoulder+2,curve+7,body)
    L(bend+1,curve-4,bend+4,curve-1,light)
    L(x,base-1,shoulder-1,base-3,light)
    L(shoulder,curve+6,shoulder-2,curve+9,low)
    D(shoulder-3,curve+1,shine)
  }
  if(hood){
    const u=X-5,v=Y+2,b=Q(8+2*w-3*a)
    if(cobra){
      O(u,v,b,8,body);O(u,v,b-2,6,'f');O(u,v,b-3,5,'g')
      L(u,v-2,u+1,v+5,'y',2);S(u-4,v-3,'.dkd/.kfk/..k')
    }else for(let i=0;i<4;i++){
      const U=u-b+Q(abs(i-1.5)*2),V=v+i*5-10
      P('C',[u+2,v+2],[U,V],[u-2,v+4])
      L(u+1,v+1,U,V,'l')
    }
    L(u+3,Y,u+3,v+4,low,3)
  }
  const l=big?11:6,gape=Q(2*a+4*w+2*r+3*cue)
  if(gape){
    P('G',[X-3,Y],[X+l,Y+1],[X+l-1,Y+gape+2],[X-1,Y+5])
    L(X-1,Y+2,X+1,Y+gape+2,'r')
  }
  P(low,[X-3,Y],[X+l-1,Y+gape+2],[X+l-2,Y+gape+3],[X-2,Y+5])
  L(X+2,Y+gape+3,X+l-1,Y+gape+2,big?belly:'y')
  P(body,[X-7,Y-1],[X-2,Y-(big?6:4)],[X+4,Y-4],[X+l,Y-1],[X+l,Y+1],[X-3,Y+1])
  P(light,[X-6,Y-1],[X-2,Y-(big?6:4)],[X+3,Y-4],[X+5,Y-2],[X,Y-2])
  L(X+4,Y-2,X+l-1,Y-1,belly)
  L(X+1,Y+1,X+l-2,Y+1,low)
  D(X+l-1,Y-1,low)
  if(big){
    O(X,Y-1,8,5,body)
    L(X-7,Y-3,X-5,Y-5,belly,2)
    P(top,[X-7,Y-1],[X-3,Y-6],[X+4,Y-4],[X+8,Y-1],[X,Y+1])
    S(X-5,Y-4,'kA....AA/.kAAkkAA/..ywykk/..yyggg')
    L(X-4,Y-5,X+1,Y-6,shine)
    L(X-5,Y+1,X-2,Y+3,'y',2)
    L(X-1,Y+4,X+3,Y+3,'y')
    L(X+5,Y,X+9,Y,belly)
    L(X,Y+1,X+9,Y+1,low)
    L(X-4,Y+1,X-1,Y+2,'y')
    L(X-8,Y-3,X-5,Y-1,low,2)
    D(X+8,Y-1,low)
    if(gape>2){
      P('G',[X,Y+2],[X+9,Y+2],[X+9,Y+gape+3],[X,Y+gape+2])
      L(X+1,Y+gape+1,X+7,Y+gape+1,'r',2)
    }
  }else S(X-2,Y-3,'gkk/.gy')
  if(gape>1||viper){
    L(X+l-2,Y+2,X+l-3,Y+4,'w')
    if(big)L(X+2,Y+2,X+2,Y+4,'y')
  }
  if(a>.3&&!hood){
    L(X+l,Y+2,X+l+6,Y+3,'r');D(X+l+7,Y+2,'3');D(X+l+7,Y+4,'3')
  }
  if(titan){
    P('a',[X-2,Y-3],[X-9,Y-11],[X+1,Y-5])
    L(X-9,Y-11,X-2,Y-5,'w')
    L(X-1,Y-5,X-4,Y-10,'y')
  }
  if(viper)L(X-2,Y-3,X-6,Y-6,'E')
  if(basilisk)S(X-5,Y-8,'g..y..g/ggyyygg/.gygyg/.ggggg/.ggg')
  return {x:X+l,y:Y+1}
})

// Before the change, the same silver brow, scarf and teeth mark the
// villager as his wolf. Each fist has its own guard and recovery.
family('werewolf wolf_howler wolf_alpha wolf_moonmad wolf_scent wolf_maneater wolf_lycan',(p,s,m,n)=>{
  const {oval:O,stamp:S,line:L,poly:P}=p
  const {step,wind:w,strike:a,hurt:h,returning:r}=m
  const call=n===1||n===3,regal=n===2||n===3,low=n===4,big=n===5,mage=n===6
  const [dark,wool,silk,scarf,hem]=['MNjrH','dbicb','jaysf','fisib','kdfrn','kdfrn','zpvnr'][n]
  const q=recoil(s,m),wide=big||low?6:5
  const hip=Q(step-2*w+2*a-q),base=Q(-11-2*abs(step)+2*w+h+r+(low?1:0))
  const x=hip+Q((low?4:1)+4*a-2*w-2*q+step)
  const y=base+Q((low?-7:n===3?-8:big?-10:-9)-.7*m.breath+h-a+2*w)
  const u=x+Q((low?3:big?2:1)+a-w-2*q),v=y+Q(-10+a+(call?-3:1)*w-h)
  for(const far of [true,false]){
    const side=far?1:-1,bend=far?m.lift:m.other
    const toe=Q(side*(wide+5*step+3*a)+w*side+2*h)
    const sole=Q(-3-4*bend-(far?1+2*w:0))
    const knee=Q((toe+hip)/2+2+3*bend+2*w),kneey=Q((base+sole)/2-bend)
    limb(p,[[hip+side*2,base,2.4],[knee,kneey,2],[toe,sole,1.4]],far?'k':'G',far?'G':'M')
    if(!far)L(knee-1,kneey-1,knee+1,kneey-1,'4')
    S(toe-2,sole,far?'GGMM/.GGGMM/GGGGGG':'MNNN/.MNN44/MMMMMMM')
  }
  const tail=x-11-Q(3*a+3*s.walk),end=y+Q(1.8*sin(s.time*5)+3-6*a+2*w+2*step)
  limb(p,[[x,y,2],[tail+5,y+1,1],[tail,end,1]],hem,scarf)
  P(scarf,[tail+1,end-1],[tail-5,end-3*step+1],[tail,end+2])
  function hand(far){
    const dir=far?1:-1,punch=(!!s.alt===far?a:0)
    const swing=step*dir*5
    const X=Q(x+(far?10:-2)+dir*(big?2:0)-swing-w*4+punch*(far?4:18)+h*dir)
    const Y=Q(y+(far?1:8)+(low?3:0)-(call?3:0)+2*step*dir-punch*(far?0:8)-h*5-3*w)
    const elbow=Q(x+dir*(big?9:6)-swing*.5-2*w+(far?3:12)*punch)
    const height=Q(y+6-4*punch-(call?2:0)+2*step*dir-2*h)
    limb(p,[[x+dir*4,y+1,big?4:3],[elbow,height,big?3:2]],dark,wool)
    limb(p,[[elbow,height,big?3:2],[X,Y,2]],'m',far?'x':'h')
    S(X-1,Y-2,mage?'..q.q/.hqhq/xhhx/.xx':big?'.qqqq/qhhhxh/hhhhxx/hxhhx/.xxm':'.qqh/hhhx/hhxx/.xm')
    if(!far){
      O(x-4,y+2,big?4:3,big?4:3,wool)
      if(regal)S(x-7,y,'..www/.swsss/sfffff/.fffd')
      else L(x-5,y,x-3,y,silk)
    }
  }
  hand(true)
  join(p,[[x,y+1,big?7:5],[hip,base-3,4],[hip,base-1,4]],[dark,0,0,0],[wool,1,-1,1])
  P(silk,[x+1,y+1],[x+5,y+1],[hip+4,base-4],[hip+1,base-3])
  S(hip-4,base-3,'GGGGGGggGG/MMMMMMgjMM')
  if(regal||call)S(x-9,y-5,'w....ww/ww..swss/.wwswwwws/swwwwwss/.ssssssff/..fffff')
  if(mage)P('p',[hip-3,base-2],[hip+4,base-1],[hip-6,base+7])
  // A level brow, clean light across the cheek, tapered beard.
  S(u-5,v,'...4444/..44jjNNN/.NNNNNhhqh/MNNNhhhqqh/MMNNhhNNMM/xhMNhxhwkk/.xMNhhhxhhq/.MMNNhhNNNN/..MNNNhhhN/...MMNNNNN/.....MMM')
  if(low)S(u-6,v-1,'...fffff/..fdddfff/.dddddkkddf/ddddkkkkddd/dddk...kk/ddd/dd')
  if(big)S(u-2,v+7,'MNNNNNNN/MNNwwwwwN/.NNNNNNN/..MMMMM')
  if(call){
    S(u+1,v+6,'hxhqq/.NMMM/.Nwkk/.NNN')
    if(n===1)S(u-6,v-3,'..w...ww/.swwswwww/swwwwsssss/ssssfffss/.fffd')
  }
  if(regal){
    S(u-7,v-3,'w........g...w/ww......ygy.sw/.swwssssygysw/..sfffggwggff/...ffffgjgff')
    if(n===3)S(u,v-7,'..ccc/.cw/cw..c/.cwc/..c')
  }
  if(mage){
    S(u-7,v-4,'....vvvvvv/...vvpppppp/..vppppppppp/pppzzzzzzzzzz/pzzppppppppppp')
    L(u-4,v-3,u-10-2*step,v-1-3*a,'p',3)
    L(u-5,v-3,u-9-2*step,v-2-3*a,'v')
  }
  if(h>.55)L(u+2,v+5,u+5,v+5,'M')
  limb(p,[[x-4,y-1,2],[x+1,y+1,2],[x+6,y,1]],hem,scarf)
  if(n>=5)S(x,y+2,'w.w..w/ssww.s/..ss')
  else if(call||regal)S(x+3,y+1,'.y/gyg/.g')
  hand(false)
})

// Bristles, armor and canted blades ride the shoulder. The hock folds in
// as the front foot plants, and the snout follows through past the tusk.
family('boar_warthog boar_warpig boar_razorback',(p,s,m,n)=>{
  const {stamp:S,line:L,put:D,oval:O,poly:P}=p
  const {step,wind:w,strike:a,hurt:h,returning:r,drive}=m
  const wild=!n,steel=n===1,blade=n===2
  const q=recoil(s,m),check=drive*a,gallop=s.walk*abs(cos(s.stride+.6))
  const pose=window.FO.flags.frames&&(s.walk||s.swing||h||drive)&&F.hoofPose(s)
  const x=pose?pose.x:Q(5*a+2*step-2*w-4*q),y=-18+(pose?pose.y:Q(-2*gallop+w-h-3*check))
  const hx=x-10+(pose?0:Q(w-a)),hy=Q(y-3*w-2*a+step)
  const sx=x+6+(pose?0:Q(a*3+drive*2)),sy=y-(wild?2:3)+Q(2*w+drive*2-3*r+2*check)
  const u=sx+7+(pose?pose.headX+Q(drive):Q(2*a+drive-2*h))
  const v=sy+(wild?3:2)+(pose?pose.headY:Q(2*w-3*a-3*h))
  const X=hx-(wild?12:9)+Q(sin(s.time*5)*2+step),Y=hy-(wild?12:5)+Q(3*step-2*w+3*a)
  limb(p,[[hx,hy,1],[hx-8,hy+1,1],[X,Y,1]],'M','4')
  S(X-3,Y-4,'d..d/.dddf/.fddd/..dd')
  function foot(front,far){
    const side=front?1:-1,H=front?sx:hx,V=front?sy:hy
    let b,t,knee,level
    if(pose){
      const [reach,lift,shift,bend]=pose.foot(front,far)
      b=H-x+side*(far?-2:5)+reach
      t=-3-Number(far)-lift
      knee=H-x+shift
      level=Q((V-3)/2+2)-bend
    }else{
      const phase=s.stride+(far?PI-1.2*drive:0)+(front?0:2.55+drive)
      const lift=max(0,cos(phase))*s.walk,reach=s.walk*sin(phase)
      b=Q(H+side*(far?-2:5)+reach*(7+drive*2)+side*4*a-3*lift)
      t=Q(-3-Number(far)-lift*4-(front?4*r:4*check))
      knee=Q(H+reach*2+3*lift*side);level=Q((V+t)/2+2)
    }
    const leg=front?[[H,V+2,5],[knee-1,level,3],[b,t-1,2]]:
       [[H,V+2,5],[knee+3,level-3,4],[b-2,t-4,2],[b,t-1,1.5]]
    limb(p,leg,far?'G':'M',far?'M':wild?'j':'N')
    if(!far){
      L(H-2,V+2,knee-1,level-1,wild?'a':'4')
      S(b-2,t,'dfdd/.ddkf/kkkkk')
    }else S(b-2,t,'kkk/kddk/kkkk')
  }
  foot(false,true);foot(true,true)
  join(p,[[hx,hy,7],[x-2,sy,9],[sx,sy,10],[u,v,6]],['G',0,1,0],['N',0,0,1],[wild?'j':'4',-1,-2,3])
  foot(false,false);foot(true,false)
  if(wild){
    // Tufts lay flat as the running pig gathers speed.
    for(let j=0;j<8;j++){
      const B=hx-3+j*3,V=Q(hy+(sy-hy)*j/7-5),A=Q(B-4-drive*5+2*w),T=Q(V-5-4*sin(j*.4)+step+w*3)
      P('d',[B-2,V+2],[A,T],[B+4,V-1],[B+4,V+2])
      L(A,T,B+1,V-3,'f')
    }
    S(hx-4,hy-4,'..aaaa/...aaaaj/.4..jjj/..j.44/.jj')
    L(sx-4,sy-2,sx-2,sy+3,'a')
  }else{
    join(p,[[hx,hy-2,7],[x-3,sy-1,9],[sx,sy,10]],['k',0,1,0],['d',0,-1,0],[steel?'f':'d',0,-2,1])
    for(let j=0;j<4;j++){
      const A=hx-4+j*5,B=Q(hy+(sy-hy)*j/4-7-4*sin(j*.7))
      P('f',[A,B+2],[A+4,B],[A+8,B+5],[A+4,B+9],[A,B+7])
      P('s',[A,B+2],[A+4,B],[A+7,B+3],[A+2,B+4])
      L(A+1,B+2,A+4,B+1,'w')
      D(A+3,B+6,'g')
      if(blade){
        const C=Q(A-2-2*drive+w),T=B-9-j%2
        P('s',[A,B+1],[C,T],[A+5,B-3],[A+6,B+2])
        L(C,T,A+4,B-3,'w')
        L(A+2,B-2,A+3,B-1,'f')
      }
    }
    const level=Q(sy+2+step*2)
    S(sx-8,level-5,'....sswwwss/..sswwwsssss/.sswwssssfffd/.swwwsssffffd/sswssffddfffd/sssssfdggdffd/fssfffgggdffd/.fffdffddfffd/.dffffffffff/..dfffffffd/...ddddddd')
    if(blade)S(sx-8,level-2,'....ww/..wwws/.wwsss/wssff/..fff')
  }
  O(u,v,7,7,'m')
  const nose=min(-6,Q(v+4+w*2-3*r-3*a+2*drive-2*h))
  join(p,[[u,v,6],[u+5,v+2,5],[u+12,nose,3]],['G',0,1,0],['N',0,0,0],['j',0,-1,2])
  S(u+9,nose-3,'..hqqqq/.qhhhhhh/xhMMhhMM/xhMMhhMM/xhMMhhMM/.xxxxxx/..mmm')
  S(u-6,v-8,'Njjaa/.Nxxmm/.Nmmm/..MN')
  S(u,v-2,'NMMMMM/.MkkkM/.jjwwM')
  if(blade)S(u+2,v-1,'rrr/gg')
  if(h>.45)L(u+1,v,u+5,v-1,'M')
  if(!wild)S(u-5,v-11,steel?'...sswwwww/..swwwsssss/.swsssssfffs/ssssfffffffs/ffsffddddfff/fffdddddffff/ffddddddffff/fddffddddfff/dfddffdddddd/ddf..ddddddd':'..fffff/...sssss/.ssssfffd/fffssffffd/dffffdddffd/dddffddddffd/ddddfffffddd/dfdddddfffff/dffdddddddddd/..df..dddddddd')
  // A shorter far tusk and the full sweep of the near one.
  S(u+7,nose-8,'....w/....w/...ww/...wy/..wy/..yy/.yy')
  const t=min(v+6,nose+3)
  S(u-3,t-9,'.........w/.........w/........ww/........wy/.......wwy/......wwy/....wwwyy/..wwwwyy/.wwwwyy/ayyyya/aaa')
  if(wild)S(u-6,v-5,'....w/....w/...ww/...wy/..wwy/.wwy/.wy/wy')
  return {x:u+15,y:nose}
})

// Sidewinding hips and splayed toes. The neck fans out at the scream
// and braces at the base while the fire drake exhales.
family('lizard lizard_frill lizard_drake',(p,s,m,n)=>{
  const {stamp:S,line:L,oval:O,poly:P}=p
  const {step,wind:w,strike:a,hurt:h,returning:r}=m
  const frill=n===1,fire=n===2,cue=beat(s),q=recoil(s,m)
  const [low,base,mid,high,rim]=fire?'GHIJg':'ABCDy'
  const x=Q(3*a-2*w-3*q),y=Q((fire?-15:-9)-1.3*abs(step)-h+.55*m.breath)
  const hx=x-(fire?9:6)+Q(1.3*step),hy=Q(y+step-2*w)
  const sx=x+(fire?6:4)+Q(2*a-step),sy=Q(y-2+2*a-2*w-step)
  const X=sx+Q((fire?5:3)+5*a-3*w+cue*3-2*q)
  const Y=min(frill?-12-6*cue:-9,sy+Q((fire?-10:-6)+4*a+2*r-2*w-3*h-3*cue))
  const R=fire?7:4
  const shed=!n&&s.unit?.ts?.wind
  const T=hx-(shed?5:fire?20:14)-Q(3*a)
  const V=shed?hy+2:min(-8,Q(hy-4+sin(s.time*5+step)*3-4*w-5*h+4*a))
  const k=shed?[[hx,hy,3],[T,V,1]]:
      [[hx,hy,R-1],[hx-7,hy+2,R-2],[T+4,V+5,2],[T,V,0]]
  join(p,k,[base,0,0,0],[mid,0,-1,1],[high,0,-2,2])
  function foot(front,far){
    const [movement,lift]=pace(s,far,!front,2.83),A=front?sx:hx,B=front?sy:hy
    const u=Q(A+(front?1:-1)*(far?-2:2)+movement*(fire?6:4)+a*(front?4:-4))
    const v=Q(-2-Number(far)-lift*(fire?4:3))
    const elbow=Q(A+(front?-2:3)+2*movement),kneey=Q(B+3-2*lift)
    limb(p,[[A,B,R-1],[elbow,kneey,fire?3:2],[u-1,v-1,1]],far?low:base,far?base:mid)
    if(!far){
      L(A-1,B-2,elbow-1,kneey-1,high)
      S(u-1,v-1,fire?'JJIII/.IHHyy/.gg.g':'CDD/.CCCyy/.Dy.y')
    }else L(u-1,v,u+3,v,base)
  }
  foot(false,true);foot(true,true)
  join(p,[[hx,hy,R],[x,sy,R],[sx,sy,R],[X,Y,R-1]],[base,0,1,0],[mid,0,0,0],[high,0,-2,2])
  L(sx+3,sy+1,X+2,Y,rim,2)
  foot(false,false);foot(true,false)
  for(let i=0;i<4;i++){
    const U=hx-1+i*(fire?5:3),V=Q(hy+(sy-hy)*i*.28-R)
    if(fire){
      P('J',[U-2,V+1],[U-4,V-5-cue*2],[U+3,V])
      L(U-4,V-5-cue*2,U+1,V,'g')
    }else S(U,V-1,'DD/.EE/..C/..B')
  }
  if(frill){
    const A=X-3,B=Y,radius=8+6*cue+a*2+w-h*2
    const end=f=>[A+radius*cos(f),B+radius*sin(f)]
    for(let j=0;j<10;j++){
      const f=1.36+j*.41,U=end(f),V=end(f+.41)
      P(j%2?'J':'I',[A,B],U,V)
      L(...U,...V,'g',2)
      L(...U,A+(U[0]-A)*.72,B+(U[1]-B)*.72,'y')
    }
    O(A,B,5,5,'H')
  }
  if(fire){
    S(X-11,Y-13,'ww/.yy/.yyy/..yyya/..yyya/..yyyya/...aaaj/....jjj/.....jj')
    P('y',[X-3,Y-11],[X+3,Y-4],[X,Y-3])
  }
  const open=Q((fire?2:0)+3*w+2*a+4*cue)
  const M=X+(fire?10:7)
  if(open){
    P(low,[X,Y],[M,Y+1],[M-2,Y+2+open],[X,Y+2])
    L(X+1,Y+2,M-3,Y+open,fire?'o':'r')
    if(cue&&fire)S(X+4,Y+3,'...ggg/.ggywygg/ogywyyo/.gggo')
  }
  L(X,Y+2,M-2,Y+2+open,rim,2)
  if(fire)S(X-6,Y-6,'...JJJJJJ/..JJggyJJJ/.JgggJJJJJJ/IJgIIHHHHHH/IIJIHyggkkIII/IIIIIHwggkIJJJJJ/HHIIIHHHIIIJJJHHJ/HIIIIIIIIIIIIIHHI/.HHHHHHHGGGGGGGG/..HJ....w..w..w')
  else S(X-4,Y-5,'...DDDD/..DEEEED/.DEDCCCDD/CDCykkyCDD/CCCykkgCDDD/CCCDggDDDDBD/BBCCCDDDDCCC/.BBBBAAAAAA')
  if(h>.4)L(X-1,Y-2,X+4,Y-1,base,2)
  if(!fire&&sin(s.time*7)>0&&open<2)S(M,Y+2,'....r/rrrr/....r')
  return {x:M,y:Y+2}
})
})(window.FO.fine)
