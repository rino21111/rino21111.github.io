// A rolling crest and a slower, heavier foot. Draw a new section of the
// liquid for each row, so the reflections ride across it as it moves.
;(function(F){
'use strict'
if(!F?.finish||!window.FO.flags.finish)return
const {abs,min,max,sin,cos,round:q,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
const green='BClDEFt',teal='Aettcwb',grape='dzppvwi',lime='TCDlEFt',tar='k2df8sc',fire='2GHIJog'
function arc(a,b,c,d,u){
  return b+u*.5*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
}
// Each section sets the resting and striking extents at the same depth.
// The crown leads a swallow. A hit reverses the crest, then sends a second
// wave down both flanks, spreading the footprint as the mass settles.
function gel(p,s,m,shape,dye,H,floor,scale){
  const {box:B}=p,{wind:w,strike:a,hurt:h,returning:r,step,breath}=m
  const [base,deep,mass,shine,rim,gleam,bounce]=dye
  const crush=(s.backhit?1:-1)*(h-.58*(s.recoil||0)),time=(s.time||0)*4
  const top=floor-H,last=shape.length-1
  const sway=scale*(3*step+1.6*breath-7*w+7*crush-3*r)
  const lip=scale*min(6,4*w+3*h-2*r+abs(step))
  const front=scale*min(3,1.8*r+1.7*step+1.8*w+1.5*h)
  function section(f){
    const band=f*last,i=min(last-1,band|0),u=band-i
    const A=shape[max(0,i-1)],B=shape[i],C=shape[i+1],D=shape[min(last,i+2)]
    const side=k=>mix(arc(A[k],B[k],C[k],D[k],u),arc(A[k+2],B[k+2],C[k+2],D[k+2],u),a)
    const curl=sin(PI*f),rock=cos(PI*f*.5)
    const dx=sway*rock+scale*curl*(1.7*sin(time-5*f)+4.2*r*cos(5*f)-4.8*crush*cos(6*f)+2*step)
    const bulge=front*curl+lip*f
    const left=q(side(0)+dx-bulge-.6*lip*curl),right=q(side(1)+dx+bulge)
    return [left,max(left+2,right)]
  }
  function at(f,k){
    const [l,u]=section(f)
    return [q(mix(l,u,k)),top+q(f*(H-1))]
  }
  // The thick central lens lets the body colour through. The back rim
  // catches the sky. A narrower band below reflects the terrain.
  for(let j=0;j<H;j++){
    const f=j/(H-1),y=j+top,[x,end]=section(f),d=end-x+1
    const shadow=.84+.12*cos(f*PI)+.038*sin(f*8-time)
    const cap=.27-.2*f+.05*cos(6*f)
    B(x,y,d,1,f>.83?base:deep)
    if(j===H-1)continue
    if(f>.855){
      const pad=q((f-.84)*.45*d)
      B(x+pad,y,d-2*pad,1,deep)
      if(f<.94){
        B(x+q(.15*d),y,q(.66*d),1,bounce)
        if(f<.9)B(x+q(.4*d),y,q(.46*d),1,mass)
      }
    }else{
      const dx=q(d*(f<.35?0:.02))
      B(x+dx,y,q(d*shadow)-dx,1,mass)
      if(j===0||f<.1){
        B(x,y,q(.76*d),1,rim)
        if(j===1)B(x+q(.25*d),y,q(.33*d),1,gleam)
        continue
      }
      if(f<.69){
        const band=q(d*cap),ed=q(d*.025)
        B(x+ed,y,band,1,shine)
        if(f<.53)B(x+ed,y,q(band*(.85-.85*f)),1,rim)
        if(f>.26&&f<.49)B(end-q(d*.085),y,max(1,q(d*.05)),1,shine)
      }else{
        const jolt=q(d*(.05+.05*sin(20*f-time)))
        B(x+2,y,q(.22*d)+jolt,1,shine)
        B(end-q(.16*d),y,q(.12*d),1,mass)
      }
    }
    if(f>.77&&f<.89){
      const dx=q(d*(.24+.12*sin(17*f+time*.7)))
      B(x+dx,y,q(d*.2),1,f<.83?rim:shine)
      if(f>.81)B(end-q(.29*d),y,q(.16*d),1,shine)
    }
    if(f>.13&&f<.28){
      const start=q(d*(.11+.24*(.29-f)))
      B(x+start,y,max(1,q(d*(.083+.048*cos((.21-f)*33)))),1,'w')
    }
    if(H>28&&f>.32&&f<.38)B(x+q(d*.075),y,2,1,gleam)
    if(H>25&&f>.62&&f<.72)B(end-q(d*.06),y,max(1,q(d*.045)),1,rim)
  }
  return at
}
function pearl(p,dye,x,y,r){
  const [,shadow,mass,light,rim,glint]=dye
  p.oval(x,y,r,r,shadow)
  p.oval(x,y-1,r-1,r-1,mass)
  p.oval(x-1,y-1,r-2,r-2,light)
  p.line(x-r+1,y-1,x-1,y-r+1,rim,2)
  p.line(x-r+1,y-2,x-2,y-r+1,'w')
  if(r>=4){
    p.line(x-1,y+r-2,x+2,y+r-3,rim)
    p.put(x+r-2,y,glint)
  }
}
function wink(p,x,y,n,h,blink){
  if(h>.46){
    for(const side of [-1,1]){
      p.line(x+side*n*.58,y-2,x+side*(n+1),y-4,'k',2)
      p.line(x+side*n*.58,y-1,x+side*(n+1),y+1,'k',2)
    }
    return true
  }
  if(blink){
    for(const side of [-1,1])p.line(x+side*(n-2),y,x+side*(n+2),y-1,'k',2)
    return true
  }
  return false
}
const small=[[-1,1,8,12],[-4,5,4,16],[-7,7,0,19],[-8,8,-4,20],[-9,10,-8,19],[-9,9,-11,16],[-5,6,-8,12]]
F.finish('slime_s',(p,s,m)=>{
  const {stamp:S}=p,{step,lift,wind:w,strike:a,returning:r,hurt:h}=m
  const hop=max(0,step),fly=max(0,sin((s.swing||0)*PI))
  const bottom=-q(8*hop+4*fly*(1-w))
  const H=max(12,q(17+3*hop-3*lift-3*a-4*h-4*w+r))
  const at=gel(p,s,m,small,green,H,bottom,.44)
  const [u,v]=at(.03,.37),[x,y]=at(.45,.59)
  S(u-2,v-2,hop+fly>.33?'EE/.EF/.lll/.lllD':'..F/.FE/.Ell/llDl')
  if(h>.44)S(x-4,y-2,'k.......k/.k.....k/k..kkk..k/..k...k')
  else if(w>.4)S(x-4,y-2,'k.......k/.kk...kk/....k/...k.k')
  else{
    S(x-4,y-2,'kk.....kk/wk.....wk/kk.....kk')
    S(x-2,y+2,a>.35?'.kkk/krrrk/.kkk':'k...k/.kkk')
  }
  if(hop>.4||h>.4)S(u-9,v+1,'F/ED')
})
const middle=[[-7,-2,7,13],[-11,6,0,20],[-13,11,-4,23],[-13,14,-7,24],[-15,15,-10,23],[-16,16,-15,19],[-14,14,-16,14],[-9,10,-10,12]]
F.finish('slime_m',(p,s,m)=>{
  const {stamp:S}=p,{step,lift,other,wind:w,strike:a,returning:r,hurt:h,breath}=m
  const bottom=-q(5*max(0,step)),H=max(18,q(28+3*step-3*lift-5*h-6*w-5*a+2*r+breath))
  const at=gel(p,s,m,middle,green,H,bottom,.64)
  const [u,v]=at(.1,.26),[x,y]=at(.46,.59)
  S(u-3,v-2,'..FFEE/.FwwEEE/EwwElll/EEllll')
  if(!wink(p,x,y,4,h,w>.74)){
    S(x-5,y-3,'.kk.....kk/wwkk...wwkk/wkkk...wkkk/kkkk...kkkk/.dd.....dd')
  }
  S(x-3,y+3,h>.4?'..kkk/.k...k':w>.54?'..kk/.k..k/..kk':a>.38?'kkkkkkk/kwwwwwk/.knnnk/.krrrk/..kkk':'k.....k/.kkkkk/..ddd')
  const [l,z]=at(.61,.14)
  S(l,z,'.EF/DEl/.D')
  if(other+w+h>.63)S(u-8-q(3*w),v-q(other*4),'..E/.FE/EDC/.C')
})
const split=[[-3,0,11,18],[-9,6,1,26],[-16,13,-6,30],[-19,17,-12,32],[-20,18,-16,32],[-22,21,-21,30],[-23,24,-24,29],[-22,24,-27,26],[-14,17,-18,19]]
F.finish('slime',(p,s,m)=>{
  const {stamp:S}=p,{step,lift,wind:w,strike:a,returning:r,hurt:h,breath}=m
  const t=s.time||0,hop=max(0,step),bottom=-q(6*hop)
  const H=max(25,q(39+3*step-4*lift-8*h-9*w-7*a+5*r+1.4*breath))
  const at=gel(p,s,m,split,green,H,bottom,1)
  const [x,y]=at(.449,.57),[u,v]=at(.02,.5)
  S(u-4,v-4,step+a-r>.23?'l/.DE/.DEEl/..FEll/..EElDD/...llD':'....l/...Ell/..FElD/..Ellll/.EEllllD/EllllllD')
  if(!wink(p,x,y,6,h,sin(t*2.7)>.989)){
    for(const side of [-1,1]){
      S(x+side*6-3,y-5,w>.45?'.kkkk/wwkkkk/wkkkkk/kkkkkk/.dkkd':
        '..kkk/.wwkkk/wWwkkk/wwkkkkk/kkkkkkk/kkkkkkk/dkkkktk/.dkkkd/..ddd')
      S(x+side*8-2,y+4,'FEED')
    }
  }
  S(x-5,y+5,h>.35?'...kkkkk/.kk.....kk/k.........k':w>.33?'.kkkkkkkkk/kk.......kk':
    a>.34?'kkkkkkkkkkk/kkkkkkkkkkk/.kwwwwwwwk/.knnnnnnnk/..krrrrrk/...kVVVk/....kkk':'k.........k/kk.......kk/.kkkkkkkkk/...ddddd')
  const [l,z]=at(.55,.12)
  S(l,z,'..FE/.FEE/EDlD/.CD')
  S(l+5,z+5,'EE/.D')
  const [bx,by]=at(.675,.225)
  S(bx,by,'..FE/.ElED/El..E/DE.E/.CD')
  const [cx,cy]=at(.786,.63)
  S(cx,cy,'..EEEE/.llD')
  if(h+r>.41){
    S(u-20,v+3,'..E/.FE/EElC/.DD')
    S(u+20,v+9,'.ED/.ll')
  }
})

// The swelling behind an Ooze travels into its spoon-shaped catch during
// intake. The two lobes on the Engulfer curl in from opposite shoulders.
function tendril(p,dye,knots,radius){
  const [dark,shade,base,,rim]=dye
  const spine=F.ridge(knots)
  F.sweep(p,spine,[[dark,0,0,0],[shade,0,-1,1],[base,-1,-1,2],[rim,-2,-2,3],[base,-1,0,3]])
  const [x,y]=knots[knots.length-1]
  pearl(p,dye,x,y,radius)
  // Pull the lower edge back into the arm, leaving a smaller reflected
  // crescent opposite the high spot.
  const [u,v]=knots[knots.length-2]
  p.line(x-3,y+4,u-1,v-3,base,5)
  p.line(x-3,y+3,u-1,v-3,rim)
  p.line(x+3,y+3,x+5,y+1,rim)
  p.line(x-4,y-3,x-1,y-5,'w',2)
}
function pupil(p,x,y,dx,dy,dye){
  p.oval(x,y+1,dx,dy,dye[0])
  p.oval(x,y,dx,dy,'k')
  p.stamp(x-dx+1,y-dy+1,dx===4?'.www/wwww/www':'.ww/ww')
  p.line(x+dx-2,y+dy-1,x+dx-1,y+dy-2,dye[4])
}
const spoon=[[-6,3,12,24],[-13,10,0,34],[-16,14,-8,35],[-17,16,-14,35],[-17,18,-16,33],[-20,18,-21,31],[-25,21,-26,31],[-25,23,-28,27],[-18,15,-19,18]]
F.finish('slime_ooze',(p,s,m)=>{
  const {stamp:S,oval:O}=p,{wind:w,strike:a,returning:r,hurt:h,step,lift,breath}=m
  const t=(s.time||0)*5
  const H=max(25,q(39+3*step-6*w-5*a+4*r-9*h-2*lift+breath))
  const tx=q(-26-6*a-4*w+3*step+4*r+3*sin(t)),ty=min(-15,q(-31-3*w+9*a-9*r+14*h+4*cos(t)))
  tendril(p,teal,[[-12,-11,7],[-21-4*w,-13+2*r,6],[tx+3,ty+9,4],[tx,ty,6]],7)
  if(r>.28||h>.41)S(tx-8,ty-9-q(6*r),'.c/wcc/.t')
  const at=gel(p,s,m,spoon,teal,H,-1,1)
  const [x,y]=at(.32,.56),[l,z]=at(.49,.18)
  S(l-2,z-3,'..ccc/.cwttc/ct..tc/ct..tc/.etcc/..ee')
  S(l-4,z+5,'.c....w/c...c')
  const [u,v]=at(.668,.592),wide=q(8+4*w+4*a-4*r),open=max(1,min(v-y-8,q(3+2*w+4*a-2*h)))
  O(u,v+1,wide+1,open+1,'e')
  O(u,v,wide,open,'k')
  if(h<.5&&open>1){
    S(u-wide+2,v-open+1,'www/.ww/.w')
    S(u+wide-5,v-open+1,'www/ww/.w')
    S(u-4,v+open-2,'.nnrrrnn/.nrVVrrn/..knnnk')
  }
  if(!wink(p,x,y,7,h,sin(t*.5)>.994)){
    for(const d of [-1,1]){
      pupil(p,x+d*7,y+q(d*step),3,q(4.5-w-h-a),teal)
      if(w>.39)p.line(x+d*8,y-6,x+d*4,y-4,'e',2)
    }
  }
  const [bx,by]=at(.08,.34)
  S(bx-1,by,'wwww/..ccc')
  const [rx,ry]=at(.73,.06)
  S(rx,ry,'...cc/..cw/.cc')
})
const maw=[[-9,4,15,28],[-17,13,3,39],[-23,20,-10,43],[-25,22,-14,44],[-26,24,-15,42],[-27,25,-17,40],[-28,25,-22,35],[-32,29,-29,35],[-33,30,-34,32],[-24,22,-26,23]]
F.finish('slime_engulf',(p,s,m)=>{
  const {stamp:S,oval:O}=p,{wind:w,strike:a,returning:r,hurt:h,step,lift,breath}=m
  const t=(s.time||0)*4,H=max(36,q(53+3*step-12*w-8*a+5*r-12*h-3*lift+1.8*breath))
  for(const side of [-1,1]){
    const d=side,front=side===1
    const tx=q(d*(33+2*w+2*step+2*sin(t+d))+a*(front?17:9)-5*w+4*r)
    const ty=min(-13,q(-31-9*w+8*h+3*step+7*cos(t+1.8*d)+(front?9:-4)*a-7*r+(front?3:-4)))
    const joint=tx+d*(4+3*w-2*r),bend=min(-10,ty+11-2*a)
    tendril(p,grape,[[d*16,-11,8],[d*(28+5*w)+7*a,-13-3*w,7],[joint,bend,5],[tx,ty,6]],7)
    if(w+h>.54)S(tx-9,ty-7-q(6*w+2*h),'..v/.wv/vvp/.pz')
  }
  const at=gel(p,s,m,maw,grape,H,-1,1.15)
  const [x,y]=at(.308,.545),[u,v]=at(.665,.59)
  const [l,z]=at(.47,.16)
  S(l-2,z-3,'..vvv/.vwppv/vp..ppv/vp...pv/zp...pv/.zppvv/..zzp')
  S(l+6,z-6,'.v/.p')
  S(l-1,z+6,'..v...v/.v...pp')
  const [bx,by]=at(.09,.29)
  S(bx,by,'..vvvvvv/.wwwww/wwww')
  const rx=q(13+5*a+4*w-4*r),ry=max(3,min(q(6+3*a-4*w-3*h-3*r),v-y-9))
  // The top jaw holds its line while the loose lower lip rolls over.
  O(u,v+1,rx+2,ry+2,'z')
  O(u,v+1,rx+1,ry+1,'v')
  O(u,v,rx,ry,'k')
  for(const i of [-1,0,1]){
    const fx=u+q(i*rx*.53),fy=v-ry+abs(i)*q(ry*.17)
    S(fx-2,fy,ry>4?'swww/wwww/.ww/.s':'sww/.ww')
  }
  if(ry>3){
    S(u-6,v+ry-4,'...nnnnnnn/.nnrrrrrrnn/nrrrVVVrrrrn/..nrrrrrrn/....nnnn')
    for(const i of [-1,1])S(u+q(i*rx*.64)-1,v+ry-q(.2*ry)-2,'.w/.ww/sww')
  }
  if(!wink(p,x,y,10,h,sin(t*.42)>.995)){
    for(const d of [-1,1]){
      pupil(p,x+d*10,y+q(d*(a+step)),4,q(5-w+1.3*r),grape)
      if(w>.3)p.line(x+d*12,y-7,x+d*6,y-5,'z',2)
    }
  }
  const [rx0,ry0]=at(.75,.08)
  S(rx0,ry0,'...vv/..vw/.vv/vp')
})

// Acid simmers below the surface. On contact, one blister collapses and
// the next rolls into its place. The smallest beads are thrown clear.
const boil=[[-7,5,6,21],[-12,11,-1,27],[-14,15,-7,30],[-16,16,-10,30],[-16,18,-14,33],[-20,20,-17,35],[-23,23,-23,32],[-24,22,-26,28],[-16,15,-18,19]]
F.finish('slime_acid',(p,s,m)=>{
  const {stamp:S,oval:O}=p,{step,wind:w,strike:a,hurt:h,returning:r,lift,breath}=m
  const t=(s.time||0)*5,H=max(27,q(36+3*step-2*lift+breath-6*w-4*a+4*r-6*h))
  const at=gel(p,s,m,boil,lime,H,-1,.93)
  const [x,y]=at(.409,.54),[u,v]=at(.696,.565)
  for(const i of [-1,1,0]){
    const phase=sin(1.5*t+2*i)
    const [bx,by]=at(i?.14:.04,.5+.39*i)
    const X=bx+q(i*2+2*phase-2*step+3*i*a),Y=by-q(1+2*phase+2*w+(i?0:2)+r*2)
    p.line(bx-1,by,X-1,Y,'C',4)
    p.line(bx-1,by,X-1,Y,'D',2)
    pearl(p,lime,X,Y,q(i?5+phase:7+a))
    if(phase>.35||w+a+h>.4){
      const fly=max(0,phase+w+2*r+h)
      const px=X+q(i*(4+2*fly)-3*step+3*a),py=Y-9-q(5*fly+4*a)
      S(px-2,py,i?'.FE/FED/.C':'..E/.FEE/EDD/.C')
    }
  }
  if(h>.44)wink(p,x,y,7,h,false)
  else for(const d of [-1,1]){
    p.line(x+d*10,y-5-2*w,x+d*4,y-2,'T',2)
    p.line(x+d*10,y-4-2*w,x+d*3,y-1,'k',2)
    O(x+d*6,y,3,3,'k')
    S(x+d*6-1,y-1,'Fw/w')
  }
  if(h>.38)S(u-7,v,'..kkkkkkkkkkk/kk...........kk')
  else if(w>.6)S(u-6,v,'.kkkkkkkkkkk/kwwwwwwwwwwwk/.kkkkkkkkkkk')
  else{
    const rx=q(8+3*a),ry=max(2,min(v-y-5,q(3+2*a)))
    O(u,v,rx,ry,'k')
    S(u-6,v-ry,'ww...ww...www/ww...ww...ww/.w........w')
    if(a>.3)S(u-5,v+ry-2,'.CClllllC/..DDEEDD')
    else S(u-4,v+1,'..w...w/.www.www')
  }
  const [l,z]=at(.55,.13)
  S(l,z,'..EF/.EllD/DlEDC/.CCC')
  S(l+5,z+4,'.D/E')
  const [rx,ry]=at(.75,.87)
  S(rx,ry,'..E/..F/.ED')
})

// The dark branch stretches into ropes instead of springing up. The rear
// edge stays behind, drawing a long low runnel out of the footprint.
function trail(p,m,t,dye){
  const {step,wind:w,strike:a,hurt:h,returning:r}=m
  const x=-30-3*step-4*a-2*r,y=-5-q(sin(t))
  const [dark,shade,base,light,rim]=dye
  const wake=F.ridge([[-9,-9,6],[-21,-7,4],[x+4,y,2],[x-2,y,2]])
  F.sweep(p,wake,[[dark,0,0,0],[shade,0,-1,1],[base,-1,-1,2]])
  p.line(x,y-1,x+8,y-2,light)
  p.line(x+1,y-2,x+4,y-2,rim)
  if(h+step+r>.43){
    p.oval(x-8-3*a,-2,3,1,shade)
    p.line(x-10-3*a,-3,x-8-3*a,-3,light)
  }
  if(a+w>.38)pearl(p,dye,x+9-q(2*h),y-4,4)
}
function molten(p,x,y,u,v,m,hot){
  const {stamp:S}=p,{wind:w,strike:a,hurt:h,returning:r}=m
  for(const d of [-1,1]){
    const X=x+d*7,Y=y-q(1.6*w)
    if(h>.42){
      p.line(X-3*d,Y+1,X+3*d,Y+2,'g',2)
      continue
    }
    p.line(X+4*d,Y-4,X-3*d,Y,'k',2)
    p.line(X+4*d,Y-5,X-3*d,Y-1,hot?'J':'f')
    S(X-3,Y-2,d<0?'gg/gyyy/gywwyg/.gyyyg/..ggg':'.....gg/...yyyg/.gywwyg/.gyyyg/..ggg')
  }
  if(h>.42)S(u-5,v,'.kkkkkkkkk/k.........k')
  else if(a>.4){
    p.oval(u,v,7,4,'k')
    S(u-5,v-3,hot?'yygg....yy/.g......g/.........g/.IIJJJII/.JggyyggJ/..JggggJ':'yy......yy/.g......g/........g/..ddddd/.ff88fff/..ff8ff')
  }else if(w>.37||r>.73)S(u-5,v,'kkkkkkkkkk/kggyyyyggk/.kkkkkkkk')
  else S(u-6,v-1,hot?'kk.........k/.kk.....kkk/..kkgggkk/....kkk':'kk.........k/.kk.....kkk/..kkkkkkk')
}
const oil=[[-5,1,8,22],[-10,8,1,28],[-12,13,-1,31],[-13,15,-3,31],[-15,17,-9,31],[-22,19,-15,31],[-30,24,-24,32],[-30,27,-33,27],[-22,15,-14,21]]
F.finish('slime_tar',(p,s,m)=>{
  const {stamp:S}=p,{step,wind:w,strike:a,hurt:h,returning:r,breath}=m
  const t=(s.time||0)*4,H=max(24,q(32+step+1.8*breath-9*h-5*w-6*a+5*r))
  trail(p,m,t,tar)
  const at=gel(p,s,m,oil,tar,H,-1,.91)
  // Oil pulls sideways at the crown. A thick silver-blue reflection
  // runs from the bubble into one long fold as the crest merges.
  const [tx,ty]=at(.08,.2),[bx,by]=at(.3,.26)
  const X=tx+q(2*cos(t)-7*a-3*r-1),Y=ty-q(2.8*sin(t)+2*w+r)
  const neck=F.ridge([[bx-1,by+2,8],[X+4,Y+6,7],[X,Y,7]])
  F.sweep(p,neck,[['2',0,0,0],['d',0,-1,1],['f',-1,-2,2],['d',0,1,2]])
  S(X-6,Y-7,'....88888/..88sss88/.8swww8ff8/.sww88ffff/8ww88ffddff/888ffdddddd/88ffdddd8d/8ffdddd8d/.ffddd8d/.fffff')
  p.line(X-5,Y+1,bx-7,by+3,'8',2)
  p.line(X-3,Y+3,bx-4,by+4,'f')
  if(w+h>.52)S(X-8,Y-9,'.s/s8f/.fd')
  const [cx,cy]=at(.16,.79)
  S(cx-4,cy-5,'..88ss/.8wssff/.88ffffd/8ffdddddd/ffddddddd/ffdddddd')
  S(bx+3,by-4,'...s8/.8ff/ff')
  const [x,y]=at(.45,.58),[u,v]=at(.714,.606)
  molten(p,x,y,u,v,m,false)
  const [l,z]=at(.66,.09)
  S(l,z,'......88/....88/..ssf/8ff')
  S(l-6,z+3,'...8/.sf')
})
const pitch=[[-8,4,7,18],[-13,9,0,26],[-15,14,-5,30],[-15,15,-7,31],[-17,18,-11,33],[-20,19,-15,32],[-26,22,-23,30],[-27,24,-25,25],[-17,15,-19,19]]
function flame(p,x,y,width,height,bend,twist){
  // Each tongue has a wide rolling root and a thin tip curling back
  // against the motion. The hot core trails behind the cooler edge.
  const u=x+bend,v=y-height,h=height
  const b=x+twist+.38*bend,f=u-1.3*twist-.18*bend
  const neck=F.ridge([[x,y-2,width],[x+twist*.25,y-h*.32,width*.92],
    [b,y-h*.53,width*.6],[f,y-h*.76,width*.31],[u,v,0]])
  F.sweep(p,neck,[['I',0,0,0],['J',0,0,1],['o',0,1,2],['g',0,2,4]])
  p.stamp(x-4,y-4,'....g/...yg/..yyyg/..ywwyg/.yywwyy/g.yyyyg./oggggggo/IooogooII/.IIJIII')
  if(twist>1)p.stamp(u-2,v-4,'J/.o')
}
F.finish('slime_pitch',(p,s,m)=>{
  const {stamp:S}=p,{step,wind:w,strike:a,hurt:h,returning:r,breath}=m
  const t=(s.time||0)*7,H=max(24,q(32+2*step-5*w-6*a+6*r-8*h+breath))
  trail(p,m,t,fire)
  const at=gel(p,s,m,pitch,fire,H,-1,1)
  const [x,y]=at(.462,.555),[u,v]=at(.724,.59)
  const [l,z]=at(.62,.14)
  S(l,z,'..o/.ogJ/ogHII/.II')
  S(l+4,z+6,'.gJ/oo')
  for(const i of [-1,1,0]){
    const phase=t+2.4*i
    const [X,Y]=at(i?.168:.088,.435+i*.34)
    const size=(i?14:20)+4*sin(phase)+3*w+4*r-2*h
    flame(p,X+i*2,Y,i?6:8,size,4*cos(phase)-4*step-9*a+3*w-3,2.4*sin(phase*1.8))
  }
  molten(p,x,y,u,v,m,true)
})
})(window.FO.fine)
