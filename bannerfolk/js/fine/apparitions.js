// Night creatures and the procession of the dead. Measure everything from
// the planted foot. A square of ink here is one field pixel.
;(function(F){
'use strict'
if(!F?.finish||!window.FO.flags.finish)return
const {round:q,abs,sin,cos,min,max}=Math
const frames=window.FO.flags.frames
// Eight steps, beginning with the far knee passing the supporting leg.
// A dragging foot never lifts far off the ground. A quick one kicks up
// behind the body and unrolls into the next step.
const stride=[0,.78,1,.53,0,-.78,-1,-.53]
const quick=[1,.45,0,0,0,0,0,.62]
const drag=[.24,.18,0,0,0,0,0,.06]
// Draw, extension, follow-through. The fangs hang on, while a thrown
// bone leaves the fingers on the first extended drawing.
const bite=[
  [0,0,0],[.33,0,0],[.84,0,0],[1,0,0],[.52,.18,0],[.15,.6,0],
  [0,1,0],[0,1,.25],[0,.86,.6],[0,.55,1],[0,.2,.62],[0,0,.23]
]
const cast=[
  [0,0,0],[.28,0,0],[.83,0,0],[1,0,0],[.81,.16,0],[.33,.58,0],
  [0,1,0],[0,.97,.4],[0,.66,.91],[0,.28,1],[0,.09,.64],[0,0,.19]
]
const swipe=[
  [0,0,0],[.48,0,0],[.96,0,0],[1,0,0],[.45,.33,0],[.18,.7,0],
  [0,1,0],[0,.93,.54],[0,.52,1],[0,.21,.85],[0,.04,.46],[0,0,.13]
]
const strokes={vampire:bite,zombie:bite,imp:bite,skeleton:swipe,mummy:swipe,doppelganger:swipe}
function action(s,m,base){
  const key=F.strokeFrame(s),[wind,strike,returning]=(strokes[base]||cast)[key]
  const n=(s.gait>>2)&7,limp=base==='zombie'||base==='mummy'
  const walk=(s.walk||0)*(1-.82*max(strike,wind,m.hurt))
  return {...m,key,walk,wind,strike,returning,step:stride[n]*walk,
    lift:quick[n]*walk,other:(limp?drag:quick)[n^4]*walk}
}
function lineages(ids,draw){
  const group=ids.split(' ')
  group.forEach((id,n)=>{
    if(id!=='-')F.finish(id,(p,s,m)=>draw(p,n,s,frames?action(s,m,group[0]):m))
  })
}
// The first flinch throws the head back. The last pose leans back in
// over the recovering foot, without changing the size of the skull.
const flinch=(s,m)=>(s.backhit?1:-1)*(frames?(s.hit||0)-.56*(s.recoil||0):m.hurt-.42*(s.recoil||0))
// A two-plane trailing shape. The underside turns away from the key light.
function ribbon(p,shade,silk,x,y,bx,by,tx,ty,w){
  p.poly(shade,[x,y],[bx,by],[tx,ty],[bx+1,by+w],[x,y+w])
  p.line(x,y,bx,by,silk,2);p.line(bx,by,tx,ty,silk)
}
function claw(p,x,y){
  p.stamp(x-2,y-2,'.sssww/.sww..w/sswwww/.fs.s.w/...s')
}

// The grounded branch stays planted during the bite. Nightwing has a long
// wrist and slack membrane, Mist unravels below the waist, and Terror
// closes both wings over its prey before springing back.
lineages('vampire vamp_wing vamp_mist vamp_terror vamp_drinker vamp_count vamp_lord',
function vampire(p,n,s,m){
  const {stamp:S,poly:P,line:L}=p,{step,wind:w,strike:a,returning:b,hurt:h,breath}=m
  const air=n>=1&&n<=3,mist=n===2,lord=n===6,t=s.time||0
  const flap=sin(7*t+step),snap=flinch(s,m),bite=s.alt?.75:1
  const x=q(4*a-3*w+2*snap+step),y=q((air?-3+2*flap:abs(step))+2*w+2*h+b-breath*.75-(lord?3:0))
  const root=x-3,back=q(y-20-4*w+3*a)
  const neck=x+q(3+7*a*bite-3*w+3*snap),chin=y-20+q(a*5-2*w-2*h)
  const shade=air?(mist?'b':'z'):'n',lit=air?(mist?'c':'p'):'r'
  if(air){
    const reach=n===3?21:18
    const wrist=x-reach+q(6*w+7*a+3*flap),top=back+q(-7+7*flap+5*a-4*w)
    const wing=(dx,dy,span,c,k)=>{
      const X=wrist+dx,Y=top+dy
      P(c,[root,back+1],[X,Y-2],[X-span,Y+12],[X-5,Y+9],[X+1,Y+9],[X+2,Y+14],[X+7,Y+13],[root,back+6])
      P(k,[root,back],[X,Y-2],[X+4,Y+5])
      L(X,Y,X-span,Y+11,k);L(X,Y,X+1,Y+9,k)
      L(root,back,X,Y-2,k,2);S(X-2,Y-5,'...s/..ss/.ssw/ff')
    }
    if(n===3)wing(9,-4,6,'d','z')
    wing(0,0,mist?6:9,shade,lit)
    if(mist)for(let j=0;j<3;j++){
      const ty=y-10+4*j
      ribbon(p,'b',j===1?'w':'c',x+3,ty,x-6,ty+3*sin(t*7+j),x-16-4*(j%2)-4*a,ty-3*cos(5*t+j),3)
    }
  }else{
    const low=q(y-5+step*2),tail=x-17-4*a+3*w+q(2*breath)
    P(shade,[root,back-1],[root-7,back+4],[tail,low],[tail+6,low-1],[tail+7,low+2],[x+1,y-9],[x+4,y-15])
    P('d',[root,back],[tail+3,low-4],[root,y-11])
    L(tail,low,tail+7,low-2,lit)
    if(n>=5)ribbon(p,shade,lit,x-3,y-15,tail+7,y-9-w*4,tail-3,y-12+b*5,3)
  }
  if(!mist)for(const side of [1,-1]){
    const toe=q(side*(5*(1-(m.walk??s.walk??0))+step*6+3*a)+x*.36-(air?7:0))
    const ankle=air?y-3-(side<0?3:0):-4-q(4*(side<0?m.other:m.lift))
    const knee=frames&&!air&&(s.walk||s.swing||h)?q(.56*toe+.44*x+2+2*w+4*(side<0?m.other:m.lift)):toe+3+q(2*w)
    L(x-2,y-10,knee-1,ankle-5,'k',4)
    L(knee-1,ankle-5,toe-1,ankle,'k',3)
    L(x-1,y-10,knee,ankle-5,side<0?'f':'d',2)
    S(toe-2,ankle,'..dd/.ddkd/.dkkdd/kkkkkkk')
  }
  const hand=neck+q(9+(frames?-4:4)*a-3*w-2*step),palm=chin+q(4-3*w-6*a+2*breath+3*b)
  if(frames&&(s.swing||s.walk||h)){
    const mid=x+6+q(a*4-2*w-step),low=y-13-q(5*a+3*w)
    L(x+2,y-19,mid,low,'d',3);L(mid,low,hand-2,palm,'d',3)
  }else L(x+2,y-19,hand-2,palm,'d',3)
  claw(p,hand,palm)
  P('d',[root-3,back+1],[neck+2,chin],[x+4,y-12],[x+2,y-8],[x-6,y-5])
  P('k',[x-6,back+3],[x,y-14],[x-6,y-6])
  L(x+1,y-12,neck,chin,'f',2)
  // Folded stand collar and silver chain. Each point tips with the jaw.
  const high=n===4?10:6
  P(shade,[neck-4,chin-3],[root-8,back-high],[x-3,y-16],[neck+1,chin+4],[neck+8,chin-high])
  P(lit,[root-8,back-high],[neck-2,chin+1],[x-1,y-17])
  S(neck-3,chin+1,'wwss/.sw/.grg/..n')
  if(n===4){
    S(x-9,y-18,'...rro/.nrrggo/nnroror/.nrnnn/.j.j.j')
    S(x-3,y-12,'nooggn/.rrro/..n')
  }
  if(n===5||lord){
    S(x-8,y-20,lord?'..yyyyggg/.yggggooog/ygjjnnnjjj/jjj.rrr.jj/j.j.nnn..j':'..sssw/.wfffsw/sfdddf/ff.f')
    L(x-3,y-16,x+3,y-13,'g')
  }
  const u=neck-6,v=chin-11
  S(u,v,'..ddffffdd/.dddkddkkkd/ddkkkkkkkkkk/dkkkkskkksww/kkkkswwkswww/kkkfwwwswwww/.dssskkkwwkk/.ffswrwkwsss/..dfsswwwwww/...dfssddddw/....dswwww')
  if(a>.22||w>.35){
    S(u+6,v+9,'wkkkkkw/.wkrrkw/..krrk')
    S(u+7,v+11+q(2*a),'.swww/sffs')
  }else S(u+6,v+9,'sskkwk/.swsw')
  if(n===3||n===1)S(u-1,v-3,n===3?'d.............d/fd...........df/.fd.........df/.pdd.......ddp/..fkkddfddkkf/..dkkfkkkfkkd':'d.............d/fd...........df/.dd.........dd/.pfdd.....ddfp/..fkkddfddkkf/..dkkfkkkfkkd')
  if(lord)S(u-1,v-5,'g......y......g/gg....ggg....gg/.yg..gojog..gy/.ggggggggggggg/..jgggyyygggj/..gggggrggggg/...jjjnnnjjj')
  const elbow=x-9+q(6*a+step*2-3*w),ey=y-13+q(w+a)
  const hx=q(x-6+17*a-4*step+snap*3),hy=y+q(-9-6*w-1*a-3*h+2*b)
  L(x-4,y-18,elbow,ey,'k',4);L(elbow,ey,hx,hy,'d',4)
  L(x-4,y-18,elbow,ey,'f',2);L(elbow,ey,hx,hy,'f')
  S(hx,hy-1,'ssww/.sswww/..swsw/..s..s')
})

// Spirits follow their reaching fingers. The lower body is a curling
// sheet whose narrow free edge springs forward after the lunge.
const spectral=['etcw','zpvw','dpvw','nroy','dbic','ebcw','zpvw']
lineages('ghost ghost_possessor ghost_puppet ghost_thief ghost_wraith ghost_spectre ghost_dread',
function phantom(p,n,s,m){
  const {step,wind:w,strike:a,returning:b,hurt:h}=m,{poly:P,line:L,stamp:S}=p
  const [dark,mid,key,rim]=spectral[n],cold=n>3,t=s.time||0
  const snap=flinch(s,m),reach=sin(4*t+step)
  const x=q(a*8-5*w+4*snap+step),y=q(2*reach-4*w+3*a+2*h)
  const hoodX=x+q(1+2*a+2*snap),hoodY=y-22-q(2*w+h+(n===6?2:0))
  const trail=x-16-q(4*step+5*a-6*b),point=y-8+q(5*sin(4*t+1.8)-6*h-5*b+4*w)
  const curl=y-7+q(2*cos(6*t)-4*a)
  P(mid,[x+1,y-10],[x-6,y-2],[trail-1,point+2],[x-8,curl+2])
  P(dark,[hoodX-5,hoodY],[x+6,y-15],[x+4,y-7],[x-2,y-3],[x-10,y-4],[trail,point],[x-10,curl],[x-6,y-12])
  P(mid,[hoodX-5,hoodY],[x+3,y-10],[x-2,y-5],[x-10,curl+3],[trail,point],[x-10,curl],[x-5,y-13])
  P(key,[x-4,y-14],[x-4,y-9],[x-10,curl+1],[trail,point],[x-11,curl-1])
  L(trail,point,x-12,curl-1,rim)
  if(n===3||cold){
    ribbon(p,dark,mid,x,y-8,x-5,y-2,x-11-b*4,y-1+reach,3)
    if(cold)ribbon(p,mid,key,x-3,y-14,x-9,y-11,trail+1,y-18-5*reach,3)
  }
  // Far cuff and three long fingers dropping over the victim.
  const hx=q(x+10+7*a-5*w),hy=y-12-q(6*w+reach*2+4*a-4*b)
  L(x+3,y-14,hx-1,hy,dark,3)
  L(x+4,y-14,hx,hy,mid,2)
  L(hx,hy,hx+3,hy-2,key,2)
  S(hx+2,hy-3,cold?'..ccww/.ccc..w/ci.cc./.b..c':'.sswww/.sws..w/s..w..w/....w')
  // Hollow cowl with an asymmetric folded opening.
  const u=hoodX,v=hoodY
  P(dark,[u-10,v+5],[u-6,v-4],[u+2,v-7],[u+7,v-3],[u+8,v+5],[u+4,v+10],[u-4,v+7])
  P(mid,[u-10,v+4],[u-5,v-5],[u+2,v-7],[u+6,v-4],[u-1,v+2],[u-6,v+7])
  P(key,[u-8,v],[u-4,v-6],[u+3,v-7],[u+7,v-4],[u,v-3])
  L(u-5,v-5,u+2,v-7,rim,2);L(u+3,v-7,u+7,v-4,rim)
  P('k',[u-5,v+4],[u-1,v-2],[u+3,v-3],[u+7,v-1],[u+7,v+5],[u+2,v+8])
  L(u-4,v+2,u,v-3,key);L(u+5,v-2,u+7,v,key)
  if(n===1||n===3){
    S(u-2,v-1,n===1?'...www/.wscccw/swkkkksw/wswccwsw/.skkkks/..fssf':'..ywwy/.ywwwwg/ywwwwwwg/wwkkwwkk/wwkkwwkk/.gwwkkww/..ggygg')
    if(n===3)S(u-9,v-10,'y..............y/ay............ya/.gw..........wg/.agg........gga/..agg..oo..gga/...agggyyggga/....aggrrgga')
  }else{
    L(u-1,v+1,u+1,v+2,key,2);L(u+5,v+2,u+6,v+1,key,2)
    p.put(u+1,v+2,rim);p.put(u+6,v+2,rim)
  }
  if(cold){
    if(n===4)S(u-11,v-7,'c.........w/.c.......wc/.cc....wwcc/.iccwwwcci/..iccccii/...ibbbb/....i')
    if(n===5)S(u-8,v-6,'wwwwwwwwwwww/cwwccccccccww/cccb..iii..cc/icb........ic/.i..........i')
    if(n===6)S(u-12,v-12,'w........w........w/vv......vcv......vv/.vv.....pcp.....vv/.pvv...pvwvp...vvp/..pvp..pvcvp..pvp/..pvvvpvvwvvvpvvp/...pzppppvppppzp/....zvvvpwpvvvz/.....zpppppppz')
  }
  const palm=x+q(3+14*a-6*w+snap*3),tip=y+q(-8+3*b-4*w-6*a+step)
  const elbow=x-8+q(8*a-2*b)
  P(dark,[x-5,y-14],[elbow-3,y-7],[palm-5,tip+6],[palm+1,tip-1])
  L(x-5,y-13,elbow,y-9,mid,4);L(elbow,y-9,palm,tip,mid,4)
  L(x-6,y-13,elbow,y-9,key,2);L(elbow,y-9,palm,tip,key,2)
  L(palm-2,tip,palm-2,tip+4,rim);L(palm,tip,palm+4,tip-2,key,2)
  S(palm+3,tip-2,n===3?'yyy/a..y/yya/y..y':'www/s..w/ssw/s..s')
  if(n===2){
    const ox=x-18-4*a,oy=y-17+3*sin(5*t)
    L(ox,oy,u-6,v-4,'v');L(ox+1,oy+2,x-7,y-15,'p')
    S(ox-4,oy-4,'...www/..wsssw/.wswkksw/.wswvvsw/..wskks/...sws/....f/...v')
    L(hx+5,hy,hx+5,hy+7,'v');S(hx+3,hy+7,'.vvv/vkdv/..v')
  }
})

// The spark at the tail lags the crouch. Spring from the rear foot and
// plant a hind knuckle in the recovery. The fiend breathes from the jaw.
const brimstone=['HJIog','uJIog','HnJro','GnHJr','zebtl','dzpvg','GHnJr']
lineages('imp imp_cinder imp_hellion imp_fiend imp_gremlin imp_trick imp_devil',
function devil(p,n,s,m){
  const {poly:P,line:L,stamp:S}=p
  const [shadow,belly,scales,skin,crest]=brimstone[n],t=s.time||0
  const big=n===3,wing=n===2||big||n===6,trick=n===5
  const {wind:w,strike:a,step,returning:r,hurt:h}=m
  const snap=flinch(s,m),k=big?3:0
  const y=q(-2*abs(step)+2*w-2*a+h+m.breath*.6+r)-(big?5:0)
  const x=q(-3*w+6*a+2*step+snap*4)
  const end=x-11-2*k-4*a+q(3*w),tip=y-10+q(3*cos(t*7)+3*step-2*w)
  L(x,y-6,x-7-k,y-4,shadow,2)
  L(x-7-k,y-4,end,tip,shadow,2);L(x-6-k,y-5,end,tip,skin)
  if(n<4)S(end-2,tip-6,n===1?'..o/...o/.o.oo/..ooyy/.ogyyo/oggwgo/rogoo/.rr':'.o/.oo/.go./ogyo/rogo/.ro')
  else P(crest,[end-3,tip+2],[end-1,tip-4],[end+3,tip],[end,tip])
  const hx=x+3+q(4*a-2*w+snap*2),hy=y-14-k+q(4*a-w-2*h)
  if(wing){
    const elbow=x-9-k-q(3*a+step),rise=hy-4-k+q(3*sin(t*9)-4*w)
    P(shadow,[x,y-11],[elbow+7,rise-4],[elbow+4,rise+3],[elbow+9,rise+4],[x+3,y-12])
    L(elbow+7,rise-4,x+2,y-13,scales)
    P(shadow,[x-1,y-10],[elbow,rise],[elbow-5-k,rise+9+k],[elbow,rise+8],[elbow+4,rise+13],[x-4,y-9])
    L(x-4,y-10,elbow,rise,scales,2);L(elbow,rise,elbow-5-k,rise+9+k,belly)
    L(elbow,rise,elbow+1,rise+8,belly)
    S(elbow-2,rise-2,'..y/.og/oo')
  }
  for(const side of [1,-1]){
    const toe=q((4+k)*side*(1-(m.walk??s.walk??0))+side*6*step+3*a*side),ground=-3-q((side>0?m.lift:m.other)*(big?4:3))
    const knee=toe+3+q(2*w)
    L(x-2,y-8,knee-1,ground-4,shadow,3+k/2);L(knee-1,ground-4,toe-1,ground,shadow,3)
    L(x-1,y-8,knee,ground-4,scales,2+k/2)
    S(toe-1,ground,'jj/.jjj/HHkkk')
  }
  p.oval(x-1,y-9,5+k,4+k,shadow)
  p.oval(x,y-10,4+k,3+k,belly)
  L(x-3-k,y-11-k,x+2,y-10-k,scales,3)
  if(big){
    p.oval(x,y-9,5,4,skin)
    S(x-4,y-10,'.oJooJo/..roor/..InIr/.nIIIr/..nnn')
  }
  const u=hx-(big?8:6),v=hy-(big?8:6)
  if(big){
    p.oval(hx,hy-1,8,7,scales)
    S(u-2,v-7,'w.................w/yw...............wy/.yy.............yy/.ayyy.........yyya/..ayyy.......yyya/...jaaaa...aaaaj/....jjjJrrrJjjj/.....uJrrrrrJu/....JrrggoogrJJ/....Ioooogggoor/..r.JJJorroorrJ.r/rJJrnnnoJrJJnJrrJJr/.rJJnkkkJJJkkkkJJJ/..nnggykkJkgyyykJn/...nroggyJrrggook/....nnJJJJJJnnnr/....nnnkkkknkkkn/.....nnwkkkkwk')
    S(u+3,v+11+q(a*2),'HHHkHHHkHHH/.nnnJJJJJn/..nnnnnn')
    if(a>.22)S(hx+6,hy+1,'....g/.o.ggo/oggygo/oyywggg/..ggo')
  }else{
    p.oval(hx,hy,5,5,scales)
    P(skin,[hx-5,hy],[hx-10,hy-5],[hx-2,hy-3])
    L(hx-8,hy-3,hx-4,hy,belly)
    L(hx-4,hy-4,hx+3,hy-5,skin,2)
    L(hx-3,hy-5,hx+1,hy-6,crest)
    S(hx-3,hy-2,n===4||trick?'kkk..kkk/.lFk.kFl/..klttk/..ebbbte/..kkkwwk':'kkk..kkk/.ggk.kgg/..kgoJk/..nJJrrn/..kkkwwk')
    if(a>.2)S(hx-1,hy+3,'kwkkkwk/kkrrrk/.nnnn')
    else S(hx-1,hy+3,'nnnknn/.nnn')
    if(trick){
      S(u-5,v-5,'.....vvvvv/...vvvppppvv/..vppppzzpppv/.vppzzpzzzzppv/vpz..zzzzzzzzpp/pz...pggggggggp/g....jppppppppj')
      S(u-6,v+1,'yy/gg')
    }else if(n===4){
      S(u-4,v-3,'l...............l/.D.............D/.DD...........DD/..DDC.......CDD/...CCCB...BCCC/....BBB...BBB')
    }else{
      S(u,v-3,'w.........w/yw.......wy/.ay.....ya/..jj...jj')
      if(n===6)S(u+2,v-5,'...y/g..g..g/ggogogg/ogggggo/.jjjjj')
      if(n===1)S(u+3,v-6,'..o/...o/..go/.ogg/ogygo/ogwgg/rogoo/.ror')
    }
  }
  const elbow=x-6-k+q(5*a-step),ey=y-8+q(2*w-2*h)
  const arm=q(x-6-k+12*a+3*step+snap),wrist=q(y-5+2*r-2*a-3*w)
  L(x-4,y-11,elbow,ey,shadow,3+k);L(elbow,ey,arm,wrist,belly,3+k/2)
  L(x-4,y-11,elbow,ey,skin,2);L(elbow,ey,arm,wrist,scales,2)
  S(arm,wrist,n===4||trick?'ttCl/lllbl/El.l.l':'rrog/goggo/oy.y.y')
  if(n===6){
    const handle=hx+8+q(3*a),fy=hy-4+q(6*a)
    L(handle,fy,hx+6,y-2,'j',2)
    S(handle-3,fy-5,'y..y..y/gg.g.gg/.ggggg/..jgj/...j')
    L(hx+1,hy+6,handle-1,hy+7,skin,2)
  }
  return {x:hx+6,y:hy+3}
})

// Gorgons. Each snake curls through its own S. For a stare the outer
// pair stay wide to frame the eyes. For a bite the nearer snake shoots
// past the others while the tail unspools behind her.
const cobras=['eBCE','dfsy','dzvs','fsgy','eBCl','eBtg','eCDE']
function hood(p,x,y,left,skin,bite){
  const [d,b,l,g]=skin,{stamp:S}=p
  p.oval(x,y,2,2,d)
  p.box(x-2,y-2,5,2,b)
  p.box(x-1,y-3,3,2,l);p.box(x-1,y-3,2,1,g)
  if(left){
    p.box(x-4,y-1,5,2,b);p.box(x-3,y-2,3,1,g)
    S(x-3,y-1,'kg/.k');if(bite)S(x-5,y+1,'r/r')
  }else{
    p.box(x,y-1,5,2,l);p.box(x+1,y-2,3,1,g)
    S(x+1,y-1,'gk/k');if(bite)S(x+3,y+1,'r/.r')
  }
}
function strand(p,points,skin){
  const [d,b,l]=skin
  for(let i=1;i<points.length;i++){
    const [x,y,w]=points[i-1],[u,v]=points[i],h=w>>1
    p.line(x-h,y-h,u-h,v-h,d,w)
    p.line(x-h,y-h,u-h,v-h,b,w-1)
    if(w>=3)p.line(x-h,y-h,u-h,v-h,l)
  }
}
lineages('medusa medusa_gazer medusa_gorgon medusa_queen medusa_viper medusa_nest medusa_lamia',
function gorgon(p,n,s,m){
  const {stamp:S,line:L,poly:P}=p,t=s.time||0,{step,wind:w,strike:a,returning:r,hurt:h,cast}=m
  const snap=flinch(s,m),stare=cast*a,bite=a-stare,lamia=n===6,nest=n===5
  const queen=n===3,viper=n>=4,skin=cobras[n],[shadow,body,crest]=skin
  const x=q(5*bite+3*stare-3*w+3*snap+2*step),y=q(2*h+3*bite+2*r-w-m.breath-(lamia?4:queen?1:0))
  const brow=x+2+q(3*bite-2*w+2*snap),eye=y-19-q(3*stare+h)
  // Weight rests on the last two loops. A Lamia glides on a heavy coil.
  const sweep=sin(t*3.5-step*2),tail=-13-q(5*a+2*sweep+(lamia?9:0))
  if(lamia||viper){
    strand(p,[[tail-2,-11+4*sweep,3],[tail,-5,5],[tail+6,-3,lamia?8:5],[-5,-4,lamia?9:7],[6,-9]],skin)
    p.oval(-2,-4,lamia?15:10,3,shadow)
    p.oval(-1,-5,lamia?12:9,2,body)
    L(-7,-6,3,-5,crest);S(-6,-5,'..y..y/.g..g/..j')
    strand(p,[[6,-4,lamia?9:6],[8,-8,lamia?9:6],[x-3,y-11,lamia?9:6],[x,y-15]],skin)
    L(x+2,y-12,10,-9,'g',2)
  }else{
    const left=-10+q(3*step),right=9+q(step*2+2*a)
    P(shadow,[x-4,y-14],[x+4,y-14],[right,-2],[left,-1])
    P(body,[x-2,y-14],[right,-2],[1,-2],[x-4,y-8])
    P(crest,[x,y-13],[right,-3],[right-4,-3])
    L(x-3,y-12,left+3,-2,'g',2)
    L(left,-2,right,-2,'j');L(left+1,-3,right-1,-3,'g')
    P(shadow,[x-2,y-9],[0,-3],[left+4,-1]);L(x-3,y-9,left+4,-2,crest)
    S(right-6,-3,'ggggg/jgaaa/.jjjjj')
  }
  const count=nest||lamia?6:5
  for(let j=0;j<count;j++){
    const z=j/(count-1),off=2*z-1,fwd=z>.7
    const fan=2*w+5*stare+2*h,bend=sin(t*4+2.3*j)
    const length=(lamia?17:12)+fan+(j%2?1:-1)+1.4*bend
    const reach=fwd?bite*(z===1?12:4):bite*(j%2?3:-3)
    const u=q(brow+off*length+reach-2+(j%2)),v=q(eye-(1-off*off)*(lamia?17:11)+abs(off)*2+bend-(j%2?1:0)+.15*reach+2*r)
    const baseX=brow-3
    strand(p,[[baseX,eye+3,4],[baseX+off*8,eye-3+2*bend+off**2*4,3],
      [u+2*bend-off*3,v+4+2*fwd*bite,3],[u,v]],skin)
    hood(p,u,v,z<.39,skin,viper&&z>.3)
  }
  // Visible gap to the forearm, even when the nearer snake lunges.
  const wrist=x+q(10+5*a+step-2*w),palm=y-10-q(3*w+3*stare+2*bite-2*r)
  L(x+2,y-14,x+6,y-9,shadow,3)
  L(x+6,y-9,wrist,palm,body,3)
  L(x+6,y-10,wrist,palm-1,crest)
  S(wrist-2,palm-3,'....y.w/..y.yy/..gyy/.ggy/..j')
  P(shadow,[x-6,y-14],[x+4,y-15],[x+2,y-8],[x-4,y-8])
  P(body,[x-3,y-15],[x+5,y-15],[x+1,y-10],[x-2,y-11])
  S(x-5,y-14,'y........y/.gg...ggg/..gggggg/...jggjj/....y')
  const u=brow-6,v=eye-6
  p.oval(brow-2,eye-1,6,6,shadow)
  S(u,v,'...EEEEEDDD/..DEEEElCCC/.CDEElDCCyy/.CDllCCyyyyy/.ClCCyyyjjyy/BCCyjyykkkyk/BCyjayywkyyk/.BByjayyyyyy/..Cajayyyyya/...jjayynny/....mjjaay/......mjj')
  if(n>0&&n<=3)p.stamp(u-1,v,'...icwwssc/.bcwwsssff/bcwsffdd/ifsdd')
  if(n===1||n===2||queen)S(u+1,v+2,'wsssyyygggg/.sffggyyggg/..fgggjyjgg/....jgggggj/.....kkggkk/.....gwgggw')
  if(stare>.1)S(u+6,v+5,'gwwg.gw/wwwwwww/.ww..ww')
  if(queen||nest)S(u-3,v-6,queen?'y........g.......y/gg......gyg.....gg/.gg....gywyg...gg/.ggy..gggyggg.ygg/..gygggjjjjjggyg/..jggggggggggggj/...jjgggggygggj/.....jjjjgjjj':'g........g........g/.g......gyg......g/.gg.....gyg.....gg/..ggg..ggggg..ggg/...jggggrrrggggj/.....jjjrrrjjj/........jjj')
  const elbow=x-9+q(3*step-3*w),hand=x-9+q(4*a+2*snap)
  L(x-5,y-14,elbow,y-11,shadow,4);L(elbow,y-11,hand,y-7,body,3)
  S(hand-1,y-8,'yyy/gjg/ccc/cce')
  if(nest){
    L(hand,y-7,hand-3,y-12,body,3)
    hood(p,hand-4,y-12,true,skin,true)
  }
  return {x:brow+4,y:eye+1}
})

// A loaded branch grows into the throwing hand. The second arm folds
// outward to counterbalance. Seasonal crowns move more slowly than the
// hips and catch up at the end of the cast.
const leafColors=['BCDl','HJog','tCDE','','nIVw','nIJy','BCly']
lineages('dryad dryad_briar dryad_grove - dryad_blossom dryad_spore dryad_may',
function spring(p,n,s,m){
  const {stamp:S,line:L,poly:P}=p,{step,wind:w,strike:a,hurt:h,returning:b}=m
  const t=s.time||0,snap=flinch(s,m),[shade,leaf,lit,light]=leafColors[n]
  const bloom=n===4||n===6,spore=n===5,thorn=n===1,grove=n===2
  const x=q(step+4*a-3*w+3*snap),y=q(1.7*h-abs(step)+w+b-m.breath)
  const hx=x+q(2+2*a+2*snap-w),hy=y-20-q(2*w-b)
  const drift=q(2*sin(3*t)-5*a+3*b+step)
  function plume(u,v,rise,dx){
    P(shade,[u,v],[u+dx-1,v-rise+3],[u+dx,v-rise],[u+dx+4,v-rise+3],[u+4,v-1])
    P(leaf,[u,v-1],[u+dx-1,v-rise+3],[u+dx,v-rise],[u+dx+2,v-rise+3],[u+2,v-2])
    L(u+dx,v-rise,u+1,v-4,lit,2);p.box(u+dx,v-rise,2,2,light)
  }
  function flower(u,v){
    S(u-3,v-4,n===4?'..w..w/.VwwVwV/wVVwwwV/.wyrgw/VVggVww/.rVVw/..rV':
      '..ww.w/.wVwww/wVVwyww/.wygyVw/wwVgVww/.VVww/..r')
  }
  for(const side of [-1,1]){
    const toe=q(side*(5*(1-(m.walk??s.walk??0))+5*step+2*a)),foot=-4-q(4*(side>0?m.lift:m.other))
    const knee=toe+2-q(2*step)
    L(x-1,y-9,knee-1,foot-5,'M',3)
    L(knee-1,foot-5,toe-1,foot,'N',3);L(knee-1,foot-5,toe-1,foot,'4')
    S(toe-4,foot,'.44NNN/.NNN4N/.4NM.NNN/NM..M..M')
  }
  const lift=s.alt?1:0
  const wrist=x+q(11+7*a-3*w+step),tip=y-14+q(3*b-7*w-4*a+3*a*lift-2*h+sin(4*t))
  const elbow=x+q(5+5*a),arm=y-9-q(6*a+4*w)
  L(x+2,y-16,elbow,arm,'M',3);L(elbow,arm,wrist,tip,'N',3)
  L(elbow,arm,wrist,tip,'4');S(wrist-3,tip-4,'N...N...N/4..4...4/.NN4..N/..44NN/..NNM')
  if(a<.92){
    if(bloom)flower(wrist,tip-5)
    else if(spore)S(wrist-3,tip-8,'..ww/.worr/oooroJ/JJJJnn/..w')
    else plume(wrist-1,tip-2,5,2)
  }
  // A skirt of overlapping sepals. The back edge catches each heel.
  P(shade,[x-5,y-18],[x+4,y-16],[x+2,y-10],[x+6,y-6],[x-7-2*step,y-5],[x-4,y-11])
  P(leaf,[x-5,y-15],[x+3,y-12],[x-5,y-8],[x-7,y-5],[x-7,y-9])
  P(lit,[x+2,y-12],[x+6,y-6],[x,y-8])
  L(x-3,y-9,x+1,y-11,'g',2)
  const near=x-9-q(3*w+step*2),knuckle=y-12+q(3*a-4*w+2*sin(t*4))
  L(x-4,y-16,x-7,y-10,'M',4);L(x-6,y-10,near,knuckle,'N',3)
  L(x-7,y-10,near,knuckle,'4')
  S(near-3,knuckle-3,'4..N../.4.N.4/.N444/..NM')
  if(thorn){L(near-1,knuckle-2,near-2,knuckle-6,'N',2);S(near-4,knuckle-9,'.r...r/rro..r/.oorro/..rrg/..r')}
  if(grove)plume(near-1,knuckle-2,6,-3)
  // Hair ends in long fronds and leaves rather than a second round head.
  P(shade,[hx-4,hy-6],[hx-9+drift,hy+1],[hx-12+drift,hy+4],[hx-6,hy+4],[hx+1,hy+6],[hx+4,hy-2])
  for(let j=0;j<2;j++)plume(hx-7+j*2,hy+5-2*j,7,-5+drift)
  S(hx-5,hy-5,'....ayyya/...ywwwwyy/..ayyyywyyy/.aayyyyyyyy/.ajyyjjkyyk/.jayyykkyyk/..jayyyyyyy/...jayyyny/....jayyya/.....jajj')
  if(h>.6)S(hx,hy-1,'yyyyyy/nnnynn')
  if(spore){
    S(hx-10+drift,hy-10,'........yyww/.....ooyywwrrr/...ooJJyyJJJJrrr/..oJJJJJJJJJyyrrr/.JJywJJJJJJJwwrrr/ooJwwJJJrrJJrrrnrr/JJJJJJrrrrrnnnnnnnr/rrrnnnnnHnaaaaajjn/..jajjaaaaaajjj')
    S(x-8,y-17,'..ww/.yJro/rrrnrn/..a')
  }else{
    for(let i=-1;i<=1;i++){
      const u=hx-1+q(i*5+drift*.5),v=hy-5+q(abs(i)*2)
      if(thorn||grove){
        const V=v-4-(+grove)+q(i*sin(t*3))
        L(u,v,u+i*3,V,'M',3);L(u,v,u+i*3,V,'N')
        S(u+i*3-3,V-3,'4...4/.N.N.4/.NNNN/..NM')
      }
      plume(u-2,v,4+(!i?2:0),i*4+drift)
      plume(u,v+1,5+i,i*2-drift)
      if(bloom)flower(u,v-2)
    }
    if(n===6)S(hx-7+drift,hy-11,'g......w......g/gg....gyg....gg/.gg..ggwgg..gg/.gggggrrrggggg/..jjjgrygrjjj')
    if(grove){
      plume(hx-8,hy-5,5,-3+drift)
      plume(hx+4,hy-6,5,3+drift)
    }
    if(thorn)S(hx-6,hy-7,'...rr.or.r/o.rrrooorr/.rnnrnnnnr')
  }
  return {x:wrist+2,y:tip-5}
})

// Knobby joints are kept broader than the shaft of the bone. Only
// the fingertips and jaw are white on the shadow side of the rib cage.
function skull(p,x,y,open){
  p.stamp(x-5,y-6,'...wwwwww/..wwwwwwww/.wwwwwwwwww/swwwwwwwwww/sswwwwwssws/sswwffkswkk/.fswkkkswkk/.ffwkkkwwww/..ffswwkkws/...sfswwww/.....w.w.w')
  p.stamp(x-1,y+4+q(2*open),'..s.s.s/.fswwsw')
}
// Elbow, wrist, angle of the held bone. Roll the wrist first on a chop.
// On a throw the elbow comes through before the hand, then the fingers
// open and the arm falls across the ribcage.
const chop=[
  [7,-11,9,-13,-1.22],[5,-12,7,-18,-1.45],[0,-17,-4,-21,-2.27],
  [-3,-17,-7,-23,-2.6],[3,-18,2,-25,-1.75],[7,-17,11,-22,-.75],
  [8,-16,15,-16,.03],[8,-14,14,-12,.4],[7,-12,11,-9,.61],
  [6,-10,10,-8,-.09],[5,-10,9,-10,-.65],[6,-11,9,-12,-1.12]
]
const pitch=[
  [-2,-11,-8,-14,-1.97],[-4,-13,-10,-17,-2.35],[-5,-16,-12,-21,-2.73],
  [-5,-18,-12,-23,-2.84],[2,-21,-5,-26,-2.8],[7,-20,4,-27,-2.32],
  [8,-17,14,-18,0],[8,-14,14,-13,0],[6,-11,8,-6,0],
  [3,-10,2,-4,0],[-3,-10,-7,-6,0],[-4,-11,-9,-11,-2.48]
]
lineages('skeleton skel_pile skel_wall - skel_thrower skel_marrow skel_lancer',
function bones(p,n,s,m){
  const {stamp:S,line:L}=p,{step,wind:w,strike:a,returning:r,hurt:h}=m
  const snap=flinch(s,m),thrower=n>3,lance=n===6,shield=n===2,rot=n===5
  const tint=rot?'E':'w',half=rot?'D':'s',shadow=rot?'B':'f'
  const x=q(2*step+3*a-3*w+2*snap),y=q(abs(step)+2*w+2*h-m.breath*.55)+1
  function bone(x,y,u,v,near){
    L(x-1,y,u-1,v,near?shadow:'d',3)
    L(x-1,y,u-1,v,near?tint:half)
    p.box(x-2,y-1,3,2,near?half:shadow);p.put(x,y-1,near?tint:half)
  }
  for(const side of [1,-1]){
    const up=side>0?m.lift:m.other
    const catchFoot=frames && (side>0)===!!s.backhit ? side*3*(s.recoil||0) : 0
    const toe=q(side*(4*(1-(m.walk??s.walk??0))+step*6+2*a)+catchFoot)
    const ground=-3-q(3*up+(frames&&side>0&&m.key===4?2:0))
    const knee=q(.45*x+.55*toe+2+2*w+(frames?up*3:0))
    bone(x+side*2,y-9,knee,ground-4,side<0)
    bone(knee,ground-4,toe,ground,side<0)
    S(toe-2,ground,side<0?'.www/.wswww/fssfss':'.fff/.fsfs/dddfff')
  }
  // A throw draws back past the rear shoulder. The opposite hand
  // reaches for balance, stays open on release, then drops.
  let dx,dy,angle,elbow,bend
  if(frames && (s.swing||h||s.walk)){
    const [ex,ey,rx,ry,tilt]=(thrower?pitch:chop)[m.key]
    const high=s.alt&&!thrower?2*a:0
    elbow=x+ex+q(snap-step);bend=y+ey-q(high)
    dx=x+rx+q((thrower?2:-2)*step+3*snap)
    dy=y+ry+q((thrower?3:1)*step-3*s.hit+2*(s.recoil||0)-high)
    angle=tilt+.31*snap+.09*step-high*.14
  }else if(thrower){
    dx=x+q(-8-4*w+21*a+step*2)
    dy=y-14+q(-9*w-4*a+5*r+3*step)
    angle=-1.97-.87*w+2.07*a+.8*r
  }else{
    dx=x+q(9-14*w+6*a-2*step)
    dy=y-13+q(-8*w-3*a+2*r+step)
    angle=-1.22-1.28*w+1.23*a+.7*r
  }
  elbow??=dx*.55+2;bend??=y-11-6*w
  bone(x+1,y-16,elbow,bend,thrower)
  bone(elbow,bend,dx,dy,thrower)
  if(!thrower||!s.swing||s.swing<.45||s.swing>.86){
    // The projectile becomes a separate drawing on the release tick.
    const u=q(dx+cos(angle)*(lance?15:11)),v=q(dy+sin(angle)*(lance?15:11))
    bone(dx,dy,u,v,true)
    if(lance)S(u-3,v-4,'.w...w/.wwwww/..wsw/..sws/..fs')
    else if(rot)S(u-3,v-4,'l..E/.lDltl/.DCl/..D/.lD.D')
    else S(u-2,v-2,'ww.ww/wwwww/.sws')
  }
  S(dx-2,dy-1,frames&&thrower&&a>.5?'..ww.w/sws.w/.ssww.w': 'swwww/sssfs/.dff')
  S(x-5,y-18,'...sss/.sfwwwsss/.wffdssfw/sfwwwswss/wfdfffffw/.sssswss/..ffssd/..ssws/.wssfsww/.sffffss/..f.dd')
  if(n===1){
    S(x-10,y-17,'.www../.swwww/..ffff/..wsws/.wswsw/.ssffs/..sww')
    S(x-13,y-21,'..yyy/.yywyw/yykkwk/yykkwk/.sywww/..fsws')
    L(x-5,y-15,x+2,y-11,'j',2)
  }
  if(rot)S(x-4,y-17,'.DDlCCDl/CDCC.DDC/.DlEDD..C/..CB.l/..DDC')
  const cx=x+2+q(2*a+snap*2-3*w),cy=y-20+q(2*a-w+r-2*h)
  skull(p,cx,cy,w+a*.62+(frames?h*.8:0))
  if(shield){
    S(cx-7,cy-8,'...fffssss/..fsswwwwss/.fffsssssfss/fddfffffffsss/dffffdddddddf')
  }else if(lance)S(cx-7,cy-8,'w............w/sw..........ws/.sww......wws/..sswwwwwwss/...ffsffsff')
  else if(rot)S(cx-5,cy-5,'.CDDEEE/.DElEEE/EDDl....l/ElC/Cl')
  const hold=shield&&frames?(m.brace||0):0
  const wrist=x+q(-7-2*w+step*2+(shield?5:thrower?3:1)*a+8*hold)
  const finger=y-9+q(2*r-5*w+(shield?1:-2)*a-2*step-4*hold)
  const off=x-7+q(4*hold)
  bone(x-4,y-16,off,y-12,true)
  bone(off,y-12,wrist,finger,true)
  S(wrist-3,finger-1,'..wws/swwws/w.w.w')
  if(shield){
    S(wrist-5,finger-8,'.gywwwwwyg/gjsdddddsjg/gjs.www.sjg/gjswwwwwsjg/gjswkwkwsjg/gjs.www.sjg/.gs.w.w.sg/.gjsssssjj/..gjjjjjg/...gyyyg/....ggg')
    return {shield:{x:wrist,y:finger-3}}
  }
  if(thrower)return {x:dx,y:dy}
})

// One forearm commands the dead. The other raises a different relic for
// each oath. The upper and lower halves of the cloak turn on the hips.
const shrouds=['dzpv','GnrV','dbic','mjoy','dzpc','dbic','kdf8']
// A staff is a single rigid object. Swing from the wrist, show its
// far end high at release and let the heel of the staff land last.
// Wrist x/y in body pixels, tip x/y from the wrist, hand x/y.
const crookPath=[
  [12,-14, 0,-10,-10,-15],[12,-16,-1,-10,-11,-16],
  [11,-18,-3,-10,-12,-20],[10,-19,-4, -9,-10,-23],
  [12,-20, 0,-10,-10,-20],[14,-18, 5, -9, -9,-16],
  [16,-17, 9, -5, -7,-11],[15,-16,10, -2, -6,-10],
  [13,-14, 8, -6, -7, -9],[12,-13, 4, -9, -9,-10],
  [12,-13, 2,-10,-10,-12],[12,-14, 0,-10,-10,-14]
]
lineages('necromancer necro_lord necro_lich necro_king necro_souls necro_banshee necro_reaper',
function summoner(p,n,s,m){
  const {stamp:S,line:L,poly:P}=p,{step,wind:w,strike:a,hurt:h,returning:r,cast}=m
  const [dark,shade,silk,rim]=shrouds[n],king=n===3,lich=n===2,reaper=n===6,souls=n===4
  const t=s.time||0,snap=flinch(s,m),raise=a*cast,castOut=a-raise
  const x=q(step+3*castOut-2*w+3*snap),y=q(-abs(step)+h+2*castOut-3*raise+r-m.breath+1)
  const hem=q(-7+3*step+2*sin(4*t)-3*castOut)
  const cel=frames&&s.swing&&!cast?crookPath[m.key]:null
  const crook=x+(cel?cel[0]:q(12+4*castOut+2*w+step-3*raise))
  const up=y+(cel?cel[1]:-14+q(2*r-3*w-5*raise-3*castOut))
  const U=crook+(cel?cel[2]:q(9*castOut-2*w-step+snap*3))
  const V=up+(cel?cel[3]:-10+q(6*castOut+2*r))-(reaper?4:0)
  const toe=crook+(cel?-cel[2]:q(-9*castOut+4*w+step-snap*3))
  const heel=cel?min(-2,up-q(1.2*cel[3])):-2-q(6*raise+4*castOut+3*w)
  L(crook-1,up,toe-1,heel,'m',3)
  L(crook,up,toe,heel,'4')
  L(U-1,V,crook-1,up,'m',3);L(U,V,crook,up,king?'y':'4')
  if(reaper){
    P('f',[U+3,V-4],[U-9,V-4],[U-14,V-2],[U-17,V+5],[U-11,V+1],[U+2,V])
    L(U-10,V-4,U+2,V-4,'s',2);L(U-14,V-2,U-9,V-4,'s')
    L(U-17,V+4,U-13,V,'w');L(U-13,V,U+2,V-1,'w')
    S(U-2,V-2,'.jyy/yggo/yggj/.jj')
  }else if(n===5){
    S(U-6,V-6,'w.........w/ww.......ww/.ws..c..sw/.swswcwsws/..fswwwsf/...wkkkw/...wkwkw/....www/....ccc/....bbb')
  }else if(souls){
    S(U-5,V-5,'....cc/..cwwc.c/.cvwwc.cv/..cwwccv/.p.cccp.v/.zpcvvvp/..zpppp/..zzpzz/...zzz')
  }else{
    if(king||lich)S(U-6,V-7,'y....w....y/gg..gyg..gg/.ggggggggg/.jjgggggjj')
    S(U-4,V-4,'..wwwww/.wwwwwww/swwkkwkk/sswkkwkk/.fwwwkww/..fwwww/..swsws/..fgggf/..jgjgj')
  }
  L(x,y-17,x+6,y-11,dark,5);L(x+6,y-11,crook-1,up,shade,4)
  S(crook-3,up-1,'..wwwww/..fswss/...fff')
  if(frames&&s.walk){
    S(q(-2+6*step),-4-q(3*m.lift),'...dd/..ddddf/..dfdddff/..kkkkkkk')
    S(q(-2-6*step),-4-q(3*m.other),'...ff/..fddd8/..dffddff/..kkkkkkk')
  }else S(x-2,-4,'...dd/..ddddf/..dfdddff/..kkkkkkk')
  P(dark,[x-5,y-18],[x+3,y-17],[x+1,y-10],[x+6,-2],[x-1,-3],[hem,-1],[hem-2,-2],[x-4,y-9])
  P(shade,[x-4,y-17],[x+1,y-14],[x-2,-4],[hem+2,-2])
  P(silk,[x+1,y-15],[x+3,y-13],[x+6,-2],[x+3,-4])
  L(x-1,y-12,x+1,-3,rim);L(x-3,y-10,hem,-2,silk)
  if(king||lich||reaper)ribbon(p,dark,silk,x-2,y-17,x-6,y-9,x-13+3*step,y-4+2*sin(5*t),3)
  if(souls||n===5)ribbon(p,dark,silk,x-2,y-16,x-7,y-11,x-13,y-7+4*sin(5*t),2)
  const u=x+q(2*a+2*snap),v=y-20-q(2*w+1.5*raise+2*h)
  P(dark,[u-6,v+5],[u-5,v-3],[u+1,v-7],[u+6,v-5],[u+7,v+6],[u-3,v+8])
  P(shade,[u-7,v+5],[u-5,v-4],[u+1,v-7],[u+4,v-5],[u-3,v+6])
  P(silk,[u-6,v],[u-4,v-5],[u+2,v-7],[u+6,v-5],[u,v-4])
  L(u-3,v-5,u+2,v-7,rim)
  S(u-4,v-3,'....kkk/...kkkkk/..kkkkkkk/.kkkkkkkkk/kkkkkkkkkk/kkkkkkkkkk/.kkkkkkkk/..kkkkkkk')
  if(lich||reaper)S(u-2,v-2,'..sssss/.swwwsww/swwwwwww/sskkkwkk/.skckwkc/.fswwkww/..sswww/..swsws')
  else S(u+1,v,n===5||souls?'cww..c/cc..ww':'gyy..y/.g..yg')
  if(king||n===1)S(u-7,v-10,king?'g......w......g/g....gygyg....g/gyg.gyywyyg.gyg/.ggggggggggggg/.gjgjjrrrjjgjg/..jgggjjjgggj/....ggggggg':'s....w....s/.w..ywy..w/.wwwwwwwww/..ssgggss')
  if(lich||n===5){
    S(u-8,v-11,n===5?'c...........c/ic.........ci/.bc.......cb/.bic.....cib/..bbcc.ccbb/...bbcccbb':'w.....c.....w/wc....w....cw/.ic..cwc..ci/.bicccwcccib/..bbccccbbb')
  }
  const elbow=x-8+q(4*castOut),palm=x+(cel?cel[4]:q(-10+6*castOut-3*raise-step))
  const finger=min(-8,y+(cel?cel[5]:-15+q(-7*w-11*raise+2*r+3*sin(3*t)+6*castOut)))
  P(dark,[x-4,y-17],[palm,finger],[palm-1,finger+6],[elbow,y-6],[x,y-13])
  L(x-5,y-17,palm,finger,silk,3);L(x-5,y-17,palm,finger,rim)
  S(palm-3,finger-4,'w.w..w/.ws.ws/.sssw/..fs')
  if(king)S(x+2,y-17,'..wwww/.wkkwkw/wkkkwkw/.swwkww/..sss')
  if(king||n===1)S(x-6,y-18,'..wwww/.wkkwkw/wkkkwkw/.swwkww/..sss')
  if(souls||raise>.2)S(palm-3,finger-11+q(sin(5*t)),'..wc/.cwwcc/wcwwcc/wkkwkk/cwwwww/.tctc/..c')
  return {x:U,y:V}
})

// The slow leg drags a boot. The ghoul bounds almost on all fours,
// patient zero stretches both arms, a bloater lags behind its own gut.
const grabPath=[
  // far elbow, hand, jaw opening. The wrist hooks down after contact.
  [7,-10,13,-11,0],[5,-11,12,-11,1],[4,-13,10,-16,2],
  [4,-14,10,-18,3],[7,-15,14,-18,3],[9,-15,17,-16,4],
  [9,-14,18,-14,2],[9,-13,18,-12,0],[9,-11,16,-9,0],
  [7,-10,14,-8,1],[6,-10,13,-9,1],[6,-10,13,-10,0]
]
lineages('zombie zombie_ghoul zombie_plague zombie_zero zombie_bloat',
function carriers(p,n,s,m){
  const {poly:P,stamp:S,line:L}=p,{wind:w,strike:a,hurt:h,step,returning:b}=m
  const fat=n===4,crawl=n===1,zero=n===3,plague=n===2||zero,seal=zero?'n':n===2?'z':'H'
  const t=s.time||0,snap=flinch(s,m),limp=max(0,-step),jaw=sin(t*5+step)
  const x=q(1.6*step+4*a-3*w+2*snap),y=q(1.6*w+limp*2+1.6*h-2*m.lift-m.breath-6*fat+1*crawl)
  for(const side of [1,-1]){
    const toe=q(side*((4+2*fat)*(1-(m.walk??s.walk??0))+step*(crawl?7:5)+a*2)-limp*2)
    const floor=-4-q(side<0?m.other*(crawl?4:1):4*m.lift)
    const k=(frames&&(s.walk||s.swing||h)?q((x+toe)*.5)+q((side>0?m.lift:m.other)*3):toe)+3+q(w*2-2*h+limp)
    L(x-1,y-9,k-2,floor-4,'d',5);L(k-2,floor-4,toe-1,floor,'k',4)
    L(x-1,y-9,k-2,floor-4,'f',2);L(k-1,floor-4,toe-1,floor,'d',2)
    S(toe-1,floor,side>0?'fdd/.dddff/dddddd/kkkkkkk':'.BC/.CCC/.BCCBC/AABABA')
  }
  const ux=x+q(5+2*limp-2*w+5*a+snap*3+2*crawl),v=y-21+q(3*a+2*crawl+2*b-2*h+1.2*jaw)
  const head=ux-6
  // The forward wrist lolls below the elbow, straightens on the grab.
  const cel=frames&&s.swing?grabPath[m.key]:null
  const reach=cel?x+cel[2]+2*zero:q(ux+8+6*a-3*w+2*step+2*zero)
  const hand=cel?y+cel[3]:y-11+q(4*jaw-6*w-3*a+2*b)
  const elbow=cel?x+cel[0]:reach-6,bend=cel?y+cel[1]:hand
  L(x+1,y-14,elbow,bend+1,'A',4);L(elbow,bend,reach,hand-1,'B',3)
  S(reach-1,hand-3,cel&&a>.72?'....CCD/.CCDDD./BCBCCCD/AB.B..D/..C..C':'.CCCCC/.CDECCD/BBBC.C/AAA..C/.A..A')
  if(fat){
    const belly=x+3+q(2*b-2*a+2*limp)
    p.oval(belly,y-8,12,11,'A')
    p.oval(belly+1,y-9,11,10,'B')
    p.oval(belly+2,y-10,10,8,'C')
    p.oval(belly+4,y-12,6,4,'D')
    S(belly-3,y-9,'..C...CB/..C..CB/CCBCCBB/...AA/..CBB')
    S(belly+6,y-15,'..EE/.ElE/DD')
    L(x-6,y-12,x+7,y,seal,2)
  }else{
    P('A',[x-6,y-16],[ux,v],[x+5,y-9],[x-1,y-6],[x-6,y-12])
    P(seal,[x-6,y-16],[ux-5,v-1],[x+4,y-12],[x+5,y-7],[x,y-10],[x-4,y-6])
    P(n===2?'p':'I',[x-6,y-17],[ux-5,v-2],[x,y-13])
    S(x+1,y-13,'.ACA/BCBC/CBBC/..A')
    if(zero)S(x-3,y-12,'..fs/fsswwss/..ffw/..d.s')
  }
  // Broken jaw, hanging cheek and crooked brow.
  S(head,v-7,'...EEEDDC/..DDCDDDCC/.DDCDCCBBCB/.DCCCAABBBB/CDBBCkkkBkk/CCCBkykwByk/BCBACggkByk/ABBBAAAABBA/.BAABBCkkkkk/..BAAkkwwkw/..AAAkrrnn')
  if(cel&&cel[4]>1)p.box(head+4,v+3,4,cel[4],'H')
  S(head+4,v+3+(cel?cel[4]:q(2*a+jaw)),'kwwkwwk/ABCCBCB/.BAAAB')
  if(h>.55)S(head+5,v-2,'AkkkAkk/BAABAAA')
  if(n===0)S(head-2,v-8,'...kkdddk/..dkkhkkdk/.dkdkkkkkkk/dkdkk..kk/kddk..kk/kkk/kk')
  if(crawl)S(head-4,v-8,'....g/.o.oo/..rro..r/..rrrnoor/rnnrrrnn/.Hnrrn/...nn')
  if(plague){
    S(head-2,v-10,n===2?'..E.l..l/.DEDDllD/EEDDDCCCD/.DCCCCBBD/.CBBBBAA/..BBABA':'...D....l/..DEE..EDl/.CEEEDlEDD/.CDDCCDDC/..BCABCC')
    S(head-5,v-6,'.DE./.DCCC/.BCDDD/..CBBC')
    if(zero)S(head-2,v-13,'..El/..lC/.DCC/..C..g')
  }
  const grip=(s.alt||zero||crawl)?a:0
  const ex=x-9+q(14*grip-3*w-step*3),ey=y-10+q(3*b-5*w+step*2)
  const u=ex+q(4+7*grip+2*h-4*step),j=min(-6,ey+q(4-7*grip-2*w+2*jaw+2*h))
  L(x-5,y-16,ex,ey,'A',4);L(x-5,y-16,ex,ey,seal,3)
  L(ex,ey,u,j,'A',3);L(ex,ey,u,j,'B',2);L(ex,ey,u,j,'C')
  S(u,j-1,'.CDDDC/.CCCBCD/BB.B.B/AA.B.A./A..A')
  if(plague)S(x-10,y-18,'..lE/.CBlE/DDCB/CCBA')
})

// The frog sits on a loose, bent brim. The piper raises the bell of
// the horn on an inhale, then steps through the note. The conductor
// leads the same phrase with the other wrist.
const robes=['dzpv','eBeC','etCD','df8s','GHnr','','nIrJ']
lineages('witch witch_frog witch_plague witch_crone witch_piper - witch_maestro',
function herbalist(p,n,s,m){
  const {stamp:S,poly:P,line:L}=p,{step,wind:w,strike:a,returning:b,hurt:h}=m
  const song=n>=4,crone=n===3,maestro=n===6,t=s.time||0,herb=n===2
  const [shade,fold,silk,lit]=robes[n],snap=flinch(s,m)
  const x=q(3*a-2*w+2*snap+step),y=q(1+2*w-abs(step)+a+h+b-m.breath)
  const hx=x+q(2+2*a+snap*2-w),hy=y-20+q(a-w-2*h)
  const hem=q(-6-3*a+2*w+3*step),lead=q(5+a*3+2*step)
  for(const side of [1,-1]){
    const toe=side*(4*(1-(m.walk??s.walk??0))+4*step+3*a),floor=-4-q(4*(side>0?m.lift:m.other))
    L(x-1,y-9,toe,floor,'k',3)
    S(toe-2,floor,'..dd..k/.fffkkk/kkkddd/kkkkk')
  }
  // A travelling cloak with a satin pleat on the forward knee.
  P(shade,[x-4,y-16],[x+3,y-16],[x+2,y-9],[lead,-5],[x,-4],[hem,-4],[x-5,y-10])
  P(fold,[x-3,y-15],[x+1,y-9],[x-3,-4],[hem,-6],[x-5,y-10])
  P(silk,[x+1,y-14],[x+4,y-9],[lead,-5],[x+2,-6])
  L(x-6,y-10,hem+2,-5,lit);L(x+1,y-10,lead-3,-5,lit)
  L(x-3,y-10,x+4,y-11,'j',2);S(x+1,y-12,'yyg/gyj')
  const curl=q(2*sin(t*4)+2*w-3*a+3*b)
  P(shade,[hx-4,hy-4],[hx+1,hy],[hx-4,hy+6],[hx-10+curl,hy+8])
  ribbon(p,fold,lit,hx-5,hy,hx-8,hy+4,hx-11+curl,hy+7,3)
  if(crone||song)S(hx-8,hy-4,'..sssww/..wsss/.wsfs/.wsf/ssws/sws/.ss/.fs/.sfs/.sw/ss')
  S(hx-4,hy-4,'...ahhha/..hhhhhha/.hhqqqqhha/.hxxxhhxhh/.xhhkkhhkq/.xxhqkhhqh/..xhhqqqaah/..mxhrnha.a/...xxhhh/....mmx')
  if(crone)S(hx+1,hy+4,'aaqqha/mxxh/ahha/.ha')
  if(h>.6)S(hx,hy,'kkkkkk')
  // A separate hat pivot lets the point trail the turn of the head.
  const u=hx+q(-step-2*a+2*w-2*snap),v=hy-5
  const cone=u-4+curl,top=v-(n?5:7)-q(-step+h)
  P(shade,[u-9,v+3],[u-5,v-2],[cone,top],[u+2,top+1],[u+6,v-1],[u+8,v+2])
  P(silk,[u-6,v],[cone,top],[u+2,top+1],[u+4,v-2])
  P(fold,[u-6,v-2],[cone+3,top+1],[u+3,v-2])
  L(cone,top,cone-4,top+2,lit,2)
  L(u-5,v-2,u+4,v-3,'j',2);S(u+1,v-4,'yygg/ygjg/gggg')
  P(silk,[u-10,v+3],[u-4,v],[u+5,v-1],[u+9,v+2],[u-6,v+3])
  L(u-9,v+2,u+4,v-1,lit);L(u+4,v-1,u+8,v+1,lit)
  if(n===1||herb){
    S(cone-5,top-3,herb?'...l....l/..lkD..lkD/..DDDEEDDD/.CDDCtCtCC/CC.CCCCC.CC':'..lD...lD/..lk..Dlk/.ClDDDClD/CCEECDEEC/C.CCCCC.C')
    if(herb){
      S(u-10,v+1,'CCClC/.l..C/.C..C/....l')
      S(u-8,v+6,'...l/..DDD/..CCD')
    }
  }else if(crone){
    S(cone-3,top-3,'w.......w/ww.....ww/.wwwwwww/..sssss')
  }else if(song){
    S(cone-2,top-4,maestro?'..yywy/yywywy/.wywg/..yg/.g/.g':'.rr...g/.rr..rg/..rrrg/..rr/..r')
  }
  if(song){
    const X=hx+q(14+5*a-2*w),Y=hy+q(5-5*w-4*a+3*b+2*h)
    const u=(hx+X)/2+2,v=(Y+hy)/2+2
    L(x+1,y-15,u,y-11,shade,4);L(u,y-11,u,v,silk,3)
    L(hx+4,hy+4,X,Y,'j',3);L(hx+3,hy+4,X,Y,'g',2)
    L(X-3,Y,X+1,Y,'y');S(X-3,Y-4,'.....y/....ygj/..gygjj/gygggjj/ygggojj/..ggojj/...gggj/.....g')
    S(u-1,v-2,'.qh.h/hxhxh/.xxx')
    const wrist=x-7-q(2*step+4*a),height=y-15-q(7*w+4*a-4*b)
    L(x-3,y-15,x-8,y-11,shade,4)
    if(maestro){
      L(x-8,y-11,wrist,height,silk,3)
      L(wrist,height,wrist-4+6*w,height-11-4*w,'w')
      S(wrist-2,height-2,'.hhh/qqh/xxh')
      S(x-10,y-18,'..yyg/.ggggg/jgjjjj/j.j.j')
    }else{
      L(x-8,y-11,u-3,v,fold,4);L(x-8,y-11,u-3,v,lit)
      S(u-5,v-2,'qqhh/.xhh/..xx')
    }
    return {x:X+3,y:Y}
  }
  const stick=x+q(14+7*a+2*w+snap),up=y-14+q(-13*w-2*a-2*h+3*b)
  const bristle=q(x-8-3*step-3*a+2*w),tail=min(-6,q(y-6-4*a-5*b))
  L(bristle,tail,stick,up,'M',3);L(bristle,tail,stick,up,'4')
  S(bristle-6,tail-2,'.....gg/...ajjy/.a4aj4M/aa4jMJ/44jMj/4.jjM/j.j')
  S(stick-3,up-5,n===1||herb?'...l/.llEl/lDwCCl/lCDCCCl/.CttCC/..ee':'...w/..wwc/.cwicc/cwibbic/.ibbbb/..ddc')
  const hand=q((stick+bristle)*.5+1),grip=q((up+tail)*.5)
  L(x-4,y-14,x-7,y-10,shade,3);L(x-7,y-10,hand,grip,silk,3)
  L(x-7,y-10,hand,grip,lit,2)
  S(hand-1,grip-1,'.hh/qqh/xhh')
  if(herb)S(x-9,y-14,'..DDD/.lCCCl/..eC')
  return {x:stick,y:up-3}
})

// The doppelgänger wears its other identity inside a glazed mask.
// Doubles have a second face on a separate drifting turn. The mimic
// becomes a different fighter at spawn, so keep this legible in the tray.
const masquerade=['df8v','dbic','dbcs','','ztev','dt8s','etcg']
lineages('doppelganger dop_mirror dop_double - dop_under dop_stand dop_body',
function masks(p,n,s,m){
  const {stamp:S,line:L,poly:P}=p,{wind:w,strike:a,step,returning:r,hurt:h}=m
  const [dark,suit,satin,jewel]=masquerade[n],ally=n>3
  const t=s.time||0,snap=flinch(s,m),x=q(3*a-2*w+step+2*snap),y=q(-abs(step)+w+h+r-m.breath)
  const float=q(2*sin(t*4)+4*h+4*w)
  function mask(u,v,half){
    p.oval(u-1,v-1,6,6,dark)
    P(suit,[u-7,v-1],[u-4,v-7],[u+2,v-7],[u-3,v+5])
    L(u-6,v-4,u-2,v-7,satin,2)
    if(half){
      L(u-6,v,u-3,v+1,jewel,2)
      S(u-1,v-7,'..ssss/.sswwws/sswwwwws/swwwwwww/swwwwwww/swwwkkkw/swwkkkws/swwwwwws/swsswws/swkswws/.swwss/.sss')
    }else{
      S(u-4,v-7,'...sssss/.sswwwwws/sswwwwwwws/swsswwwsss/swwwswssww/sdkkkswkkk/sswwwwswws/.swsswwssw/.fswwddws/..sswwwws/...fssws/....fss')
    }
    S(u-2,v+4,'.sss/.sf/..f')
  }
  for(const side of [-1,1]){
    const toe=q(side*(5*(1-(m.walk??s.walk??0))+step*6+2*a)),low=-4-q(3*(side>0?m.lift:m.other))
    L(x-1,y-10,toe-1,low,'k',4);L(x-1,y-10,toe-1,low,suit,2)
    S(toe-2,low,'.dd/.fffd/.dddfd/kkkkkk')
  }
  if(n===2||n===6){
    const px=x-10-float-2*a,py=y-16-q(3*sin(t*3))
    L(x-4,y-13,px-1,py,dark,4);mask(px,py,false)
  }
  const far=x+q(9+6*a-2*w+step),fy=y-10+q(2*step-6*w-5*a+2*r)
  L(x+3,y-15,far-1,fy,dark,4);L(x+3,y-15,far-1,fy,suit,2)
  claw(p,far,fy)
  P(dark,[x-6,y-18],[x+5,y-17],[x+2,y-10],[x+5,y-5],[x-1,y-8],[x-7,y-5],[x-4,y-10])
  P(suit,[x-6,y-18],[x+5,y-16],[x,y-8],[x-4,y-10])
  L(x-3,y-13,x-6,y-6,satin,2)
  S(x-1,y-13,ally?'.cyc/ccycc/.cyc/..g':'.vv/.vvv/vccv/.vv/..v')
  const near=x-8-q(3*w+3*step-6*a),ny=y-11+q(3*step-3*w-3*h)
  L(x-5,y-16,near,ny,suit,4);L(x-5,y-16,near,ny,satin)
  S(near-2,ny-1,'s.s.s/sssss/.sffs/.fff')
  const ux=x+q(2+3*a+3*snap),uy=y-21+q(2*r-3*h+sin(t*6))
  mask(ux,uy,n!==4)
  if(n===1){
    const cx=near-4+q(4*a)
    L(cx,ny-4,near,ny+2,'g',2)
    S(cx-5,ny-12,'...yyygg/..gywwcyg/.gywwwccig/.gwccwwcig/.gccwwicig/.gcwwicbig/.gwwicbbig/..giccbbg/...ggggg/....jjg')
    S(ux-5,uy-4,'.gg..g/gggggg/gccggg/gwccgg/gggggg')
  }
  if(n===2)S(ux-5,uy-10,'w........w/ww......ww/.sw....ws/.ss....ss')
  if(n===4)S(ux-7,uy-10,'..v/..pp..w/pvvppvc/.ppcvc/..ppp')
  if(n>=5){
    const X=x+5+q(a*7+2*w+2*step),Y=y-14+q(r*3-w*2-4*h)
    S(X-6,Y,'.....ssw/...sswwwss/.sswssssswss/swssdddddfsss/swsdfffffdfss/swsdfffffdfss/.ssdfsssfdss/.ssdfsssfdss/..ssdfsfdds/..sssdfdss/...sssdss/....ssss/.....ss')
    if(n===6)S(X-1,Y+2,'.yy/.yg/gyygg/.gg/.gj/.g')
    return {shield:{x:X,y:Y+6}}
  }
})

// Three beats to a cry. Pull both hands in for the breath, fan the
// hair apart, then let the sleeve and veil finish after the mouth shuts.
const keeners=['dzpv','Gnrv','nrgy','GnrV','dzpv','ebic','fbcs']
lineages('banshee bansh_shrieker bansh_knell bansh_queen bansh_omen bansh_grave bansh_pale',
function mourn(p,n,s,m){
  const {poly:P,line:L,stamp:S}=p,{step,wind:w,strike:a,hurt:h,returning:r}=m
  const t=s.time||0,[dark,shade,fold,lit]=keeners[n],pale=n===6,bell=n===2,queen=n===3
  const cry=max(a,.88*r),snap=flinch(s,m)
  const x=q(4*a-4*w+step+3*snap),y=q(2*sin(t*4)+3*h-4*w+2*r-(pale?1:0))
  const u=x+2+q(5*cry+snap*2),v=y-21-q(2*w+2*h+cry)
  // Overlapping tongues in a trailing shroud move on different beats.
  for(let i=0;i<4;i++){
    const tx=x-8+i*4+q(3*sin(t*5+1.4*i)-6*cry+2*step),ty=y-1+q(2*cos(t*4+i*1.2)-3*h-2*step)
    P(dark,[x-3,y-14],[tx-3,ty-4],[tx-2,ty],[tx+4,ty-4],[x+3,y-15])
    P(shade,[x,y-14],[tx-1,ty-4],[tx-2,ty-1],[tx+2,ty-6])
    L(x-1,y-14,tx-2,ty-3,fold)
  }
  for(let i=0;i<3;i++){
    const end=x-13+q(3*step-11*cry-2*i+3*sin(t*3+i)),rise=v-3+q(7*i+4*sin(t*5+i)-5*r-(n===1?6:0))
    ribbon(p,n===1?'z':shade,lit,u-3,v-2,x-9,v-4+3*i,end,rise,5)
  }
  P(dark,[x-6,y-17],[u-2,v+2],[x+4,y-17],[x+6,y-9],[x-7,y-7])
  P(shade,[x-6,y-15],[u,v],[x+3,y-12],[x-5,y-9])
  const reach=x+q(10+7*a-6*w-3*h),palm=y-14-q(6*cry+2*sin(t*3)-4*h)
  const other=x+q(-10-7*cry+3*w-2*step),hand=y-14+q(2*step+2*h-5*cry-2*w)
  for(const side of [-1,1]){
    const X=side<0?other:reach,Y=side<0?hand:palm,base=x+side*3
    P(dark,[base,y-17],[X,Y],[X-2,Y+9],[X-4,Y+6],[base,y-10])
    L(base,y-16,X,Y,shade,4);L(base,y-16,X,Y,fold,2)
    S(X-3,Y-5,'w...s.w/w..s.w/.wsww/.swwww/..fsf')
  }
  // Eyes in the long, pale death mask. The jaw drops past the collar.
  p.oval(u,v,7,6,shade)
  P(fold,[u-10,v+3],[u-7,v-5],[u,v-8],[u+7,v-3],[u-4,v-1],[u-6,v+5])
  L(u-7,v-4,u-2,v-7,lit,2)
  S(u-5,v-5,'...sswwww/...swwwwww/.sswwwwwwww/.swwwwwwwww/.swkkkswwkk/.swskkwwwwk/..sswwwwwww/...swwkkww/...fswwws/....fssw')
  if(cry>.15){
    S(u-1,v+2,'sskkkww/skkkkks/skkkkks')
    p.box(u,v+4,5,q(4*cry),'k')
    S(u-1,v+3+q(4*cry),'skknnks/.swwws/..sss')
  }
  if(bell){
    S(u-8,v-10,'......gggg/.....gyyygg/....gg...jg/....ggyyyggg/..gggywwyyggg/.yyggggygggggg/gyyyyyyyyyyyggg/jjjggggggggggjj')
    const X=reach+q(5*cry+sin(t*5)*2),Y=palm+2
    L(reach,palm,X,Y,'j',3)
    S(X-6,Y,'.....yyg/....ygjgg/...gyyyygg/..gwwyyggg/..gwygggog/..gyggggoj/.gygggggojg/gyyyyyyygggg/jjjjjgjjjjjj/.....gg')
  }
  if(queen||pale){
    S(u-8,v-11,pale?'w.......w.......w/ww.....wcw.....ww/.ww...wcwcw...ww/.wcw.wcwwwcw.wcw/.swcwwcccccwwcws/..swwwwwwwwwwws/..sccccwwwccccs':
      'y.......y.......y/gg.....gyg.....gg/.ygg..ggwgg..ggy/.ggggggywygggggg/..jjgggrrrgggjj/..ggggggrgggggg/....jjjjjjjjj')
    S(x-5,y-15,'g.........g/.gygg.ggyg/..ggggggg/....gyg/.....g')
  }
  if(n===4){
    S(u-5,v-2,'...bbccwccbb/..bbbbcccbbb/..bbckcbcbbc/..iccbccbbcc/..cccccccbcb')
    S(other-5,hand-11,'...vvv/..vwwwvv/.vcckccvv/.vccwccvv/..vwwwv/...vvv')
  }
  if(n===5||pale){
    const count=pale?3:1
    for(let j=0;j<count;j++){
      const X=x-15-j*3+q(3*sin(t*3+j)-(j===1?-36:10)*cry)
      const Y=y-6-j*11+q(2*cos(t*4+j)-4*r)
      S(X-3,Y-5,'..www/.wwwww/wwkkwkk/swckwwc/.swwkww/..cwww/..cc/..c')
    }
  }
})

// Linen follows the joints rather than sliding across a single body.
// The walking dead carry a stiff hip. Loose strips and one dragging
// leg turn a beat later as the shoulders reach or recoil.
lineages('mummy mummy_accursed mummy_scarab mummy_pharaoh mummy_embalmed mummy_heartless mummy_tomb',
function shroud(p,n,s,m){
  const {stamp:S,box:B,poly:P,line:L}=p,{step,wind:w,strike:a,hurt:h,returning:b}=m
  const king=n===3||n===6,tomb=n===6,wrapped=n===4,heart=n===5,scarab=n===2,curse=n===1
  const t=s.time||0,snap=flinch(s,m),limp=max(0,step),broad=wrapped?2:tomb?1:0
  const x=q(2*step-2*w+4*a+2*snap),y=q(-limp+2*w+2*h+a+b-m.breath-(king?1:0))
  const arch=x+q(1+2*w+2*a+2*snap),face=y-22+q(3*a-3*h-2*w)
  const dark=wrapped?'d':king?'j':'4',mid=wrapped?'8':'a',lit=wrapped?'s':'y'
  function wrap(x,y,u,v,width){
    const k=width>>1
    L(x-k,y-k,u-k,v-k,dark,width)
    L(x-k,y-k,u-k,v-k,mid,width-1)
    L(x-k,y-k,u-k,v-k,lit,k)
    const X=(x+u)*.5,Y=(y+v)*.5
    if(abs(y-v)>abs(x-u))L(X-k,Y+1,X+k-1,Y-1,dark)
    else L(X-1,Y-k,X+1,Y+k-1,dark)
  }
  if(tomb){
    // A hinged back slab, cut on a diagonal at each shoulder.
    const lid=x-13-q(2*w+5*a),top=y-30+q(w+h)
    P('j',[lid,top+3],[lid+6,top-1],[lid+14,top+5],[x+5,y-2],[x-9,y-2])
    P('e',[lid+2,top+4],[lid+7,top],[lid+12,top+5],[x+4,y-4],[x-8,y-4])
    L(lid,top+3,x-10,y-3,'g',2);L(lid,top+3,lid+6,top-2,'y',2)
    for(let i=0;i<5;i++)L(lid+2+i,top+5+i*4,lid+5+i,top+6+i*4,'t',2)
  }
  for(let side of [1,-1]){
    const X=q(side*(4*(1-(m.walk??s.walk??0))+5*step+3*a)+snap),ground=-3-q(side>0?m.lift*4:m.other)
    const knee=X+q(3*limp+2*w)
    wrap(x+side*2,y-8,knee,ground-4,5);wrap(knee,ground-4,X,ground,4)
    S(X-2,ground,wrapped?'.sss/ffssss/ddfffff':'.yyy/ajayyy/jjjjjjj')
  }
  if(!king&&!wrapped){
    for(let i=0;i<(heart?1:2);i++){
      const shift=sin(t*5+i),end=x-19-4*a+4*w+3*step
      const tip=y-18+i*7+7*shift+2*h
      ribbon(p,curse?'n':'j',curse?'r':'y',x-1,y-18+i*4,x-9-2*b,y-20+i*5+2*shift,end,tip,4)
    }
  }
  // Fingers turn down after the grab, never obscure the eyes.
  const fx=x+q((king||wrapped?12:14)+7*a-3*w+2*step),fy=y-13+q(2*sin(t*4)-3*w+3*b-5*a)
  wrap(x+4,y-15,fx-6,fy+1,4);wrap(fx-6,fy+1,fx,fy,4)
  S(fx-1,fy-2,wrapped?'ssssss/sfsfs/...f.f':'yyyyyy/ajaja/...j.j')
  P(dark,[x-7-broad,y-17],[arch,face-1],[x+7+broad,y-17],[x+4,y-8],[x-5,y-8])
  for(let i=0;i<4;i++){
    const u=x-6-broad+i*.8,v=y-18+i*3
    L(u,v,x+4+broad-i*.8,v+i%2*3-2,mid,3)
    L(u,v,x+4+broad-i*.8,v+i%2*3-2,lit)
  }
  const X=arch-7,Y=face-7
  if(king){
    P('j',[X+1,Y-1],[X+12,Y-1],[X+18,Y+15],[X-3,Y+15])
    for(let i=0;i<4;i++)for(const side of [-1,1]){
      const edge=X+6+(6+i*.55)*side
      L(edge,Y+2+i*3,edge+2*side,Y+3+i*3,'t',3)
      L(edge,Y+3+i*3,edge+2*side,Y+4+i*3,'g')
    }
  }
  S(X,Y,wrapped?
    '....sssss/..sswwwwwss/.fsssssswwww/.swwwsssssssf/swwwwwwssssss/ffssskkkkkkkks/ffsskkgykkgykk/ffssfkggkkggkk/.fsswwwwssssss/.ffsssssswwws/..fswwwwwsss/...ffsssss':
    '....ayyyyy/..ayywwwwwyy/.ayyyyyyyyyya/.yyyyaajjjjjj/yyyjjjaayyyyyy/jaaaakkkkkkkka/jjaakkgykkgykk/ajaaakggkkggkk/.jayywwyyyyyyy/.jjaaaaaayyyy/..jayyyyyyya/...jjaaaaaa')
  if(heart||h>.3)S(arch-2,face-1,'knrknnr/.rrkkrr')
  if(king){
    S(X-1,Y-3,'.....gyyyg/...gywwwyygg/..gygggggyygg/.gybbccgccbby/.ggggggrgggggg/gjjjjjgrgjjjjj')
    S(x-6,y-17,'gg........gg/gygg....ggyg/.gyyggggyyg/..jjggggjj/.....gg')
  }
  if(curse)S(X-1,Y-3,'....n/...ror/.rrrorrrr/nnrrrognrrr/rrrnrrnnnnnnrr/rnnnn')
  if(scarab)S(X+1,Y-4,'...y...y/..g.t.t.g/..tccgctt/.tgtcgtggt/..eggge/..e.t.e')
  if(wrapped)S(x-9,y-20,'...wwwww/.wsssssww/.ssffffff/ssffdddff/fddssssf/.ffffff')
  const grab=heart?0:a
  const joint=x-8+q(7*grab+2*step-2*w),jointY=y-11+q(2*b-2*w)
  const hand=x+q(-4+17*grab-3*step-6*heart),palm=y-8+q(2*step-5*w-2*a+b)
  wrap(x-5-broad,y-16,joint,jointY,6+broad)
  wrap(joint,jointY,hand,palm,5+broad)
  S(hand-1,palm-2,wrapped?'wwssw/ssfff/.ff.f':'yyyay/yaajj/.jj.j')
  if(heart){
    S(hand-5,palm-10,'..yyyyyy/..jggggj/...gggg/..gyyygg/.gyyyyggg/gygnrrgogg/ggnrooRnng/ggnrrrrngj/.ggnnnngj/..jggggj')
    L(hand-5,palm,hand+3,palm,'j',2)
  }
  if(scarab)for(let j=0;j<2;j++){
    const u=x-11-2*j+2*sin(t*9+2*j),v=y-19+4*j+2*cos(t*9+j)
    S(u,v,'..g./tciit/ciibc/..d')
  }
})

// Quiet stone on a solid sill. The gate slides on its own tracks,
// drawing out the first head and fingers before the rest of the body.
// The two sides of the plague crypt settle at unequal rates.
const granite=['df8s','dfsy','Mj4a','mjgy','dbic','eBCD','MNjg']
lineages('crypt crypt_ossuary crypt_catacomb crypt_mausoleum crypt_vault crypt_pit crypt_charnel',
function tombs(p,n,s,m){
  const {box:B,line:L,poly:P,stamp:S}=p,{wind:w,strike:a,hurt:h,returning:b}=m
  const vault=n===4,pit=n===5,grave=n===6,ossuary=n===1,gold=n===3
  const tower=n===2||grave||gold,t=s.time||0,snap=flinch(s,m)
  const [dark,mid,stone,sun]=granite[n],cold=vault||n===0
  const glow=pit||grave?'l':gold?'g':'c'
  const width=grave?24:gold?22:vault||pit?20:18,base=-4
  const x=q(snap*2+a-w),shake=q(2*h-3*w+a+2*b)
  const high=shake-(grave?38:gold?35:vault?31:pit?33:28)
  const cap=high+1
  // Rear face, pitched gable and rear towers.
  P(dark,[width-2,high+3],[width+5,high-3],[width+5,-7],[width-2,base])
  for(let i=0;i<4;i++)L(width,high+5+i*4,width+4,high+1+i*4,mid)
  B(-width,high,width*2,base-high,mid)
  for(let i=0;i<(-high-3)/4;i++)B(-width,high+3+i*4,width*2,1,dark)
  if(tower)for(const side of [-1,1]){
    const U=side*(width+4),roof=high+q(-6+2*side*h+2*b)
    B(U-5,roof+5,11,-roof-9,dark)
    B(U-4,roof+6,7,-roof-11,mid)
    B(U-3,roof+6,2,-roof-11,stone)
    B(U-4,roof+6,7,1,sun)
    S(U-3,roof+9,'..kk/.kkkk/.kcck/.kcck/.kcck/.kkkk')
    P(cold?'b':dark,[U-6,roof+5],[U,roof-5],[U+6,roof+5])
    P(gold?'c':mid,[U-5,roof+4],[U,roof-5],[U,roof+4])
    L(U-6,roof+5,U+5,roof+5,stone,2);L(U-5,roof+5,U+1,roof+5,sun)
    if(grave){
      const f=q(1.8*sin(t*7+side)+h)
      S(U-4,roof-11+f,'....r/..o.o/..ooo.r/.oogo.o/oggoyoog/oggyyggo/.ogyygo/..oggo')
      S(U-4,roof-6,'ggggggggg/.jgjjjgj/..jjjjj')
    }
    B(U-6,base-2,13,5,dark);B(U-6,base-3,12,2,stone);B(U-5,base-3,6,1,sun)
  }
  if(!vault&&!pit){
    const peak=high-(gold?16:12),roof=gold?'g':n===2?'b':grave?'n':mid
    P(dark,[x-width-1,high],[x,peak],[x+8,peak-1],[x+width+6,high-3],[x+width,high])
    P(roof,[x-width,high-1],[x,peak],[x+width,high])
    P(dark,[x-width+5,high],[x,peak+4],[x+width-6,high])
    L(x-width-1,high,x,peak,sun,2);L(x,peak,x+width,high,stone,2)
    L(x+1,peak,x+7,peak-1,sun)
    if(gold)S(x-4,peak-6,'....y/...gyg/..gywyg/..ggggg/.jgyyygj/ggggggggg')
    S(x-4,high-7,'.swwwwww/swwwwwwww/swkkwwkkw/swkkwwkkw/.fswkkww/..swwws/..w.w.w')
  }
  for(const side of [-1,1]){
    const u=x+side*(width-3),chute=cap+q(side*2*h+(side===1&&pit?4:0))
    if(vault||pit){
      const X=side<0?x-width-1:x
      B(X,chute-7,width+1,7,dark)
      B(X,chute-7,width,5,stone)
      B(X+1,chute-7,width-3,1,sun)
      if(pit){
        S(X,chute-10,'...DD.....D..D/.CDCCCD.DCBCCB/CBCCCDCCBBBCB/BBCCBBBBCB..B/B.CB.B..B...C/B..C.B......B/...C')
        B(X+2,chute-4,3,4,mid)
      }else{
        S(X+3,chute-9,'.sswwwsss/swccwwcccs/ccciiccici/iciiibibbb')
      }
    }
    // Cast shadow under the lintel, chips on the high corners.
    B(u-3,chute,7,base-chute,dark);B(u-2,chute,5,base-chute,stone)
    B(u+1,chute,2,base-chute,mid);B(u-2,chute,1,base-chute,sun)
    B(u-3,chute+3,7,2,dark)
    B(u-4,chute+1,9,2,stone);B(u-4,chute+1,6,1,sun)
    B(u-4,base-2,9,3,dark);B(u-4,base-3,7,2,stone)
    if(ossuary||grave){
      S(u-4,chute+6,'..sswws/.swwwwww/swwkkwkk/sswkkwkk/.sswwkww/..swsws')
      if(ossuary)S(u-4,chute+12,'w..w..w/w..w..w/s..s..s/s..s..s/sw.sw.sw')
    }
    if(pit)S(u-2,chute+5,'...l/.l.CC/.CBCD/CBBCB/BC..B/.B')
  }
  // The arch is set into the face and always leaves room for the steps.
  const W=gold||grave?13:vault||pit?11:9,Y=high+5
  for(let layer=0;layer<4;layer++){
    const R=W-layer,y0=Y+layer
    P([dark,stone,mid,'k'][layer],[x-R,base],[x-R,y0+5],[x-4,y0],[x+3,y0],[x+R,y0+5],[x+R,base])
  }
  L(x-W+1,Y+6,x-4,Y+1,sun)
  B(x-1,Y-1,3,4,sun);B(x-1,Y+2,3,1,stone)
  if(gold||ossuary){B(x-width,cap,width*2,2,stone);B(x-width,cap,width*2-3,1,sun)}
  const open=max(a,.82*b),rise=q((W+5)*open)
  if(vault){
    const split=q(6*open)
    for(const side of [-1,1]){
      const X=x+side*(3+split)
      B(X-2,Y+5,5,15,mid);B(X-2,Y+5,2,14,stone)
      L(X,Y+5,X-3*side,Y+3,stone,2)
    }
    B(x-13,Y+10,27,2,'j');B(x-13,Y+10,25,1,'g')
    S(x-5,Y+5-rise,'...ggggg/..gyyygyg/.gyj...gg/.gj....gg/gyyyyyyyyg/gyggkkgggj/gggkkkkggj/ggggkkgggj/jjggkkggj/.jjjjjjj')
  }else{
    for(let i=0;i<3;i++){
      const X=x+(i-1)*3,bar=Y+8+q(2*sin(4*t+i)-open*2+3*w)
      B(X,Y+3,1,bar-Y-2,mid)
    }
    if(open>.28){
      const rib=pit||grave?'B':'f'
      B(x-4,-6-rise,9,rise+2,rib);L(x-4,-4-rise,x-4,-4,glow)
      if(rise>6)S(x-3,-4-rise,pit||grave?'C..D..C/CCCDCCC/...D/CCCDCCC':'.ssssss/.w.sw.w/..ssss/..w.w.w')
      S(x-4,-8-rise-(gold||grave?2:0),pit||grave?'..CCCC/.CDDBCC/BBkkBkk/BADABkD/.ABBAAA/.kwwwkk/.AArrA':
        '...wwww/..wwwwww/.swkkwkk/.fwkkwkk/..fswkww/...swsw')
    }else if(sin(t*4)<.988){
      B(x-4,Y+11,3,2,glow);B(x+1,Y+11,3,2,glow)
      if(!pit&&!grave)B(x-3,Y+11,2,1,'w')
    }
  }
  B(-width-1,-4,width*2+3,4,dark);B(-width-1,-5,width*2+1,2,stone)
  B(-11,-4,22,3,mid);B(-11,-4,21,1,sun);B(-12,-2,24,1,stone)
  if(!vault)for(const side of [-1,1]){
    S(x+side*5-2,-8-q(5*open+sin(t*4+side)),pit||grave?'B.C.C/C.B.C/CCBCB/.BBB':'w.s.w/w.s.w/sssss/.fff')
  }
  if(pit||grave)S(-width+1,-9,'..D.c.D...l/.CD..CD.D.D/CBCDDCBDCCD/BBCCBBBCB')
})
})(window.FO.fine)
