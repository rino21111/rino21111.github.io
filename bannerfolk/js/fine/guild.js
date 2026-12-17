// The small companies are drawn in field pixels. The boot, hip, collar,
// elbow and hand are separate pivots, so the figure can load over one
// knee while the opposite foot and the point of release stay put.
;(function(F){
'use strict'
if(!F?.finish || !window.FO.flags.finish)return
const {round:q,min,max,sin,cos,abs}=Math,tiles=new Map()
const frames=window.FO.flags.frames
const blue='wcibd',forest='yDlCB',teal='wcted',earth='ya4NM',steel='Wwsfd',gold='wygoM',
 ash='ws8fd',flame='wgorn',red='ygJrn',shade='s8fdk',iris='Wvpzd',silk='Wws8f'
function dye(src,ink){
  const k=ink+src
  let tile=tiles.get(k)
  if(!tile)tiles.set(k,tile=src.replace(/[XYZQU]/g,ch=>ink['XYZQU'.indexOf(ch)]))
  return tile
}
const clamp=x=>max(0,min(1,x))
function ease(x){x=clamp(x);return x*x*(3-2*x)}
const add=(ids,paint)=>{for(const id of ids.split(' '))F.finish(id,paint)}
function limb(p,x,y,u,v,ink,heavy=0){
  p.line(x-1-heavy,y-1-heavy,u-1-heavy,v-1-heavy,ink[4],3+2*heavy)
  p.line(x-1-heavy,y-1-heavy,u-1-heavy,v-1-heavy,ink[2],2+2*heavy)
  p.line(x-1-heavy,y-1-heavy,(x+2*u)/3-1-heavy,(y+2*v)/3-1-heavy,ink[1])
}
function fist(p,x,y,ink='LqhxN'){
  p.stamp(x-1,y-1,dye('.XY/YYYZ/ZQQQ/.UU',ink))
}
function sleeve(p,x,y,ex,ey,u,v,ink,glove,large){
  limb(p,x,y,ex,ey,ink,large)
  limb(p,ex,ey,u,v,ink,large)
  p.stamp(x-2,y-2,dye('.XYY/YYZZQ/YZZZQ/ZQQQ/.UU',ink))
  p.box(ex-1,ey,3,1,ink[3])
  fist(p,u,v,glove)
}
function motion(s,m){
  const a=s.swing||0,w=s.walk||0,hit=s.hit||0
  const beat=(l,k,r)=>ease((a-l)/(k-l))-ease((a-k)/(r-k))
  const wind=m.wind,cut=beat(.27,.45,.71),follow=beat(.45,.66,1)
  const flinch=(s.backhit?-1:1)*(hit-.46*(s.recoil||0))
  const run=w*cos(s.stride||0),lift=w*sin(s.stride||0),breath=q(.58*m.breath*(1-w)*(1-hit)*(1-clamp(a*8)))
  const blink=hit>.54||s.time>0&&s.time%4.7<.1
  const recoil=s.recoil||0,live=frames&&(w||a||hit||recoil||m.brace||s.breath)
  const step=live?q((s.stride||0)*4/Math.PI)&7:0
  // On contact the head snaps clear first. A bent knee receives the load
  // one beat later, while the shoulders start to return over the belt.
  const dip=live?q(footfall[step][5]*w-hit+2*recoil):0
  return {recoil,back:s.backhit,beat,a,w,hit,wind,cut,follow,flinch,run,lift,breath,blink,
    live,key:live?F.strokeFrame(s):0,step,dip,brace:m.brace}
}
// Eight drawings of one leg. The other boot is four frames ahead.
// Ankle x, clearance, knee x and lift, sole shape, pelvis drop. The flat
// sole moves backwards at a steady rate until the toe rolls off.
const footfall=[
  [ 6,0, 5, 0,0, 0],
  [ 3,0, 5,-1,0, 1],
  [ 0,0, 3, 0,0, 0],
  [-3,0, 0, 0,0,-1],
  [-6,0,-1, 0,1, 0],
  [-7,2, 1, 1,1, 1],
  [-3,4, 4, 3,2, 0],
  [ 3,2, 6, 2,3,-1]
]
const boots=[
  ['YZQ/ZYZZQ/UUUUUU','YZQ/ZZQQ/.QQQU/..UUU','.YZQ/ZZQQ/QQQUU/.UUU','...YY/.ZZQQ/QQQUU/UU'],
  ['YZZQ/ZZQQ/ZQQZZQ/UUUUUU','YYZQ/YZZQ/.ZZQQ/..QQQQ/...UUU','..YZQ/YZZQQ/ZZQQQU/.UUUU','....YZZ/.YYZZQQ/ZZZQQUU/UUUU']
]
// Front-foot lead, clearance, trailing heel and knee bend, from guard
// to full extension and back. The lead foot lands just before the hit.
const plants=[
  [0,0,0,0],[0,0,0,1],[0,1,0,1],[.2,2,0,1],
  [.7,2,0,1],[1,0,1,1],[1,0,1,2],[1,0,1,2],
  [1,0,0,2],[.65,1,0,1],[.3,2,0,1],[0,0,0,0]
]
const marksmanStance=[
  [0,0,0,0],[.5,1,0,0],[1,0,0,1],[1,0,0,1],
  [1,0,0,1],[1,0,0,1],[1,0,0,1],[1,0,0,0],
  [1,0,0,1],[1,0,0,2],[.5,1,0,1],[0,0,0,0]
]
function legs(p,o,x,y,ink,span,reach,rise,heavy){
  const [lead,raise,roll,bend]=(o.aim?marksmanStance:plants)[o.key]
  const w=o.w,catchStep=q(3*o.recoil)
  for(const side of [1,-1]){
    const near=side<0,hip=x+2*side
    const [travel,clear,kx,up,shape]=footfall[(o.step+(near?4:0))&7]
    const foot=side*span-1+(near?0:q(lead*reach))+
      ((o.back?!near:near)?side*catchStep:0)
    const ankle=q(foot+(travel*(span+1)/6-foot)*w)
    const bent=(hip+ankle)*.5+(near?0:2)+bend+o.brace
    const knee=q(bent+(kx*span/6-bent)*w-o.flinch)
    const lift=q((near?rise:raise)*(1-w)+clear*w)
    const pose=w>.5?shape:near?+(roll&&rise>0):raise?3:0
    const bottom=-lift-(near||w>.5?0:1)
    const ky=q(min(bottom-4,(y-1)*.5+1-up*w))
    const dark=near?ink:ink[1]+ink[2]+ink[3]+ink[4]+ink[4]
    const leather=ink==='LqhxN'?shade:dark
    const boot=boots[heavy][pose]
    const heel=bottom-(heavy?(pose===1?5:4):(pose===0?3:4))
    limb(p,hip,y,knee,ky,dark,heavy)
    limb(p,knee,ky,ankle,heel+1,dark)
    p.stamp(knee-2,ky-2,dye(heavy?'.YYZ/YYZZQ/ZZQQ/.QU':'.YY/YYZZ/ZZQQ/.QU',dark))
    p.stamp(ankle-1-heavy,heel,dye(boot,leather))
  }
}
function walk(p,o,x,y,ink,span,reach,rise=0,heavy=0){
  if(o.live)return legs(p,o,x,y,ink,span,reach,rise,heavy)
  const {w,run,lift,wind,cut,follow,flinch}=o
  for(const j of [1,-1]){
    const near=j<0,up=max(0,-j*lift)
    const catchStep=(o.back?!near:near)?j*3*o.recoil:0
    const hip=x+j*2,toe=q(catchStep+j*((span+wind)*(1-w)+run*(span+1))+(near?follow-wind:reach*cut+follow)-2*up)
    const bottom=-q(3*up+(near?rise:1)),ankle=toe-q(1+up)
    const knee=q((hip+ankle)*.5+(near?0:2)+up*2+wind-flinch),ky=q(min(bottom-5,(bottom+y-3)*.5+up))
    const dyeLeg=near?ink:ink[1]+ink[2]+ink[3]+ink[4]+ink[4]
    if(heavy){
      p.line(hip-2,y-1,knee-2,ky-1,dyeLeg[4],4)
      p.line(hip-2,y-1,knee-2,ky-1,dyeLeg[2],3)
      p.line(hip-2,y-2,knee-2,ky-2,dyeLeg[1])
    }else limb(p,hip,y,knee,ky,dyeLeg)
    limb(p,knee,ky,ankle,bottom-3,dyeLeg)
    p.stamp(knee-2,ky-2,dye(heavy?'.YYZ/YYZZQ/ZZQQ/.QU':'.YY/YYZZ/ZZQQ/.QU',dyeLeg))
    const boots=ink==='LqhxN'?shade:ink
    if(heavy)p.stamp(ankle-2,bottom-4,dye(up>.3?'YZZQ/ZZQQ/QQQUU/.UUUUU':'YZZQ/ZZQQ/ZQQZZQ/UUUUUU',boots))
    else p.stamp(ankle-1,bottom-3,dye(up>.3?'.ZQ/QQQU/.UUUU':'YZQ/ZYZZQ/UUUUUU',boots))
  }
}
// Collar and waist travel on opposite arcs. A shoulder strap folds over
// the turn of the ribs and ends behind the buckle.
function coat(p,hx,hy,x,y,ink){
  p.poly(ink[3],[x-4,y],[x+4,y-1],[hx+5,hy+3],[hx-6,hy+3])
  p.poly(ink[2],[x-3,y],[x+3,y-1],[hx+3,hy+1],[hx-5,hy+1])
  p.stamp(hx-5,hy-2,dye('..YYZZZQ/.XYYZZQQQ/XYYZZQQZZY/YYZZZZZZZQ/ZZZZYZZZQQ/.QQZZZQQQ',ink))
  p.stamp(x-5,y-1,dye('UUUMMMggyMU/MMUUUUggjUU/.YZZZQQQZZQ/YZZZ....QZZ',ink))
  p.line(hx-3,hy,x+1,y-1,'M',2)
  p.line(hx-3,hy,x+1,y-1,'4')
}
function profile(p,x,y,o,beard=false){
  p.stamp(x-5,y-6,'...MMNNNN/..MNNNNNNM/.MNNNMxxxx/MMNMxxhhhq/MMMxxhqqqq/MNMxhqqqqq/xxMxhqqqqh/hhxhhqqqqhh/xMxhhqqqhhx/.Mxxhhhhhh/..Mxxxxhhx/....xxxxx')
  p.stamp(x+1,y-2,o.blink?'MMM/.../MMM':'MM/.MMM/.WK/.KK')
  if(beard)p.stamp(x-3,y+2,'N.....N/NNNNNNNN/MNNMMNN/.MMNNM/..MMM')
  else p.stamp(x+2,y+3,o.hit>.35?'MMM/.nM':'NNM')
}
function scarf(p,o,x,y,ink,t,length){
  for(let i=0;i<length;i++){
    const k=i/length,h=3+q(1.2*sin(5*t-i*.3)-k*1.5)
    const b=q(y+i*(.4-.49*o.w-.58*o.cut+.22*o.flinch)+k*sin(6*t-i*.38)*2)
    p.box(x-i,b,1,h+1,ink[4]);p.box(x-i,b,1,h,ink[2]);if(i<length-3)p.put(x-i,b,ink[1])
  }
}
function fire(p,x,y,t){
  const lean=q(sin(t*13+x))
  p.stamp(x-3,y-6,'...or/..oor/.ogyoo/.gyygg/orwwygo/.ogygo/..ooo')
  p.line(x-1,y-5,x+lean,y-8,'o')
  p.stamp(x+lean-1,y-6,'og/gyg')
}

// Stock shooters carry the weapon under the cheek. A low hand turns the
// lever during recovery while the other supports the fore-end.
// Hip x/y shift, shoulder, cheek, stock x/y offset and muzzle pitch.
const boltPosture=[
  [ 0,0, 0, 1,-7, 0, 2, 0],
  [ 0,1,-1, 1,-7, 0, 1,-1],
  [-1,1,-1, 2,-6, 1,-1,-1],
  [-1,2, 0, 2,-6, 1,-2, 0],
  [ 0,2, 1, 2,-6, 1,-2, 0],
  [ 0,1, 1, 2,-6, 1,-2, 0],
  [ 1,1, 1, 2,-6, 1,-2, 0],
  [ 0,0,-2, 0,-8,-1,-1,-4],
  [-1,1,-1, 1,-7, 1, 2, 2],
  [ 0,2, 1, 2,-6, 1, 2, 4],
  [ 0,2, 0, 2,-6, 0, 2, 2],
  [ 0,1, 0, 1,-7, 0, 3, 1]
]
// Wrist, elbow and latch travel back separately after the loose.
const boltHands=[
  [-1, 2,-7,4, 2],[-1, 2,-7,5, 2],[-1,2,-7,5, 2],
  [-1, 2,-6,5, 2],[-1, 2,-6,5, 2],[-1,2,-6,5, 2],
  [ 0, 2,-6,5,14],[ 1, 2,-5,6,14],[ 8,0, 0,5,13],
  [10,-1, 2,4, 9],[ 2,-2,-4,5, 2],[ 0,0,-6,4, 2]
]
add('crossbow crossbow_arbalest crossbow_ballista sniper',(p,s,m,id)=>{
  const o=motion(s,m),{wind,cut,follow,w,run,lift,a,beat,hit,flinch,breath}=o
  const heavy=id==='crossbow_ballista',bar=id==='crossbow_arbalest',scope=id==='sniper'
  const ink=scope?forest:heavy?red:bar?earth:blue
  const kick=beat(.436,.515,.7),reload=beat(.5,.68,.96),raise=ease(a/.33)*(1-ease((a-.45)/.44))
  const body=boltPosture[o.key],arm=boltHands[o.key],jump=heavy&&o.key===7?1:0
  const hx=q(o.live?body[2]-jump-3*flinch:run-.7*wind+cut-2*flinch)
  const hy=-17+q(o.live?body[1]+o.dip:-abs(lift)+breath+wind-2*hit+follow)
  const hip=o.live?body[0]-q(flinch):hx
  const x=hx+q(o.live?body[5]+run-flinch:raise-3*kick-2*flinch+reload)
  const y=hy+q(o.live?body[6]+run-2*hit:2+run-raise-kick+3*reload)
  const bx=o.live?hx+body[3]-q(2*flinch):x+q(1+raise-2*kick+flinch)
  const by=hy+q(o.live?body[4]-hit:-7+raise-hit+reload)
  o.aim=true
  walk(p,o,hip,hy+6,shade,5,2)
  if(heavy||bar){
    p.stamp(hx-11,hy-10,heavy?'.....gy/.wg..gjg/ssg.gsfj/8fg.gfdd/ffg.gfff/ffgggjff/ggggjgjj/jNNNNNjj/NMMjjjNN':'s.s/.s.s.s/.f.f.s/..j.jf/..j.jj/..j.jj/..NNNN')
    p.stamp(hx-12,hy-3,dye('..YYZZZQ/YZZZZZZZZ/QQUUUUQQQ/QgUUggUUU/QQQggQQUU/.QQQQQUU/..UUUUU',ink))
  }else if(scope)scarf(p,o,hx-3,hy,forest,s.time,10)
  coat(p,hx,hy,hip,hy+6,ink)
  profile(p,bx,by,o,bar)
  if(scope){
    p.stamp(bx-8,by-9,'....D.....D/...DCCDD.DD/..DDlCDDDCCDD/.DCDCCCBCBCCC/.CCTBBTBBBTBCC/TBBBBBBBBBBBBCB/BBBBDDDDCBBBTTTT')
    p.stamp(bx-4,by-3,'....dddddd/dddffccfffcf/...kcbikcbik/....kkk.kkk')
  }else if(heavy){
    p.stamp(bx-8,by-9,'......ysgg/....wsssssff/...ss8ff888ff/..ss8ffnrrnnff/.s88ffngygrnfff/.fffnnngjgnnnfff/ffsssss888888fffd/..f8ffddddddddd/..f8ff')
  }else if(bar){
    p.stamp(bx-9,by-10,'w..s/.w..s/.ss.ss/..sss88ffffs/...s8sswssssff/...8sss8sfffffg/....ss8ffffffggf/....fffgjygggjggg/....8ffdddddddddd/....ff8f')
  }else p.stamp(bx-8,by-8,'.......wwwii/.....wwssiiiib/...wwssiiiibbb/..ssiiibbibbbbd/.siiibbbbibbbdf/ibfffwwsssssfffff/fffdddddddddddddd/ffdd')
  const end=x+(heavy?19:bar?17:scope?21:14)
  const v=o.live?min(scope?-5:heavy?-12:bar?-10:-9,
    y+q(body[7]-2*jump+2*run-3*hit+2*o.recoil)):y-q((heavy?4:3)*kick)
  // Bend the limbs over a single intact stock with daylight above it.
  if(!scope){
    const spring=q(o.live?[0,1,2,3,3,3,-1,-2,-1,1,3,2][o.key]:4*raise-4*kick-2*reload)
    const thread=o.live?x+q(arm[4]*(end-x)/16):x+(a<.45?2:end-x-2-q(12*reload))
    for(const j of [-1,1]){
      const tip=end-4-spring,h=v+j*(heavy?10:bar?8:7)
      p.line(thread,y,tip,h,'d')
      p.line(end-1,v,tip+3,h-j*3,'d',3);p.line(end-1,v,tip+3,h-j*3,bar?'j':heavy?'n':'f',2)
      p.line(tip+3,h-j*3,tip,h,heavy?'o':'s',2);p.box(tip,h,2,1,'w')
    }
  }
  p.stamp(x-9,y-1,'aajjjjjj/jjjNNNNN/NNNNMMM/MMM')
  p.line(x-3,y-1,end-2,v-1,'M',4)
  p.line(x-3,y-1,end-1,v-1,scope?'f':'j',2);p.line(x-3,y-1,end-1,v-1,'a')
  if(scope){
    p.stamp(x+1,y-5,'..sf......sf/sffffffdddfcc/8dddddkkkdfcb/.k.k...k..fbb/..kk...k...dd')
    p.stamp(end-5,v-2,'.....fs/ffdddffs/dddkkffd/dddkkffd/.....fd')
  }else{
    if(a<.45||a>.79){
      p.line(x+1,y-2,end+3,v-2,'w')
      p.stamp(end+2,v-4,'w/ws/wwss/ssf/f')
    }
    if(heavy)p.stamp(x-11,y-3,'..gyyy/.gsfffg/ysfgjffg/gffygffd/j8fggffd/.jffffd/..jjdd')
  }
  const pull=q((heavy?10:6)*reload),palm=o.live?x+arm[0]:x-1+pull,h=y+(o.live?arm[1]:2-q(6*reload))
  if(o.live){
    const grip=q((v-y)*.42)
    limb(p,hx+3,hy+2,x+6,y+grip+2,ink)
    p.stamp(x+6,y+grip+1,'.qhqh/hhhxx/.xxM')
    if(o.key===8||o.key===9){
      if(!scope)p.line(x+3,y+1,palm,h+2,heavy?'g':'f',2)
    }else if(o.key===10&&!scope){
      p.stamp(palm-4,h-1,'ww/sww/.ss')
    }
    sleeve(p,hx-4,hy+1,hx+arm[2],hy+arm[3],palm,h,ink)
  }else{
    sleeve(p,x-5,y+1,x-7,y+4,palm,h,ink)
    p.stamp(x+6,y+1,'.qhqh/hhhxx/.xxM')
    if(reload>.2)p.line(palm,h-3,palm+1,h-1,'s',2)
  }
  return {x:end+3,y:v-2}
})

// Farmers carry a crooked three-tine fork. Load the rear boot and slide
// the shaft through the forward hand. The builders swing from the elbow.
add('peasant peasant_torch peasant_arson peasant_mudlark peasant_bogman peasant_slinger builder builder_engineer builder_garrison javelin javelin_knife',(p,s,m,id)=>{
  const o=motion(s,m),{wind,cut,follow,flinch,hit,breath,run,lift,a,beat}=o
  const {stamp:S,box:B,line:L}=p
  const farmer=id==='peasant',bog=id==='peasant_bogman',torch=id==='peasant_torch',ash=id==='peasant_arson',
    sling=id==='peasant_slinger',build=id.startsWith('builder'),fort=id==='builder_garrison',engineer=id==='builder_engineer',
    thrower=id==='javelin',knife=id==='javelin_knife'
  const ink=ash||torch?red:farmer||id==='builder'?blue:fort?steel:thrower||knife?forest:bog?'yDCBA':teal
  const lunge=farmer?4:thrower||sling?3:2
  const x=q(run+cut*lunge-2*wind-3*flinch),y=q(-17-abs(lift)+wind+cut+2*follow-hit+breath)
  const hx=x+q(1+cut-wind-2*flinch),hy=y-6-hit+q(follow)
  walk(p,o,x-q(cut),y+6,thrower||knife?shade:earth,5,lunge)
  if(thrower)for(let i=0;i<2;i++){
    const ax=x-11+i*4,ay=y-9-i*3+q(run+wind*2)
    L(ax,ay,x-3+i,y+6,'M',2);L(ax,ay,x-3+i,y+6,'a')
    S(ax-1,ay-4,'w/ws/wss/ssf/.ff')
  }
  if(build||sling||torch||ash||engineer){
    const u=x-10-q(wind-cut),v=y-4+q(run)
    if(torch||ash||engineer)for(const j of [0,1]){
      const top=u+4*j-1,b=v-2-4*j+q(sin(s.time*6+j)+2*wind)
      L(top,b,u+4+j,v+6,'N',2)
      if(engineer)S(top-2,b-5,'.s/wss/ws8f/8fff/.ff')
      else fire(p,top,b,s.time+j)
    }
    S(u,v,'.aNNNNN/ajj4j4j/j4jjjNN/jNNNNNM/NN4jjNM/NNjyjNM/NNjjNNM/MMNNNNM/.MMMMMM')
    if(fort)S(u,v-4,'..sws/.ss8ff/8ffdddf/.ssss8ff/8ffffffd')
  }
  if(bog){
    for(const j of [-1,1]){
      const u=x-11+3*j+q(run),v=y-10+3*j
      L(x-4,y+7,u,v,'B',2);L(x-4,y+7,u,v,'D')
      S(u-1,v-4,'.y/aj/4j/4N/.N')
    }
  }
  coat(p,x,y,x-q(cut),y+6,ink)
  if(farmer||build)S(x-5,y-2,'..N....N/.NjN...jN/.NjNjNjN/.NbNgNNN/NNbbbibbN/.bbbiibb')
  if(!ash&&!bog)profile(p,hx,hy,o,torch||sling)
  if(farmer){
    S(hx-11,hy-8,'.........yyyyg/......yywgggggga/.....yyggggggjjja/.....ygggggggjjjj/.....Hnrrrrrnnnnn/..yyyggjggggggggggga/yyyggjgggggjggjjjjjjjja/.jjaNNNNNNNNNNNNNj..j/..j')
    const grip=x+9+q(4*cut+wind+run),level=y+q(2*run-2*wind+2*follow)
    const tip=grip+q(6+5*cut-3*wind),high=level-q(10*(1-cut)+3*wind-3*follow)
    const butt=x-10+q(3*cut),low=level+q(7-6*cut+wind)
    L(butt,low,tip,high,'M',2);L(butt,low,tip,high,'a')
    if(cut>.55||follow>.17)S(tip-2,high-4,'..wwwssssss/..sf/.ff/ffssssssssf/fff/..f/..fssssssf')
    else S(tip-3,high-6,'..w..w...w/..s..s..s/..s.s..s/.s..s..s/.s.s..s/.sssssf/..fff')
    const palmX=x-2+q(5*cut),slope=(high-low)/(tip-butt)
    sleeve(p,x+3,y,x+6,y+4,grip,q(low+(grip-butt)*slope),ink)
    sleeve(p,x-4,y,x-7,y+5,palmX,q(low+(palmX-butt)*slope),ink)
    return
  }
  if(build){
    S(hx-8,hy-9,'.......yg/....yygyggg/...ywygyggggj/..yygggygggjjj/..yggggggggjjj/.gjjjgggjjjjjju/yyggggggggggggggg/..jNNNNNNNNNNNN')
    if(engineer)S(hx-6,hy-3,'..MMMfffMMfffM/MMffwccffsccs/..fsccbfscib/...ffff..ff')
    if(fort)B(hx-6,hy-5,12,2,'r')
  }else if(ash||bog){
    S(hx-7,hy-6,dye('.....YYZZZ/...YYZZZZZQ/.YYZZQQUUUUU/.YZQQUUUkkkkk/YZQUUkkkkkkkkk/ZZQUkXkkkXXkkk/QQQUkkkkkkkkk/YZZZQQUUUUUQQ/QQYZZZZZZZQQ/.UUUQQQQQQ',ink))
    if(ash){
      fire(p,hx-2,hy-5,s.time);fire(p,hx+3,hy-5,s.time+1)
      S(hx-8,hy-6,'..J......J/.gJoooooogg/ooyyyyyygggo/ooornrrrrrrro')
    }else S(hx-8,hy-8,'...D...D..j...a/..DC.DDCC.j..ja/.DDCDCCjjjajaj/DCCCjaaaaaajjja/BBCCjjNNNNNNjj/.BBA...DD..D')
  }else if(thrower||knife){
    S(hx-7,hy-7,'....NN4NN/..4j444jjN/.4N4j4jNNNN/jNNNNNNNMNM/NMNNMNMMMMM/DlDDDDDDDDDD/CBCBBBBBBBBB')
    scarf(p,o,hx-5,hy-2,forest,s.time,9)
  }else{
    S(hx-8,hy-8,dye('...ZZZZZZZZZ/..YZYYYZZZZZZ/.YZZZZZZZZQQQ/.ZQQQQQZZQQQQU/YYZZZZZZZZZZZZZ/ZZQQQQQQQQQQQQQQ',ink))
    scarf(p,o,x-4,y-1,ink,s.time,9)
  }
  const ax=x+q(9+4*cut+wind+run),ay=y+q(2+2*run-7*wind+2*follow-2*hit)
  if(fort||sling||thrower){
    const release=beat(.3,.45,.8),reload=beat(.52,.76,1)
    const u=x+q(8+6*release-18*wind-11*reload),v=y+q(1-12*wind-4*release-5*beat(.26,.37,.46)+3*reload)
    if(fort){
      S(x-12,y-2,'aa...aa...aa...aa/jj...jj...jj...jj/jjNNNjjNNNjjNNNjj/ssfssssffsssssssf/fff8fffffffffffff/jjMMNjjNNNjjNNNjj/jjNNNjjNNNjjNNNjj/NNMMMNNMMMNNMMMNN')
      if(a<.45||a>.82)S(u-3,v-6,'...ss8/.wsss88/ss8ffff/8fffffd/fffddd/.ddd')
    }else if(sling){
      const angle=-1+6.28*ease(a/.45)
      const tx=u+q(8*cos(angle)),ty=v+q(8*sin(angle))
      L(u,v,tx-1,ty,'j');L(u,v,tx+2,ty,'a')
      S(tx-2,ty-2,a<.45||a>.82?'.sss/s8fff/j8ffN/jNNNN/.aa':'jjj/Nj')
    }else if(a<.45||a>.82){
      const d=q(6-5*wind)
      L(u-7,v+d,u+10,v-d,'M',2);L(u-7,v+d,u+10,v-d,'a')
      S(u+8,v-d-2,'...www/.wsss/ssff/.f')
    }
    sleeve(p,x+4,y,x+q(4+cut*5-13*wind),y+2-q(8*wind),u,v,ink)
    if(!fort)sleeve(p,x-4,y,x-8,y+4,x-4-q(5*cut-8*wind),y+4-q(2*run+4*wind),ink)
    return {x:u+2,y:v-2}
  }
  const tx=ax+q(3+7*cut-6*wind),ty=ay+q(-10+11*cut+4*follow)
  if(!bog){
    L(ax-1,ay+2,tx,ty,'M',2);L(ax-1,ay+2,tx,ty,'a')
    if(torch||ash){
      S(tx-3,ty,'orrrroo/Nff8fN/.NjjN');fire(p,tx,ty,s.time)
    }else if(knife)S(tx-2,ty-2,'..ww/.wss/ssf/.f')
    else if(engineer)S(tx-5,ty-4,'w.......w/ws.....ss/ss.....ff/.sssssss/.8fffff/..fff')
    else if(build)S(tx-5,ty-2,'..ssswwssss/.ss8ffsf88f/sff88ff8ff/..fffff')
    else S(tx-4,ty-3,'.wwssss88/ssffdsff8f/....fff8f/......ff/.......f')
  }
  sleeve(p,x+3,y,x+q(7+2*cut),y+q(3-6*wind),ax,ay,ink,bog?earth:undefined)
  if(bog)S(ax-2,ay-4,'D..D../DDDCDj/DCDCjC/CBjjNN/BNMNMM/.MM')
  const grip=cut+wind+follow
  sleeve(p,x-4,y,x-7+q(5*grip),y+4,x-6+q(9*grip-2*run),y+3-q(3*wind),ink)
})

// Long robes do not hinge as rigid triangles. A train follows the rear
// ankle. The short inner fold pulls up when the leading foot leaves.
function robe(p,o,x,y,ink,t,trail,float){
  const {run,lift,w,wind,cut,follow}=o
  const {stamp:S,poly:P,line:L}=p
  const swing=q(run*3+3*cut-2*wind),behind=q(1.1*sin(t*4)+2*w+3*cut)
  const lower=o.live?-3-q(float+w*Math.max(0,lift)):-2-q(max(0,lift)*2+float)
  const toe=o.live?3+q(3*run+3*plants[o.key][0]*(1-w)):swing+3
  if(!float){
    if(o.live){
      for(const j of [1,-1]){
        const [move,up,,,kind]=footfall[(o.step+(j<0?4:0))&7]
        const sole=q((j>0?toe:-5)*(1-w)+move*.86*w)
        const h=q(up*w+(j>0?plants[o.key][1]*(1-w):0))
        limb(p,x+2*j,y+6,sole,-3-h,ink)
        S(sole-2,-h-4,w&&kind===1?'NNNN/NjjNN/.MMNN/.MMMM':'NNNN/NjjNNN/MMNNNN/MMMMMM')
      }
    }else{
      S(toe-2,-4-q(max(0,-lift)*2),'.NN/MMNNN/MjNNNN/MMMMMM')
      S(-6-q(3*run),-4-q(max(0,lift)*2),'NNN/NjjN/MMMMM')
    }
  }
  const left=x-8-behind-trail,right=o.live?x+6+q(abs(run)*2+cut+follow):x+6+swing
  P(ink[4],[x-4,y],[x+4,y],[right,lower-2],[x+2,lower],[x-3,lower],[left,lower-1])
  P(ink[2],[x-4,y],[x+2,y],[x-3+q(swing*.5),lower-3],[left,lower-1],[x-7,lower-5])
  P(ink[1],[x-4,y+1],[x-2,y+1],[x-6,lower-5],[left+1,lower-2],[x-6,lower-6])
  P(ink[3],[x+2,y+3],[x+4,y+2],[right,lower-2],[right-3,lower-3])
  if(o.live){
    // A fold travelling around the knees alternately hides and reveals
    // the lining, with the hem lagging the toe by one drawing.
    const fold=x+q(1+3*run-2*lift-2*wind+3*cut)
    P(ink[3],[x+1,y+5],[fold+3,lower],[fold-2,lower])
    L(x+1,y+6,fold-1,lower-1,ink[1])
  }
  L(x-2,y+4,x-5,lower-2,ink[3])
  L(x+2,y+3,right-2,lower-3,'g')
  S(x-6,y-2,dye('..YZZZZZZZ/.YZZYZZQQQQ/XXYYYYZZQQQQ/YZZZZZZYYZZQQ/YZZZQQZZYZZQQ/ZZZQQQQQZZZQ/.QQQQQQQQQQQ/.UUUUMggjUUU/..UUUUNjUUU',ink))
}
function mask(p,x,y,ink,eyes,blink){
  p.stamp(x-7,y-6,dye('......YYY/....YYZZZZZ/...YZZZZQQQQ/..YZZZQQQQUU/.YZZZQUUkkkkk/YZZQUUkkkkkkkk/YZZQUkkkkkkkkk/ZZQQUkkkkkkkkk/ZZZQUUkkkkkkk/QQYYZZQQQUUU/QQUUYYZZZQQ/UUUQQQQQ',ink))
  if(!blink)p.stamp(x-1,y,dye('Y...XX/....Y',eyes))
}
function spark(p,x,y,ink){
  p.stamp(x-3,y-4,dye('...X/..YXY/.ZYXYZ/ZYXXXYY/.ZYXYZ/..YXY/...Y',ink))
}
function crest(p,x,y,ink,drop){
  p.stamp(x-11,y-9+drop,dye('.......YYYYYYY/.....YYZZZZZZZY/....YZZQQZZZZZZY/....ZZQQ..YZZZZZY/...YQ.....YYZZZZZZ/...Q.....YZZZZZZQQ/..Q......ZZZQQQQQQ',ink))
  p.stamp(x-10,y-5,dye('...........YZYYY/..........YZQZZZY/........YZQQQQQQQQ/......YZQQQUUUUUUQQ/....YZZZZZZZZYYYYYYYY/..YYZZQQQQQZZZZZZZZZZZ/ZYQQUUUUUUUUU....QQQQQQ',ink))
}
function ice(p,x,y,h,lean){
  p.poly('i',[x-2,y],[x+lean,y-h],[x+2,y-1],[x,y+2])
  p.line(x+lean,y-h,x-1,y,'c',2)
  p.line(x+lean,y-h,x-2,y-1,'w')
}
// Fire gathers in the palm by the hood, then clears the face before
// release. The opposite hand opens to counter the thrust.
// Shoulder x/y, casting wrist x/y, balancing wrist x/y.
const palmCast=[
  [ 0,0,10, 2,-6, 3],[-1,1, 8, 1, -4, 4],[-2,1, 7,-2,-2, 1],
  [-3,1, 8,-4, 0, 0],[-2,0, 9,-6, -1,-1],[ 0,0,12,-5,-5,-1],
  [ 3,1,16,-2,-9, 2],[ 3,2,15,-1,-10, 4],[ 2,2,12, 3,-9, 5],
  [ 1,2,10, 5,-8, 5],[ 0,1, 8, 4, -7, 4],[ 0,0, 9, 3,-6, 3]
]
// For the staff the far hand leads, the tip lags, and the near hand
// comes forward to check it. Last column is the tip's horizontal lead.
const staffCast=[
  [ 0,0,10, 2,-6, 3, 1],[ 0,1, 9, 0,-4, 4, 1],[-1,0, 8,-4,-1, 2, 0],
  [-2,0, 8,-7, 1, 0,-1],[-1,-1,9,-8, 2,-1, 0],[ 1,0,11,-5, 0, 0, 2],
  [ 3,3,13, 3,-5, 3, 6],[ 3,3,13, 4,-6, 4, 5],[ 2,3,12, 4,-7, 4, 4],
  [ 1,2,11, 3,-7, 4, 3],[ 0,1,10, 2,-6, 3, 2],[ 0,0,10, 2,-6, 3, 1]
]
add('wizard airwizard airwizard_cyclone airwizard_tornado firewizard firewizard_wildfire firewizard_phoenix waterwizard waterwizard_thunder waterwizard_maelstrom frostwizard frostwizard_glacier frostwizard_iceage',(p,s,m,id)=>{
  const o=motion(s,m),{wind,cut,follow,w,run,lift,a,beat,hit,flinch,breath}=o
  const t=s.time,jet=s.breath||0
  const storm=id==='wizard',fireMage=id.startsWith('fire'),water=id.startsWith('water'),air=id.startsWith('air'),frost=id.startsWith('frost')
  const tier=!id.includes('_')?0:/tornado|phoenix|maelstrom|iceage/.test(id)?2:1
  const ink=storm?iris:fireMage?tier===1?flame:red:air?tier===2?'Wwctd':'Wwcte':water?tier===2?'wcteb':blue:tier===2?'Wcsif':'Wwcib'
  const float=air&&tier===2?2+q(sin(t*5)):0
  // Fire sweeps up, ice strikes the earth, wind fans out. Water braces
  // at the hip. A second grip stays in place through the entire stream.
  const thrust=air?5:fireMage?4:water?1:2
  const cast=(storm||frost?staffCast:palmCast)[o.key]
  const x=q(o.live?cast[0]-3*flinch+w-jet:2*cut-2*wind-2*flinch+run-jet)
  const y=-16+(air||frost?1:0)-float+q(o.live?cast[1]+o.dip:breath-abs(lift)+1.2*follow-hit+(frost?2*cut:0))
  const hx=x+q(cut-wind-flinch-jet),hy=y-6-q(2*hit)
  const u=x+q(o.live?cast[2]-2*flinch+2*run+4*jet:10+thrust*cut-3*wind+4*jet+run)
  const v=o.live?min(storm||frost?-10:0,y+q(cast[3]-3*hit-run-3*jet-(storm?7:air?3:0)*cut))
    :y+q(2-7*wind-2*hit+3*follow-jet*3-cut*(air?5:fireMage?4:frost?-3:2))
  const sleeveY=y+3+q(o.live?-run-3*wind-2*hit:run)
  const {line:L,poly:P,box:B,stamp:S}=p
  if(fireMage&&tier===2){
    for(let j=2;j>=0;j--){
      const top=x-13-j*3-q(w*2),level=y+4-5*j+q(3*sin(t*6+j)-3*wind-7*cut)
      P('n',[x-4,y-1],[top-3,level-6],[top+1,level+3],[x,y+6])
      P('o',[x-4,y-1],[top-1,level-2],[top+1,level+3],[x-3,y+4])
      L(x-4,y,top+1,level,'g',2);L(x-3,y,top-1,level-2,'y')
    }
  }
  if(air||fireMage)scarf(p,o,x-4,y+1,ink,t,air?9+2*tier:7)
  if(frost&&tier){ice(p,x-7,y+6,9+tier*3,-4);ice(p,x-7,y+6,7,-7)}
  robe(p,o,x,y,ink,t,air?3:1,float)
  // A bell sleeve rolls over the wrist, with the cuff held perpendicular
  // to the forearm. A strip of lining is visible at the opening.
  const ex=x+6+q(cut-3*wind+jet),ey=sleeveY+q(follow-2*wind)
  P(ink[4],[x+2,y],[u,v-2],[u-1,v+4],[ex,ey+2],[x+2,y+3])
  P(ink[2],[x+2,y],[u,v-2],[u-2,v+1],[ex,ey+1],[x+1,y+1])
  L(ex,ey-2,u-1,v-2,ink[1]);L(u-2,v-2,u-2,v+2,'g')
  const drop=q(1.4*sin(t*4)-wind+2*hit)
  mask(p,hx,hy,ink,fireMage?'wy':storm?'wc':'Wc',o.blink)
  if(storm||fireMage){
    if(tier===2){
      S(hx-7,hy-9,'......y/.y....wy....w/.yg..gyg...gy/.ygoggyygggg/.ggogyygoogg/..ggrryroog/..ygggygggy/..jjuuouujj')
      fire(p,hx-3,hy-5,t)
    }else{
      crest(p,hx,hy-2,ink,drop)
      if(tier===1){fire(p,hx-8,hy-6+drop,t);S(hx-9,hy-5,'yg/gj')}
    }
    if(!o.blink)S(hx-1,hy,storm?'wc..wc/cc..c':'yw..yw/gg..g')
    if(storm)S(hx-2,hy+3,'....w..w/..wwwsssw/..ssswws/.swwswws/.swsws8f/s8swsf/.fs8s/..8f')
  }else if(frost){
    if(!tier){
      P('i',[hx-6,hy-2],[hx+2,hy-10],[hx+6,hy-3])
      P('c',[hx-5,hy-3],[hx+2,hy-10],[hx,hy-3])
      L(hx-5,hy-3,hx+2,hy-10,'w')
    }else{
      for(let j=-1;j<=1;j++)ice(p,hx+4*j,hy-4,6+tier*2-abs(j)*3,j*2)
    }
    S(hx-7,hy-4,'..wccwwwwcccw/.wccccccssccccc/wciiiiiibbbbbb/ibbb')
  }else if(water){
    const swell=q(1.5*sin(t*5)+jet)
    if(tier===2){
      for(let i=0;i<2;i++){
        const b=hy-9+i*4
        p.oval(hx-1,b,10-i,2,'t');p.oval(hx-1,b-1,9-i,1,'c')
        p.oval(hx-1,b-1,6-i,1,'e')
        L(hx-8+i,b-2,hx-4+i,b-2,'w')
        B(hx+q(6*sin(6*t+i)),b,3,1,'w')
      }
    }else{
      S(hx-8,hy-9+swell,'......wccccw/....wcciiiiicw/...wcciibbbicc/..wcciibbb..ic/.cciibbbbb...b/ciibbbbbb/ibbbbbbi')
      if(tier)S(hx-13,hy-9+swell,'..ww/.ccci/.cbiib/..bbbbc/wwiibbbc/cciiibbbi/.iibbbbbbb')
    }
    S(hx-8,hy-5,'......iiiccww/.ccwwciiiiicccw/ciiccccicciiib/icibbbbbbibb/ibbe....eb')
  }else{
    if(tier){
      const bend=q(1.7*sin(t*5)+drop)
      L(hx-6,hy-7+bend,hx-4,hy-5,'t',2)
      S(hx-14,hy-9+bend,'....wwwwcc/..wwccccttc/.wcccttttec/ccctteee..c/ctte/te')
      if(tier===2){
        const k=q(sin(t*8)*3)
        L(hx-14+k,hy-9+bend,hx-7,hy-10+bend,'c',2)
        L(hx-13+k,hy-10+bend,hx-6,hy-11+bend,'w')
        S(hx-7,hy-11+bend,'wwwc/ccctte/..tttec/....etc')
      }
    }
    S(hx-10,hy-7,'.......wwwwcc/....wwwccccccw/.wwwwcccttecc/.ccctttee..cc/..tteecccwww/..ccwwwwcccccc/ttttttee')
  }
  const hand=x+q(o.live?cast[4]-2*run+flinch+8*jet:-6+4*wind-4*cut+8*jet)
  const palm=y+q(o.live?cast[5]+run-3*hit-2*jet:3-3*wind-2*hit+follow-2*jet)
  sleeve(p,x-5,y,x-7,y+5,hand,palm,ink,air||water?steel:earth)
  if(storm||frost){
    const peak=u+q(o.live?cast[6]-2*flinch+run:1+3*cut-4*wind-2*flinch),top=v-11-q(2*wind)
    const base=o.live?u-q((peak-u)*.65):u-2
    L(base,v+8,peak,top,frost?'i':'N',2);L(base,v+8,peak,top,frost?'c':'a')
    if(storm){S(peak-4,top-2,'g.....g/gy...yg/.gyyyg/.jggj/..jj');spark(p,peak,top-3,'Wwcib')}
    else{
      ice(p,peak,top,5+tier,1)
      if(tier===2)S(peak-4,top-3,'w.......w/wc.....cw/ci.....ic/.cc...cc/..ccccc/..iiiii')
    }
    fist(p,u,v)
    return {x:peak,y:top-3}
  }
  fist(p,u,v,fireMage?'wgojn':'Wwctf')
  if(fireMage){
    if(a<.46||a>.8)fire(p,u+2,v-1,t)
  }else if(water){
    S(u-1,v-3,'..w/.wcw/iwci/icib/.ib')
    if(tier===1)S(u+1,v-7,'..w/.yw/yy/.yy/.y')
  }else{
    S(u,v-4,'..www/.wcccw/wc..cw/c..cc/.ccc')
    if(float){
      for(let i=0;i<3;i++){
        const y=-2-i*3,h=5+i*3,b=x+q(2*sin(t*8+i))
        P('e',[b-h,y-2],[b+h,y-3],[b+h-4,y],[b-h+4,y+1])
        L(b-h+2,y,b+h-2,y-2,'t',2);L(b-h+1,y-1,b+h-1,y-3,'c')
        S(b-h,y-3,'ww/wc/.cc')
        S(b+h-2,y-5,'..c/.cc/cc/tt')
        const k=q((h-3)*sin(t*7+i))
        B(b+k,y-2-q(k/h),3,1,'w')
      }
    }
  }
  return {x:u+2,y:v-3}
})

// Glassblowers and demolition crews pass the load from the rear hip to
// an extended hand. The flask clears the brim before it leaves the palm.
function glass(p,x,y,ink,tilt){
  const {stamp:S,box:B}=p
  const neck=x-1+q(tilt*3)
  p.line(x,y-4,neck+1,y-8,'f',2)
  p.line(x,y-4,neck,y-8,'w',2)
  S(x-4,y-5,dye('...ws/...scs/..wwcss/.wccsss8/.wYYZZQs/wWXYZQQU/wYYZZQQU/.XZQQQU/.wcccff',ink))
  S(neck-1,y-10,'ajjM/4NNM/wssc')
  B(x-3,y+2,2,1,'w')
}
function orb(p,x,y,t,seeds){
  p.line(x+1,y-3,x+3,y-7,'j',2)
  p.line(x+3,y-7,x+5,y-8,'a')
  p.stamp(x-5,y-6,'......ff/...fffddk/..8sf8ffdd/.sws8ffdddk/.ssf8fddddk/8ffffdddddk/fffddddddkk/ffddddddkkk/.ddddddkkk/..ddkkkkk/...kkkkk')
  if(seeds)p.stamp(x-5,y-4,'.s..s..s/ffsf8ff8dd./.sf..s.f../.f..sff8dd/fffffddfd/f..f..fd/.dddddkk')
  p.stamp(x+4,y-10,q(sin(t*19))?'..g/.oyg/gywyo/.gy/..o':'.o/gyg/.o')
}
add('alchemist alch_firebrand alch_napalm alch_firestorm alch_acid alch_gas alch_doctor bomber bomber_potato bomber_chain bomber_cracker grenadier grenadier_shrapnel grenadier_mortar sapper bomber_tunnel bomber_mines',(p,s,m,id)=>{
  const o=motion(s,m),{wind,cut,follow,w,run,lift,a,beat,hit,flinch,breath}=o
  const {stamp:S,line:L,box:B}=p,t=s.time
  const alch=id.startsWith('alch'),lob=id.startsWith('grenadier'),dig=id==='sapper'||id==='bomber_tunnel'||id==='bomber_mines'
  const doc=id==='alch_doctor',tar=id==='alch_napalm',gas=id==='alch_gas',hot=tar||id==='alch_firebrand'||id==='alch_firestorm'
  const oil=id==='alchemist',storm=id==='alch_firestorm',mines=id==='bomber_mines',sapper=id==='sapper'
  const potato=id==='bomber_potato',chain=id==='bomber_chain',crack=id==='bomber_cracker',mortar=id==='grenadier_mortar'
  const ink=alch?doc?shade:tar||gas?'s8fdk':hot?red:oil?iris:teal:dig?earth:lob?blue:red
  const fluid=hot?'wyJon':oil?'Wwcib':'wElCB'
  const x=q(run+3*cut-2*wind-3*flinch),y=q(-16-abs(lift)+wind+breath-hit+follow)
  const hx=x+q(cut-wind-2*flinch+(!alch?w:0)),hy=y-6+q(follow-hit)
  const pack=x-13-q(w*2+2*cut),high=y-7+q(2*run)
  if(alch){
    if(tar||gas||doc){
      S(pack,high,dye('...gggg/..yyyygg/.sff88fff/swXXXYZZdf/swXXYYZZdf/swYYYZZQdf/sgggyygggf/jjjNNNNNMM/swXXXYYZdf/swXYZZZQdf/wwYZZZQQdf/sYYZZQQQdf/sggggygggf/.jNNNNNNM',fluid))
      L(pack+3,high,pack+5,high-3,'f',2);L(pack+4,high-4,x-2,hy-3,'s',2)
      if(tar)fire(p,pack+3,high-3,t)
      if(gas)for(let i=0;i<3;i++){
        const h=(i*4+t*14)%12
        p.oval(pack+3+q(2*sin(t*5+i)),high-4-q(h),h<6?1:0,1,i?'D':'l')
      }
    }else{
      for(let k=0;k<2;k++){
        glass(p,pack+3+5*k,high+5-2*k,fluid,-.6)
        if(hot)fire(p,pack+1+5*k,high-3-2*k,t+k)
      }
      S(pack-2,high+3,'ayyyyyyyyyya/j4jjjjjjj4jj/N4NNNjNNN4NN/M4MMgygMM4MM/M4NNNjNNN4MM/.MMMMMMMMMM')
    }
  }else if(chain){
    orb(p,pack+1,high+10,t,false)
    for(let j=0;j<4;j++)S(pack+j*3,high+q(2*sin(j*1.4)),'.ssff/sff.d/f..df/.ffd')
  }else if(crack||potato||dig){
    if(mines)for(let j=0;j<3;j++)S(pack,high+4*j,'.s.....s/.fffffff8/ss8drggdfd/fdddnrnddd/kkkkkkkkkk')
    else{
      for(let j=0;j<3;j++){
        const u=pack+3*j,v=high+q(2*sin(j+t))
        S(u,v,'ygg/grr/orH/orH/jjj/orH/orH/orH/NNN')
        if(crack)fire(p,u,v,t+j)
      }
      S(pack-1,high+6,'aaaaaaaaaa/NNNNggNNNM/jjjjgjjjjN/NNNNggNNNM/.MMMMMMMMM')
    }
  }else if(lob)S(pack+4,high+1,'...ajjjj/...jNNNNN/..ssfffffd/.s8dddddk/.fddkkkkk/gyyyggggg/NjNNMMjjM/NjNNjjjMM/MjMMMMjMM/.MMMMMMM')
  walk(p,o,x,y+6,alch?ink:dig?earth:lob?shade:'8frnd',5,4)
  coat(p,x,y,x-q(cut),y+6,ink)
  if(alch){
    S(x-4,y+1,dye('Y...Y/XY.YZ/.YZYQ/.ZZQQ/.XZZQQ/QQZZQQQ',ink))
    mask(p,hx,hy,ink,fluid,o.blink)
    if(doc){
      S(hx-8,hy-11,'..yggggggggggg/..s8ffffffdddf/..ffdddddddkkk/...fdddddddkk/...8fffffffdd/...gjjjjjjjjjj/wwwsssssssssssss/ffddddddddddddddddd')
      S(hx-3,hy-3,'..ggg..ggg/.gywcggywcy/gwwicgywciy/gccibggcibg/.gggywwggg/....wwwwww/.....swssss/......ssffff/........fff8f/...........ff')
    }else{
      if(storm){
        for(let j=-1;j<2;j++)fire(p,hx+4*j,hy-4,t+j*2)
        S(hx-7,hy-5,'..oryyyyyyyyo/..yggggggggggg/.ggrrrrrrrrrrr')
      }else{
        S(hx-9,hy-8,dye('.......YYYYY/.....YZZZZZZZ/....YYZZQQQZZZ/...YYZZQQQQQQQQ/..YYZZQQQQQQQQQQ/.YZZZZZZZZZZZZZZZ/ZZQQQQQQQQQQQQQQQQ',ink))
        B(hx-7,hy-5,13,1,hot?'o':gas?'D':ink[1])
      }
      S(hx-6,hy-2,dye('UUUggggUUgggg/.UgXXYYggXXYYg/..gXZYQggXZYQg/...gggg..gggg',fluid))
      if(tar||gas)S(hx-1,hy+2,'...8f/.8ffddd/8ffdffdff/fddfdfffd/.dddkddd')
    }
  }else if(lob){
    mask(p,hx,hy,blue,'wy',o.blink)
    S(hx-8,hy-7,'......wwwww/....wssss8fff/...ss888fffff/..88fffffdddd/.gggjggyggggjj/sssss8ff888fffff')
    if(id==='grenadier')S(hx-5,hy-11,'...rJJrr/..oJrnnrr/.Jrrnrrnnr/Jrrnrrnrrnr/yygggggggggg')
    if(id==='grenadier_shrapnel')S(hx-11,hy-11,'s...s......w/.s..ss....ss/.ss.ss..s.s8/..f8ff8s8ff/..sf8ff8fff/..fffddffd')
  }else{
    profile(p,hx,hy,o,dig&&!sapper)
    if(dig||potato){
      S(hx-8,hy-8,'......yg/....yyyygg/...ywygyggyj/..yyggyggggjj/..gjjjgjjjjjj/yyggggggggggggggg/.jNNNNNNNNNNNNNN')
      if(dig&&!sapper)S(hx+1,hy-8,'.ff/8wyf/fgyf/.ff')
      if(mines)S(hx-5,hy-2,'fffffff8ffff/8swcfdswccsf/.ficb..icbf')
    }else{
      S(hx-9,hy-7,dye('.....YYYYZZZ/...ZYYYZZZZZY/..ZZZZQQQQZZZZ/.ZQQQQQQQQQQQQ/ZZZYYYYYYZZZZZZZ/QQQQQUUUUUUUUUUU',ink))
      scarf(p,o,hx-6,hy-4,ink,t,6)
    }
    if(!potato)S(hx-6,hy+2,'...rnnnrnrrr/rrJJrnrrrrrn/.rnrrrnnnnn/..nnnnnnnn')
  }
  if(dig){
    const u=x+8+q(4*cut-4*wind+run),v=y+q(1-7*wind+3*cut+3*follow)
    const tx=u+q(4+7*cut-10*wind),ty=v-q(10-12*cut-6*follow)
    L(u-2,v+4,tx,ty,'M',3);L(u-2,v+4,tx,ty,'a')
    if(sapper)S(tx-5,ty-3,'.sssswwsss/ss8f8f888ff/fff8ffffff/f..f....ff/f')
    else S(tx-6,ty-4,'.....ss/..swwwsssss/.ssffff8fffs/ff..ff...fff/f....f.....f')
    sleeve(p,x+3,y,x+7,y+4,u,v,earth)
    sleeve(p,x-4,y,x-6,y+4,u-2,v+3,earth)
  }else if(mortar){
    const recoil=beat(.44,.54,.82)
    const u=x+14+q(3*wind-6*recoil),v=y-7+q(3*wind-3*cut+5*recoil)
    L(x,y+3,u-3,v,'d',8);L(x,y+3,u-3,v,'f',6);L(x,y+3,u-3,v,'8',3)
    S(u-4,v-4,'..sf/.swf/swfdd/sfdddf/.8fdddf/..8fdddf/...8fdddf/....8fdddf/.....8fff/......8f')
    S(x-11,y,'yyyyyyyyyyyyyyy/ggjggggjggggjgg/jgggggggggggggj/MNNMjNNjMjjMMNM/ffssffssffssfff/.ffddffddffddf')
    sleeve(p,x+3,y,x+6,y+5,x+8,y+2,blue)
    return {x:u+1,y:v+1}
  }else if(lob||alch){
    const swing=beat(.24,.36,.47),reload=beat(.52,.74,1)
    const u=x+q(10-20*wind+4*cut-17*reload+run),v=y+q(2-10*wind-9*swing-5*cut+2*follow+run)
    sleeve(p,x+3,y,x+q(6-14*wind+2*cut-11*reload),y+4-q(8*wind+7*swing+5*cut),u,v,ink)
    if(a<.45||a>.85){
      if(alch)glass(p,u+2,v-2,fluid,s.alt?-.72:.27)
      else orb(p,u+2,v-3,t,id!=='grenadier')
    }
    const palm=x+q(-6+12*wind-4*cut+2*lift)
    sleeve(p,x-4,y,x-7,y+5,palm,y+3-q(4*wind+3*cut),ink)
    if(a<.45||a>.85)fist(p,u,v)
    return {x:u+2,y:v-3}
  }else{
    const u=x+q(9+4*cut-2*wind+run),v=y+q(2+2*run-5*wind+follow-hit)
    sleeve(p,x+4,y,u-4,v+2,u,v,red)
    if(potato){
      S(u-4,v-5,'..yyyyyy/.yygggggj/yygggjgggj/gggggggjjj/gggggjjjj/.jjjjjjj');fire(p,u,v-5,t)
    }else orb(p,u,v,t,false)
    sleeve(p,x-4,y,x-4,y+6,u-3,v+3,red)
  }
})

// Quick, low stances for the night fighters. Anchor the lead knee and
// draw the blade from above or below the wrist on alternate attacks.
add('ninja ninja_smoke assassin assassin_phantom ninja_poison ninja_plague ninja_miasma',(p,s,m,id)=>{
  const o=motion(s,m),{cut,follow,hit,wind,run,lift,flinch,breath,w}=o
  const {stamp:S,line:L,box:B}=p
  const smoke=id==='ninja_smoke',shadeWalker=id==='assassin',veil=id==='assassin_phantom',
    sick=id==='ninja_poison',plague=id==='ninja_plague',gas=id==='ninja_miasma',venom=sick||plague||gas
  const ink=veil?'Wwsif':shadeWalker?'rnpzk':plague?'yDCeA':gas?'lCzpA':sick?'ctezk':shade
  const tail=veil?'Wwcte':smoke?ash:plague?teal:venom?iris:red
  const blade=veil?'Wwcit':shadeWalker?'wVJrn':plague?'WwctA':venom?'yElCT':steel
  const reach=veil||shadeWalker?7:5,roll=s.alt?-1:1
  const x=q(run+cut*reach-3*wind-3*flinch+2*w),y=q(-15-2*abs(lift)+2*wind+breath-hit+follow)
  const hx=x+q(2+cut+2*w-2*flinch),hy=y-6+q(run-1.5*hit-cut)
  const hand=x+q(9+cut*5-wind-run),v=y+q(2+run+(o.live&&s.alt?1:-6*roll)*wind-4*cut+3*roll*follow)
  const hip=q(x*.6-2*w)
  walk(p,o,hip,y+5,veil?ash:shade,7,reach,2*cut,1)
  scarf(p,o,hx-3,hy,tail,s.time,veil?23:shadeWalker?20:17)
  if(smoke||shadeWalker||veil)scarf(p,o,hx-5,hy+5,ink,s.time+1.3,16)
  const back=x-9+q(2*run-5*cut+3*wind),level=y+3+q(2*run-3*cut)
  sleeve(p,x-4,y,x-7,y+2,back,level,ink,ash)
  if(smoke)orb(p,back,level+1,s.time,false)
  else if(venom){
    S(back-3,level,'.jj/.ss/.ww/wccw/wlDlw/llDDC/.DCC/.CB')
    if(gas)for(let i=0;i<3;i++){
      const k=(s.time*11+4*i)%12
      B(back-q(k),level-q(k*.75+sin(k)),2,2,k<6?'l':'C')
    }
  }else if(shadeWalker||veil){
    L(back+1,level,back-7,level+3,blade[2],2)
    L(back+1,level,back-8,level+3,blade[1]);B(back-1,level-1,1,5,'g')
  }
  coat(p,x,y,hip,y+5,ink)
  S(hip-6,y+4,dye('YYYYYggyYYYY/ZZZQQgjQQZZZ/.UQQQUUUUQQ',tail))
  S(hx-7,hy-6,dye('.......YY/.....YYZZZY/....YZZZZZZZ/..YYZQQQZZZZQ/.YZZQQQQUUZZQQ/ZZZQQQUUkkkkkk/ZZQQQkkkkkkkkk/ZQQQQkkkkkkkkk/QQQZZQQQkkkkk/.UUQZZQQQQQQQ/..UUQQQQQUUU',ink))
  if(!o.blink)S(hx,hy,dye('ZZ...YY/.....Z',shadeWalker?red:venom?'yElCB':silk))
  S(hx-7,hy+4,dye('YYYZZZZZZQQQ/.QQZZZZZQQ/.UUQQQQQU',tail))
  if(veil||shadeWalker){
    const b=hy-7+q(2*sin(8*s.time)-3*cut)
    p.poly(tail[3],[hx-4,hy],[hx-14,b-1],[hx-8,b+4],[hx-2,hy-1])
    L(hx-13,b,hx-2,hy-2,tail[2],2);L(hx-14,b-1,hx-2,hy-2,tail[1])
    B(hx-6,hy-4,3,2,'g')
  }else if(plague){
    S(hx-1,hy+1,'..ggggg/gggjyyyy/ff8ssswyyg/.ff8sssyyyg/....ff88yyyg/........fffg')
  }else if(gas){
    for(let i=0;i<3;i++)L(hx-5+i*4,hy-2,hx-9+i*5,hy-9-i*.8,'C',2)
  }else if(smoke)S(hx-6,hy-5,'....wss8f/..wss88fff/.88fffddddd/fffgjdfffffd')
  const dx=q(6+3*cut-9*wind),dy=q(roll*(-7-1*wind+10*cut+13*follow)+3*flinch)
  const tip=hand+dx,end=o.live?min(-2,v+dy):v+dy
  p.poly(blade[3],[hand,v-2],[tip,end],[hand+2,v+2],[hand-1,v+1])
  L(hand,v,tip,end,blade[1],2);L(hand,v-1,tip,end,blade[0])
  L(hand+1,v-2,hand+2,v+2,'g',2)
  sleeve(p,x-4,y,x+q(1+4*cut-4*wind),y+3-q(3*wind+cut),hand,v,ink,veil?steel:shade)
  B(hand-1,v-2,2,1,tail[1])
})

// Raiders carry their weight high and sit deep under the backswing.
// The beard trails the chest. A skald blows the horn instead of chopping.
add('viking axeman viking_berserker viking_jarl viking_skald viking_seawolf viking_frost',(p,s,m,id)=>{
  const o=motion(s,m),{cut,follow,wind,run,lift,w,hit,flinch,beat,breath}=o
  const {stamp:S,line:L,box:B,poly:P}=p
  const king=id==='viking_jarl',wolf=id==='viking_seawolf',frost=id==='viking_frost',cold=frost||wolf
  const rage=id==='viking_berserker',song=id==='viking_skald',base=id==='viking'
  const ink=frost?'Wwcib':wolf?'ws8fd':king?gold:rage?red:song?blue:steel
  const beard=cold?frost?'Wwcif':'ws8fd':song?'ya4NM':'ygJuj'
  const skin='LqhxN'
  const x=q(run+4*cut-3*wind-4*flinch),y=q(-19-2*abs(lift)+2*wind+3*cut+2*follow-hit+breath)
  const hx=x+q(2+2*cut-wind-flinch),hy=y-7+q(cut+run-hit)
  const hips=x-q(2*cut-wind)
  walk(p,o,hips,y+6,earth,6,5,cut,1)
  if(wolf||king||frost)scarf(p,o,x-4,y,king?red:wolf?earth:blue,s.time,12)
  coat(p,x,y,hips,y+6,base?earth:ink)
  S(x-7,y-4,dye('...ZZZZZZZZZ/..YYYYYYYYZZZZ/.XXYYZZYYZZZZQQ/XXYYZZZZZZZZQQQ/YZZZQQQQZZQQQQQ/ZQQQQUQQQQQUUQQ/QQUU..QQUU..UQ/U......U',base?skin:cold?silk:earth))
  if(!rage&&!song){
    const u=x-9+q(2*run-3*cut+3*wind+flinch),v=y+3+q(2*run-4*wind-3*hit)
    sleeve(p,x-5,y-1,x-9,y+1,u,v,base?skin:ink,skin,1)
    S(u-3,v-3,'.ygggg/gyjjjgg/gNNNNNj/.jhxhh/qhhxhxx/hxhhxxx/.xxxxx')
  }
  function axe(side){
    const off=side===-1
    const swing=off?beat(.13,.34,.66):cut
    const high=s.alt||rage?4:11
    const u=x+side*(11+q(run+wind))+q(5*swing),v=y+q(1-high*wind-2*swing+4*follow+run*side-hit)
    const angle=.42-1.1*wind+1.42*swing+.6*follow-.45*flinch
    const dx=side*sin(angle),dy=-cos(angle),r=base?11:13
    const tx=u+q(dx*r),ty=v+q(dy*r)
    L(u-3*dx-1,v-3*dy-1,tx-1,ty-1,cold?'d':'M',3)
    L(u-3*dx-1,v-3*dy-1,tx-1,ty-1,frost?'c':'a')
    // Rotate two broad crescent planes around the eye of the axe.
    for(const edge of base?[1]:[-1,1]){
      const width=base?5:6
      function point(i,j){return [tx+q(dx*i-dy*j*edge),ty+q(dy*i+dx*j*edge)]}
      const metal=frost?ink:king?gold:steel
      P(metal[3],point(2,0),point(width,5),point(1,7),point(-width,6),point(-2,0))
      P(metal[2],point(2,0),point(width-1,5),point(1,6),point(-width+1,5),point(-1,2))
      L(...point(width,5),...point(1,7),metal[0]);L(...point(1,7),...point(-width,6),metal[1])
      L(...point(0,2),...point(1,6),metal[1])
    }
    S(tx-2,ty-2,'.ssff/s8fff/ffgdd/.fdd')
    sleeve(p,x+side*4,y,x+side*8,y+4-q(5*wind),u,v,base||rage?skin:ink,skin,1)
    B(u-2,v+2,5,2,king?'g':'N')
  }
  if(rage)axe(-1)
  if(!song)axe(1)
  profile(p,hx,hy,o)
  const drop=q(2*wind-3*cut+2*follow+2*flinch)
  S(hx-7,hy+1,dye('..ZY..........Z/.ZZZZ.......ZZQ/ZZYZZZZZ..YYYZZ/ZZYZZXYYYYZZZY/ZZZQQQZZZZQQQQ/.YZZZZQQQQQQU/.ZZYZZQZZZQQ/.ZZZZZYZZUQ',beard))
  P(beard[3],[hx-5,hy+6],[hx+5,hy+6],[hx+3+drop,hy+10],[hx+drop,hy+13],[hx-4,hy+11])
  L(hx-3,hy+6,hx-2+drop,hy+10,beard[2],3)
  L(hx,hy+7,hx+drop,hy+11,beard[1])
  L(hx+3,hy+6,hx+3+drop,hy+10,beard[2])
  S(hx-1,hy+1,'hhhqhh/.xxxxx/..MnM')
  if(rage){
    S(hx-9,hy-10,'....J......J...J/....J..o..oJ..rJ/.J..oJoJ..oJrrJr/.rJoJJJJooJJrrJrJ/.rJJJJrrrrrrrrrn/rrrorrrnnnnrrrnn/rroorrnnnrnnnnnn/rroornnnMMMMMMMM/nrrnMMMJhh...hJ')
    B(hx+1,hy-3,1,5,'r')
  }else if(cold){
    S(hx-12,hy-10,dye('...Q........XX/..ZYQYYZZ..XYZ/..YZZQQZZYYYZQZZ/.QYYZZQQQZYZZZQQQ/.ZZUYZZQQQZZZZZZQQ/.ZYQQUUQQQQZZZZZQQ/..ZZQUQUUQQQZZZZZQ/UZZZZYZZZZZYYYYZZZZZ/QQQQUUQQQQUUUUUQQQQQ/QUUU...Q/.U',ink))
    S(hx-8,hy-6,'.yy/wgyg/.jj')
    if(frost){ice(p,hx-7,hy-5,7,-5);ice(p,hx-4,hy-6,5,-1)}
  }else{
    for(const j of [-1,1]){
      const ts=hx+j*7
      P('8',[ts,hy-2],[ts+j*4,hy-4],[ts+j*6,hy-9],[ts+j*3,hy-7],[ts,hy-6])
      L(ts,hy-5,ts+j*4,hy-7,'w',2);L(ts+j*4,hy-6,ts+j*6,hy-9,'W')
    }
    S(hx-8,hy-9,dye('.......yy/.....YYggYZ/...XXYYggYZZZ/..XXYZZggZZZZQ/.XYYZZZggZZZZQQ/.YYZZQQggQQQQQQQ/.ZZZQQQggQQQQQQQ/ggyyggggggggggggg/UUUUUUUUUUUUUUUUU',ink))
    if(king)S(hx-7,hy-13,'......y/y.....wg.....y/yy...yyg....yg/yyg.yyggg..gyg/.gggyyyggggyg/.gggggrrrgggg/.jjjjjjjjjjjj')
  }
  if(song){
    const u=hx+6,v=hy+3,t=u+12+q(3*cut),b=v+q(2-5*wind-5*cut+3*follow+2*hit)
    P('j',[u,v-1],[t,b-5],[t,b+5],[u,v+2])
    L(u,v-1,t,b-5,'y');L(u,v,t,b-2,'g',3);L(t,b-6,t,b+5,'y',2)
    S(x-13,y-2,'y......y/yy....yg/gygygygg/jgyyyggj/jy.y.g.j/jy.y.g.j/jy.y.g.j/.gggggj/..jjjj')
    const up=q(3*sin(s.time*13)+3*wind-3*cut)
    sleeve(p,x-4,y,x-7,y+4,x-8,y+2+up,blue)
    fist(p,u+6,v)
  }
})

// Bryan. His backwards cap is sewn over the far ear. The pupils look in
// two directions, as on his original portrait. The toy bends from the
// fist outwards, then curls back on itself a beat after he oversteps.
F.finish('bryan',(p,s,m)=>{
  const o=motion(s,m),{cut,follow,wind,run,lift,w,hit,flinch,beat,breath}=o
  const {stamp:S,line:L,poly:P}=p,shirt='yElCB'
  const slip=beat(.48,.64,.86),snap=beat(.32,.45,.60),droop=beat(.48,.68,.93)
  const hip=q(2*cut-2*wind-flinch+run),y=q(-15+breath-2*abs(lift)+wind+3*slip-hit)
  const x=hip+q(2*cut-2*flinch+2*slip),hx=x+q(1+2*slip-2*flinch+w),hy=y-6+q(run+slip-2*hit)
  for(const j of [1,-1]){
    const far=j>0,rise=max(0,-j*lift),step=far?4*cut-2*wind+2*slip:-slip-2*wind
    const [travel,clear,kx,up,shape]=footfall[(o.step+(far?0:4))&7]
    const heel=o.live?q(j*5*(1-w)+travel*w+step):q(j*(5*(1-w)+6*run)+step-rise*2)
    const bottom=-q(o.live?clear*w+(far?1-w:slip*2):4*rise+(far?1:slip*2))
    const bend=(hip+heel)*.5+(far?3:-1)
    const knee=q(o.live?bend*(1-w)+(kx+hip*.3)*w:bend+rise*2)
    const ky=o.live?min(bottom-4,q(-5-up*w+slip)):bottom-5
    limb(p,hip+j*2,y+5,knee,ky,far?'sbfdk':'sibfd',1)
    limb(p,knee,ky,heel,bottom-3,far?'sbfdk':'sibfd')
    const toe=o.live&&w>.5?shape:!o.live&&rise>.2?1:0
    S(heel-2,bottom-3,toe===3?'..rn/rrrsrr/wwww':toe?'rrr/.rJn/..www':'rrnn/rrsrrn/wwwwwf')
  }
  const cocked=o.live&&o.key===3
  const u=x+q(8+4*cut-run+wind+slip)-(cocked?2:0),v=y+q(3+run-7*wind-2*cut+3*slip)-(cocked?1:0)
  const back=x+q(-8+2*run-4*cut+3*wind+6*flinch)
  const low=y+q(4+2*run-6*cut-3*slip-8*hit)
  sleeve(p,x-4,y,x-7,y+3,back,low,'LqhxN')
  L(x+4,y,u-1,v,'x',4);L(x+4,y-1,u-1,v-1,'q',3)
  P('C',[x-5,y],[x+4,y],[hip+4,y+6],[hip-4,y+7])
  P('l',[x-4,y],[x+4,y],[hip+3,y+6],[hip-2,y+7])
  S(x-7,y-2,dye('....XYZZZZZZY/..XXYYZZZZZZZZ/.XYYZZZQQQQZZZZ/XYYZZZZZQQZZZZQ/YYZZQYYZZZZZZZ/ZZQ..YYZZZZZ',shirt))
  S(hip-5,y+4,'.DlDll.DD/.DlDlllDDD/CCDDDDDDCC')
  S(hx-6,hy-5,'...NNNNNNN/.MNNNNNNNNN/MMNxhhqqqqqq/MMxhqqqqqqqh/MMxhqqqqqqqh/qhxhhqqqqqqhx/xhhhhhqqhqqhx/.xxxhhhhhqhx/..xxxhhhhhhx/....xxxxxxx')
  S(hx-10,hy-10,'..........ygg/.......JJJggJJ/.....JJrrJrrrnr/....JorrJrrrrrnn/...JrrrJrrrrnnnn/...rrnnrrnnnnnnn/.JrrrnnNNNNNNNN/JrrrnNN/nnnn')
  S(hx-3,hy-3,o.blink?'......NN/.NN..M..M/M..M':'......MM/..MM.WWWK/.WWWW.WKK/.WWWWxWW/.KKW/.KK')
  S(hx,hy+2,hit>.5?'..MM/.MnnM/.MnnM/..MM':'N....N/.MMMM/.nV3/..V3')
  let tx=u,ty=v
  for(let i=1;i<=12;i++){
    const k=i/12,bend=sin(6*k+s.time*5)*(1-snap)
    const px=q(u+(1+11*snap+6*droop-3*wind)*k+2*bend)
    const py=q(v+(-8+6*snap+12*droop-2*wind)*k-3*k*(1-k)*sin(k*7))
    L(tx,ty,px,py,'3',3);L(tx,ty,px,py,'V',2)
    tx=px;ty=py
  }
  S(u-2,v-1,'.Lq.q/Lqqhhx/qhhhhx/.hxxx')
})

// Net crews. The weighted edge of the mesh lags the off hand. The
// bronze head tracks the angle of the pole, including during recoil.
function fork(p,x,y,theta,ink,tier){
  const dx=cos(theta),dy=sin(theta),len=tier?9:7,spread=tier?4:3
  function pt(u,v){return [x+q(u*dx-v*dy),y+q(u*dy+v*dx)]}
  for(const j of [-1,1]){
    p.line(...pt(-2,0),...pt(1,spread*j),ink[3],2)
    p.line(...pt(1,spread*j),...pt(len-2,spread*j),ink[3],2)
    p.line(...pt(1,spread*j),...pt(len-2,spread*j),ink[1])
    p.line(...pt(-2,0),...pt(1,spread*j),ink[0])
    p.line(...pt(len-2,spread*j),...pt(len,(spread+1)*j),ink[1])
  }
  p.line(...pt(-3,0),...pt(len,0),ink[2],2)
  p.line(...pt(-3,0),...pt(len,0),ink[0])
  p.poly(ink[1],pt(len-1,-1),pt(len+2,0),pt(len-1,2))
}
add('netter netter_retiarius netter_dragnet',(p,s,m,id)=>{
  const o=motion(s,m),{wind,cut,follow,w,hit,flinch,run,lift,breath}=o
  const {line:L,stamp:S,poly:P}=p
  const sea=id==='netter_dragnet',glad=id==='netter_retiarius',ink=sea?'WwctA':glad?gold:teal
  const x=q(4*cut-2*wind-3*flinch+run),y=q(-17+wind+follow+breath-hit-abs(lift))
  const hx=x+q(2+cut-2*flinch),hy=y-6+q(run-hit)
  const hip=x-q(2*cut)
  walk(p,o,hip,y+5,shade,6,5,cut,1)
  const u=x+q(7+7*cut-4*wind),v=y+q(2-3*wind+run+3*follow-3*hit)
  const angle=-.49+.5*cut+.21*follow-.19*flinch-.21*wind-.1*run
  const dx=cos(angle),dy=sin(angle),len=sea?13:glad?11:7
  const tx=u+q(len*dx),ty=v+q(len*dy)
  L(u-16*dx,v-16*dy,tx,ty,'M',3);L(u-16*dx,v-16*dy,tx,ty,'a')
  fork(p,tx,ty,angle,sea?'Wwcit':glad?gold:steel,glad||sea)
  sleeve(p,x+3,y,x+6,y+4,u,v,'yaxNM')
  coat(p,x,y,hip,y+6,teal)
  S(x-5,y-2,'..jajjN/...jjajNN/....jNjjNN/.....jNjNN/......jNNN/.......jNN')
  if(sea){
    mask(p,hx,hy,teal,'Wc',o.blink)
    S(hx-9,hy-11,'y.......y.......y/yg.....gyg.....gy/.yg....gyg....gy/.yyg..gyyyg..gyg/..yygggggggggyg/..gggggcccggggg/...jjjjjcjjjjj/...wwccccccctt/..ccttttteeeee/.tttteeAAAAAAA')
    for(const j of [-1,1])P('c',[hx-6,hy-3],[hx-13,hy-4+j*4],[hx-8,hy])
  }else{
    profile(p,hx,hy,o,true)
    S(hx-8,hy-7,'...jN.NjjNN/..jNNjNjjNNN/.NNjNNNNjNNNN/NNjNNNNNNNNMNN/NMNNMNNMNNMNM/..MMMMM.NNN')
    S(hx-8,hy-4,dye('..YYYYYYYYYYYY/YYZZZZZZZZZZZZZ/.QQQQQQQQQQQQQ',ink))
    if(glad)S(hx-7,hy-10,'....gg/....yygggg...g/...ggggggggggy/..ggggggggggyg/.ggjjjjjjjjjjj/ggjjjuuuuuuuuu/gggggggggggggj/gjggg/ggggg/.jggg/.jjuu')
    else scarf(p,o,hx-6,hy-3,teal,s.time,8)
  }
  const hand=x-7+q(2*run-5*cut+2*wind),palm=y+3+q(run-4*wind-3*hit-4*cut)
  const a=hand-(sea?14:glad?10:8)-q(w+cut*3),b=palm-(sea?13:7)-q(run+3*cut)
  const ex=hand-4+q(2*sin(s.time*6)+2*wind-3*follow),ey=palm+7
  const n=sea?4:2
  for(let i=0;i<=n;i++){
    const r=i/n,c=q(a+(hand-a)*r),h=q(b+(palm-b-4)*r)
    const f=q(a+(ex-a)*r),z=q(b+(ey-b)*r)
    L(c,h,ex,ey,i===n?'y':'j')
    L(f,z,hand,palm-4,i===0?'y':'a')
    if(i%2===0)S(f-1,z-1,'yy/ggg/.jj')
  }
  L(a,b,ex,ey,'j');L(hand,palm-4,ex,ey,'y')
  sleeve(p,x-4,y,x-6,y+4,hand,palm,teal)
  S(x-8,y-4,dye('..YYZZZ/.XYZZZZQ/XYYZZZZQ/YZZQQQQQ/ZZUUUUUU/.QQQ',ink))
})

// A rounded, bevelled boss. Its centre is a real local point returned to
// the hit renderer. The warm strip of reflected light follows the rim.
function boss(p,x,y,rx,ry,ring,ink){
  p.oval(x,y+1,rx,ry,ring[4])
  p.oval(x,y,rx,ry,ring[2])
  p.oval(x-1,y-1,rx-1,ry-1,ring[1])
  p.oval(x,y,rx-1,ry-1,ring[3])
  p.oval(x,y,rx-2,ry-2,ink[3])
  p.oval(x-1,y-1,rx-3,ry-3,ink[2])
  p.line(x-rx+1,y-3,x-3,y-ry+1,ring[0])
  p.box(x+1,y+ry-1,3,1,ring[1])
}
function plume(p,o,x,y,t,ink,wide){
  const {run,wind,cut,follow,flinch}=o
  const top=y-4+q(wind+run-2*cut+flinch)
  p.line(x-1,y+2,x-1,top+1,'j',4);p.line(x-1,y+2,x-1,top+1,'g',2)
  if(wide){
    p.stamp(x-9,top-3,dye('......YYZZZZZ/...YYYZZZZZZZZZZ/.YYZZZZQQQQZZZZZQ/YZZZQQQQQQQQQZZZZQ/ZZQQQggggggggQQZZQ/QQQgg.........ggQQQ/UU...............UU',ink))
    return
  }
  const drag=q(2*run+2*sin(t*5)-6*cut+3*follow+2*wind)
  const end=x-13-q(2*cut),low=top+6+drag
  p.poly(ink[4],[x,top+4],[x-7,top+4],[end+1,low+3],[end-2,low+2],[end+1,low-3],[x-8,top-1],[x,top-1])
  p.line(x-3,top,end,low,ink[2],3);p.line(x-4,top,end,low,ink[1])
  p.stamp(x-10,top-1,dye('......YYZZ/....YYZZZZZQ/..YYZZZZZZQQQ/.YZZZQQQQQQQQ/YZZQQQUUUUUU/ZZQQ',ink))
}
add('hoplite hoplite_phalanx',(p,s,m,id)=>{
  const wall=id==='hoplite_phalanx',o=motion(s,m)
  const {cut,wind,follow,flinch,hit,breath,run,lift}=o
  const {line:L,stamp:S}=p
  const x=q(run+3*cut-2*wind-3*flinch+m.brace),y=q(-18+wind+cut+follow-abs(lift)+breath+2*m.brace-hit)
  const hip=x-q(cut),hx=x+q(1+cut-2*flinch),hy=y-6+q(run-2*hit)
  walk(p,o,hip,y+5,earth,6,4,cut,1)
  scarf(p,o,x-4,y-2,red,s.time,8)
  coat(p,x,y,hip,y+6,gold)
  S(hip-5,y+4,'jjjjygygjjj/nrrnnjjnnrn/nrrnnrrnnrn/nr..nrn..rn')
  const u=x+7+q(6*cut-4*wind),v=y+q(2+run-3*wind-3*hit+3*follow)
  const tip=u+(wall?20:16),liftTip=q(-6+6*cut-4*wind+8*follow-3*hit+2*run)
  const butt=u-(wall?25:20)
  L(butt,v-liftTip,tip,v+liftTip,'M',2);L(butt,v-liftTip,tip,v+liftTip,'a')
  S(tip-2,v+liftTip-2,'...ww/...wwsss/gygsssssss/ggg88ffffff/.jjfffff')
  sleeve(p,x+3,y,x+5,y+4,u,v,earth,gold)
  plume(p,o,hx-2,hy-5,s.time,red,wall)
  S(hx-6,hy-6,'....yygggg/..ywwygggggj/.ywygggggggjj/.yygggggggjjj/yggggggjjjjjg/ggyyyyyyyyyyyg/gjjggggggggggg/jjggkkkkkggkkk/.jggkkwwkggkwk/.jggkkkkkggkk/..jggkkkkggkk/..jgggkkkgjk/...ujgkMMj')
  if(o.blink)L(hx,hy+2,hx+6,hy+2,'k')
  const sx=x+(wall?9:-3)+q(3*cut+wind-2*flinch+4*m.brace)
  const sy=min(wall?-11:-10,y+(wall?8:6)-q(2*wind+hit))
  boss(p,sx,sy,wall?9:7,wall?9:7,gold,wall?teal:red)
  S(sx-(wall?6:4),sy-(wall?5:4),wall?'......y/.....yyy/....yygyg/...yyggggg/..yygg.gggg/.yygg...gggg/yygg.....gggg/ggg.......ggg/gg.........gg':'....y/...ygy/..ygygg/.ygygygg/ygygjgygg/.gggyggg/..ggggg/...ggg/....g')
  return {shield:{x:sx,y:sy}}
})

// Three pressure guards. They present the leading edge first, then
// plant the other shoulder behind it for the last two beats.
add('shield_basher shield_spiked shield_ram',(p,s,m,id)=>{
  const o=motion(s,m),{cut,follow,wind,hit,flinch,run,lift,breath,beat}=o
  const ram=id==='shield_ram',spiked=id==='shield_spiked',ink=ram?red:spiked?shade:steel
  const cloth=spiked?shade:red,trim=ram?gold:steel
  const {stamp:S,line:L,poly:P}=p
  const slam=beat(.28,.45,.65),check=beat(.53,.7,.95)
  const x=q(run+5*slam-3*wind-4*flinch-2*check),y=q(-18+wind+3*slam+2*follow-hit-abs(lift)+breath)
  const hx=x+q(1+2*slam-2*hit+run),hy=y-6+q(slam+run-hit)
  const hip=x-q(3*slam)
  walk(p,o,hip,y+6,steel,7,6,slam,1)
  const tail=y+10+q(3*sin(s.time*5)-8*slam-4*o.w+3*flinch)
  P(cloth[4],[x-4,y-3],[x-14,tail],[x-8,tail-2],[x-9,tail+1],[x+3,y+5])
  P(cloth[2],[x-3,y-3],[x-14,tail-1],[x-4,y+5])
  L(x-4,y-2,x-11,tail-3,cloth[1])
  coat(p,x,y,hip,y+6,ink)
  S(hip-7,y+4,dye('..YYYYYYggYYYY/..ZZZZZZjgZZZZQ/.YYZZQUUUUUZZZZQ/YYZZQQ....UUQZZQ/UQQQU......UUQU',ink))
  const sx=x+q(12+4*slam-3*wind-2*check+4*m.brace),sy=y+q(3+run-4*wind-4*hit+2*follow-3*m.brace)
  sleeve(p,x+2,y,x+6,y+4,sx,sy,ink,trim,1)
  if(!spiked&&!ram)plume(p,o,hx-2,hy-5,s.time,red,false)
  if(spiked){
    for(const j of [-1,0,1])P('s',[hx+j*4-2,hy-4],[hx+j*6,hy-11],[hx+j*4+2,hy-4])
  }
  S(hx-8,hy-8,dye('......YYZZZ/....XXYYYZZZZ/...XXYYZZZZZZQ/..XXYYZZZZZZZQQ/.XYYZZZZZZQQQQQ/.YYZZZZQQQQQQQQ/YYZZQQQQQYYYYYYY/ZZQQYYYYYZZZZZZQQ/ZQQQQQQUUUUUUUUUU/.QQZZQUkkkkkkkk/.UQZZQUkkooykoo/..UQZQUkkkkkkk/..UQZQQQUkkkk/...UQQZZZQQQU/....UQQQZZZZ/......UUUQQ',ink))
  if(o.blink)L(hx,hy+2,hx+6,hy+2,'k')
  if(ram)S(hx-13,hy-7,'....yyyygg/..yygggggggj/.yggjjjjgggjj/yggjuuujjggjju/ygguyyggujjju/ygguygjuujjju/gggujjjgujju/jgggjjgguju/.jgggggju/..juuuuu')
  S(x-10,y-3,dye('....YYYYYY/..XXYYZZZZZQ/.XXYYZZZZZZQQ/XYYZZZZQQQQQQ/YZZZQQQQUUUU/ZZQQQUUUUU/.QQQUUU',ink))
  if(ram){
    S(sx-10,sy-7,'.........yyyyy/.......yyggggggj/......ygjjjjjjggj/.....ygjsswsss8jj/....ygjs8ff8ssffj/yyyggjs8fdffffgggggg/gggggjs8fdgggggggggg/jjjjjjs8fdggjjjjuuuj/uuuuujs8fdfffddjj/....jgjs88ff8sffj/.....jgjssss88fj/......jggjjjjjg/.......ujggggj')
    S(sx+3,sy-4,'..w/...ws/.sssss/ssfffff/ffdddddd/.ddddd')
  }else{
    boss(p,sx,sy,spiked?6:7,8,trim,spiked?steel:flame)
    if(spiked){
      for(const j of [-1,0,1]){
        const k=sy+5*j
        P('f',[sx+2,k-2],[sx+11-2*abs(j),k+2*j],[sx+3,k+2])
        L(sx+3,k-2,sx+11-2*abs(j),k+2*j,'w')
      }
      S(sx-4,sy-4,'..rrr/.rooor/rogyrn/roygrn/rorrnn/.nnnn/..nn')
    }else S(sx-4,sy-5,'....y/...yyy/..yywyy/.gywwwyg/gywwwwwyg/ggywWwygg/gggywyggg/.gggyggg/..jgggj/...jgj')
  }
  return {shield:{x:sx,y:sy}}
})

// The standard travels as a series of woven columns. Each carries its
// stitch of the emblem through the same wave as the cloth behind it.
const badges={
  star:['...y','..ywy','.yywyy','ywwwwwy','.yywyy','..ywy','...y'],
  skull:['..wwww','.wwwwww','wwwsswww','wwkkwkkw','swwfswws','.swsws'],
  eye:['..y...y','.oyygyyo','oyywkwyyo','ywwwkkwwy','oyywkwyyo','.oyygyyo','..y...y'],
  wings:['w.........w','wy...y...yw','.wwgyyygww','..wyygyyw','....yyy','...y.g.y']
}
function banner(p,o,x,y,ink,badge,t,dark){
  const {cut,follow,wind,w,hit}=o
  for(let i=0;i<17;i++){
    const k=i/17,ripple=sin(7*t-i*.29)
    const drop=q(k*(2*ripple-2*w+2*cut-2*follow+2*wind+2*hit))
    const u=x-i,v=y+drop
    const fold=ripple<-.55?3:ripple>.73?1:2
    const h=dark?9+abs(2-i%5):10
    p.box(u,v,1,h,ink[fold]);p.put(u,v,ink[1])
    p.box(u,v+h-1,1,dark?2:1,dark?ink[4]:'y')
    if(i<2||i===13||i===14)p.box(u,v,1,h,i===13||!i?'y':ink[3])
    if(i>14&&i%2)p.box(u,v+h,1,2,ink[2])
    for(let j=0;j<badge.length;j++){
      const c=badge[j][7-i+(badge===badges.wings?5:badge===badges.star?3:4)]
      if(c&&c!=='.')p.put(u,v+j+1,c)
    }
  }
}
add('bearer bearer_drummer bearer_oath bearer_eagle bearer_black bearer_skulls bearer_doom',(p,s,m,id)=>{
  const o=motion(s,m),{cut,wind,follow,run,lift,breath,hit,flinch,beat,w}=o
  const {stamp:S,line:L,box:B,poly:P}=p
  const drum=id==='bearer_drummer',oath=id==='bearer_oath',king=id==='bearer_eagle'
  const skull=id==='bearer_skulls',black=id==='bearer_black',doom=id==='bearer_doom',dark=skull||black||doom
  const ink=king?gold:doom?'yJrnk':dark?shade:blue
  const x=q(2*cut-2*wind-3*flinch+run),y=q(-15-abs(lift)-cut+wind+follow-hit+breath)
  const hx=x+q(1+run-flinch),hy=y-5+q(run+cut-2*hit)
  const hip=x-q(cut)
  walk(p,o,hip,y+4,shade,5,3)
  if(king||doom||oath||skull){
    const tip=x-11-q(w*2),b=y+6+q(3*sin(s.time*5)-6*w-6*cut+3*wind)
    P(ink[4],[x-4,y-2],[tip,b-2],[tip+4,b+1],[x+1,y+8])
    P(ink[2],[x-4,y-2],[tip,b-2],[tip+6,b-1],[x-1,y+5])
    L(x-5,y-1,tip,b-2,ink[1]);L(x-6,y+1,tip+4,b,ink[3])
    if(king)S(tip,b-3,'yyy/ggggy/jgggggy/jyjggjggj/.j.jj.jj')
  }
  coat(p,x,y,hip,y+4,ink)
  const u=x+q(8+3*cut-wind+run),v=y+q(1+wind-3*cut-2*hit+follow)
  const tipShift=q(1+4*cut-2*wind+2*hit)
  if(!drum){
    const tx=u+tipShift,ty=v-(skull?24:doom?29:26)
    const foot=u-q((tx-u)*.31)
    if(skull){
      L(tx-7,ty+4,tx+7,ty+4,'N',2);L(tx-7,ty+4,tx+7,ty+4,'g')
      S(tx-4,ty-4,'..wwww/.WWwwww/WWwwwwws/wwkkwkkw/swkkwkkw/.swwkww/.swswsw/..s.s.s')
      for(const j of [-1,1]){
        const sx=tx+6*j,ex=sx+q(2*sin(s.time*5+j)-4*cut+3*follow),ey=ty+10+j
        L(sx,ty+4,ex,ey,'f');S(ex-2,ey-1,'.www/wwwww/wkwkw/.sss/.s.s')
        S(sx-1,ty+4,'yy/ggy/.jj')
      }
    }else{
      banner(p,o,tx-1,ty,doom?red:black?shade:oath?teal:king?blue:red,doom?badges.eye:black?badges.skull:king?badges.wings:badges.star,s.time,dark)
      if(king)S(tx-4,ty-5,'w.......w/wy..y..yw/.yygygyy/..ggggg/....g')
      else S(tx-2,ty-4,dark?'..w/.wss/.ssf/..f':'..w/.wyy/.ggg/..j')
    }
    L(foot-1,v+10,tx-1,ty+(skull?4:0),dark?'d':'M',2)
    L(foot-1,v+10,tx-1,ty+(skull?4:0),dark?'s':'a')
    S(foot-2,v+9,'yyy/ggg/.jj')
    if(!skull)for(const j of [1,5,9])B(tx-2-q((tx-u)*j/(v-ty)),ty+j,3,1,dark?'s':'g')
    sleeve(p,x+3,y,x+6,y+5,u,v,ink)
  }
  if(king||oath||skull||doom){
    S(hx-5,hy-5,dye('....YYZZ/..YYZZZZQ/.YZZZZQQQQ/YZZQQQUUUUU/ZZQUUkkkkkk/ZZQUkkkkkkk/QQZQUkkkkkk/UQZZQQQQQQ/.UQQQUUUU',ink))
    if(!o.blink)S(hx,hy,doom?'y..gg':king?'w..yy':'w..cc')
    if(king)S(hx-6,hy-8,'y.....w.....y/yg...gyg...yg/.yg.gyyyg.gy/.ggggrrrgggg/..jjjjrjjjj/..yyyyyyyyy')
    else if(doom)for(const j of [-1,1]){
      P('n',[hx+4*j,hy-2],[hx+j*8,hy-7],[hx+j*9,hy-9],[hx+j*5,hy-8],[hx+j,hy-5])
      L(hx+3*j,hy-6,hx+7*j,hy-8,'J')
    }else if(oath)S(hx-7,hy-6,'.......yy/......gygg/...ggggggggg/ggg..jg..jjgggg/......j')
    else S(hx-7,hy-3,'.swws/wwwwww/wkwkkw/swwfww/.ssws/.s.s')
  }else{
    profile(p,hx,hy,o,black)
    S(hx-8,hy-7,dye('.......YYZZ/.....YYZZZZZQ/....YZYYZZZQQ/....YZZZQQQUU/..YYZZZZZZZZZZZ/YYZZQQQQQQQQQQQQ/ZQQQQQUUUUUUUUU',ink))
    if(drum)S(hx-7,hy-10,'....yy/...wyy/..wyg/.wygg/yygg/ygg')
  }
  if(!drum){
    const level=v+4
    sleeve(p,x-5,y,x-6,y+6,u-q(tipShift*.25),level,ink,steel)
    S(x-7,y-2,dye('..XYYY/.XYZQZZQ/YYZZQQQU/ZZQQUUU',ink))
    if(king||oath)S(x-8,y-2,'...yg/..gygg/.ygjjg/ggjjj')
  }else{
    const dx=x+2,dy=y+2-q(2*cut+hit)
    S(dx-7,dy-2,'..wwssssssssww/wwssssssssssww/ggyyyyyyyyyygg/gyrnnnrrnnnryg/jgyrrrygyrrygj/jgryryrrryyrgj/jgrryrrrrryrgj/jgryryrygyrygj/jgynrryrrnnygj/gggggggggggggg/.jjjjjjjjjjjj')
    for(const j of [-1,1]){
      const strike=j<0?max(cut,(1+sin(s.time*11))*.38*w):max(beat(.06,.24,.42),beat(.47,.68,.95),(1-sin(s.time*11))*.36*w)
      const a=x+q(j*(9-2*strike)),b=y+q(1-3*wind-4*hit+j)
      const tx=a-q(j*(-2+8*strike)),ty=b-q(9+j*4-9*strike+2*(1-w)*sin(s.time*5+j))
      sleeve(p,x+j*4,y,x+j*7,y+3,a,b,blue)
      L(a,b,tx,ty,'j',2);L(a,b,tx,ty,'y');S(tx-1,ty-1,'wy/yyg/.j')
    }
  }
})

// Archers brace early. The string runs to the cheek and snaps back
// independently. On the return only the drawing hand reaches the quiver.
// Belt, chest x/y, grip x/y, nock x/y, and the drawing elbow x/y.
const drawBow=[
  [ 0, 0,0,15, 1,  6, 1, -6, 4],
  [ 0, 0,1,15, 0,  5, 0, -7, 4],
  [-1, 0,1,17,-1,  2,-1, -9, 2],
  [-1,-1,1,18,-2, -1,-2,-10, 0],
  [-1,-1,1,19,-2, -3,-2,-12,-2],
  [-1,-1,1,19,-2, -4,-2,-12,-3],
  [ 0, 0,1,20,-2, -5,-2,-12,-3],
  [ 0,-1,0,17,-1, -7,-2,-12,-4],
  [ 0,-1,1,14, 3, -9,-7,-11,-1],
  [ 0, 0,2,12, 4, -5,-7,-11, 0],
  [ 0, 1,1,13, 3,  2,-1, -8, 3],
  [ 0, 0,0,14, 2,  6, 1, -6, 4]
]
add('archer firearcher firearcher_flare firearcher_firerain archer_hook archer_skeet archer_harpoon longbow archer_marksman archer_deadeye',(p,s,m,id)=>{
  const o=motion(s,m),{cut,wind,follow,flinch,hit,w,run,lift,breath,a,beat}=o
  const {stamp:S,line:L,poly:P}=p
  const sea=id==='archer_hook',gull=id==='archer_skeet',captain=id==='archer_harpoon',marine=sea||gull||captain
  const flame=id.startsWith('fire'),flare=id==='firearcher_flare',rain=id==='firearcher_firerain'
  const mark=id==='archer_marksman',dead=id==='archer_deadeye',long=id==='longbow'
  const ink=flame?flare?'ygoJn':red:sea?blue:gull?steel:captain?teal:mark?'yDteA':dead?iris:long?forest:'wlCBT'
  const bow=marine?steel:dead?iris:rain?red:gold
  const aim=ease(a/.29)*(1-ease((a-.46)/.22))
  const draw=ease(a/.32)*(1-ease((a-.45)/.13))
  const reload=beat(.49,.67,.9),kick=beat(.435,.5,.68)
  const pose=drawBow[o.key]
  const x=q(o.live?pose[1]+w-3*flinch:run-2*wind+aim-3*hit-2*kick)
  const y=-17+q(o.live?pose[2]+o.dip:-abs(lift)+wind+2*reload+breath-hit)
  const hx=x+q(1+aim+w-2*flinch-kick),hy=y-7+q(aim-hit+reload+(o.live?0:run))
  const hip=o.live?pose[0]-q(flinch):x+q(wind-aim+kick)
  o.aim=true
  walk(p,o,hip,y+5,shade,5,2,0,1)
  if(dead){
    scarf(p,o,hx-6,hy+2,iris,s.time,19)
    scarf(p,o,hx-5,hy+3,iris,s.time+2,14)
  }else{
    const bx=x-12-q(w*2+wind),by=y+4+q(3*sin(s.time*5)-3*w-4*kick-3*cut)
    P(ink[4],[x-4,y-2],[bx,by],[bx+5,by+3],[x,y+7])
    P(ink[2],[x-4,y-2],[bx,by],[bx+6,by-1],[x-1,y+4])
    L(x-5,y-2,bx,by,ink[1])
  }
  if(!marine&&!dead){
    const bx=x-10+q(run-wind),by=y-6-q(reload*3)
    const n=rain?2:3
    for(let j=0;j<n;j++){
      const u=bx+j*2,v=by-2*j+q(sin(s.time*6+j))
      L(u,v,x-3+j,y+5,'j')
      if(rain)fire(p,u,v,s.time+j)
      else S(u-1,v-4,'w/wss/.ss/..s')
    }
    S(bx,y-4,'.aaaj/jj4jNN/4jNNNM/.NjjMM/.NNjMM/..MMM')
  }
  coat(p,x,y,hip,y+5,ink)
  const elevation=(rain?6:gull?5:sea?2:1)*aim+(gull?3:0)
  const u=x+q(o.live?pose[3]-2*flinch+run*2:15+5*aim-reload-kick-flinch+run)
  const v=y+q(o.live?pose[4]-run-4*hit-elevation:1+run+3*reload-aim-2*kick-4*hit-elevation)
  const nock=x+q(o.live?pose[5]-run+2*flinch:6-10*draw-12*kick-15*reload)
  const level=y+q(o.live?pose[6]-2*hit+run:1+run-aim-8*reload-2*hit-2*kick)
  const slack=ease((a-.41)/.04)*(1-ease((a-.73)/.18))
  const released=o.live&&o.key>=6&&o.key<=9
  const cord=o.live?(released?u-(o.key===6?2:5):nock):nock+q((u-4-nock)*slack+2*kick*sin(140*a))
  const mid=o.live?(released?v:level):level+q((v-level)*slack)
  const rise=long||dead?14:mark||captain?12:11
  const tip=j=>u+q(-3-3*draw+j*(elevation*.57+1.3*reload-3*hit))
  const bottom=j=>min(-3,v+j*(rise-q(2*draw)))
  for(const j of [-1,1])L(tip(j),bottom(j),cord,mid,'d')
  if(flame||dead){
    mask(p,hx,hy,ink,dead?'Wr':'yg',o.blink)
    if(dead){
      S(hx-9,hy-8,'.....vvvpppp/...vvppppppppp/..vpppzzzzppppp/.pppzzzzzzzzzzzp/ppzzppppppvvvvvv/zzppppppvvvvppppp/.pyggzzzzzzzzzzzzz/.gyygz/..gg')
      if(!o.blink)S(hx+2,hy,'rrw/.r')
    }else{
      S(hx-8,hy-9,dye('........Y/......YYZZ/.....YYZZZZ/...YYYZZZZZZZ/..YYZZZZZZZZZQ/.YYZZZZZZQQQQQQ/YYZZZZQQQYYYYYYY/ZZQQQQQQQZZZZZZZZ',ink))
      if(flare)S(hx-6,hy-12,'y.....y....y/gy...ywy..yg/gyg..gyg..gg/.gygggggggy/.gggJJgggg/..guuJuug')
    }
  }else{
    profile(p,hx,hy,o,captain)
    if(sea)S(hx-9,hy-8,'......wwwww/....wwwsssss/..wwwwssssss8/.wwsssss88fff/.iiiiibbwbbbbb/..bbbbbwwbbbbb/..wwwwwwwwwwwwww/..sssssssssssssss')
    else if(captain){
      S(hx-10,hy-9,'...f...........f/..ffd.........dfd/.fdddfffffffddddf/.fdddddfffddddddd/.ggddddddddddddgg/..gggggggjgggggg/..dddffdddddddff/...dddddddddddddd/..kkkkkkkkkkkkkkkk')
      S(hx-5,hy-1,'KK/...KK/.....KKKK/......KKK')
    }else if(gull){
      S(hx-11,hy-9,'w..w/wwwwww/sswwwwwwwwww/.ssssswwwwwccww/..wwssssssccccss/...ssssscccccf8ff/....fffccff888fff/....ff888fffffff')
      S(hx-4,hy-2,'ddccccddcccc/..cwciidcwci/..ciibbdcbib/...ddd..ddd')
    }else{
      S(hx-10,hy-8,dye('.........YYYY/.......YYYZZZZQ/.....YYZZZZZZZZQ/..YYYYZZZZZZZZZQQ/.YYZZZZZZQQUUUQQQ/YYZZZZZQQQQYYYYYYY/ZZZZQQQQYYYYZZZZZZZ/ZZQQQQQQUUUUUUUUUUUU/QQUUQQ/UQQUU/UQQQ/.UQQ/.UQ',ink))
      if(long||mark)S(hx-12,hy-9,mark?'w/wwwww/.wwwwwww/..wllwwll/...llllll/.....DDD/.......D':'..l/.lDl/lDDCl/DDCDDDl/CDDDCDC/CCCBBCB/.BB..BC')
      if(long)S(hx-10,hy-4,'..yy/.ygg/.jj')
      if(id==='archer')S(hx-7,hy+4,'CCCCBBBCCC/BBBBBBTTTBB/.TTTTTTTTT')
    }
  }
  sleeve(p,x+3,y,x+8,y+3-q(3*aim+elevation*.4),u,v,ink,earth)
  if(!flame&&!marine&&!dead)L(x+9,y+2-q(3*aim+elevation*.4),u-2,v-1,'N',2)
  for(const j of [-1,1]){
    const top=tip(j),b=bottom(j)
    const arc=u-1+q(j*elevation*.25),height=v+5*j
    L(top,b,arc,height,bow[3],3);L(top,b,arc,height,bow[2],2);L(top,b,arc,height,bow[0])
    L(arc,height,u+1,v,bow[4],3);L(arc,height,u+1,v,bow[2])
    S(top-1,b-1,dye('XX/YYZ/.ZZ',bow))
    if(rain)fire(p,top,b,s.time+j)
  }
  const tx=u+6,ty=v-1-q(.34*elevation)
  if(a<.45||a>.84){
    L(cord,mid,tx,ty,'j',2);L(cord,mid,tx,ty,'w')
    S(cord-2,mid-1,dye('YZ/ZY/YZ',ink))
    if(flame)fire(p,tx,ty,s.time)
    else if(marine)S(tx-1,ty-3,captain?'...www/.wwssss/wwwsssssss/ssffffffffff/.f.fff..f/....f':'..ww/.wwss/wwwsssss/ffffffff/...ssf/..sf/.s')
    else S(tx-1,ty-2,'w/wws/wssss/fff/f')
  }else if(reload>.5){
    const turn=ease((a-.65)/.21)
    L(nock,level,nock-2+22*turn,level-10*(1-turn),'a')
  }
  const ex=x+q(o.live?pose[7]-run:-(6+5*draw+4*reload+3*kick))
  const ey=y+q(o.live?pose[8]-2*hit+run:4-4*draw-2*kick-2*reload)
  sleeve(p,x-4,y,ex,ey,nock,level,ink)
  S(x-7,y-2,dye('..XXYY/.YYZZZZ/YYZZZZQ/ZQQQQQQ/.UUUU',ink))
  return {x:tx,y:ty}
})

// A high cut and a low return. Belt x, chest x/y, chin x/y, guard x/y.
// The blade clears the visor during the windup, crosses in front on
// contact, then drops below the elbow before the wrist recovers.
const cutBody=[
  [ 0, 0,0, 2,-7,-6, 3],
  [-1,-2,1, 2,-7,-4, 2],
  [-1,-3,1, 1,-7,-2, 1],
  [-2,-4,2, 1,-7, 0, 1],
  [-1,-2,1, 2,-8,-2, 1],
  [ 0, 1,0, 3,-7,-6, 1],
  [ 2, 5,1, 3,-7,-9, 2],
  [ 3, 6,2, 3,-6,-9, 3],
  [ 3, 5,3, 3,-6,-8, 3],
  [ 2, 3,2, 2,-6,-7, 3],
  [ 1, 1,1, 2,-7,-6, 3],
  [ 0, 0,0, 2,-7,-6, 3]
]
// Hand x/y, elbow x/y, blade angle measured from the vertical.
const overhead=[
  [12, 1, 8, 5, .31],[10,-3, 9, 3, .12],[10,-9,10,-2,-.47],
  [ 8,-12, 9,-5,-.92],[11,-11,11,-4,-.44],[15,-7,10,-3, .62],
  [17,-1,11, 0,1.53],[16, 2,11, 3,1.94],[13, 4,10, 5,2.04],
  [11, 5, 8, 6,1.57],[10, 4, 7, 6, .89],[11, 2, 7, 5, .45]
]
const underhand=[
  [12,1, 8,5,.31],[10,2, 7,5,.79],[ 8,4, 5,6,1.19],
  [ 7,5, 4,6,1.43],[ 8,5, 5,6,1.46],[12,4, 8,5,1.49],
  [18,3,11,3,1.44],[17,1,11,3,1.27],[15,0,10,3,1.09],
  [14,0,10,4,.82],[13,1, 9,5,.56],[12,1, 8,5,.38]
]

// The rider's origin is on the beast's back. Fold a single visible leg
// around the saddle, with the heel below the seat. On foot the far leg
// takes the weight while the short cape catches up to the leading hip.
add('knight knight_paladin knight_templar knight_warden',(p,s,m,id)=>{
  const mounted=window.FO.flags.coherence&&s.unit?.riding&&!s.unit.thrown
  const o=motion(s,m),{hit,flinch,wind,cut,follow,run,lift,breath,beat}=o
  const {stamp:S,box:B,line:L,poly:P}=p
  const sun=id==='knight_paladin',cross=id==='knight_templar',ice=id==='knight_warden',base=id==='knight'
  const trim=sun?'wyguM':ice?'Wcsfd':cross?'Wwsfd':steel,cloth=sun?'wygoj':ice?blue:red
  const shield=sun?'wyguM':ice?blue:cross?'WWwsf':red
  const raise=beat(.04,.3,.44),rest=beat(.51,.71,.96)
  const brace=m.brace*(1-cut),sweep=s.alt?-1:1
  const body=cutBody[o.key],hand=(s.alt?underhand:overhead)[o.key]
  const hip=mounted?0:q(o.live?body[0]-flinch:2*cut-wind-2*flinch+run)
  const x=o.live?q(body[1]-3*flinch+brace):hip+q(2*cut-2*wind-2*flinch+brace)
  const y=(mounted?-11:-18)+q(o.live?body[2]+o.dip+brace:wind+2*cut+follow-hit-abs(lift)+breath+brace)
  const hx=x+q((o.live?body[3]:2+run+cut)-2*flinch)
  const hy=y+q(o.live?body[4]+brace-hit:-7+brace-hit-raise)
  if(mounted){
    S(-11,-3,dye('..YYYYYYYYYYYYYYYYYY/YYZZZZZZZZZZZZZZZZZZY/YZZZZZZZZZZZZZZZZZZZY/YZZQQQQQQQQQQQQQQQQZY/YZZQQQQZZZZZZZZZQQQZY/YZZQQQQZZZZZZZZZQQQZY/YZZQQQQZZZZZZZZZQQQZY/YZZQQQQZZZZZZZZZQQQZY/YZZQQQQZZZZZZZZZQQQZY/ggggggggggggggggggggg/.j.j.j.j.j.j.j.j.j.j',cloth))
    S(-9,-4,'..NNNNNNNNNNNNNNN/NNNNjNNNNNNNNNNNNNN/MMMMMMMMMMMMMMMMMM')
    const knee=6+q(2*cut-wind),heel=3-q(2*cut-wind)
    limb(p,hip,-4,knee,0,steel,1)
    limb(p,knee,0,heel,6,steel,1)
    S(knee-2,-3,'.wsss/ss8fff/8ffddd/.fdd')
    S(heel-2,5,'ss8f/8fff/fddddd/ddddddd/ggggggg/.jjjjj')
  }else walk(p,o,hip,y+6,steel,6,5,cut,1)
  const tail=x-13-q(o.w+3*cut),h=y+7+q(3*sin(s.time*5)-4*o.w-6*cut+3*flinch)
  P(cloth[4],[x-4,y-1],[tail,h],[tail+3,h+3],[x+3,y+7])
  P(cloth[2],[x-4,y-1],[tail,h],[tail+7,h],[x-2,y+4])
  L(x-5,y-1,tail,h,cloth[1])
  coat(p,x,y,hip,y+6,trim)
  S(hip-5,y+4,dye('QQQQygyQQQQ/YYZZQgQZZYY/YZZQQUQQZZQ/ZZQQ...QQQQ',trim))
  if(base||cross)plume(p,o,hx-2,hy-5,s.time,red,false)
  if(ice){
    S(hx-10,hy-13+q(sin(s.time*6)+run),'..c..c..w...c..c/.cc.cc.cwc.cc.cc/ccccccwwwcccccccc/ttttttcwwcttttttt/.......cc')
  }else if(sun){
    S(hx-7,hy-10,dye('......X/X....XYX....X/XY..XYYYX..XY/YYYXYZZZYXYYY/.YZYYYYYYYZZ/.ZZYYXXYYZZZ/.UZZZZZZZZU',trim))
  }
  S(hx-7,hy-7,dye('.....XYYZ/...XYYZZZZZ/..XXYZZZZZZQ/.XYYZZZZZZZQQ/XYYZZZZQQQQQQQ/YYZZQQYYYYYYYYY/ZZQQYZZZZZZZZZZ/.ZQQUUUUUUUUUUU/.ZQQUkkkkkkkkk/.ZQQUkkkkkkkkk/..ZQQQUUUUUUUU/..QZQYZZQQQQQ/...QQYZZUQQUQ/....QYZZQQQQ/......UUUU',trim))
  S(hx-6,hy-1,dye('..YZ/.YXYQ/.ZZZ/.UQ',trim))
  if(!o.blink)S(hx,hy+2,sun?'yy...yy':ice?'wc...wc':'ww...ww')
  if(base)S(hx-2,hy+3,'ss88888ff/s8dfdfdfd/ffdfdfdfd/..ffffff/...dddd')
  if(sun)S(hx-6,hy+3,'gjjjkkkkkkkkgg/.jgjjkkkkkkgg/.jujgkkkkkgj/..ujggkkggj/...ujggggj')
  if(cross)S(hx,hy-6,'.rr/.rr/rrrrrr/rrrrrr/.rr/.rr/.rr')
  const u=x+q(o.live?hand[0]-3*brace+run*2-flinch:12+5*cut+wind-3*brace+run)
  const v=y+q(o.live?hand[1]-4*hit-run+2*o.recoil:1-10*raise-3*hit+run+2*follow+2*(1-sweep)*cut)
  const angle=(o.live?hand[4]+.22*run-.47*flinch-.28*brace:.31-.96*raise+1.27*cut+.61*follow-.47*flinch+.13*run-.28*brace)
  const dx=sin(angle),dy=-cos(angle),len=(sun||ice?17:15)+(mounted?5:0)
  function pt(i,j){return [u+q(i*dx-j*dy),v+q(i*dy+j*dx)]}
  const blade=ice?'Wwcif':steel
  P(blade[3],pt(4,-2),pt(len-3,-2),pt(len,0),pt(len-3,2),pt(3,2))
  P(blade[1],pt(4,-2),pt(len-3,-2),pt(len,0),pt(4,0))
  L(...pt(5,0),...pt(len-1,0),blade[2]);L(...pt(5,-2),...pt(len-3,-2),blade[0]);L(...pt(len-3,-2),...pt(len,0),blade[0])
  L(...pt(3,-3),...pt(3,3),sun?'y':'g',2)
  L(...pt(-3,0),...pt(2,0),'j',2)
  S(u-1-q(4*dx),v-1-q(4*dy),'.y/ggg/.j')
  const ex=o.live?x+hand[2]+q(run-brace):x+8,ey=o.live?y+hand[3]-q(2*hit):y+4-q(8*raise+3*cut)
  sleeve(p,x+4,y+1,ex,ey,u,v,steel,trim,1)
  S(x-9,y-4,dye('...XYYY/..XYZZZZQ/.YYZZZZQQ/YYZZZQQQQ/YZZQQQUU/ZZQQQU',trim))
  const sx=x+q(o.live?body[5]+12*brace-2*run+3*flinch:-6+12*brace+3*wind-3*cut+flinch)
  const sy=y+q(o.live?body[6]-3*brace-3*hit+run+o.recoil:3-3*brace-2*hit+run+wind)
  const r=base?6:7
  L(x-5,y,sx,sy,trim[3],4)
  P(trim[4],[sx-r,sy-4],[sx-3,sy-7],[sx+3,sy-7],[sx+r,sy-4],[sx+r-1,sy+4],[sx,sy+9],[sx-r+1,sy+4])
  P(cross?'g':trim[2],[sx-r,sy-5],[sx-3,sy-7],[sx+3,sy-7],[sx+r,sy-5],[sx+r-1,sy+3],[sx,sy+8],[sx-r+1,sy+3])
  P(shield[3],[sx-r+2,sy-4],[sx,sy-6],[sx+r-2,sy-4],[sx+r-2,sy+2],[sx,sy+6],[sx-r+2,sy+2])
  P(shield[2],[sx-r+2,sy-4],[sx,sy-6],[sx,sy+6],[sx-r+2,sy+2])
  L(sx-r,sy-5,sx-3,sy-7,trim[0]);L(sx-3,sy-7,sx+3,sy-7,trim[0])
  if(base){
    S(sx-3,sy-3,'yyyyyyy/ggggggg/..ggg/..ggg/..ggg/...g')
  }else if(ice){
    S(sx-5,sy-5,'.....c/.....w/..c..w..c/...cwwwc/....www/cwwwwwwwwwc/....www/...cwwwc/..c..w..c/.....w/.....c')
  }else{
    B(sx-1,sy-5,3,11,cross?'r':sun?'w':'y')
    B(sx-r+1,sy-3,2*r-1,3,cross?'r':sun?'w':'y')
    if(sun){
      S(sx-14,sy-10,'w/ww/wwww/.wwwww/.sswwwwy/..wwswwwy/...swwwwy/.....swwy/.......s')
      S(sx-3,sy-5,'...y/..ygy/.ygwgy/ygwwwgy/.ygwgy/..ygy/...y')
    }
  }
  return {shield:{x:sx,y:sy}}
})

// Healers open both sleeves on the mend. The aureole lifts first, then
// fingers, wing tips and feathers fan out in a second, slower wave.
add('medic priest medic_prophet medic_messiah',(p,s,m,id)=>{
  const o=motion(s,m),{cut,follow,wind,hit,flinch,run,lift,w,breath,beat}=o
  const holy=id==='medic_messiah',seer=id==='medic_prophet',priest=id==='priest'
  const staff=seer||priest,ink=seer?'Wwsvp':holy?'Wwwys':'Wwwsf'
  const {stamp:S,line:L,poly:P,box:B}=p,t=s.time
  const rise=beat(.12,.49,.91),spread=beat(.24,.54,.86)
  const floating=holy?1+q(sin(t*4)+rise):0
  const x=q(run+cut-wind-3*flinch),y=q(-15+breath-hit-wind-2*rise-abs(lift)-floating)
  const hx=x+q(1+run-2*flinch),hy=y-6+q(wind-cut-hit)
  if(holy)for(const j of [-1,1]){
    const tip=x+j*q(20+4*cut-4*wind-6*hit),level=y-11-q(3*sin(t*4+j*.5)+7*rise+3*wind-3*hit)
    P('s',[x,y+6],[tip,level+5],[tip-j*4,level+18],[x,y+10])
    for(let i=4;i>=0;i--){
      const a=x+3*j,b=y+q(3+i*.9)
      const u=tip-j*q(i*(1.2-spread)),v=level+q(4*i+.5*i*spread-2*follow)
      P(i%2?'s':'y',[a,b],[u,v],[u-j,v+5],[a,b+3])
      P('w',[a,b],[u,v],[u-3*j,v+3],[a,b+1])
      L(a,b,u,v,'W')
    }
  }
  robe(p,o,x,y,ink,t,staff?2:1,floating)
  if(holy){
    mask(p,hx,hy,'Wwwys','wy',o.blink)
    S(hx-8,hy-6,'.....yyggyy/...yywwwwwwyy/..ywwggggggwwy/.ywg........gwy/ywg..........gw/ywg..........gw/yg............g')
  }else{
    profile(p,hx,hy,o)
    if(priest){
      S(hx-8,hy-12,'.......y/......ywy/.....ywwwy/....ywwywwy/...ywwwywwwy/..ywwyyyyywwy/.ywwwwwywwwwwy/ywwwwwwywwwwwwy/ywwwwwwywwwwwwy/ygggggggggggggy/jjjjjjjjjjjjjjj/.ws')
    }else if(seer){
      S(hx-9,hy-9,'......wwwww/....WWwwwwwss/..WWwwwwsssyyy/.Wwwsssyyyywss/wwssyywwwwssss/ssywwwwwssswwws/ywwssssswwwws/wwwwwwssssss/.sss')
      S(hx-8,hy-6,'.gg/gyyg/gywg/.gg')
    }else S(hx-8,hy-8,'......wwwww/....WWwwwwwss/...WWwwwwwwwss/..Wwwwsssswwwss/.Wwwwss...sssws/.Wwwss.....sss/wwwwss/wwwws/wwwss/wwss/wwss/wss')
    if(staff){
      const sway=q(sin(t*4)-2*wind+3*cut)
      S(hx-5,hy+1,'ws.....ss/wws..swwss/swwsswwsss/.wwwwwwss/.swwwwsss/..swwwws')
      P('s',[hx-3,hy+5],[hx+3,hy+5],[hx+sway,hy+11])
      L(hx-2,hy+4,hx+sway,hy+9,'w',2)
    }
  }
  if(!staff){
    const k=hy-10-q(rise+sin(t*5))
    const r=holy?11:8
    L(hx-r+2,k-3,hx+r-2,k-3,'g')
    L(hx-r+2,k+1,hx+r-2,k+1,'g')
    S(hx-r,k-3,'..y/.yw/ww/.yw/..y')
    S(hx+r-2,k-3,'y/wy/.ww/wy/y')
    L(hx-r+2,k,hx+r-2,k,'w')
    L(hx-r+3,k-3,hx-1,k-3,'W')
    if(holy)for(const j of [-1,1])S(hx-1+j*6,k-5,'..y/.ywy/..y')
  }
  if(!holy&&!staff)S(x-3,y-1,'...tt/...tt/...tt/tttttttt/tttttttt/...tt/...tt/...tt/...tt')
  for(const j of [-1,1]){
    const hold=staff&&j>0
    const u=x+j*q(hold?10+4*cut+run:10+5*spread+run-2*wind)
    const v=y+q(hold?3-hit*3-7*cut+3*follow:2-5*wind-10*rise-5*hit+2*follow+j*run)
    const ex=x+6*j,ey=y+q(6-4*rise)
    P('f',[x+4*j,y],[u,v],[u,v+4],[ex,ey+1],[x+4*j,y+4])
    P('s',[x+4*j,y],[u,v-2],[u,v+3],[ex,ey],[x+4*j,y+2])
    P('w',[x+3*j,y-1],[u,v-2],[u-j,v+1],[ex,ey-2],[x+3*j,y+1])
    L(u-j,v-2,u-j,v+2,staff||holy?'g':'t',2)
    if(hold){
      const tx=u+1+q(3*cut-2*wind-3*flinch),ty=v-14
      const base=o.live?min(-2,v+11):v+11
      L(u-2,base,tx,ty,'j',2);L(u-2,base,tx,ty,'y')
      S(tx-4,ty-6,priest?'....yy/....yg/....yg/yywywyygg/ggggygjjj/....yg/....gj/....gj':'...yyy/..ywwyg/.ywggggg/yyg...ggg/yg..w..gj/gg.....gj/.gj...gj/..ggggg/...jjj')
      fist(p,u,v)
      if(cut>.52)spark(p,tx,ty-3,'Wyygg')
    }else{
      S(u-2,v-4,'.q..q/qhhqhh/qhhhhx/.hhhxx/..xx')
      if(rise>.6)spark(p,u,v-7,holy||staff?'Wwygg':'Wwcit')
    }
  }
})

add('medic_herbal medic_surgeon',(p,s,m,id)=>{
  const o=motion(s,m),{cut,follow,wind,run,lift,flinch,hit,breath,beat}=o
  const herb=id==='medic_herbal',ink=herb?forest:silk
  const x=q(run+2*cut-2*wind-3*flinch),y=q(-17+breath+wind-abs(lift)-hit+follow)
  const hx=x+q(1+cut+run-2*flinch),hy=y-6+q(run-hit)
  const {stamp:S,line:L,poly:P}=p
  walk(p,o,x,y+5,shade,5,3,0,1)
  if(herb){
    const u=x-9,v=y-5+q(run)
    for(let j=-1;j<=1;j++){
      const tx=u+3*j+q(sin(s.time*5+j)),ty=v-4+j
      L(u,v+2,tx,ty,'B')
      S(tx-2,ty-3,j?'..l/lDDl/.CC../..C':'.gyg/gwgyg/.ggg/..C')
    }
    S(u-4,v,'yaaaaajjj/ajj4jjjNN/4NNNNNNMM/jjjjjjjNN/jNNNNNjNN/NjjjjjjNN/.NNNNNNM/.MMMMMM')
  }
  coat(p,x,y,x,y+5,ink)
  profile(p,hx,hy,o,herb)
  if(herb){
    S(hx-7,hy-7,'....l..D.D/.l.lD.lD.DD/.DDCCDDCCCD/.DCCDCCCCCCB/CDCCCCCCCBBB/.CCBBBCCCBB/..C..BC')
    S(hx-4,hy+2,'....CCC/CCCDCC/.CCCB/..BB')
  }else{
    S(hx-8,hy-7,'.....ccctttt/...ccctttttte/..cttttttttte/.tttttttteeeee/.ttteeeeetttttt/.teeeeee/..teeee')
    S(hx-7,hy-4,'.ssss/sswwsf/swfsff/sws8ff/.ffff')
    S(hx-5,hy+1,'sccccccttt/..ccccccctt/..cttttttte/...tteeeee')
    S(x-4,y+4,'ssssswwwss/ssffffff8f/.ssffff8f')
  }
  const u=x+q(8+4*cut-wind+run),v=y+q(3-6*wind-7*cut-3*hit+2*follow)
  const tx=u+q(1+3*cut),ty=v-7-q(wind*2)
  L(u,v,tx,ty,herb?'C':'f',2)
  if(herb){
    S(tx-4,ty-4,'..D....l/..DC..DD/..DCCDDC/D...CCC.DD/DD..CC.CC/.CC.C.C/.CCCBC/..CCB/..CB')
    S(tx-1,ty-5,'.yy/ywwy/.gy')
  }else S(tx-1,ty-4,'....w/...ww/..wsf/.ssf/.sf/ff')
  sleeve(p,x+3,y,x+6,y+3,u,v,ink)
  const ax=x-8+q(2*run+6*wind-3*cut),b=y+q(3+run-4*wind-4*hit)
  sleeve(p,x-4,y,x-7,y+4,ax,b,ink)
  if(herb)S(ax-3,b-3,'..D./.DDDC/DCCCCC/CCCBCCB/BBBBBB/.TTT')
  else S(ax-6,b,'.fffsssff/ff.....ff/ssssssssssss/wwwwwrrwwwws/wwwwwrrwwwws/wwwrrrrrrwws/wwwrrrrrrwws/wwwwwrrwwwws/wwwwwrrwwwws/ssssssssssss/ffffffffffff')
})

// A clenched fist can read as part of the vest at this size. Keep a
// sliver of shadow under the knuckles and move the elbows on a different
// count. The Legend leads with his shoulder, Baldy with his forehead.
add('baldy baldy2',(p,s,m,id)=>{
  const o=motion(s,m),{cut,wind,run,lift,follow,flinch,hit,breath,beat}=o
  const legend=id==='baldy2',skin='LqhxN',ink=legend?shade:steel
  const {stamp:S,box:B,line:L,poly:P}=p
  const hip=q(run-2*wind+2*cut-flinch),turn=legend?2:4
  const x=hip+q(turn*cut+follow-2*wind-3*flinch),y=q(-16+breath+wind+2*follow-hit-2*abs(lift))
  const hx=x+q(1+turn*cut-2*flinch+run),hy=y-6+q(run+cut-2*hit)
  walk(p,o,hip,y+5,shade,5,5,cut,1)
  const hook=legend&&s.alt?beat(.2,.45,.69):0
  const u=x+q(8+7*cut-3*wind+run-3*hook),v=y+q(3+run-6*wind-4*cut-4*hit-4*hook+3*follow)
  function glove(a,b){
    S(a-2,b-2,'..Lqq/.Lqhqh/qhhxxx/xxhxx/.xxx')
  }
  sleeve(p,x+4,y,x+8,y+4-q(4*cut+wind),u,v,skin,skin,1)
  glove(u,v)
  P(ink[3],[x-5,y],[x+5,y],[hip+5,y+7],[hip-6,y+7])
  P(ink[2],[x-4,y],[x+3,y],[hip+2,y+6],[hip-5,y+6])
  S(x-7,y-3,dye('..XY..hhhh.YY/.XYYZ.xhhh.YYZ/XXYZZZZhhhYYZZ/YYYYZZZZZZZZZQ/YYZZZZZZZZZZQQ/.ZZZZQQZZZQQQ/..ZZQQZZZZQQ',ink))
  S(hip-6,y+4,'..ffffff88ff/.dddddggdddd/.kkkkkkkkkk')
  S(hx-6,hy-9,'....qqqqq/..qLLLqqqqq/.qLLLqqqqqqh/qLqqqqqqqqqqh/hqqqqqqqqqqqh/hqqqqqqqqqqqh/xhqqqqqqqqqqh/xhqqqqqqqqqqh/qhhqqqqqqqqqh/hxhhhhhhqqhqh/xhhhhhhqhxhhh/.xxhhhhqqhhhx/..xxxhhhhhhx/....xxxxxxx')
  if(legend){
    S(hx-6,hy-3,'.KKKKKKKKKKKKKK/Kd88ddKKd88ddK/.KdddkKKddkkK/..KKKK...KKK')
    S(hx,hy+2,'.....K/K..KK/.KK/..h.h')
    S(x-4,y-1,'g.........g/.g.......g/..yg...yg/...ggggg/....gyg/.....g')
  }else{
    S(hx-7,hy-5,'N............N/MN...........M/MNN..........M/MNNM/.NNM/..MM')
    S(hx-3,hy-3,o.blink?'..NN....NN/.N..N..N..N':'NNN....NNN/..NN..NN/..KK..KK/..KK..KK')
    S(hx,hy+2,cut>.55?'.KKKK/KnnnnK/.nnnn':'.KKKK/K....K')
  }
  const glint=sin(s.time*5)+cut
  S(hx-4+q(2*glint),hy-10,glint>.22?'..W/..W/wWWWW/..W/..w':'..w/.w')
  const hand=x+q(-8+3*run-4*cut+6*wind+3*hook),b=y+q(3+run-6*wind+2*cut-8*hit-3*hook)
  sleeve(p,x-5,y,x-8,y+4,hand,b,skin,skin,1)
  glove(hand,b)
})

// Office and holiday visitors. Each prop has a separate pivot. The
// briefcase swings past its owner, the clipboard strikes on its side,
// and the controller is brought back under the chin to start again.
add('investor manager lagger floridaman',(p,s,m,id)=>{
  const o=motion(s,m),{a,cut,follow,wind,run,lift,w,flinch,hit,breath,beat}=o
  const {stamp:S,box:B,line:L,poly:P}=p
  const money=id==='investor',boss=id==='manager',beach=id==='floridaman',lag=id==='lagger'
  const ink=lag?iris:beach?teal:shade
  const hip=q(run+cut*2-2*wind-flinch),x=hip+q(2*cut-2*flinch+follow+w)
  const y=q(-16+breath+wind+follow-hit-abs(lift))
  const hx=x+q(1+run+cut-2*flinch),hy=y-6+q(run+cut-hit)
  walk(p,o,hip,y+5,beach?'LqhxN':lag?'vspzd':shade,5,4,cut,1)
  if(lag)scarf(p,o,hx-4,hy+1,iris,s.time,10)
  P(ink[3],[x-6,y],[x+5,y],[hip+5,y+7],[hip-5,y+7])
  P(ink[2],[x-4,y],[x+4,y],[hip+3,y+7],[hip-5,y+7])
  if(boss||money){
    S(x-5,y-2,dye('.YZZswwwsZYY/.YYZsfwsfZZZQ/ZZZZsfwsfZZZQ/QZZZffZffZZQQ/..ZZZffZZQQQ/..ZZZZZZZQQQ',ink))
    S(x-1,y,money?'ggg/.j/.g/.g/ggj':'rrr/.n/.r/.r/rrr/rrr/.n')
    S(hip-5,y+5,'fddddggdddf/ddddgjjdddd/dddddkkdddd')
  }else if(beach){
    S(x-5,y-2,'cctqhhhhttcc/cccthhhttttc/tcttthtttggy/ttgytttgyggg/tyggytegttt/ttgttteettct/tteettygttt/etgyetyggtt/eeygteegtte/eeeeeeeeeee')
    S(hip-5,y+5,'ddddddddddd/fffffdfffff/fddd...dddd')
  }else S(x-6,y-3,'vvvpppppppvvv/ppzzzzzzzzzpp/zzpvvvvvvvpzz/.zpvssccsspz/.zpvvvccvvpz/..pppvvvppp/..ppppppppp')
  profile(p,hx,hy,o)
  if(lag){
    S(hx-9,hy-9,'......vvvvvv/....vvppppppv/...vppzzzzzzpp/...ppzdddddzzpp/.vpzddffddddddp/.ppzdd88fdddddd/.ppzdf88ffddddd/.ppzfdffddddddd/ppzzkkkcccccccc/ppzzkkssciiiiii/ppzdkkccciiiiii/..zzkkkkkkkkkkk')
    S(hx-9,hy-3,'..vvvp/.vppppz/vpzzppz/ppcczpz/ppctzpz/zppppzz/.zzzzz')
    const u=x+q(5+9*cut-4*wind-2*flinch),v=y+q(3+run-5*wind-3*cut+3*follow-hit)
    sleeve(p,x+4,y,x+8,y+3,u+4,v+1,iris)
    sleeve(p,x-4,y,x-7+q(9*cut),y+5,u-6,v+1,iris)
    S(u-7,v-3,'..fffd....fffd/.fdddffffffdddd/ffddwdddccddrdd/fddwwwddddgyidk/fkddwkkkkkddbdk/kkddk.....kddkk/kkk.........kkk')
    S(u-8,v,'qh...........qh/qxh.........hhx/.xx.........xx')
    if(wind>.55||cut>.7)S(u+1,v-1,'cc/cc')
    return
  }
  if(beach){
    S(hx-9,hy-9,'.....aa...aa/....ajjjjjajj/...ajjjNNNNjjj/...jjjjjjjjjjj/..rrrrrrrrrrrr/..nnnnnnnnnnnnn/aaaaaaaaaaaaaaaaaaa/jjjjjjjjjjjjjjjjjjj/.NNNNNNNNNNNNNNNNN')
    S(hx-6,hy-2,'KKKKKKKKKKKKKK/.K88ddKKK88ddK/..KddKK.KdddK/...KKK...KKK')
    S(hx-2,hy+2,'.NNNNNNNN/N4NMMMMNN/MNN....MM')
    const swing=beat(.25,.37,.48),u=x+q(10+5*cut+2*wind+run),v=y+q(3-9*wind-6*swing-5*cut+run+follow)
    const hand=x-10-q(4*cut+3*run-2*wind)
    sleeve(p,x-5,y,x-8,y+3,hand,y+q(4-6*cut-run),teal,undefined,1)
    sleeve(p,x+4,y,x+7,y+4-q(5*cut+7*wind),u,v,teal,undefined,1)
    if(a<.45||a>.8)S(u-3,v-10,'...rr/...r/.ssssff/swwwrrrf/swwrrwwf/swrrwwrf/srrwwrrf/srwwrrrf/swwrrrnf/.sssssff')
    return {x:u+1,y:v-5}
  }
  if(money){
    S(hx-7,hy-7,'....wwwwwww/..wwssswwsss/.wwssffssss/wwssffssssf/sssffssss/ssffssf/ffsss/fff/.ff')
    S(hx+1,hy-3,'..ggg/.gwwyg/gwscscg/gsfsccg/.gcctg/..gggg/.....g/.....g')
    const u=x+q(10-4*cut-2*wind),v=y+q(1-4*wind-4*hit+follow)
    sleeve(p,x+3,y,x+7,y+3,u,v,ink)
    const bx=x+q(-9+23*cut-3*wind+4*run+5*follow),b=y+q(2-5*cut-6*wind-4*hit+run+follow)
    sleeve(p,x-4,y,x-8+q(11*cut),y+3-q(5*cut),bx,b,ink)
    S(bx-6,b,'....jjjj/...M....M/MMMMMMMMMMMM/MjjjjjjjjjjM/MjNNNNNNNNNM/MMMMMgyMMMMM/MNNNNggNNNNM/MNNNNNNNNNNM/MMMMMMMMMMMM')
  }else{
    S(hx-8,hy-9,'....MMM...M/...MNNNNNNNNN/..N44N44NNN4NN/.N4NNNNNNNNNNMM/NNNNNNMMMMMMMNN/NNMMMMMqqqqqqMN/MNNMqqqqqqqqqqM/MNM')
    S(hx-9,hy-5,'..f/.f/.f/dfdd/fsffd/ffddd/.ddd/..d/..ddd/.....dd')
    S(hx,hy+2,'.MNNNNMM/MNNMMNNM/MM....MM')
    S(x-6,y+1,'ssss/sbbs/swws/ffff')
    const u=x+q(10+5*cut+run-2*wind),v=y+q(2-6*wind-2*cut+3*follow-3*hit)
    sleeve(p,x-4,y,x-8,y+3,x-9+q(2*run-4*cut),y+4-q(3*wind+3*hit+2*cut),ink)
    sleeve(p,x+3,y,x+7,y+3,u,v,ink)
    if(cut>.65)S(u-3,v-2,'....ss/NNNNNNNNNN/wwwwwwwwws/wwwsssssss/MMMMMMMMMM')
    else S(u-3,v-8,'....sss/...sfffs/MMMsssssMMM/MwwwwwwwwwM/MwwfffffwwM/MwwwwwwwwwM/MwwffffwwwM/MwwwwwwwwwM/MwwfffwwwwM/MwwwwwwwwwM/MMMMMMMMMMM')
  }
})
})(window.FO.fine)
