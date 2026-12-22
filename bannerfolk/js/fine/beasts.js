// Animal and maths fighters. Native pixel coordinates face right with the feet at y = 0.
(function (FO) {
'use strict';
if (!window.FO.fine) return;
const {sin,cos,abs,max,min,sqrt,ceil,round:Q,PI}=Math;
const craft=FO.flags.craft;
const wildArt=craft&&FO.flags.redraw;
const painted=wildArt&&FO.flags.painted;
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));

// Eight drawings per stride. The contact frame lines up with fine.foot.
// The sole travels back at a steady rate until toe-off. The hock folds
// first, then the paw swings underneath and reaches past the wrist.
const trot=[
  [8,0,3,0],[4,0,1,-1],[0,0,0,0],[-4,0,-2,0],
  [-8,0,-3,1],[-7,3,-2,3],[-2,5,1,4],[6,3,3,2]
];
const bound=[
  [10,0,4,0],[4,0,2,-1],[-2,0,0,0],[-8,0,-2,1],
  [-10,3,-3,3],[-5,6,0,4],[2,7,2,5],[9,4,4,3]
];
const stalk=[
  [8,0,3,0],[5,0,2,-1],[2,0,0,0],[-2,0,-1,0],
  [-5,0,-2,1],[-8,1,-3,2],[-3,4,0,4],[5,3,3,2]
];
const beatIndex=s=>Q((s.stride||0)*4/PI)&7;
// Short pets and long-bodied reptiles keep their own hind foot delay.
FO.fine.pawStep=function(s,front,far,delay,w=s.walk||0){
  const lag=front?0:Q(delay*4/PI);
  const [dx,lift]=stalk[(beatIndex(s)+(far?4:0)+lag)&7];
  return [w*dx/8,w*lift/4]
};

// Each row gives the shift of the torso, back, and jaw, then the
// reach and lift of the leading hoof. Load behind the forefeet, drive,
// stop with both front feet set, scoop up and step back under the body.
const rush=[
  [0,0,0,0,0,0], [-1,1,-1,1,-1,0], [-2,2,-1,2,-3,1],
  [-3,2,-2,3,-3,3], [-1,1,0,3,1,4], [1,0,1,2,4,2],
  [4,0,2,1,6,0], [5,1,2,-2,6,0], [3,0,1,-6,6,0],
  [1,-1,0,-4,4,1], [-1,0,-1,-2,1,2], [0,0,0,-1,0,1]
];
const bob=[0,1,0,-1,0,1,0,-1],gallop=[0,1,1,0,-1,-2,-3,-2];
const pitch=[0,1,1,0,-1,-2,-2,-1];
FO.fine.hoofPose=function(s,mammoth=false){
  const cycle=beatIndex(s),drive=s.drive||0,fast=drive>.5&&!mammoth;
  const i=FO.fine.strokeFrame(s);
  const [push,drop,reach,scoop,step,lift]=rush[i];
  const hit=s.hit||0,recoil=s.recoil||0,back=s.backhit;
  const kick=(back?1:-1)*(hit-.55*recoil);
  // A blow from behind lifts the haunch instead of the muzzle.
  const w=(s.walk||0)*(1-max(hit*.7, i>=5&&i<=8 ? 1 : i ? .5 : 0));
  const x=push+Q(3*kick),y=drop+Q(w*(fast?gallop:bob)[cycle]+(back?-2:1)*hit+recoil);
  const headX=reach+Q(2*kick),headY=scoop+Q(w*pitch[cycle]+(back?1:-4)*hit+recoil);
  function foot(front,far){
    // The charging pair lands one beat apart, then both rear feet
    // drive. A mammoth always keeps a diagonal support on the floor.
    const n=(cycle+(front?0:4)+(far?(fast?1:4):0))&7;
    const [dx,up,bend,fold]=(fast?bound:trot)[n];
    const lead=front&&!!far===!!s.alt, catchStep=front!==!!back&&!far;
    const plant=front?(lead?step:step*.58):-max(0,push)*.62;
    const h=front?(lead?lift:0):(fast&&i===6?3:0);
    // Fold inwards instead of crossing the two feet under the belly.
    const stride=mammoth ? .76 : 1;
    const sweep=dx*(front?1:-1)<0 ? .55 : 1;
    // Toe offsets are relative to the resting stance, independent of
    // the shift of the torso. The wrist follows the body halfway.
    return [Q(w*dx*stride*sweep+plant+(catchStep?kick*3:0)),
      Q(w*up*stride+h+(catchStep?3*hit:0)),
      Q(w*bend*stride+(plant+x)*.5), Q(w*fold*stride+h*.6+(catchStep?hit:0))]
  }
  return {x,y,headX,headY,foot}
};

// A number in the native frame key, sampled from the trait's own clock.
// A positive cue is a secondary action. A negative one follows a leap.
// Capture both the charge and the jump on their real simulation ticks.
const pulses=new Map();
function onBeat(ids,read){for(const id of ids.split(' '))pulses.set(id,read)}
function release(remaining,duration=.43){
  return remaining>0?Q(8*ease(remaining/duration))/8:0
}
// Countdown fields reset to the trait's own interval. Ignore absent
// traits (a transformed fighter may retain an old timer) and retries.
function beat(s,name,remaining,duration){
  if(!(remaining>0))return 0;
  const options=s.def.traits?.find(t=>t.id===name)?.p;
  const period=options?.cd??options?.every;
  return period?release(remaining-period+duration,duration):0
}
onBeat('catbox',(_,ts)=>release(ts.wt));
onBeat('vacuum',(_,ts)=>release(ts.back,.22));
// Boids pass through a flock without firing a conventional attack.
const pecks=new WeakMap();
FO.on('hit',(_,n,src,o)=>{
  if(src?.def?.id==='boid'&&n>0&&o?.direct)pecks.set(src,FO.world.time)
});
onBeat('boid',(s,ts,t)=>release(pecks.get(s.unit)+.16-t,.16));
onBeat('bee_hive bee_queen',(s,ts)=>beat(s,'spawner',ts.sp,.39));
onBeat('lion lion_nemean',(s,ts)=>beat(s,'roar',ts.roar,.55));
onBeat('cub_manticore',(s,ts)=>beat(s,'kw-spines',ts.sp,.35));
onBeat('monkey_mandrill monkey_drill lizard_frill lizard_drake lizard_komodo',(s,ts)=>
  ts.fb>0?1:beat(s,'kw-scream',ts.sc,.42));
onBeat('gator gator_terror',(_,ts)=>ts.rollT>0?1:0);
onBeat('snake_anaconda snake_titan frog_devil frog_bull',(s,ts,t)=>
  beat(s,'kw-swallow',ts.sw-t,.56)||beat(s,'kw-aura',ts.austun,.46));
onBeat('tadpole_gasbag',(s,ts)=>beat(s,'kw-belch',ts.bl,.42));
onBeat('hog_thornback',(s,ts,t)=>beat(s,'kw-burst',ts.bu-t,.32));
onBeat('rhino_mammoth',(s,ts)=>beat(s,'kw-hurlfoe',ts.hf,.5));
FO.fine.beastCue=s=>{
  if(!s.active||!s.unit?.ts||FO.world.mode==='edit')return 0;
  const ts=s.unit.ts,t=FO.world.time,read=pulses.get(s.def.id);
  const cue=read?read(s,ts,t):0;
  if(cue)return cue;
  if(ts.lunged!=null)return -release(.31-(t-ts.lunged),.31);
  // Hop has 340 ms of flight in a 620 ms cycle. The world moves
  // the whole sprite vertically. Here only the limbs follow that arc.
  if(s.walk&&s.unit.z>0&&ts.h!=null)return -Q(10*min(1,(ts.h%.62)/.34))/10;
  return 0
};

// One coordinate system for the rigid stamps and the deforming parts of each pose.
function animal(ids,height,paint) {
  FO.fine.add(ids,height,(p,id,s)=>{
    const t=s.time||0,w=s.walk||0,a=s.swing||0,hit=s.hit||0,phase=s.stride||0;
    const step=sin(phase)*w,lift=cos(phase)*w;
    const arc=(l,m,r)=>ease((a-l)/(m-l))-ease((a-m)/(r-m));
    const wind=arc(0,.28,.45),strike=arc(.29,.45,.65),follow=arc(.46,.66,1);
    const S=(x,y,art)=>p.stamp(Q(x),Q(y),art);
    const B=(x,y,b,h,k)=>p.box(Q(x),Q(y),Q(b),Q(h),k);
    const L=(x,y,u,v,k,n=1)=>p.line(Q(x),Q(y),Q(u),Q(v),k,n);
    function O(x,y,rx,ry,k){
      x=Q(x);y=Q(y);rx=Q(rx);ry=Q(ry);
      for(let j=-ry;j<=ry;j++){
        const d=Q(rx*sqrt(1-(j/(ry+.28))**2));
        p.box(x-d,y+j,2*d+1,1,k);
      }
    }
    // Taper across the widest axis, allowing a zero-width tip.
    function T(x,y,u,v,r,k,end=r){
      const dx=u-x,dy=v-y,n=max(1,ceil(max(abs(dx),abs(dy))));
      for(let i=0;i<=n;i++){
        const f=i/n,b=Q(r+(end-r)*f);
        B(x+dx*f-b,y+dy*f-b,b*2+1,2*b+1,k);
      }
    }
    const recover=s.recoil||0,flinch=max(hit,recover*.68),snap=recover-hit;
    const jolt=s.backhit?recover:-hit,alt=!!s.alt;
    const beat=s.beastCue||0,cue=max(0,beat),leap=max(0,-beat);
    // One cycle per pair. Each family chooses how far the rear foot
    // trails the forefoot. The far paw plants as the near paw lifts.
    function gait(front,far,delay=2.35){
      if(FO.flags.frames)return FO.fine.pawStep(s,front,far,delay);
      const f=phase+(far?PI:0)+(front?0:delay);
      return [w*sin(f),w*max(0,cos(f))]
    }
    function limb(joints,...planes){
      FO.fine.sweep(p,FO.fine.ridge(joints),planes)
    }
    return paint({S,B,L,O,T,gait,limb,t,w,step,lift,hit,wind,strike,follow,a,arc,phase,
      recover,flinch,snap,jolt,alt,cue,leap},id,s);
  });
}

// The cell stays fixed. Only its neck darts out for the peck.
animal('conway',19,({S,L,gait,limb,t,hit,wind,strike,follow,snap,flinch})=>{
  const y=Q(-hit+sin(t*3)*.55);
  if(painted){
    for(const j of [-1,1]){
      const [pace,lift]=gait(true,j<0);
      const toe=Q(j*3+pace*3+2*strike),heel=-3-Q(3*lift+flinch);
      L(2*j,y-6,toe-1,heel,j<0?'u':'o');
      S(toe-1,heel,j<0?'u/.Ooo/.uuu':'o/oggg/.yggg');
    }
  }else S(-4,-5,'o.....o/o.....o/oo....oo/ggg...ggg');
  S(-10,y-14,'ss.s/.wwww..../..swwwwwwwwww/.sswwwwwwwwwww/..wwwwwwwwwwww/...wwwsswwwwww/...wwwwsswwwww/....swwwwwwww/.....sswwwww/.......sss');
  const u=Q(3+7*strike-2*wind+4*snap),v=Q(y-17+7*strike+follow-3*wind-2*flinch);
  if(flinch||strike)L(-5,y-9,-10-2*flinch,y-12-7*flinch-3*strike,'s',3);
  L(1,y-11,u,v+2,'w',4);
  if(craft){
    S(-10,y-15,'W..W/.sWWw/.swwww/..s8swwwwwww/..swWWWWWWW/...swwwwwww/....8swswsws/.....8sssss/......888');
    if(painted){
      limb([[1,y-9,3],[1+4*strike,y-12-2*wind,2],[u+1,v+3,2]],
        ['s',0,0,0],['w',-1,-1,1]);
      const tuck=Q(3*strike+4*flinch+wind);
      S(-8-tuck,y-13-tuck,'Ww/.Wwww/.sWwwww/..swWWWww/..sswwwww/...8sswws/.....88s');
      L(-4-tuck,y-11-tuck,1,y-9,'w',2);
    }else{
      S(-5,-3,'Ou....Ou/oggg..ogg');
      L(2,y-9,u-1,v+5,'s',2);
    }
    S(u-2,v-3,'..r.r.r/.Jrrrrrr/..rrrIII/..swwww/..wwWWWW/.swwwwWkw/.swwwwkkwgg/.sswwwwwogg/..sswrr/....rrI/.....I');
  }else S(u-1,v-2,'..rr.r/.rrrrrr/..rrrr/..wwww/.wwwwww/.wwwkkw/..wwwwgggg/..wwwwggg/...wwr/....rr');
});

// Upright ears fold back in flight and spring through on landing.
animal('fibrabbit',19,({S,L,T,limb,t,w,step,lift,wind,strike,follow,hit,leap,snap,flinch})=>{
  const reach=sin(PI*leap);
  const x=Q(3*strike-wind+2*snap),y=Q(-reach+wind+hit);
  const fold=Q(6*reach+3*strike-5*snap),tilt=Q(1.4*sin(t*4)+lift+5*flinch-4*follow);
  S(x-8,y-7,'.ww/www/sww/.ss');
  const heel=x-4-Q(2*step+6*reach);
  L(x-4,y-4,heel,min(-2,y-2),'s',2);
  S(heel-1,min(-2,y-2),'wwww/ssss');
  S(x-5,y-10,'...sss/.wwwwww/wwwwwwww/wwwwwwwww/wwwsswwww/wwswwwww/swswwww/.sssss');
  const u=x+3,v=y-10+Q(strike+follow);
  T(u-1,v,u-4-fold,v-8+fold*.6+tilt,1,'s');
  T(u+1,v,u+1-fold,v-8+fold*.5,1,'w');
  L(u+1,v-1,u+1-fold,v-6+fold*.5,'h');
  if(craft){
    S(x-9,y-8,'.Ww/Wwws/www8/.ss');
    S(x-5,y-10,'..WWWw/.Wwwwww/Wwwwwwww/wwwwswww/wwws8ww/swws8sw/.sss88');
    L(u,v-1,u+1-fold,v-7+fold*.5,'V');
    S(u-4,v-3,'..wwww/.wWWWWW/.wwwwwkw/wwwwwkkw/swwwVwwwV/.swwwwww/..sssss');
  }else S(u-3,v-2,'.wwwww/wwwwwww/wwwwkkw/swwwkkww/.wwwwwwh/..ssss');
  if(painted){
    const pad=min(-2,y-2-abs(lift)-3*reach);
    limb([[x-3,y-6,3],[x-5-step,y-5,3],[heel,min(-3,y-3),1]],
      ['8',0,0,0],['s',-1,-1,1],['w',-2,-2,2]);
    limb([[u-2,y-5,2],[u-1+reach,y-3,1],[u+step*2+3*strike+4*reach,pad,1]],
      ['s',0,0,0],['w',0,-1,1]);
    S(heel-1,min(-2,y-2),'wwwww/s88s');
  }else L(u-2,y-4,u+step*2+3*strike+4*reach,min(-2,y-2-abs(lift)-3*reach),'w',2);
});

// A little swallow. The primaries fold past the tail between upstrokes.
animal('boid',13,({S,T,L,limb,t,hit,wind,strike,cue,flinch,snap,w})=>{
  strike=max(cue,strike);
  const x=Q(3*strike-2*hit-wind),y=Q(-8+.9*sin(t*10)+strike);
  const down=sin(t*15-1.2),tip=Q(5*down*(1-strike)+3*flinch);
  if(painted){
    // The wrist leads the outer feathers. On the pass through level
    // the far wing still banks upward while the near wing folds.
    const fold=1-.8*strike,outer=sin(t*15-1.92);
    const elbow=y+Q(4*fold*down-2*w-3*flinch);
    const hx=x-6-Q(5*strike+2*w),hy=y+Q(7*fold*outer-3*wind+snap*2);
    limb([[x,y,2],[x+1,elbow-4,2],[x-3-4*strike,y-5+6*fold*down,0]],
      ['d',0,0,0],['b',0,-1,1]);
    S(x-11,y-3,'bb/.bbbd/...bdddbbbii/....dddddbbiiiic/...bbbbbbswwwww/.bbb....swwwww/b');
    S(x+2,y-4,'.iiccc/iibbkkb/ibbkWkggg/bbbkkbgo/.Jrro/.www');
    limb([[x,y,2],[x-3,elbow,2],[hx,hy,0]],['d',0,0,0],['i',-1,-1,1]);
    L(x-3,elbow+1,hx-2,hy+2,'b');
    L(x-3,elbow-2,hx-1,hy-1,'c');
    return
  }
  if(craft){
    const raised=Q(7*down*(1-strike)-2*w+2*flinch),blade=Q(-5-5*strike+3*down);
    T(x,y-1,x+2-7*strike,y+raised-3*flinch,2,'b',0);
    S(x-11,y-3,'bb/.bbbd/...bdddbbbii/....dddddbbiiiic/...bbbbbbswwwww/.bbb....swwwww/b');
    S(x+2,y-4,'.iiccc/iibbkkb/ibbkWkggg/bbbkkbgo/.Jrro/.www');
    T(x,y-1,x+blade,y+raised+3*snap,2,'d',0);
    T(x-1,y-2,x+blade,y+raised+3*snap-2,1,'i',0);
    T(x-3,y-1,x+blade-2,y+raised+3*snap+2,1,'b',0);
    return;
  }
  T(x,y,x-1-7*strike+2*w,y+tip-6*flinch-3*w*cos(t*15-1.2),2,'b',0);
  S(x-9,y-2,'bb...iii/.bbbiibbb/..bbbbbccccc/.bbbcccccwwww/bb...wwwwww');
  S(x+1,y-3,'.iiii/iiibkb/ibbbkggg/.bbbww/.owww');
  T(x-1,y,x-6-5*strike,y+tip+3*snap,2,'d',0);
  T(x-1,y-1,x-4-5*strike,y+tip+3*snap,1,'i',0);
});

// The gap opens just enough to catch the glint of two eyes.
animal('catbox',22,({S,B,L,t,hit,wind,strike,cue})=>{
  const x=Q(sin(t*43)*hit*2),peek=Q(max(max(0,sin(t*3))**8*3,cue*6)+strike+hit*2);
  B(x-11,-16,22,16,'j');B(x-10,-15,16,14,'a');
  B(x-10,-18-peek,20,4+peek,'k');
  if(peek>=2)S(x-5,-17,'ll...ll/ll...ll');
  S(x-6,-12,'..mmmm/.mm..mm/.mm..mm/....mm/...mm/...mm/...../...mm/...mm');
  B(x+7,-9,3,5,'m');L(x+8,-11,x+8,-7,'y');
  const y=Q(-21-peek*.5+wind);
  B(x-9,y,20,3,'y');
  B(x-12,y+2-peek,12,4,'a');B(x+1,y+2,11,4,'j');
  B(x-3,y+1-peek,4,5,'w');B(x+5,y+1,3,4,'a');
  if(craft){
    B(x-10,-15,16,2,'j');B(x-10,-12,1,10,'y');
    B(x+6,-13,5,12,'N');B(x+7,-12,4,10,'j');
    S(x+7,-9,'.m/mmm/.m/.m/mmmm');
    S(x-2,-4,'......yy/.....ayy/aaajjjjj');
    S(x-12,y+2-peek,'yyyyyyyyyyy/aaaaaaaaaaa/aaajaaaaaaa/jjjNjjjjjjj');
    S(x-3,y+1-peek,'wwww/WWWw/wwww/wwww/w.w');
    S(x+1,y+2,'aaaaaaaaaaa/jjjjaaaajjj/jjjjayaaajj/NNNNjjjjNNN');
    if(peek>=2)S(x-6,-17,'wll..wll/.l....l');
    if(painted){
      // Project the lid shadow onto the side as the cat nudges it up.
      B(x+6,-15,5,max(1,4-peek),'M');
      B(x-10,-15,16,max(1,3-peek),'N');
      L(x+6,-3,x+10,-4,'N');
      if(peek>=2)S(x-8,-16,'.dd/ddd/wwww/.ss');
    }
  }
  if(cue>.25){
    L(x+7,-15,x+6,y+4,'d',2);
    S(x+4,-17,'ddd/ddd/www/wwww');
  }
});

// Painted concentric shell plates slide over the feet on each half-step.
animal('zeno',24,({S,B,O,T,limb,gait,t,step,lift,wind,strike,hit,flinch,recover})=>{
  const x=Q(2*strike-2*hit),y=Q(-abs(lift)+2*flinch);
  for(const j of [-1,1]){
    if(painted){
      for(let far=1;far>=0;far--){
        const [pace,raise]=gait(j>0,far,1.86);
        const pivot=x-2+j*(far?5:9),toe=pivot+3*pace-j*6*flinch;
        const sole=Q(-3-2*raise-6*flinch-far);
        limb([[pivot,y-8,3],[toe-j,y-5-raise,2],[toe,sole,2]],
          [far?'A':'B',0,0,0],[far?'B':'C',-1,-1,1]);
        S(toe-2,sole,far?'BBBB/BBBBB/.CACAC':'CCCD/CCCCC/.yCyCy');
      }
      continue
    }
    const a=x-2+j*9,b=a+2*j*step-5*j*flinch,foot=-3-2*max(0,j*lift)-5*flinch;
    T(a,y-7,b,foot,2,'B');
    S(b-2,foot,'CCCC/CCCCC/.yCyCy');
  }
  const u=x+Q(10+7*strike-4*wind-10*flinch),v=y-13+Q(sin(t*2)-strike*2+2*recover);
  if(painted)limb([[x+5,y-9,4],[u-4,v+1,3],[u,v,3]],['B',0,0,0],['C',0,-1,1],['D',0,-2,2]);
  else T(x+6,y-9,u,v,3,'C');
  S(u-3,v-4,'..DDDDD/.DllDDDD/DDDDwwkDD/DDDDwkkDD/DDDDDDDDD/CDDDDDkkk/.Cyyyyyy/..CCyyy');
  if(craft){
    S(u-3,v-5,'..EEEEE/.EDDDDDD/DDDDWWkDD/DDDDwkkDD/DDDCDDDDDk/CDDDDDDkk/.CFyyyyyy/..CCyyy');
    S(x-15,y-23,
      '.........BBBBBBBB/......BBBDEEEEDDDCB/....BBDEEFFEEBDDDDCB/...BDEBDEEEEDBCCDDDCB/'+
      '..BDBCCBBBBBBBCCBBBCCB/..BDCCDDEEEEDDBBCDDCCB/.BDCBDEEFFEDDDCBDDDDDCB/.BCBBDDEEEDDDDDBDEEDDCCB/'+
      '.BCBBDDDDDDDDDDBDEDDDDCB/BCBBBCCDDDDDDDDBCCDDDCCB/BBCCBCCCCCCCCCBBCDDDDCCBB/BCDDCBBBBBBBBBCCCBBBCCBCB/'+
      'BDCDEDDDDCBEDDCCCBBCCCBCBB/BBCCDDDDDCBDDDDDDBBBCCCBBB/BBBBBBBBBBBBBBBBBBBBBBBBBB/'+
      '.yaaaaSSSSSyyyyyyyyyaaaaa/.ByyyyyyyyyyyyyyyyyyyyyyB/...BBBBCCCCCCCCCCCCBBB/.....BBBBBBBBBBBBBBB');
    return;
  }
  O(x-2,y-11,12,9,'B');
  S(x-12,y-23,
    '......BBBBBBBB/....BBCCCCCCCCBB/..BBCCCDDDDDDCCCB/.BCCCDDDDDDDDDCCCB/'+
    '.BCCCDCCCCCDDDDDCCB/BCCCDCCCCCBCDDDDDCCB/BCCCBCCCCCBCDDDDDCCB/BCDBBCCCCBCBDDDDDCCB/BDBCCBBBBCBBCDDDCCCB');
  B(x-15,y-10,26,3,'B');B(x-14,y-9,24,2,'D');B(x-12,y-7,20,1,'y');
});

// Robot vacuum. Two visible tufts of the three-arm sweeper, one third
// turn per cycle. The far one emerges from behind the spring bumper.
const sweepTips=[
  [9,0,-4,-3],[9,1,-2,-4],[8,2,0,-4],[6,3,2,-4],
  [4,4,4,-4],[2,4,6,-3],[0,4,8,-2],[-2,4,9,-1]
];
const ramTravel=[0,0,-1,-1,1,3,4,0,-1,1,2,1];
animal('vacuum',23,({S,B,O,L,t,w,hit,recover,strike,wind,cue,jolt},_,s)=>{
  const moving=FO.flags.frames&&(w||hit||recover||s.swing||cue);
  const i=moving?FO.fine.strokeFrame(s):0;
  const impact=moving?max(hit,cue):0;
  const x=Q(3*strike-wind+jolt*2-3*cue+(moving?recover:0)),y=Q(-hit*2);
  if(moving){
    const phase=(beatIndex(s)+i+Q(5*recover-4*impact))&7;
    const tips=sweepTips[phase],u=x+13-Q(impact*3),v=y-4;
    for(let j=0;j<4;j+=2){
      const ex=u+tips[j],ey=v+tips[j+1];
      L(u,v-1,ex,ey-1,'f',2);
      L(ex-2,ey-1,ex+1,ey,'s');
      B(ex,ey-1,2,1,'w');
    }
  }else for(let i=0;i<3;i++){
    const f=t*16+i*PI*2/3-7*cue;
    L(x+11,y-5,x+11+cos(f)*7,y-5+sin(f)*3,'s',2);
  }
  O(x,y-6,15,5,'d');O(x,y-9,15,6,'f');O(x,y-11,15,6,'s');
  O(x,y-12,13,5,'w');O(x-3,y-13,7,3,'s');
  O(x-3,y-15,5,2,'d');O(x-3,y-16,4,2,'f');
  B(x-6,y-16,5,1,'c');
  S(x+6,y-12,'.ddddd/ddccdd/.ddddd');
  B(x-7,y-5,18,3,'k');B(x+3-7*cue,y-4,6,1,strike>.3||cue?'r':'c');
  if(craft){
    S(x-9,y-15,'WWWWW/.8fff/..88ff');
    S(x-8,y-18,'...iiccc/.ibbbbbbb/ibbbcccbba/.AAbbbbAA/..AAAAA');
    S(x+6,y-13,'.88888/dddddd/ddccdd/.sssss');
    S(x-14,y-8,'sf/8ss8/f88ss88888/.ff88888/..dfff');
    S(x+9,y-8,'...ss/.ss88/888ff/.kdd/.kd');
    B(x-6,y-3,16,1,'A');B(x-8,y-2,16,1,'k');
    B(x-4-Q(2*sin(6*t)),y-4,2,1,'f');
    if(painted){
      // Highlight travels with the rotating turret. Keep the seat fixed.
      const turn=t*7-2*cue;
      B(x-4+3*cos(turn),y-16+sin(turn),2,1,'W');
      S(x-13,y-10,'wwW/.swwW/..s88');
      L(x-2,y-6,x+9,y-6,'8');
    }
    if(!moving&&(cue||strike>.2))S(x+13-2*cue,y-10,'.f/8ff/8rr/8rI/ff/dd');
  }else if(!moving&&cue)B(x+13-2*cue,y-10,3,6,'d');
  if(moving){
    // The nose stops first, then releases as the chassis reverses.
    const travel=max(-2,min(4,ramTravel[i]+Q(2*recover-2*impact)));
    const u=x+14+travel,v=y-11-Q(impact);
    if(travel>0){
      B(x+14,v+2,travel+1,4,'d');
      B(x+14,v+2,travel+1,1,'s');
    }
    S(u,v,'8s./s88/ff8/ddf/ddf/kdd/.k.');
    B(u+1,v+3,2,2,impact||strike>.2?'r':'c');
  }
  return {seat:{x,y:y-16}};
});

// Ryan's trading bots. A screen on wheels, the day's chart under its eyes and
// a light on a sprung aerial. A rogue one runs the same chart downhill in red.
animal('tradebot tradebot_bad',17,({S,B,O,L,t,w,hit,strike,wind,phase,flinch},id)=>{
  const bad=id==='tradebot_bad',ink=bad?'6':'l',x=Q(3*strike-2*wind-2*hit),y=Q(-abs(sin(phase*2))*w-hit);
  for(const j of [-5,4]){
    O(x+j,-3,2,2,'k');B(x+j+Q(cos(phase*2+j)),-3+Q(sin(phase*2+j)),1,1,'s');
  }
  // The aerial whips back and forth as the wheels jolt it.
  const tip=x-Q(2*strike-2*wind-hit)+Q(2.4*w*sin(phase))+(bad?Q(sin(t*30)):0);
  L(x,y-14,tip,y-17,'d');B(tip-1,y-19,3,2,ink);
  S(x-7,y-14,'.sssssssssssss/WsssssssssssssK/W8kkkkkkkkkkk8d/s8kkkkkkkkkkk8d/s8kkkkkkkkkkk8d/s8kkkkkkkkkkk8d/s8kkkkkkkkkkk8d/s8kkkkkkkkkkk8d/888888888888ddd/.ddddddddddddd');
  if(bad){S(x-3,y-12,'6....6/.W..W');S(x-4,y-9,'66....../..66.6../....6.66')}
  else{S(x-2,y-12,t>0&&t%3.1<.12?'......':'W..W');S(x-4,y-10,'......ll/...ll.l./lll..l..')}
  if(strike>.4)S(x+9,y-9,bad?'6/.6/6':'l/.l/l');
});

// Beetle carapace, with the forelegs lifted high between steps.
animal('scarab',11,({S,L,t,step,lift,strike,wind,hit,snap})=>{
  const x=Q(2*strike-hit-wind),y=Q(-abs(step)-hit);
  for(let i=-1;i<=1;i++){
    const push=i===0?-1:1;
    if(painted){
      const bend=x+i*6+Q(step*push),joint=y-4-Q(max(0,lift*push)*2);
      L(x+i*4,y-6,bend,joint,'B',2);
      L(bend,joint,x+i*6+3*step*push,-1-max(0,push*lift)*2,'g');
    }else L(x+i*4,y-5,x+i*5+3*step*push,-1-max(0,push*lift)*2,'g')
  }
  S(x-6,y-10,'....cccc/..cctttttc/.cttttgttte/cttccettttee/tccctettteeeg/tcctteetteegg/.ttteeeeeeek/.eeeeeeeee/..AAAAAAA');
  if(craft){
    S(x-7,y-11,'....cccc/..ccWWcct/.cctttteeg/ctttcceetgge/ttcccteettgg/tcccteettttgg/.ttteettttee/.teeAeeeeee/..AAggAAAA');
    S(x+3+2*strike+snap,y-9-2*wind,'....y..y/..gg..g/.eggggg/.AggAgt/gAcwAA/ggAAAg/.AAgg');
  }else S(x+3+2*strike+snap,y-8-2*wind,'..g.g/.g.g/.AggA/AAAgA/.AAA');
});


// Honeybees. Wing pairs scissor outward while the abdomen dips into the sting.
function bee({S,B,O,L,T,t,w,hit,wind,strike,follow,cue,snap,flinch},id){
  const killer=id==='bee_killer',queen=id==='bee_queen';
  const x=Q(4*strike-2*wind+3*snap),y=Q((queen?-12:-8)+sin(t*8)-3*wind+strike-3*follow+2*hit);
  const wing=sin(t*25+.8);
  for(let j=0;j<2;j++){
    const u=x-(j?1:5)-(queen?5:2)-Q((strike+w)*3+snap*4);
    const v=y-5-Q(wing*(j?-2:2)+wind*3-strike*3+(j?4:-2)*flinch);
    T(x-1,y-1,u,v,1,killer?'f':'c',queen?3:1);
    L(x-1,y-2,u,v,killer?'s':'w',queen?2:1);
  }
  const jab=Q(4*strike-2*wind),pivot=Q(3*strike-2*wind+2*flinch+3*cue);
  if(strike>.18&&!killer){
    T(x-3,y+2,x+6*strike,y+6,2,'k',1);
    L(x+6*strike,y+6,x+10*strike,y+5,'y');
  }
  if(queen){
    S(x-14+jab,y-5+pivot,
      '....oggoogggo/..oggooggooggg/.ogggoogggooogg/okkkggkkggookkg/okkggkkkgggkkggg/kkkookkkoggkkkoo/'+
      '.kkoookkooookkoo/..kkoookkoooookk/....ooooooookk/......kkk');
    S(x-1,y-3,'..wwwwww/.wwwwwwww/wwwwwwwww/sswwwwwww/.ssswwww/..ssss/..ss');
    S(x+2,y-8,'...ggooo/.gggggggo/gggggggggg/gggkkkkkkg/ogggwwkkgg/ooggggggoo/.ooogkkko/..oooooo');
    S(x+1+snap*2,y-14-cue*3-flinch*2,'g...y...g/gg.gyg.gg/ggggggggg/.yyygyyy/.gggrggg');
  }else if(killer){
    T(x-3,y+1,x+3+6*strike,y+4+strike,2,'d',0);
    S(x-9+jab,y-4+pivot,'..ooookkk/.ogggkkkkk/ogggkkkoook/gggkkkoooo/ggkkkoookk/.kkkoookk/..kkookk');
    S(x,y-5,'k.....k/.kkkkkk/okrrrkk/ookkkko/oooowko/.ooookk/.kk.kk');
    S(x+3+6*strike,y+3,'.l/ll');
  }else{
    S(x-8+jab,y-3+pivot,'..kggkkgg/..kggkkggg/kkkggkkggg/.kkggkkgg/.kkoookoo/..okkkoo');
    S(x,y-5,'.k..k/..kk/gggggg/gggwwkg/gggkkkg/ogggggg/.ooooo');
    B(x+4*strike-3,y+3,1,2,'k');
  }
}
function workerBee(r,id){
  const {S,B,T,L,t,w,hit,wind,strike,follow,cue,snap,flinch}=r;
  const queen=id==='bee_queen',killer=id==='bee_killer';
  const x=Q(5*strike-2*wind+3*snap),y=Q((queen?-13:-9)+sin(8*t)-4*wind+2*strike-2*follow+hit);
  const pivot=Q(3*strike+3*flinch+(queen?3*cue:0)),jab=Q(8*strike-2*wind);
  for(const j of [1,-1]){
    const reach=sin(24*t+j*.7);
    wing(r,x-2,y-1,x-4+5*j-(queen?3:0)-4*w+reach*2-7*strike,
      y-(queen?10:8)+3*reach-3*wind+4*strike-3*j*flinch,killer?'s':'c',killer?'d':'t');
  }
  const rump=x-(queen?15:10)+jab,b=y+pivot;
  if(strike>.1||killer){
    T(rump+3,b+2,x+7*strike,y+5,2,'d',1);
    L(x+7*strike,y+5,x+12*strike+1,y+4,killer?'l':'k',2);
  }
  if(queen){
    S(rump,b-4,'.....gggggggg/..gggkkkyyykkgg/.gggkkgyyykkkggg/ogggkkggggkkgggg/ogggkkggggkkgggo/kkggkkogggkkgggo/.kooookoookkooo/..kkoooKooKKoo/....kkoookkoo/......kkkkk');
    S(x-4,y-4,'.yywy.....ww/wwwwwwwwwwwww/swwwwwwwwwwww/.sswwwsswwws/..sswwwswws/....sssss/.....ss');
  }else{
    S(rump,b-4,killer?'....JJJGG/..JIIGGGrGG/.JIIIkkkIIk/JJIIkkkIIIk/IIIkkkIIkkk/IIkkkIIkkk/.kkkIIkkk/..kkkkkk':'....gggkkg/..ggkyykkgg/.gyykggkkggg/gggkkggkkggo/oggkkggkkggo/.ookkoookoo/..kkkkooko/....kkk');
    if(strike<.32)L(rump+1,b+1,rump-2,b+2,'k');
    S(x-3,y+2,'..o..o/.kk..kk/kk....kk');
  }
  const h=x+Q((queen?4:2)+2*wind+2*snap),z=y-(queen?9:7)+Q(2*flinch-2*cue);
  if(queen){
    S(h-4,z,'..ggggggg/.gyyygggggg/gyyggggggggo/gggggggggggo/ggggggkkkkko/oggggggwwko/ogggggggkko/.oogggggggo/..ooookkko/...uooooo');
    S(h-4+snap,z-7-cue*2,'g....y....g/yg..gyg..gy/gggggyggggg/.goyyygyog/.ggggggggg/.yyggrgggy/.gggrwrggg/..ooooooo');
  }else{
    T(h,z+3,h-4-w*4,z-2+2*hit,0,'k');
    T(h+2,z+2,h+3,z-2+3*hit,0,'k');
    S(h-3,z,killer?'..ddd/.dfddddd/Jddkkkkk/Iddrrrkk/IIdyrkkk/.Iodkkkk/.IooIo/.kk.kk':'..gggg/.gyyggg/gggggggg/gggkkkgg/oggwkkgg/.ogkkkgo/.oggggoo/..ooouu');
    if(hit>.4)B(h,z+4,3,1,killer?'I':'g');
  }
}
// Short waist, jointed feet and a long banded abdomen. Fold the forelegs
// against the head before the abdomen curls underneath to sting.
function hornet(r){
  const {S,O,T,L,t,w,step,wind,strike,follow,flinch,snap,alt}=r;
  const x=Q(4*strike-3*wind+3*snap+step),y=-12+Q(sin(t*8)-4*wind-2*follow-flinch-2*strike);
  for(const j of [1,-1]){
    const lift=sin(t*23+j*.7),tip=x-9+j*7+Q(3*lift-4*w-3*strike);
    const top=y-12-Q(lift*5+j+wind-4*strike);
    if(painted){
      r.limb([[x-2,y-1,1],[(x+tip)/2,(y+top)/2-2*lift,2],[tip,top,1]],
        ['d',0,0,0],[j<0?'s':'f',0,-1,1]);
    }else{
      T(x-2,y-1,tip,top,2,'d',1);
      L(x-2,y-2,tip,top-1,'s',2);
    }
    S(tip-2,top-2,'..ww/.wws/ssf');
    if(j<0){
      T(x-4,y-2,tip-2,top+6,1,'d',1);
      L(x-4,y-2,tip-2,top+5,'f');
    }
  }
  const u=x-11+Q(12*strike-2*wind+3*follow),v=y+2+Q(4*strike-3*wind+2*flinch);
  T(x-3,y,u+2,v,1,'d');
  if(strike>.42||follow>.54){
    S(u-6,v-4,'..JkkII/.JIIkkII/JIIkkkIIk/IIkkkIIkkk/.kkkIIkkkII/..kIIkkkIIIk/....kkkIIkkk/.......kkk');
    L(u+5,v+2,u+12,v+(alt?-2:1),'l',2);
  }else{
    S(u-5,v-5,'......JJJ/....JJIIIk/..JJkkIIkkk/.JIkkkIkkII/IIkkkIIkkIIn/IkkkIIkkkII/kkkIIkkkII/.kIIkkkI/..kkkk');
    L(u-4,v+2,u-8,v+3+step,'l');
  }
  O(x-1,y-1,5,4,'d');
  S(x-5,y-5,'..JJII/.JIIIGG/IIIIGGGG/nnGGGGG');
  for(const j of [-1,1]){
    const h=x+j*4-2*w;
    L(x,y,h,y+3-3*wind,'d',2);
    L(h,y+3-3*wind,h-2+4*strike,y+6-4*strike,'k');
  }
  const h=x+Q(3+2*wind+2*snap),z=y-7+Q(2*flinch+2*strike);
  L(h,z+1,h-3,z-3+step,'d');L(h+2,z+1,h+5,z-3+flinch,'k');
  S(h-3,z,'..fff/.ffdddff/Jddkkkkk/Iddrrrkk/IIdyrkkk/.Iodkkkk/.IooIo/.kk.kk');
  if(flinch>.4)L(h,z+4,h+3,z+4,'d');
}
animal('bee',craft?20:14,craft?workerBee:bee);
animal('bee_killer',wildArt?22:craft?20:15,wildArt?hornet:craft?workerBee:bee);
animal('bee_queen',craft?29:25,craft?workerBee:bee);

// The gym bee curls a dumbbell. The heavyweights throw a full right hook.
function bruiser({S,T,O,B,L,t,step,wind,strike,hit,follow,alt,snap,flinch},id){
  const big=id==='chadbee_hemoth',gym=id==='bee_gym';
  const x=Q(-2*wind+3*strike-3*hit),y=Q((gym?-11:-14)+sin(t*7)-wind+hit);
  for(const j of [-1,1]){
    T(x+j*3,y+1,x+j*8,y-4+sin(t*22)*3,1,'c',2);
    L(x+j*4,y,x+j*9,y-5+sin(t*22)*3,'w');
  }
  S(x-4,y,'ggggggggg/ggggggggg/kkkkkkkkk/kkooooook/..oggggo/..kkkkkk/...oooo/....k');
  if(!gym){
    for(const j of [-1,1]){
      const reach=j>0?strike*(alt?5:9)-3*wind:3*strike;
      const u=x+j*(big?12:8)+reach+3*snap,v=y-2-(big?4:0)-3*wind+3*follow
        -(j>0&&alt?6*strike:0)-7*flinch;
      T(x+4*j,y,u,y+2,3,'o');
      O(u,y+1,big?4:3,big?4:3,'g');
      T(u,y+1,u+j,v,2,'g');
      S(u-2+j,v-2,'.yyy/ggggg/ggggg/ggggo/.ooo');
    }
    O(x,y,big?9:7,4,'o');
    O(x-3,y,3,2,'g');O(x+4,y,3,2,'g');
    S(x-5,y-11,'k.......k/.k.....k/..ggggggg/.ggggggggg/ggggggggggg/ggggggggggg/ggggggggggg/.ooggggggoo/..oggkkkgo/..ooggggoo/...oooooo');
    S(x-5,y-(big?5:7),'kkkkkkkkkkk/.kcikkkcik/.kkkk.kkkk');
    if(big)S(x-2,y-7,'kk...kk');
  }else{
    S(x-4,y-8,'.k....k/..gggg./.ggggggg/rrrrrrrrr/ggggggggg/ggggkkkkg/ogggwwkkg/.ogggggg/.ooggggo');
    const u=x+6+6*strike-3*wind+3*snap,v=y+3-11*wind-3*strike-2*step-6*flinch;
    L(x+2,y+2,u,v,'g',2);
    S(u-3,v-3,'dd...dd/ffsssff/ffdddff/dd...dd');
  }
}
// A pair of veined wings stays visible above the guard, even at full
// extension. Fold the rear wing first and trail the tip behind the root.
function wing({T,L,S,limb},x,y,u,v,light,shade){
  const elbow=Q((x+u)*.5-1),bend=Q((y+v)*.5-1);
  if(painted){
    // Foreshorten the membrane when it turns edge-on over the thorax.
    const width=abs(u-x)<5?2:3;
    limb([[x,y,1],[elbow,bend,width],[u,v,width-1]],
      [shade,0,0,0],[light,-1,-1,1]);
    L(elbow,bend,u,v,shade);
    S(u-2,v-2,'.ww/ww/w');
    return
  }
  T(x,y,elbow,bend,1,shade,3);
  T(elbow,bend,u,v,3,shade,2);
  L(x,y-1,elbow-1,bend-2,light);
  T(elbow-1,bend-2,u,v-1,1,light,1);
  L(elbow,bend,u+1,v,light);
  S(u-2,v-2,'.ww/ww/w');
}

function brawlerBee(r,id){
  const {S,T,O,B,L,t,w,step,wind,strike,hit,follow,alt,snap,flinch}=r;
  const big=id==='chadbee_hemoth',gym=id==='bee_gym';
  const x=Q(5*strike-3*wind+3*snap),y=Q(-16-(big?2:0)+1.3*sin(7*t)+2*wind+hit-2*follow);
  const tuck=Q(5*wind+4*flinch),sway=Q(2*sin(8*t)-5*strike+4*follow+3*snap);
  for(const side of [1,-1]){
    const wingbeat=sin(21*t+side*.42);
    const u=x+side*(12+2*wingbeat)-3-w*3-6*strike;
    wing(r,x+4*side,y-3,u,y-14+4*wingbeat-tuck+3*strike,'c','t');
  }
  // Segmented drooping abdomen. The sting trails separately behind the hips.
  const hip=x-3+sway,stinger=y+12-2*flinch;
  T(x,y+2,hip,stinger-3,5,'d',3);
  S(hip-5,stinger-5,'gggggggggg/oggggggggo/.oooooooo/.kkkkkkkk/..dkkkkk/....kkk/....kk/....k');
  S(x-8,y-1,'.ddddddddddddd/dddkkkkkkkkkkk/ddgggggggggggo/dggyyyyggggggo/ogggggggggggoo/.ooooooooooooo/..ddddddddddd/..kkkkkkkkkk');
  function arm(near){
    const j=near?-1:1,lead=near===alt;
    const shoulder=x+j*(big?8:6),guard=lead?strike:0;
    // The elbows swing wide, the lead fist clears the cheek and the
    // far hand stays back. The gym bee curls the free weight to launch.
    const elbow=Q(shoulder+j*(big?7:5)+(near?22:5)*guard-3*wind+j*3*flinch);
    const joint=Q(y+5+(near?1:0)*step-3*flinch-(near?6:7)*guard+follow);
    const u=Q(shoulder+j*(big?11:8)+(near?37:11)*guard-j*3*wind+2*step+4*snap);
    const v=Q(y+(gym&&!near?4-11*wind+step*2:-3+j*2-tuck)-guard*(gym?6:4)-3*flinch+3*follow);
    const width=gym?2:big?4:3;
    if(painted){
      r.limb([[shoulder,y-3,width],[elbow,joint,width-1],[u,v,width]],
        ['u',0,0,0],[near?'g':'o',-1,-1,1],[near?'y':'g',-2,-1,2]);
    }else T(shoulder,y-3,elbow,joint,width,'u',width-1);
    O(shoulder,y-2,width+1,width,big?'o':'g');
    O(shoulder-1,y-3,width,width-1,'g');
    S(shoulder-3,y-5,'..yy/.yy/yy');
    if(!painted){
      T(elbow,joint,u,v,width-1,'u',width);
      T(elbow-1,joint-1,u-1,v-1,width-2,'g',width-1);
    }
    if(gym){
      S(u-3,v-3,'..oo/.ygggo/yggggoo/gggoogo/ogggogo/.uoooo/..uuu');
      if(!near)S(u-7,v-3,'.fsf.......fsf/ffsf......ffsf/fffddddddddfff/ffdswwwwwwsffd/dddd......dddd/ddd.......ddd');
    }else{
      S(u-6,v-5,'..KKKKKKK/.KggyggyggK/KggyggyggyKK/KguugguuggKK/KooooooggoKK/.KooooKuuKk/..KKKKKKKK');
      S(u-5,v-4,
        '..ggggggg/.gyygygygg/gygggggggo/gggogogogo/ogooogogoo/ooogggoooo/.ooogggoou/..uuoouuu');
      if(big)S(u-4,v+2,'ddddddddd/dgggdgggd/.kkkkkk');
    }
  }
  arm(false);
  // Collar tufts frame the face. Keep the head forward of the shoulder.
  S(x-7,y-6,'ggg...yyyygg/ggggggyyyyyggg/ogggggggggggg/..ogggggggogo/.oooogggggooo/..u.ooooooo.u/....uuoouu/......u');
  const h=x+Q(2+strike*2-2*wind+3*snap),v=y-15+Q(2*flinch-2*strike+follow);
  for(const side of [-1,1]){
    const a=h+side*5+Q(sway*.5),b=v-4+Q(side*step+2*hit);
    L(h+side*3,v+1,a,b,'k');B(a-1,b-1,2,2,'k');
  }
  S(h-6,v,'....gggggg/..gyyyggggg/.gyygggggggg/gyggggggggggg/ggggggggggggo/ggggggggggggo/ogggggggggggo/oggggggggggoo/.oogggggggoo/..oooggggoo/...uuooooo');
  if(gym){
    S(h-7,v+2,'.rrrrrrrrrrrrr/rrrnnnnnnnnnnn/.okkk....kkko/.ogwkkggwkkgo/.oogkkgggkkgo');
    S(h-5,v+7,hit>.4?'..kkk....kkk':'...gggkkkgo/..oggggggoo');
    T(h-5,v+3,h-11-4*w,v+1+step,1,'n',0);
  }else{
    S(h-7,v+3,'kkkkkkkkkkkkkkk/.ksikkkkkksikk/.kcikkggkkcikk/..kkkkoookkkk');
    S(h-2,v+8,hit>.4?'okkkkoo':big?'kkkkkkk/.wkwkw':'okkookk/.oook');
    if(big)S(h-7,v-2,'...KKKKKKKK/.KKKssssssKKK/KgggggggggggK/KggoooooooogK');
  }
  arm(true);
}
animal('bee_gym',craft?33:19,craft?brawlerBee:bruiser);
animal('chadbee chadbee_hemoth',craft?35:25,craft?brawlerBee:bruiser);
animal('bee_hive',24,({S,B,O,t,step,hit,strike,cue,snap})=>{
  const y=Q(-abs(step)-hit),x=Q(2*strike-2*hit);
  B(x-12,-3,25,3,'m');B(x-11,-3,23,1,'a');
  for(let i=0;i<5;i++){
    const r=11-Q(i*i*.33);
    const h=x+i*(strike+snap)+(painted?.5*i*sin(t*4-.72*i)*hit:0),v=y-6-(4+cue)*i;
    O(h,v,r,3,'u');
    O(h,v-1,r,2,'g');
    B(h-r+3,v-2,r-2,1,'y');
    if(painted){
      B(h-r+2,v-2,3,1,'w');
      S(h+r-3,v-2,'..o/.ooo/ooou/ouu');
    }
  }
  O(x+2,y-8,5,6,'G');
  if(craft){
    S(x-10,y-18,'..yy/.gyy/ggg..gy/.o...gg/..g..o/..g/..o');
    S(x+6,y-15,'ggg..y/gggygg/oggoo/.go/.g/.o');
    S(x-10,-4,'..jjj.........j/.ayyyaaaaaaaayyyaa/....NM...NN....NN');
    S(x+2,y-6,'gkkkg/gg.gg');
  }
  S(x-1,y-14,'g..g..g/ggggggg/.ggygg/..ooo/.ggggg/ggkgkg/gggggg/.ooko');
  S(x-9,y-7,'ggg/ggg/gg/.g');
  S(x-12+3*sin(t*6)+10*cue,y-16+3*cos(t*6)-14*cue,'.w.w/gkgkg/.kkk');
});

// Rodents share the quick shuffle of the base mouse. The capybara barely lifts a toe.
function rodent({S,B,T,L,O,gait,limb,t,w,step,lift,wind,strike,hit,follow,snap,flinch},id){
  const rat=id==='mouse_rat',king=id==='mouse_ratking',cap=id==='mouse_capybara';
  const x=Q((cap?1:3)*strike-wind+(cap?1:3)*snap),y=Q(-(cap?.5:1.4)*abs(lift)-hit);
  const r=king||cap?9:5,fur=cap?'j':rat||king?'m':'f';
  const small=painted&&!cap&&!king;
  function paws(far){
    for(const j of [-1,1]){
      const [pace,rise]=gait(j>0,far,2.9);
      const toe=x+Q(j*(far?2:4)+3*pace+j*3*strike-2*wind),sole=-2-Q(2*rise+far);
      const hip=x+(j>0?1:-4);
      limb([[hip,y-5,j<0?3:2],[hip-j,y-4,2],[toe,sole-1,1]],
        [rat?'N':'d',0,0,0],[far?fur:rat?'j':'s',-1,-1,1]);
      S(toe-1,sole,far?'7xx/7xx':'hhq/xhhh');
    }
  }
  if(small)paws(1);
  else for(const j of [-1,1]){
    const toe=Q(x+j*(r-2+step*(cap?1:3)-2*flinch));
    L(toe,y-4,toe,-2-max(0,lift*j)*2,cap?'m':'h',2);
    if(cap||king)B(toe-1,-2-max(0,lift*j)*2,4,2,'m');
    else if(craft)S(toe,-2-max(0,lift*j)*2,'hq/hhh');
  }
  if(cap){
    O(x-3,y-9,11,7,'m');O(x-3,y-11,11,7,'j');
    S(x-12,y-16,'...aaaaaa/.aaaaaa/aaa/aa');
    S(x+1,y-22,'..mmm.....mm/.mamm....mmm/..jjjjjjjjj/.jaaaaaaaajj/jaaaaaaaaaaaj/jaaaaaaaaaaaj/jaaaaakkkaaaaj/jaaaaaaaammmmm/jaaaaaaammmmkk/jjaaaaaammmmmm/jjjaaaaammmmmm/.jjjaaaammmmm/..jjjjjjjjjj');
    S(x-5+2*snap,y-23-5*flinch-2*strike,'....CC/...CC/..oo/.ogoo/ooooo/.ooo');
    if(craft){
      S(x-13,y-12,'..44/.44..4/44.44/4..4/..4');
      S(x+5,y-14,'..aaaaa/aa44NNNN/.a44MNNMM/..a44NMNN/...a44444');
      L(x-9,y-8,x-10-2*step,-4,'N',3);
      S(x-11-2*step,-4,'.4NN/4NNN/MNNNM/MMMMM');
      S(x+2,y-20,'.aa/.a/aa');
    }
    if(hit>.25||wind>.3)B(x+7,y-16,3,1,'a');
    return;
  }
  const tail=x-r-5-(rat?4:0)-Q(3*strike+2*step-2*flinch),hip=y-3-Q(4*flinch+3*wind);
  if(small){
    const ty=y-7+2*sin(t*6)-6*flinch-4*follow;
    limb([[x-4,y-5,1],[x-8,y-3,0],[tail,hip,0],[tail-2,ty,0]],
      ['7',0,1,0],['h',0,0,0]);
    limb([[x-4,y-6,4],[x+1,y-5,3]],[rat?'M':'d',0,0,0],[fur,-1,-1,1],[rat?'j':'s',-2,-2,2]);
    paws(0);
  }else{
    T(x-r+1,y-5,tail,hip,king?1:0,'h',0);
    L(tail,hip,tail-2,y-7+2*sin(t*6)-6*flinch-4*follow,'h');
    O(x-2,y-r,r+1,r-2,fur);
  }
  if(craft){
    S(x-(king?11:7),y-(king?13:7),king?'..4NN4N/.44444/44N4...4/.NN.N44/..4.4':rat?'..4NNN/.4NNN/N44N':'..ffs/.sffs/sffff');
    B(x-2,y-4,king?6:3,1,rat||king?'j':'s');
    const paw=x+3+Q(2*step+3*strike),reach=y-5-Q(2*wind);
    T(x+1,y-4,paw,reach,1,king?'M':fur,0);
    S(paw,reach,king?'...MM/..4MM/NNNNM/qqx':'hh/hx');
  }
  if(king){
    S(x-16+3*follow,y-16-3*wind+step,'..jj..jj/.jhhjjjj/.mmmmmjm/mmjjjkkjj/mmjjjwwkjj/mmjjjjjjh/.mmmmjj/..mmm');
    S(x-8+5*strike,y-21-3*strike-step,'jj...mm/jhj.mjm/jjjjjjjj/.mmjkkjjj/.mmjjwkjj/..mmjjjjjh/..mmmmmm');
    S(x,y-16,'...mmmmm/.mmjjjjjjm/mmjjjjjjjjm/mmjjjjkkkjjj/mmjjjjwwkkjjj/mmjjjjjjjjjjjj/.mjjjjjjjjjjjhh/.mmjjjjjjjjjhh/..mmmmmmmww/....mmmm.ww');
    S(x-1+snap*3,y-22-4*flinch-2*strike,'g....y....g/gg..gyg..gg/gggggyggggg/.ggggggggg/.yygrrrgyy/.ggggggggg');
    if(craft){
      S(x+1+snap*3,y-22-4*flinch-2*strike,'....yy/..ggggg/.gyyrggg/gggrWrggg/rrrgrgrrr');
      S(x+3,y-6,'.aaahh/.aahhww/..hh.ww/....ww');
      S(x-9,y-12,'.aaahh/.aahhww/..hh.ww');
      L(x-6,y-11,x-10,y-6,'N',2);
      S(x-11,y-5,'.4NM/NNNN/NNNMM/..MM');
    }
    S(x-4,y-17,'..mm/.mhhm/.mhhm/..mm');
  }else if(rat){
    S(x-5,y-11,'m..m..m/.mmmmmjm/.jmjjjjjjj/.jjjjjjkkjj/..jmjjjjwkjj/..jmjjjjjjjjjh/....mjjjjjjjhh/......mmmgg/.........gg');
    S(x-1-2*wind,y-13+flinch,'hh/hhh/.hm');
    if(craft){
      S(x-3-2*wind,y-12+flinch,'.4hh4/4Vhh4/4Vh44/.444');
      S(x+3,y-7,'.qqqh/qhhVV/.www/..w');
      L(x+1,y-5,x+2,y-7,'4');
    }
    if(strike>.3)S(x+6,y-6,'kkk/ww/ww');
    if(small)S(x+1,y-9,flinch>.25?'aaa/MMM/aa':'aWk/ykk/aa');
  }else{
    S(x-4,y-10,'.sssss/.swwwwss/sswwwssss/fsssssksss/fssssssssh/.fsssssshh/..ffffss');
    S(x-5-2*w-2*strike+snap*2,y-14+3*flinch+step,craft?'..sss/.swwws/swVVVss/shVhhss/shhhhss/.ssssf':'..sss/.shhhs/shhhhs/shhhhs/shhhhs/.ssss/');
    if(craft){
      S(x-6,y-7,'.sssf/sfff/fff/ff/f');
      S(x+1,y-7,hit>.5?'kkkss/sssV/wwww':'wkss/skssV/wwww');
    }
  }
}
animal('mouse mouse_rat',14,rodent);
animal('mouse_ratking mouse_capybara',26,rodent);

// Bats bank by opening the two membrane wings a fraction of a beat apart.
function bat({S,B,T,t,hit,wind,strike,follow,w,flinch,jolt,alt},id){
  const elder=id==='mouse_vampire',dark=id==='mouse_vampbat';
  const x=Q(4*strike+3*jolt-2*wind),y=Q(-11+sin(t*8)-2*wind+2*strike-3*follow);
  if(elder){
    const sweep=wind+follow+w*.32+flinch;
    if(sweep>.1)for(const j of [-1,1]){
      T(x,y-2,x+j*(8+7*sweep),y-5*sweep,4,'n',1);
      T(x-3*j,y,x-10*j,y+6+3*sweep,3,'d',0)
    }
    S(x-10,y-4,'nn..............nn/.rrr..........rrr/..rrr........rrr/...nrrr....rrrn/....nrrrrrrrrn/....nndddddnn/....nddwwdddn/....nddrrdddn/....nddggdddn/...nddddddddn/..ndddkddkdddn/.ndddkkddkkdddn/nddd..kddk..dddn');
    T(x+4,y+1,x+9+strike*6,y+2-7*wind-4*flinch,1,'s');
    S(x-6,y-12,'....kkkkkk/..kddddddkk/.kdddddddddk/kddssdddsssdk/kdswwsdwwwwsk/kdswwwwwwwwsk/.kswrrwwrrws/.kswwwwwwwws/..swwkkkkwws/...sswsswss/....ssssss');
    return;
  }
  for(const j of [-1,1]){
    const bank=(alt?-1:1)*j;
    const fold=cos(13*t+j*.32)*(1-.8*strike)+.68*wind-.6*follow+bank*.9*flinch;
    const span=Q(13-6*strike+3*follow-3*flinch+2*w);
    for(let i=2;i<=span;i++){
      const f=(i-2)/(span-2),v=y+Q(-7*fold*sin(f*2.6)-1-7*strike*f);
      const depth=Q(6-3*abs(sin(3*PI*f))-2*f);
      B(x+j*i,v,1,min(-1-v,max(depth,1)),dark?'r':'p');
      B(x+j*i,v,1,min(2,max(depth,1)),dark?'d':'v');
    }
  }
  S(x-5,y-7,dark?'d.......d/dd.....dd/ddd...ddd/dndd.ddnd/.ddddddd/ddddddddd/ddrrddrrd/ddrkddrkd/.dddhhdd/..dwwdd/..dw.w':
    '.ff...ff/fhhf.fhhf/fhhfffhhf/.fsssssf/.fsssssf/fssksskss/.ssshhs/.sfwfws/..ffff');
  if(strike>.3)S(x,y,'w..w/wrrw/.rr');
}
// Folded wings become the collar and lined coat of the final form. The
// same single notched contour is used on both the bank and the dive.
function nightFlock({S,B,T,O,L,limb,t,hit,wind,strike,follow,w,flinch,jolt,alt},id){
  const dark=id!=='mouse_bat',elder=id==='mouse_vampire';
  const x=Q((elder?6:4)*strike+3*jolt-2*wind),y=Q((elder?-21:-12)+sin(t*8)-2*wind+3*strike-3*follow+2*hit);
  const rim=dark?'d':'f',lining=dark?'n':'p',glint=dark?'r':'v';
  for(const j of [-1,1]){
    const bank=(alt?-1:1)*j;
    const fold=elder?.4+wind-.6*strike+.4*w:cos(13*t+j*.32)*(1-.76*strike)+.7*wind-.6*follow+bank*.9*flinch;
    const span=Q((elder?16:14)+(elder?5:painted?-1:-7)*strike+3*follow-4*flinch+3*w+(elder?4*wind:0));
    let last=y+2;
    for(let i=2;i<=span;i++){
      const f=(i-2)/(span-2);
      const lag=painted?f*f*(elder?2*sin(t*5+j)+3*follow:4*sin(t*13+j*.32)+7*strike):0;
      const v=y+Q(-9*fold*sin(f*2.7)+3-9*(elder?wind:strike)*f+lag);
      const depth=Q((elder?12:8)*sin(PI*f+.33)+3-4*abs(sin(3*PI*f))-3*f);
      const h=x+j*i;
      B(h,v,1,max(depth,2),lining);
      T(h-j,last,h,v,1,rim);
      B(h,v,1,1,dark?'f':'s');
      if(painted&&depth>3){
        const section=f*3%1;
        B(h,v+1,1,depth-1,section<.38?(dark?'G':'z'):lining);
        B(h,v+1,1,Q(depth*.38),section<.38?lining:glint);
        if(section<.14)L(h,v+1,h-j,v+depth-1,rim);
      }else if(depth>3)B(h,v+2,1,depth-2,i%5===0?glint:lining);
      last=v;
    }
  }
  if(elder){
    const drag=Q(-6*w-7*strike+4*flinch+sin(t*4));
    for(const j of [-1,1]){
      const end=x+10*j+drag,base=y+Q(14+2*sin(5*t+j));
      T(x+4*j,y+2,end,base,4,'d',0);
      T(x+3*j,y+3,end-j*3,base-3,2,'n',0);
      const toe=x+j*(5+Q(3*strike+3*wind)),heel=y+15-Q(3*w*max(0,j*cos(9*t)));
      T(x+j*3,y+9,toe,heel,2,'k',1);
      L(x+j*3,y+10,toe,heel,'d');
      S(toe-2,heel-1,'ddd/dfdd/ddddd/kkkkk');
    }
    S(x-7,y,'.ndddddddddddn/.nKKwWwwwKKKn/.rndKWwwKKknr/..rnKWWKKknr/...ndKKKKdn/...dggooogg/...dddddddd/..dddfddfddd/..ddfddddfdd/.ddfddddddfdd/.dfddkkkdddfd/dfddkkkkkdddfd');
    const u=Q(x+10+8*strike-2*wind+2*jolt),v=Q(y+8-6*strike-10*wind-5*flinch);
    const elbow=Q(x+7+4*strike+2*wind);
    if(painted){
      limb([[x+4,y+3,3],[elbow,y+9-4*strike,2],[u,v,2]],
        ['k',0,0,0],['d',-1,-1,1],['f',-2,-2,2]);
    }else{
      T(x+4,y+3,elbow,y+9,2,'k');
      T(elbow,y+9,u,v,2,'d',1);
      L(elbow-1,y+7,u,v-2,'f');
    }
    S(u-2,v-3,'..ss/swwwws/swwwww/sssss/.s.ws');
    S(x-8,y-15,
      'k................k/kd..............dk/kdd...ddddd....ddk/kndd.dddddddd.ddnk/krrddddddddddddrrk/.nnddffdddddddddnn/..ddssffffssssddd/..dswwwsswwwwwwsd/..dswwwwswwwwwwsd/..dswwkkwwwkkwwsd/..dswwrrwwwrrwwsd/...swwwwwwwwwwss/...sswwkkkkkkwws/....sswwwsswwws/.....sswwsswws/......sssssss');
    if(strike>.18)S(x,y-3,'kkkkkkk/wGGrrGw/wGrrrGw/.sssss');
    S(x-3,y+2,'nnn...nnn/rgrrrrgrr/nnnn.nnnn');
    T(x-6,y+4,x-9-3*flinch,y+9-7*wind-3*strike,2,'d');
    S(x-11-3*flinch,y+7-7*wind-3*strike,'.ss./wwws/wwwws/.sss');
    return;
  }
  O(x,y+3,3,4,rim);
  S(x-6,y-8,dark?
    'k...........k/kd.........dk/knd.......dnk/krrdd...ddrrk/.nndddddddnn/.ddffddddddd/.ddkdddddkkd/.ddrrdddrwrd/.ddkrdddrkd/..ddrrrrdd/..dwkkkkwd/..dwkkkkwd/....dddd':
    'f...........f/fs.........sf/fhfs.....sfhf/fhhfsssssfhhf/.hfsswwwssfhh/.fsswwwwsssf/.fsssssssssf/.fsskksskkss/.fsswksswkss/..sssshhsws/..sswwkkwws/...ffssssf');
  if(strike>.23)S(x-3,y+2,'wkkkkw/wkrrkw/.rrrr/.ssss');
  for(const j of [-1,1])B(x+2*j,y+6,1,2,rim);
}
animal('mouse_bat mouse_vampbat',craft?24:19,craft?nightFlock:bat);
animal('mouse_vampire',craft?37:22,craft?nightFlock:bat);


// A pounce folds the hind legs first. The reaching paw lands before the jaws.
function feline({S,B,O,T,L,gait,limb,t,w,step,lift,wind,strike,follow,hit,arc,phase,leap,cue,snap,flinch,alt},id){
  const cat=id==='cat',cub=id==='cub',small=cat||cub;
  const lioness=id==='cub_lioness',gold=id==='lion_nemean',mane=gold||id==='lion';
  const tiger=id==='cub_tiger',sabre=id==='cub_sabre',monster=id==='cub_manticore';
  const coat=cat?'d':monster?'I':tiger?'o':gold?'y':sabre?'j':'a';
  const low=cat?'k':monster?'H':tiger?'u':gold?'g':sabre?'m':'j';
  const light=cat?'f':monster?'J':tiger?'h':gold?'w':sabre?'a':'y';
  const roar=mane?cue:0,spit=monster?cue:0;
  const x=Q(4*strike-2*wind+3*snap),air=painted ? .55*abs(step) : max(0,step),dart=arc(.24,.43,.62);
  const stretch=max(leap,dart);
  const y=Q(-3*air-(small?4:3)*stretch+2*wind+hit)-(craft?(small?3:4):0),span=small?6:9;
  const hip=x-span-Q(2*stretch),shoulder=x+span-2+Q(stretch*2+(painted?step:0)),back=y-(small?8:10);
  let spine;
  if(monster){
    // Jointed scorpion tail above a pair of swept wings.
    const tx=Q(x-25+8*strike+26*spit+5*flinch),ty=Q(y-23-5*wind-12*spit);
    const bend=x-24+6*spit;
    T(hip,back,bend,y-14-15*spit,3,'H',2);
    T(bend,y-14-15*spit,tx,ty,2,'G');
    L(tx-1,ty+2,tx+6,ty-4,'I',3);
    S(tx+4,ty-6,'..rrrr/.roooor/roorrrr/ror..lr/.....ll/.....l');
    if(craft){
      T(hip-1,back-2,bend+1,y-15-15*spit,1,'I');
      S(tx+3,ty-6,'..yyggg/.gJJooog/gJI');
    }
    spine={x:tx+9,y:ty-3};
    const v=Q(-3*cos(t*6)+5*stretch-5*flinch),top=y-28+v;
    if(craft)T(shoulder-3,back-2,x-6,top+4,3,'H',1);
    for(let i=0;i<=17;i++){
      const f=i/17,r=Q(top+15*f-4*sin(PI*f)),h=Q(2+9*sin(PI*f)-3*abs(sin(f*3*PI)));
      B(x-11+i,r,1,h,'n');B(x-11+i,r,1,2,'o');
      if(craft&&i%6===0)L(x-11+i,r+1,x-8+i,r+5,'J');
    }
  }else{
    let u=hip,v=back;
    const count=sabre?4:10;
    for(let i=1;i<=count;i++){
      const f=i/count,h=hip-9*sin(2.4*f)-f*(2+8*stretch+4*step);
      const b=back+2*sin(f*4)-f*(cat?9:lioness?0:4)+f*3*sin(t*4-i*.31)
        +f*(6*stretch-10*flinch-5*wind+4*follow);
      T(u,v,h,b,1,tiger&&i%3===0?'k':coat);
      u=h;v=b;
    }
    if(painted&&!cat&&!tiger){
      S(u-2,v-2,mane?'..oogo/.oojmu/ojumu/.umG/.G':lioness||cub?'..jj/.jjm/..mm/..m':'..jj/.jmm/.mmm');
    }else O(u,v,cat?1:2,2,cat||tiger?'w':mane?low:'m');
  }
  function legs(far){
    for(const j of [-1,1]){
      const front=j>0,q=front?shoulder:hip;
      const lead=!!far===alt,swipe=front&&lead?arc(.24,.46,.72):0;
      if(painted){
        const [pace,raise]=gait(front,far,cat?1.96:1.62);
        const toe=Q(q+j*(far?-3:2)*(1-w)+pace*(small?4:6)+
          (front?5*stretch+2*follow-3*wind:-5*stretch+2*flinch)+swipe*(tiger||cat?7:4));
        const sole=Q(-2-far-4*raise-(front?3:2)*stretch-(front&&lead?4*wind+4*swipe:0));
        const elbow=Q(q+.32*(toe-q)-(front?2:-2)-j*raise);
        const bend=Q((back+sole)/2-raise);
        const ankle=Q(toe-(front?1:3)-raise),wrist=sole-(front?2:3);
        const base=cat?'k':monster?'G':tiger?'H':'M';
        const shape=[[q,back-1,small?3:4],[elbow,bend,small?2:3],[ankle,wrist,1],[toe,sole,1]];
        if(far){
          limb(shape,[base,0,0,0],[cat?'d':low,-1,0,1]);
          B(toe-1,sole,small?4:5,2,base);
          L(toe,sole,toe+2,sole,cat?'d':low);
        }else{
          limb(shape,[low,0,0,0],[coat,-1,-1,1],[light,-2,-2,2]);
          S(toe-1,sole,cat||tiger?'wWWW/swsw':gold?'wwwww/gygyy':monster?'IIhhw/HIIHh':sabre?'jaaaa/mjjmj':'ayyaa/jajaj');
        }
        if(swipe>.28)S(toe+3,sole-1,'ww/.ww/ww');
        continue
      }
      const motion=w*sin(phase+far*.87),swing=w*cos(phase+far*.87);
      const dx=Q((front?1:-1)*(motion*4+1)-far*3+(front?5:-4)*stretch+
        (front?2*follow-3*wind:2*flinch)+swipe*(tiger||cat?7:4));
      const toe=q+dx,plant=Q(-2-3*max(0,j*swing)-2*air-(front?3:2)*stretch
        -(front&&lead?5*wind+swipe*4:0));
      const k=far?'G':low;
      if(craft){
        // Forelegs bend under the chest. The hind ankle breaks backwards
        // before the toes unfold, even when the leading paw is extended.
        const knee=Q(q+(toe-q)*.35+(front?-2:3)),elbow=Q((back+plant)*.5);
        const ankle=Q(toe-(front?1:3)),wrist=plant-3;
        const skin=far?'G':coat;
        T(q,back-1,knee,elbow,small?2:3,k,2);
        T(knee,elbow,ankle,wrist,2,k,1);
        T(ankle,wrist,toe,plant,1,k,1);
        if(!far){
          T(q-1,back-2,knee,elbow-1,small?1:2,skin,1);
          L(knee,elbow,ankle,wrist,skin,2);
          L(ankle,wrist,toe,plant,skin,2);
        }
        if(far)B(toe-1,plant,small?4:5,2,'G');
        else S(toe-1,plant,cat||tiger?'wWWW/swsw':gold?'wwwww/gygyy':monster?'IIhhw/HIIHh':sabre?'jaaaa/mjjmj':'ayyaa/jajaj');
        if(swipe>.28)S(toe+3,plant-1,'ww/.ww/ww');
        continue;
      }
      T(q,back,toe,plant-1,2,k,1);
      if(!far)T(q,back-2,toe-1,plant-2,2,coat,1);
      B(toe-1,plant,small?4:5,2,far?'G':cat||tiger?'w':coat);
      if(swipe>.28)S(toe+3,plant-1,'ww/.ww/ww');
    }
  }
  legs(1);
  if(painted){
    const depth=small?4:6;
    limb([[hip,back,depth],[x-1,back-1,depth-1],[shoulder,back,depth+1]],
      [low,0,0,0],[coat,0,-1,1],[light,0,-3,3]);
    if(!monster&&!cat)L(hip+2,back+depth-3,shoulder-2,back+depth-1,'w');
  }else{
    O(x-1,back,span+4,small?4:6,low);
    O(x-1,back-1,span+4,small?4:5,coat);
    if(!monster)B(x-span+1,back+(small?2:3),span+4,2,'w');
    O(shoulder,back-(sabre?4:2),small?4:6,small?5:7,coat);
  }
  legs(0);
  if(craft&&!painted){
    // Break the back into the round haunch and the leading shoulder.
    T(hip-3,back-3,hip+1,back-4,1,light,0);
    L(hip,back-4,x+1,back-4,light);
    L(hip+2,back,hip+1,back+2,low);
    T(shoulder-4,back-(sabre?6:3),shoulder-2,back,1,low,0);
  }
  if(craft){
    if(cub||lioness)S(hip-2,back-2,'j..j/..j');
    if(cat)S(hip-3,back-4,'..ff..ff/.f..f..f');
    if(monster)S(x-10,back-7,'o..o..o..o/.J..J..J..J/.J..J..J..J/.H..H..H..H');
  }
  if(painted&&(tiger||sabre)){
    // Let the stripes wrap down the flank instead of closing over the back.
    for(let i=0;i<4;i++){
      const root=hip-1+Q((shoulder-hip)*i*.23),top=back-5;
      const stripe=tiger?'k':'m';
      L(root,top,root+1,top+3,stripe);
      L(root+1,top+3,root,top+4+i%2*2,stripe);
      if(i%2===0)B(root+1,top+1,1,2,stripe);
    }
    L(hip-3,back,hip,back+1,tiger?'k':'m');
  }else if(tiger||sabre){
    for(let i=0;i<4;i++)T(x-10+i*4,back-5,x-9+i*4,back-1+i%2*2,1,tiger?'k':'m',0);
    L(hip-2,back,hip+1,back+1,tiger?'k':'m');
  }
  const u=shoulder+Q(2+strike+lioness*2+snap*2+2*(sabre||lioness?strike:0)-2*roar)+(craft?(small?1:2):0);
  const v=back-Q((small?4:mane?8:6)-1.5*w-follow+2*hit+4*roar+1.5*wind-(sabre?3:1)*strike);
  if(painted&&!small&&!gold){
    const snarl=max(roar,dart,spit),h=Q(2*flinch+2*roar),lag=Q(-3*stretch+2*follow-step);
    if(mane){
      // The copper under-mane sits behind the cheek. Locks drag behind
      // the shoulder and spread from the throat on the roar beat.
      limb([[u-4,v-2,9],[u-2,v+3,8],[u,v+9+3*roar,3]],
        ['G',0,0,0],['m',-1,-1,1],['u',-1,-3,3]);
      for(let i=0;i<4;i++){
        const z=u-13+lag+Q((i-1.5)**2)-2*roar;
        const y=v-8+4*i;
        limb([[u-2,y,3],[u-7,y-1,3],[z,y+Q(i+sin(t*5-i)-1),0]],
          [i>1?'m':'u',0,0,0],[i>1?'u':'o',-1,-1,1]);
      }
      S(u-11+lag,v-8,'....ggaaa/.ggggggo/ooogggo/.oouuo');
      S(u-7,v+3,'uom/umom/.uoom/.muoum/..muo/.mu/..m');
    }
    const px=u+Q(mane?1+roar:1+strike),py=v+Q(mane?1:0);
    if(lioness){
      S(px-7,py-6,'...yyyya..aa/..yyyyyya.aj/.yyyyyyyyaa/.yaajaaayyaa/aaaajjjayyaa/aaaaywkaayaya/jaaaaajaaayakK/.jaaaaywwwkkk/.jjaaawwwwwk/..jjaaawwww/....jjjaaa');
      S(px-8,py-7+h,'..yy/.yaaa/ajmja/ajmja/.aaa');
      if(snarl>.3)S(px+1,py+3,'wwGGww/wGrGww/.wrrw/.www');
      if(flinch>.4)S(px-2,py-1,'jja/aaa');
      return spine
    }
    const top=monster?'J':tiger?'h':'a',base=monster?'H':tiger?'u':sabre?'m':'j';
    limb([[px-2,py,7],[px+2,py+1,6],[px+5,py+3,4]],
      [base,0,0,0],[coat,0,-1,1],[top,-1,-3,3]);
    if(monster)S(px-7,py-11,'w.........w/ww........ww/.www....www/..www..www/...yyyyyy');
    else{
      S(px-8-Q(stretch),py-8+h,tiger?'.kkk/kwwkk/kukkk/kukko/.koo':'.aaa/ayaaj/ajmmj/ajmma/.jaa');
      S(px+4,py-7+h,tiger?'.kk/kwk/ukk/oo':'.aj/ayj/ajj/aa');
    }
    if(tiger){
      S(px-3,py-6,'kkhkk/.kokk/...k');
      S(px-8,py-3,'kk/.kkk/..wkk/.wwww/wwkkk/.wwww/.wwww/..ww');
    }else if(sabre)S(px-7,py-2,'mm/.mmm/..ww/.wwww/.www/..w');
    S(px-3,py-3,monster?'GGG.....GG/.GkG...Gk/..ll...ll':flinch>.32?'jj.....jj/.MMm...MM':'MMm....MM/.Gkk...Gk/.ywk...yk/..yw...w');
    S(px,py+1,'....yyyym/.wwwwGkkK/wwwwwGkkw/wwwwwwyww/.wwwwwwy');
    if(snarl>.26){
      S(px,py+5,'wGGGGGGw/wGkkGrGw/.GrrVrrG/..wwwyy');
    }else S(px+1,py+5,'jyyjjGj/.ayyyy');
    if(sabre||monster)S(px,py+4,'ww.....ww/ww.....ww/ww.....ww/ww.....ww/.w.....w/.w.....w');
    return spine
  }
  if(cat){
    S(u-6,v-7,
      'd.........d/dd.......dd/dhd.....dhd/dhhdddddhhd/ddddddddddd/ddddddddddd/ddggkdddggkd/ddggkdddggkd/dddwwwhwwww/.ddwwkkwww/..ddwwwww/..dwwwwww/...swwww/....sww');
    if(craft)S(u-5,v-5,'V.......V/...fff/.ff...f/.W.....W/..y.....y/....V');
    L(u-4,v+2,u-8,v+1,'s');L(u+4,v+1,u+8,v,'s');
  }else if(cub){
    S(u-7,v-7,
      '.aaa......aaa/ajjjja...ajjjj/ajjjjaaaajjjjj/.jaaaaaaaajaj/.aaaaaaaaaaaa/.aakkkaaaakkka/aawkkwaaawkkwa/aaawaaaaaaawa/'+
      '.aawwwkkkwww/.aaawwwkwww/..jaawwwwa/....jjaja');
    if(craft)S(u-7,v-6,'.yha......yhh/.ahh.ayyya.ah/....ayyy/...Wa....W/...WW....WW');
  }else if(lioness){
    S(u-5,v-4,
      'aa......jj/ajjaaaaaaa/jaaaaaaaaaaa/.aaajkkkaaaaa/.aaaawkkwaaaa/.aaaaaaawwwwkk/..jaaaawwwwww/...jjwwwwww/....jjjjj');
    if(craft)S(u-5,v-6,'yy/aya.....yy/jhaayyyyy/.jaayyy/..jaaa/..ajaw/..j');
  }else{
    if(mane){
      const shade=gold?'u':'G',body=gold?(craft?'o':'g'):'m',light=gold?'w':'o';
      for(let i=0;i<12;i++){
        const f=2*PI*i/12+.13,c=cos(f),b=sin(f);
        const l=(gold?12:11)+sin(t*5+i)*.7+5*roar+2*flinch;
        T(u-2+6*c,v+1+6*b,u-3+l*c-2*w-5*stretch,min(-2,v+l*b),3,shade,0);
      }
      O(u-2,v,11,10,body);
      O(u-2,v-1,10,9,gold?(craft?'g':'y'):'u');
      for(let i=0;i<5;i++){
        const f=i*.69+PI*.64;
        T(u-2+6*cos(f),v+6*sin(f),u-2+10*cos(f)-w,v+10*sin(f),1,light,0);
      }
      if(craft){
        // The light-side locks hang over the darker under-mane.
        for(let i=0;i<6;i++){
          const dx=-10+2*i,dy=-7-2*sin(i*.75);
          T(u+dx+1,v+dy+2,u+dx-4-2*roar,v+dy-2+sin(i*4),2,body,0);
          L(u+dx-1,v+dy,u+dx-4,v+dy-2+sin(i*4),light);
        }
        S(u-11,v-3,gold?'wyyg/.wyy/.wyg/..yg/.yg/.yg/.y':'ouum/.ouu/.oum/..um/.um/.um/.u');
      }
      if(gold)S(u-6,v-15,'..w/..ww..w/..wwww/.yyyy/wwww');
    }
    if(monster){
      S(u-6,v-11,'w..........w/ww........ww/.www....www/..www..www/...yyyyyy');
      O(u,v,8,7,'H');
    }
    if(tiger||sabre){
      S(u-8,v-8,'..kkk......kk/.kuukk....kuuk/.kukkkk..kkkuk/..kkkkkkkkkkk');
      O(u,v,8,6,coat);
      S(u-9,v-3,tiger?'kkk/wkkk/wwkk/wwwww/.wwww/.www/..ww':'mmm/wwmm/.wwmm/wwwww/.wwww/..ww');
    }
    O(u+1,v,7,6,coat);
    if(craft){
      T(u-4,v-4,u+2,v-5,1,light,0);
      S(u-6,v-1,mane?'jajaw/.jaaw/jaww/.ww':monster?'uJJH/.uII/Huu/.u':'sww/.www/ww/.w');
    }
    if(tiger)S(u-4,v-6,'k...kk...k/.k..kk..k/....kk');
    S(u-4,v-4,'kkk.....kkk/.kkk...kkk/.wgk...kwg/..ww...ww');
    if(craft){
      S(u-3,v-2,'W......W');
      if(mane)S(u-3,v-8,gold?'g......ggg/gy....ggygg/yyyyyyyygy':'u......mmm/ua....majmm/aaaaaaaaam');
    }
    if(monster)S(u-2,v-2,'ll...ll');
    if(strike>.25||sabre||monster||roar)O(u+2,v+5+2*roar,5,3+3*roar,'G');
    S(u-2,v+1,'wwwwwwwww/wwwkkkwww/.wwwkwww/..ww.ww');
    if(sabre||monster){
      S(u-1,v+4,'ww.....ww/ww.....ww/ww.....ww/ww.....ww/.w.....w/.w.....w');
      if(sabre)S(u,v+9,'w.....w/.w...w');
    }else if(roar>.18){
      S(u-2,v+5,'ww.....ww/.w.....w');
      S(u-1,v+6+3*roar,'.rrrrr/ww...ww/.wwwww')
    }else if(strike>.25)S(u-1,v+5,'w.....w/..rrr');
    else S(u,v+4,'.wwwww/..www');
  }
  return spine
}
animal('cat cub',craft?24:21,feline);
animal('cub_lioness',craft?25:22,feline);
animal('lion lion_nemean',craft?32:29,feline);
animal('cub_tiger',craft?27:24,feline);
animal('cub_sabre',craft?28:25,feline);
animal('cub_manticore',craft?34:31,feline);


// Apes. The small monkey vaults and reaches. The gorilla transfers weight between fists.
function ape({S,O,T,L,B,limb,t,w,step,lift,wind,strike,follow,hit,phase,cue,leap,flinch,snap,alt},id){
  const monkey=id==='monkey',chimp=id==='monkey_chimp',baboon=id==='monkey_baboon';
  const drill=id==='monkey_drill',mask=drill||id==='monkey_mandrill';
  const fur=monkey?'m':chimp?'G':baboon?'j':drill?'B':'d';
  const skin=monkey?'a':chimp?'j':'h';
  const vault=chimp?leap:sin(leap*PI);
  const air=Q((chimp?3:1)*max(0,step)+2*strike+(chimp?4:0)*vault);
  const x=Q(4*strike-2*wind+3*snap),y=Q(-air+wind-hit)-(craft?4:0);
  const u=x+Q(3+strike+snap)+(craft?2:0),v=y-Q((monkey?16:mask?18:17)+wind-2*follow+4*cue);
  const rear=x-(monkey?3:5);
  if(monkey||baboon){
    let a=rear,b=y-7;
    for(let j=1;j<=15;j++){
      const f=j/15,d=f*(baboon?2.6:4.8);
      const r=Q(rear-7*sin(d)-4*f-4*sin(f*PI/2)-5*vault*f);
      const h=Q(y-8+5*cos(d)-7*f+1.8*sin(t*5-f)-f*(7*flinch-6*vault+5*wind));
      T(a,b,r,h,1,fur);a=r;b=h;
    }
  }
  for(const j of [-1,1]){
    const toe=Q(rear+j*((craft?4:2)+3*step)-(j===1?1:6)*vault),sole=Q(-3-2*max(0,j*lift)-air-3*vault);
    if(craft){
      const knee=Q(rear+3+j*3*step),bend=y-3;
      T(rear,y-8,knee,bend,3,j>0?fur:'G',2);
      T(knee,bend,toe-1,sole,2,j>0?fur:'G',1);
      L(knee-1,bend-1,toe-1,sole,j>0?skin:fur);
    }else T(rear,y-8,toe-1,sole,2,j>0?fur:'G',1);
    S(toe-2,sole,monkey?'.mm/maaa/maaaa':'.GG/GGGG/GGGGG');
  }
  O(x-2,y-10,monkey?5:8,monkey?5:7,fur);
  O(x+1,y-9,3,4,mask?'j':skin);
  const rim=monkey?'j':chimp?'m':baboon?'a':drill?'C':'f';
  if(craft){
    T(x-5,y-14,x-8,y-9,2,rim,0);
    S(x-1,y-9,mask?'jaa/jj/.N':'yy/aa/.j');
    if(!monkey)L(rear-2,y-9,rear-1,y-6,fur,2);
  }
  function arm(near){
    const side=near?-1:1,slap=near&&alt?strike:0;
    const elbowX=Q(x+(near?-5:7)+(craft?(near?-3:4):0)+3*step+4*strike+11*slap+side*(5*cue+3*vault));
    const elbowY=Q(y-8-(near?3*wind:0)-7*cue-4*flinch-5*slap);
    const handX=Q(x+(near?-7:monkey?12:8)+(craft?(near?-4:5):0)-side*3*step+(near?2:7)*strike+
      20*slap+side*(7*cue+4*vault+2*flinch));
    const handY=Q((monkey&&!near?y-12-3*wind+5*strike:y+(craft?1:-3)-5*max(0,lift*side)-(near?8*wind:5*strike))
      -14*cue-7*flinch-6*vault-6*slap-(chimp&&!near?18*wind:0));
    const col=near?fur:'G';
    if(painted){
      const width=monkey?2:3;
      limb([[x+(near?-3:4),y-12,width+1],[elbowX,elbowY,width],[handX,handY,2]],
        [near?fur:'G',0,0,0],[near?rim:fur,-1,-1,1]);
    }else{
      T(x+(near?-3:4),y-12,elbowX,elbowY,2,col);
      if(near)L(x-4,y-12,elbowX-1,elbowY,mask?'f':chimp?'m':'j',2);
      T(elbowX,elbowY,handX,handY,2,col,1);
    }
    O(handX,handY,2,2,monkey?'a':mask?'d':skin);
    if(craft){
      if(near){
        O(x-4,y-12,monkey?2:4,monkey?2:4,col);
        T(x-6,y-13,x-3,y-15,1,rim,0);
        T(elbowX-1,elbowY,handX-1,handY-2,1,rim,0);
      }else{
        // The far arm remains one shade deeper, even at full extension.
        T(elbowX-1,elbowY-1,handX-1,handY-1,1,mask?'d':monkey?'m':chimp?'M':'N',1);
        L(elbowX,elbowY-2,handX,handY-2,mask?'f':monkey?'j':chimp?'m':'j');
      }
      S(handX-2,handY-2,mask?'..ff/.fffdd/sfdfd/fdfdd/.ddd':monkey?'..yy/ayaa/ayaaj/jajaj/.jj':'..aa/ahhj/ajhjh/jhjhj/.jj');
    }else B(handX-1,handY+1,3,1,near?'m':'G');
  }
  arm(false);
  if(mask){
    for(let i=0;i<9;i++){
      const f=i*PI*2/9;
      T(u-2,v,u-2+11*cos(f),v+10*sin(f),4,fur,0);
    }
    O(u,v,8,8,fur);
    S(u-6,v-4,'..aa....aa/.kkgg..ggkk/.kkky..ykkk/.icc.rr.cci/ibciirribcbi/ibbiirribbi/ibbiirribbi/.cciirriicc/.gggrrrrggg/.gggrrrrggg/..gwkkkkwg/...wkkkkw/...worrkw/....gggg/.....gg');
    if(craft){
      S(u-10,v-6,'..fffff/.ffsffs/.fsf/ff./f..W/..W/.f/.f/f');
      S(u-3,v-2,'W....W/..JJ/..J/..J');
    }
    if(cue>.2)S(u-4,v+5,'wwkkkkkww/.wkkkkkw/.wkkkkkw/..rrrrr/..ggggg');
    if(drill){
      S(u-9,v-13,'......BBBBBBBB/...BBBBBCCCCCBB/..BBCCCCCCCCCCCB/.BBCCCCCCCgggCCCB/BBCCCCCCCCgkgCCCB/BBCCCCCCCCgggCCCB/BBBAAAAAAAAAAAAAA/..AAAAAAAAAAAAAAAAA');
    }
  }else if(baboon){
    O(u,v,7,7,'a');
    S(u-8,v-6,'..jjjjjjjj/.jjjjjjjjjj/jaajjjjjjjjj/jhhjaaaaaaa/jaajaaakkkk/.jjjaaawkkhaa/...jaaaaaaaahhh/...jaaahhhhhhrrr/....aaaaahhhhnnn/....aaawwwwhhh/.....mmwwwww');
    S(u-10,v-3,'..a/.aaa/aaaa/.aaa/aa/..a');
    if(craft)S(u-8,v-8,'.a..a/..aaaaa/..ayyyyyyaa/.ayaaaaaa/.aVV/...V/.......W');

  }else{
    O(u,v,monkey?6:7,monkey?6:7,fur);
    O(u-7,v,3,3,fur);
    O(u-7,v,2,2,skin);
    S(u-4,v-4,'.aaa..aaa/aaaaaaahaa/aaakkaakka/aaawkaawka/aaaaaaaaaa/.aahhhhhha/.ahhkkhhha/..ahhhhha');
    if(chimp||strike>.3)S(u-1,v+3,'.kkk/khhhk/.kkk');
    else S(u,v+3,'k..k/.kk');
    if(monkey)S(u-3,v-8,'m..mm/mmmmm/.mmmm');
    else S(u-5,v-3,'mmmmm.mmmm');
    if(craft){
      S(u-9,v-2,'ya/ahh/ajh/.a');
      S(u-4,v-4,'.yy....yy/ay......a/..W....W');
      if(monkey)S(u-3,v-8,'j..a/jjjaj/.mmm');
      else S(u-7,v-7,'..m..m/...mmmmmm/.mmmm');
    }
  }
  arm(true);
}
animal('monkey',craft?27:23,ape);
animal('monkey_chimp monkey_baboon',craft?29:25,ape);
animal('monkey_mandrill',craft?32:28,ape);
animal('monkey_drill',craft?35:31,ape);

function gorilla({S,O,B,T,L,limb,t,step,lift,wind,strike,follow,hit,arc,alt,snap,flinch},id,s){
  const silver=id==='gorilla_silverback',x=Q(6*strike-4*hit-2*wind);
  const y=min(1,Q(-abs(step)*2+wind+hit+2*follow));
  const chest=y-(silver?23:20)+Q(3*strike-4*wind+3*flinch)-(craft?4:0);
  const h=x+Q(6+3*strike+5*snap),v=chest+Q(-6+2*step+3*strike-4*flinch);
  const coat=silver?'f':'d',lit=silver?'s':'f';
  for(const j of [-1,1]){
    const toe=Q(x-2+j*((craft?8:5)+step*4)),sole=Q(-4-max(0,j*lift)*4);
    T(x-4+j*5,chest+9,toe-2,sole-2,5,'d',3);
    S(toe-5,sole,'..dddddd/.dfffffdd/ddfdffdfdd/kkkkkkkkkk');
  }
  // A planted knuckle bears the load as the other arm circles forward.
  // On the cross-body blow the far hand stays low to counter the twist.
  const up=arc(.04,.29,.46),recover=arc(.48,.65,.96);
  function fist(near){
    const axis=near?-1:1;
    const shoulder=x+axis*(silver?12:10)+(craft?2*axis:0);
    const striking=near===alt;
    const elbow=shoulder+axis*(craft?7:5)+(near?3:-2)*step+(striking?(near?22:6)*strike:0);
    const bend=chest+5-(striking?16*up+3*recover:0)-4*flinch;
    const hand=Q(elbow+axis*(craft?5:3)+3*step+(striking?(near?24:7)*strike+6*recover:0)+axis*flinch*3);
    const end=Q(-6-max(0,lift*axis)*5-(craft&&striking?3*strike:0)-(striking?33*up+(near?10:3)*strike+6*recover:0)-
      11*flinch+(striking?strike*(s.aimY||0)*.32:0));
    const col=near?'d':'k';
    if(painted){
      const flex=Q(2*up+2*flinch+strike);
      limb([[shoulder,chest-2,7],[elbow,bend,6],[hand,end-2,4]],
        [col,0,0,0],[near?coat:'d',-1,-1,1],[near?lit:coat,-2,-2,4]);
      O(shoulder+axis*4,chest+1,5+flex,5,near?coat:'d');
    }else{
      T(shoulder,chest-2,elbow,bend,6,col);
      T(elbow,bend,hand,end-2,5,col,4);
    }
    O(shoulder,chest-2,8,7,coat);
    O(shoulder-1,chest-4,6,4,lit);
    O(hand,end,6,5,col);
    if(craft){
      if(near){
        T(elbow-4,bend,hand-4,end-4,1,lit,0);
        S(shoulder-7,chest-9,silver?'....sssww/.sssswwww/sswwww/ssww/.ss/ss/.s':'....ffsss/.ffffsss/ffss/ffsf/.ff/ff/.f');
        T(shoulder-3,chest+3,shoulder+3,chest+2,1,coat,0);
      }else{
        T(elbow,bend-2,hand-1,end-4,3,'d',2);
        T(elbow-1,bend-2,hand-2,end-4,1,coat,0);
        L(elbow,bend-4,hand-2,end-5,'f');
      }
      S(hand-6,end-4,
        '...fffffff/..fsfffdddd/.fsffffdfddd/.ffdddkkkdddf/ffkkkffdfkff/ffdsffdsfkfs/fdfdfdfdfdfd/.ddkdddkddd/..d.ddd.dd');
    }else S(hand-5,end-3,'.ffffffdd/ffffdddddd/fffddddddd/ffdddfdddf/fdddfdddfd/.dddfdddfd');
  }
  fist(false);
  O(x-2,chest+4,13,14,'d');O(x-2,chest-1,15,11,coat);
  O(x+2,chest+3,9,9,lit);
  B(x+1,chest+6,2,8,coat);
  S(x-5,chest+7,'ffff..ffff/.dddddddd/.ffddddff/..fffffff');
  if(craft){
    S(x-6,chest+3,'fffffddfffff/ddfffddfffd/.ddddkdddd/..ffddff/..ffddff/..dddddd/..ffddff/...dddd');
    T(x-4,chest+11,x-1,chest+16,2,'k',0);
  }
  fist(true);
  O(h-2,v-2,10,10,'d');
  O(h-3,v-5,8,7,lit);
  S(h-8,v-5,
    '...dddddddddd/.ddfffffffffdd/.dffffdddffffd/dfffffffffffffd/dkkkkkkfkkkkkkd/ddggkkdddkkggdd/.ddwwkfffkwwdd/'+
    '..ddffffffffdd/..dffkkfffkkffd/.dfffkkfffkkfff/.dfffffffffffff/..dffdddddddff/..dffffffffffd/...ddffffffdd');
  if(craft){
    S(h-11,v-11,silver?'...sswww/..swwwww/.swwww/.sss/ss/ss/s':'...ffsss/..fsssss/.fsssf/.fff/ff/ff/f');
    S(h-8,v-3,'.ffssss...sssf/..ddfff...fffdd/..kkkkk..kkkk/..Wg......Wg/.....dfffd/....fsssss/..dssff.fffs/.dff');
    S(h-4,v+5,'ss.......ss/.fff....ff/..fffffff');
  }
  if(silver||strike>.3||wind>.5)S(h-5,v+5,'.wwwwwwwwww/wkkkrrrkkkw/wkrrrrrrrkw/.kkrrrrrkk/..wwwwwww/...ddddd');
  if(silver)S(h-6,v-14,'s..s...s/.ssss.ss..s/.sssssssss/.sssssssss/..fffffff');
}
animal('gorilla',craft?42:38,gorilla);
animal('gorilla_silverback',craft?48:44,gorilla);


// Slither from the tail to the planted coil. The neck compresses into an S,
// then straightens toward the target as the head shoots forward.
function serpent({S,O,B,L,T,limb,t,w,step,phase,wind,strike,follow,hit,arc,cue,snap,flinch},id){
  const viper=id==='snake_viper',cobra=id==='snake_cobra',basilisk=id==='snake_basilisk';
  const hood=cobra||basilisk,titan=id==='snake_titan',ana=id==='snake_anaconda';
  const coils=id==='snake_python'||ana||titan;
  const radius=titan?5:ana?4:coils?3:2;
  const col=titan?'p':ana?'B':coils?'t':basilisk?'B':cobra?'d':viper?'D':'C';
  const light=titan?'v':ana?'D':coils?'c':basilisk?'l':cobra?'g':viper?'E':'D';
  const dark=titan?'z':coils?'A':basilisk?'e':cobra?'k':viper?'B':'B';
  const x=Q(2*step-2*hit),low=sin(t*4)*.6;
  const y=Q((titan?-27:ana?-24:coils?-20:basilisk?-22:hood?-20:-15)+(hood?-3:3)*wind+low+4*hit);
  // Spitters recoil erect. Constrictors keep purchase with the bottom coil
  // as the upper loop travels forward with the bite and tightens.
  const stretch=hood?strike:arc(.29,.45,coils?.81:.64);
  const u=x+Q(3-4*wind+(coils?13:viper?11:7)*stretch+(hood?-5:1)*follow+4*snap);
  const v=y+Q((coils?7:hood?2:5)*stretch-5*cue-2*follow);
  const end=coils?23:13;
  for(let i=0;i<=end;i++){
    const f=i/end,r=Q(1+f*radius),wave=sin(f*7+t*4+phase*w);
    const h=min(-1,Q((1-f)*(wave*(2+3*w)-3-6*flinch+2*stretch))-1);
    B(x+i-end,h-r*2,1,r*2+1,dark);
    B(x+i-end,h-r*2,1,r+1,col);
    if(i%5===2)B(x+i-end,h-r*2,1,r,light);
  }
  if(coils){
    for(let i=0;i<2;i++){
      const r=radius+8-i*3+Q(i*5*stretch),z=-radius-1-i*(radius+1)-(craft&&i?Q(2+2*wind+stretch):0),b=x-2-i*3+Q(i*7*stretch);
      if(painted){
        const roll=Q(2*sin(t*3+i+phase*w));
        limb([[b-r+2,z,2],[b-4,z-1+roll,radius],[b+4,z-roll,radius],[b+r-2,z-1,2]],
          [dark,0,0,0],[col,0,-1,1],[light,-1,-2,3]);
      }else{
        O(b,z,r,radius,dark);O(b,z-1,r-1,radius-1,col);
      }
      for(let j=-1;j<=1;j++){
        const h=b+j*(r-3)+2*sin(phase*w+t*3+i);
        T(h-2,z-2,h,z,1,light);
        if(craft){
          L(h-2,z-3,h,z-2,ana?'E':'w');
          L(h-1,z,h+2,z+1,dark);
        }
      }
    }
  }
  const spine=[];
  for(let j=1;j<=14;j++){
    const f=j/14,curve=1-stretch*(craft?.8:1);
    const dx=x+(u-x)*f+curve*sin(f*PI*2)*((coils?5:3)+3*wind+2*flinch);
    const dy=-radius-1+(v+radius+1)*f;
    spine.push([dx,dy,radius+1]);
    if(!painted)O(dx,dy,radius+1,radius,dark);
  }
  if(painted)limb(spine,[dark,0,0,0],[col,-1,-1,1],[light,-2,-2,3]);
  else for(const [dx,dy] of spine)O(dx,dy,radius,radius-1,col);
  if(cue){
    // The gulp travels down the spine from the jaw to the bottom coil.
    const [dx,dy]=spine[Q(cue*12)],lump=radius+Q(4*sin(PI*cue));
    O(dx,dy,lump+1,lump,dark);O(dx,dy,lump,lump-1,col);
  }
  for(let j=1;j<13;j++){
    const [dx,dy]=spine[j];
    O(dx+radius-1,dy,coils?1:0,1,light);
    if(j%3===0&&coils)B(dx-2,dy,3,1,dark);
  }
  if(hood){
    const width=Q((basilisk?9:7)+5*wind-3*strike-3*hit+2*follow);
    O(u-2,v+3,width,7,col);
    for(const j of [-1,1]){
      const p=u-2+j*(width-2);
      T(p,v,p,v+5,1,light);
      B(p,v+1,1,3,col);
      if(craft){
        T(p,v-1,u-2+j*(width-1),v+3,1,basilisk?'D':'f',0);
        L(p,v+2,p-j,v+5,basilisk?'F':'g');
        L(p,v+7,p-j*3,v+9,dark);
      }
    }
    S(u-4,v+6,'ggggg/.ggg/.ggg/..g');
    if(basilisk){
      S(u-6,v-7,'g...y...g/gg.gyg.gg/.ggggggg/..ggggg');
      for(let j=-1;j<=1;j++){
        const tipX=u-15-abs(j)*2,tipY=v+j*5;
        T(u-9,v+3+j*3,tipX,tipY,2,'l',0);
        if(craft){
          T(u-9,v+3+j*3,tipX+1,tipY,1,'C',0);
          L(u-10,v+2+j*3,tipX+1,tipY-1,'E');
        }
      }
    }
  }
  if(coils){
    O(u,v,8,5,dark);O(u+1,v-1,8,4,col);
    B(u-3,v-2,9,2,light);
    if(titan){
      S(u-9,v-9,'w........w/.ww......ww/..www....www/...yyy....yy/....yyyy..yy');
      S(u-5,v-2,'..wwwwww/.wkkkkkww/wwwkkkwww');
    }
    S(u,v-3,'kkkkk/ygkgy/.ggg');
    if(craft){
      S(u-6,v-5,titan?'...vvww/.vvwwvv/vv.....v/.z..z..W/..zz..zz/...zz':
        ana?'...DEEE/.DDDEEE/DD.....C/.A..A..W/..AA..AA/...AA':'...ccww/.ccwwcc/cc.....c/.A..A..W/..AA..AA/...AA');
      S(u-4,v+1,'..yyy/....yyyyyyy/.....aaa');
    }
    B(u+3,v+2,7,1,'k');
    if(ana||titan)S(u+7,v-2,titan?'..vv/.vvvv/.vkvk/pvvvvv':'..ll/.llll/.lklk/llllll');
    if(strike>.18||wind>.5||cue>.8){
      O(u+4,v+4,6,4,'G');
      S(u,v+2,'ww.....ww/.w.....w/..rrrrr/.rrrrrrr/.ww...ww/.ww...ww');
    }
  }else{
    O(u+1,v,5,3,col);
    if(craft){
      O(u+4,v+1,3,1,col);
      T(u-4,v-1,u,v-3,1,light,0);
      L(u-2,v,u-4,v+2,dark);
      B(u+6,v,1,1,'k');
    }
    if(viper)S(u-6,v-5,'l/.ll/..lll/...ll');
    B(u-1,v-1,6,1,'k');
    S(u+1,v,'gyk/ggk');
    B(u,v+2,6,1,'y');
    if(basilisk)S(u+1,v,'crk/cck');
    if(craft)S(u+1,v,'W.../..k/..yy/..a');
    if(strike>.15||wind>.5){
      S(u,v+3,'GwwGGw/GwGGGw/.rrrr');
      if(hood&&strike>.2)S(u+4,v+4,'lE/.ll');
    }
  }
  if(!hood&&(sin(9*t)>.06||strike>.1)){
    const h=u+(coils?8:5),b=v+(strike>.15||wind>.5?5:2);
    L(h,b,h+4+2*strike,b,'r');S(h+5+2*strike,b-1,'r/./r');
  }
  if(hood)return {x:u+6,y:v+4}
}
animal('snake snake_viper',19,serpent);
animal('snake_cobra',24,serpent);
animal('snake_basilisk',30,serpent);
animal('snake_python',26,serpent);
animal('snake_anaconda',30,serpent);
animal('snake_titan',36,serpent);

// Low swimmers. Rotate the jaws around the cheek instead of stretching the snout.
function crocodile({S,T,B,O,L,t,w,step,lift,wind,strike,follow,hit,arc,phase,cue,leap,snap,flinch},id){
  const terror=id==='gator_terror',young=id==='lizard_caiman';
  const skin=terror?'A':young?'t':'C',dark=terror?'d':young?'e':'B',light=terror?'t':young?'C':'D';
  const x=Q(5*strike-3*wind+3*snap),y=Q(-abs(lift)-2*hit-2*leap+wind);
  const length=young?10:terror?17:14;
  const root=x-(young?7:10);
  let u=root,v=y-9;
  const swing=max(arc(.08,.4,.84),leap,cue);
  for(let i=1;i<=17;i++){
    const f=i/17,h=root-i+Q(2*swing*f),z=y-9+Q(f*(3+(3+2*w)*sin(phase*w+t*4-f*4)
      -(terror?12:7)*swing+4*follow-7*flinch));
    const wide=Q(4-4*f);
    T(u,v,h,z,wide,dark);
    if(wide)T(u,v-1,h,z-1,wide-1,skin);
    if(i%4===2)B(h,z-wide-1,2,wide+1,light);
    u=h;v=z;
  }
  for(const j of [-1,1]){
    const a=x+j*8-3,h=a-j*step*3-5*leap,foot=-3-4*cue-2*max(0,-j*lift);
    T(a,y-7,h,foot,2,dark);
    B(h-2,foot+1,6,2,'A');
  }
  O(x-2,y-10,14,6,dark);
  O(x-2,y-12,14,6,skin);
  B(x-7,y-7,17,2,'y');
  for(let i=0;i<=4;i++){
    const a=x-13+4*i,b=y-17+(i===0?2:0);
    T(a,b,a-2,b-(terror?6:young?1:3),1,light,0);
    B(a-1,b+1,2,1,light);
  }
  for(const j of [-1,1]){
    const thigh=x+j*8-1,toe=Q(thigh+j*4*step-7*leap+4*j*strike),plant=Q(-3-max(0,j*lift)*2-5*cue-3*leap);
    T(thigh,y-9,toe-3,y-7,2,skin);
    T(toe-3,y-7,toe,plant-1,2,dark,1);
    S(toe-1,plant,'BBCC/BBBBB/.yByBy');
  }
  const jaw=x+7+Q(4*strike+3*leap+snap*2),cheek=y-11-Q(3*wind+follow+2*flinch-3*strike);
  // A clamped jaw stays shut throughout the actual death roll.
  const gape=Q((1-cue)*(1-strike)*(3+max(12*arc(0,.28,.435),9*leap)+4*follow+2*hit+sin(t*4)));
  O(jaw,cheek-1,6,6,skin);
  for(let i=0;i<length;i++){
    const f=i/length,h=Q(cheek+2+gape*.38*f);
    const top=Q(cheek+1-gape*.8*f);
    B(jaw+i,top,1,h-top+1,'G');
    B(jaw+i,h,1,3,dark);B(jaw+i,h,1,1,'y');
    if(i%4===1&&h>top+2)B(jaw+i,h-2,1,2,'w');
    B(jaw+i,top-4,1,5,skin);B(jaw+i,top-4,1,1,light);
    if(i%4===3)B(jaw+i,top+1,2,terror?3:2,'w');
  }
  S(jaw+length-3,cheek-5-gape*.8,terror?'..tt/.tAA/ABAA/AAAA':'..DD/.DCC/CkCC/CCCC');
  S(jaw-1,cheek-8,terror?'..ttt/.ttttt/kkkkkk/rwwkk/.rrr':young?'.CCCC/.tDDDD/tttttt/tykktt/.ykk':'.DDD/DDDDD/CCCCC/Cyykk/Cgykk');
  if(terror){
    T(jaw-4,cheek-5,jaw-9,cheek-12,2,'o',0);
    S(jaw+length-7,cheek+1-gape*.6,'ww/ww/w');
  }
}
// The jaw opens at a single hinge. A thin edge of sky remains between
// its two arcs at the peak of the wind-up. Rolling clamps it closed.
function riverHunter({S,T,B,O,L,gait,limb,t,w,step,lift,wind,strike,follow,hit,arc,phase,cue,leap,snap,flinch},id){
  const terror=id==='gator_terror',young=id==='lizard_caiman';
  const skin=terror?'A':young?'t':'C',dark=terror?'d':young?'e':'B',light=terror?'t':young?'C':'D';
  const fleck=terror?'c':young?'D':'E',shade=terror?'k':'A';
  const turn=max(arc(.1,.39,.8),leap,cue);
  const x=Q(6*strike-4*wind+3*snap),y=Q(-abs(lift)*1.5-2*hit-4*leap+2*wind);
  const slender=wildArt&&young;
  const hip=x-11,shoulder=x+7,spine=y-(slender?12:15);
  let hx=hip,hy=spine;
  for(let i=1;i<=22;i++){
    const f=i/22,tx=hip-i+Q(f*f*(6*turn+5*wind));
    const ty=Q(spine+3+4*sin(PI*f)+f*((2+3*w)*sin(phase*w+t*4-f*3)-(terror?15:10)*turn-10*flinch)-(slender?12*f*f:0));
    const b=Q((slender?4:5)*(1-f));
    T(hx,hy,tx,ty,b,dark);
    if(b)T(hx,hy-1,tx,ty-1,b-1,skin);
    if(i%4===1&&b>1)T(tx,ty-b+1,tx-2,ty-b-2,1,light,0);
    hx=tx;hy=ty;
  }
  function legs(far){
    for(const j of [-1,1]){
      const a=(j===1?shoulder:hip)-3*far;
      if(painted){
        const [pace,up]=gait(j>0,far,2.78);
        const elbow=a-3+Q(2*pace-3*up),bend=spine+Q(4-2*leap-3*cue-2*up);
        const toe=a+Q(5*pace+3*j*strike+1+4*leap-3*wind);
        const floor=Q(-4-far-3*up-4*cue-4*leap);
        limb([[a,spine,4],[elbow,bend,3],[toe,floor,1]],
          [far?shade:dark,0,0,0],[far?dark:skin,-1,-1,1],[far?dark:light,-2,-2,3]);
        B(toe-1,floor+1,6,1,far?shade:skin);
        for(let k=0;k<3;k++)L(toe+2*k,floor+2,toe+2*k+1,floor+3-(k%2),far?dark:terror?'w':'y');
        continue
      }
      const elbow=a-4+Q(j*step*3),bend=spine+Q(4-2*leap-3*cue);
      const toe=a+Q(j*((far?-1:1)*step*5+3*strike)+1+4*leap*j-3*wind);
      const floor=Q(-4-far-3*max(0,(far?-1:1)*j*lift)-4*cue-4*leap);
      T(a,spine,elbow,bend,3,far?shade:dark);
      T(elbow,bend,toe,floor,2,far?shade:dark,1);
      if(far){B(toe-1,floor+1,6,2,shade);continue}
      T(a-1,spine-2,elbow,bend-1,2,skin,1);
      L(a-3,spine-3,elbow-1,bend-2,light);
      L(elbow-1,bend,toe,floor,skin,2);
      B(toe-1,floor+1,6,1,skin);
      for(let k=0;k<3;k++)B(toe+k*2,floor+2,1,2,terror?'w':'y');
    }
  }
  legs(1);
  O(x-2,spine,16,slender?5:7,dark);
  O(x-3,spine-2,15,slender?5:7,skin);
  L(x-7,spine+4,x+7,spine+4,young?'a':'y',2);
  for(let i=0;i<7;i++){
    const h=hip-3+i*4,b=spine-7+Q((i-3)**2*.35);
    const tall=terror?6+i%2:young?2:3;
    T(h,b,h-2,b-tall,1,light,0);
    B(h-2,b+1,4,2,light);B(h-2,b,2,1,fleck);
    B(h+1,b+3,2,2,dark);
    if(terror)B(h-2,b-tall,1,3,'J');
  }
  legs(0);
  const jaw=shoulder+Q((slender?7:4)*strike+3*leap+snap*2);
  const cheek=spine-Q(3*wind+follow+2*flinch-2*strike+(slender?4+lift:0));
  const length=young?16:terror?23:20;
  const gape=Q((1-cue)*(1-strike)*(4+max(15*wind,8*leap)+3*follow+3*hit+sin(t*4)));
  O(jaw+2,cheek,8,7,dark);
  O(jaw+2,cheek-1,8,6,skin);
  for(let i=2;i<=length;i++){
    const f=(i-2)/(length-2);
    const top=Q(cheek-gape*.78*f),bottom=Q(cheek+2+gape*.25*f);
    B(jaw+i,bottom,1,4,dark);B(jaw+i,bottom+1,1,2,terror?'s':'y');
    B(jaw+i,bottom,1,1,'G');
    if(gape>5&&i<9)B(jaw+i,top,1,bottom-top+1,'G');
    if(gape>9&&i<12)B(jaw+i,bottom-1,1,1,'I');
    if(i%4===3&&bottom-top>=4)B(jaw+i,bottom-2,1,2,'w');
    B(jaw+i,top-4,1,5,skin);B(jaw+i,top-4,1,1,light);
    B(jaw+i,top,1,1,dark);
    if(i%4===1){
      B(jaw+i,top+1,2,1,'w');
      B(jaw+i,top+2,1,terror?2:1,'w');
      B(jaw+i,top-3,1,1,dark);
    }
  }
  const tip=jaw+length-4,nose=cheek-7-Q(gape*.78);
  S(tip,nose,terror?'..tt/.tAtt/ttkkAt/AAkkAA/AAAAAA/.AAAA/..dd':young?'..CC/.CCtt/Ctkktt/ttkktt/tttttt/.tttt/..ee':'..DD/.DDCC/DCkkCC/CCkkCC/CCCCCC/.CCCC/..BB');
  S(jaw-2,cheek-10,terror?
    '...ttt/..tttttt/.tAAAtAAA/AtttAAAAA/AAkkkkkkk/AArwwkrAA/.ArrrkAA/.AAAAAA/..ddddd':
    young?'...CCC/..CDDDCC/.CtCCttt/ttttttttt/ttekkkkke/ttgywkktt/.tgygkktt/.tteettt/..eeee':'...DDD/..DEEDDD/.DCCCCCC/DCCCCCCCC/CCBkkkkkB/CCgywkkCC/.CgygkkCC/.CCBBCCC/..BBBB');
  if(terror){
    T(jaw-3,cheek-8,jaw-8,cheek-14,2,'o',0);
    T(jaw-4,cheek-6,jaw-9,cheek-11,2,'u',0);
    S(jaw+length-7,cheek+1-Q(gape*.63),'ww/ww/w');
  }
}
animal('lizard_caiman',craft?29:25,craft?riverHunter:crocodile);
animal('gator',craft?32:27,craft?riverHunter:crocodile);
animal('gator_terror',craft?35:30,craft?riverHunter:crocodile);

// Raised heads and alternating pairs of splayed toes. The gecko actually drops
// its pale tail when the simulator spends its second wind.
function lizard({S,T,L,O,B,limb,gait,t,w,step,lift,wind,strike,follow,hit,phase,cue,snap,flinch},id,s){
  const frill=id==='lizard_frill',drake=id==='lizard_drake',komodo=id==='lizard_komodo';
  const heavy=drake||komodo;
  const skin=drake?'I':komodo?'B':'D',light=drake?'o':komodo?'C':'E',dark=drake?'G':komodo?'A':'C';
  const x=Q(4*strike+3*snap-wind),y=Q(-abs(step)*(heavy?1:2)-hit)-(craft?3:0);
  const hip=Q(x-6),neck=Q(x+3+2*strike),back=y-(heavy?10:7);
  const shed=id==='lizard'&&s.unit?.ts?.wind;
  let h=hip,v=back;
  for(let i=1;i<=(shed?5:15);i++){
    const f=i/15,b=Q(hip-i+f*f*(4-6*strike)),q=Q(back+sin(f*4)*2+
      f*((3+w*2)*sin(t*5+phase*w-i*.28)-3-8*flinch-5*wind+4*follow));
    T(h,v,b,q,Q((1-f)*(heavy?4:2)),i>6&&!heavy?light:skin);
    h=b;v=q;
  }
  function feet(far){
    for(const j of [-1,1]){
      const [pace,lift]=gait(j>0,far,2.92);
      const base=x+6*j-(far?2:0),knee=base-4+Q(2*pace),h=back+2-Q(2*lift);
      const toe=base+Q((heavy?4:5)*pace+4*j*strike),foot=-3-Q(lift*3)-far;
      limb([[base,back,heavy?3:2],[knee,h,2],[toe,foot,1]],
        [dark,0,0,0],[far?dark:skin,-1,-1,1],[far?skin:light,-1,-2,2]);
      S(toe-1,foot,far?(drake?'HHH/.HHHH':'CCC/.CCCC'):drake?'JII.JJ/.IIII/..I.I':'CD..EE/.DDDD/..D.D');
    }
  }
  if(painted)feet(true);
  else for(const j of [-1,1])T(x-1+6*j,back,x-3+j*(6-3*step),-3-3*max(0,-j*lift),2,dark,1);
  O(x-1,back,heavy?12:9,heavy?6:4,dark);
  O(x-1,back-1,heavy?12:9,heavy?6:4,skin);
  for(let i=0;i<4;i++){
    const a=hip-2+i*4,b=back-(heavy?6:4);
    T(a,b,a-1,b-(drake?5:heavy?2:1),1,light,0);
  }
  if(painted)feet(false);
  else for(const j of [-1,1]){
    const a=x+6*j,b=a-3+(heavy?3:5)*j*step+j*4*strike,foot=Q(-2-max(0,lift*j)*3);
    T(a,back,b,back+2,heavy?2:1,light);
    T(b,back+2,b+2,foot-1,1,dark);
    if(craft){
      L(b-1,back+2,b+1,foot-1,skin);
      L(b+4,foot,b+7,foot-2,light);
    }
    B(b+1,foot,5,1,skin);B(b+2,foot+1,3,1,light);
  }
  if(craft){
    for(let i=0;i<3;i++){
      const a=hip-2+i*4,b=back-(heavy?6:4);
      T(a,b,a+2,b+2,1,light,0);
      L(a+1,b+2,a+2,b+3,dark);
      B(a+1,b,1,1,drake?'g':komodo?'D':'F');
    }
  }
  const u=neck+Q(3+3*strike-3*wind+2*snap+2*cue);
  const z=y+Q((frill?-18:heavy?-15:-16)+4*strike+2*follow-3*wind-(drake?1:3)*cue);
  T(neck,back-2,u,z,heavy?4:3,skin);
  T(neck+3,back-1,u+2,z,1,komodo?'o':'y',2);
  if(frill){
    const r=Q(9+2*strike-3*hit+.6*sin(5*t)+5*cue);
    for(let i=0;i<12;i++){
      const f=i*PI/6;
      T(u-2,z+1,u-2+cos(f)*r,z+1+sin(f)*r,4,'g',1);
    }
    O(u-2,z+1,r-2,r-2,'I');
    for(let i=-3;i<=3;i++)T(u-4,z+1,u-2+cos(PI+i*.6)*(r-1),z+1+sin(PI+i*.6)*(r-1),1,'o',0);
  }
  if(drake){
    T(u,z-1,u-8,z-11,3,'y',0);
    T(u+5,z-2,u+1,z-9,2,'w',0);
    S(u-9,z-6,'o/ooor/.rroo/.rrrooo/..rrrrr');
  }
  O(u,z,heavy?7:5,heavy?5:4,skin);
  B(u+1,z,heavy?9:6,4,skin);B(u+1,z+2,heavy?10:6,1,'k');
  B(u+1,z+3,heavy?9:5,1,'y');
  S(u-2,z-3,drake?'kkkkkk/wggkk/.ggkk':komodo?'AAAAAA/.gykk/.ggkk':'.CCC/DDyyk/DDygk/.Dgg');
  if(craft){
    T(u-5,z-1,u-1,z-(heavy?5:4),1,light,0);
    L(u-4,z+2,u-2,z+3,dark);
    B(u-1,z-2,1,1,'W');if(!heavy)B(u,z-2,2,2,'k');B(u+(heavy?8:5),z,1,1,dark);
    if(heavy)S(u+3,z-1,drake?'JJJJg/JJJJ':'CCCCD/CCCC');
    else S(u+2,z-1,'..E/..D');
  }
  if(strike>.25||frill||drake||cue){
    S(u+1,z+3,'wwGGGww/wGrrrGw/.rrrrr/..ooo');
    if(drake&&cue>.2)S(u+3,z+4,'oyyygoo/.gggyy');
  }
  if(komodo){
    S(u+6,z+4,'.....l/...lll/..ll.l/..l');
    if(sin(8*t)>0)S(u+8,z+2,'......r/rrrrrr/......r');
  }
  if(drake)return {x:u+9,y:z+4}
}
animal('lizard',craft?23:21,lizard);
animal('lizard_frill',craft?30:28,lizard);
animal('lizard_komodo',craft?24:22,lizard);
animal('lizard_drake',craft?29:27,lizard);


// Tadpole to frogs. Frogs throw the back feet out behind the belly, then tuck
// them in before the forefeet meet the ground. The throat leads each croak.
animal('tadpole',16,({S,O,T,B,limb,t,w,phase,wind,strike,hit,snap,flinch,follow})=>{
  const x=Q(3*strike+2*snap-2*wind),y=Q(-7+sin(6*t)-hit);
  let u=x-1,v=y;
  if(painted){
    const fin=[],spine=[];
    for(let i=0;i<=6;i++){
      const f=i/6,a=x-1-f*(18-4*wind-5*flinch+3*strike);
      const h=y+f*((4+2*w)*sin(7*t+w*phase-5*f)-5*wind-4*flinch+4*strike-4*follow);
      fin.push([a,h,3*sin(PI*f)]);spine.push([a,h,0]);
    }
    limb(fin,['B',0,0,0],['C',0,-1,1]);
    limb(spine,['E',0,0,0]);
  }else if(craft){
    const span=Q(18-4*wind-5*flinch);
    for(let i=0;i<span;i++){
      const f=i/span,b=x-1-i;
      const h=y+Q(f*((4+w)*sin(7*t+w*phase-5*f)-5*wind-4*flinch+2*strike));
      const fin=Q(3*sin(PI*f));
      B(b,h-fin,1,2*fin+1,'B');
      B(b,h-fin,1,fin+1,'C');
      T(u,v,b,h,0,i<11?'D':'E');
      u=b;v=h;
    }
  }else for(let i=1;i<=12;i++){
    const b=x-1-i+Q((wind+flinch)*i*.53);
    const h=y+Q((i/4)*((1+w)*sin(8*t+w*phase-i*.56)-2*wind-2*flinch+strike));
    T(u,v,b,h,1+Q(sin(i*PI/12)),'C');
    T(u,v,b,h,0,'E');u=b;v=h;
  }
  O(x+3,y,6,5,'C');O(x+3,y-1,6,4,'D');O(x+4,y+2,4,2,'F');
  S(x,y-7,'.DDD/DDwwk/Dwwkk/Dwwkk/DDwww');
  S(x+5,y,'..kk/.kk');S(x,y+4,'D/CC');
  if(craft)S(x-1,y-7,'..EE/.EFF/.FwWk/..wkkk/EEwww.EF/..DDV..EE/..DVV');
  if(painted){
    S(x-2,y+1,'.DFFF/CCEFF/.BCDD');
    if(strike>.2)S(x+6,y,'kkk/Gnr/.FF');
    if(flinch>.42)S(x,y-5,'EEEE/CCCC/DDDD');
  }
});
function amphibian({S,B,O,L,T,limb,t,w,step,lift,wind,strike,follow,hit,arc,leap,cue,snap,flinch},id){
  const dart=id==='tadpole_dart',gas=id==='tadpole_gasbag',toad=id==='tadpole_toad',bull=id==='frog_bull',devil=id==='frog_devil';
  const big=bull||devil||gas||toad;
  const skin=dart?'b':gas?'e':toad?'A':devil?'I':bull?'B':'C';
  const bright=dart?'c':gas?'t':toad?'f':devil?'o':bull?'C':'D';
  const shade=dart?'k':gas||toad?'A':devil?'G':'B';
  const jump=sin(PI*leap),kick=sin(PI*min(1,leap*1.6));
  const x=Q(3*strike-2*wind+3*snap),y=Q(-jump+wind+hit+w*(1-jump))-(craft?2:0);
  const sleek=wildArt&&dart,broad=wildArt&&devil;
  const n=big?10:sleek?6:7,back=y-(big?11:sleek?11:9);
  const u=x+Q((sleek?7:4)+strike*(sleek?6:3)+2*jump),v=back-Q((dart?6:4)-follow+hit+2*wind+4*cue);
  // Far foot and folded haunch
  if(painted){
    const heel=x-7-Q(8*kick),pad=-3-Q(4*jump);
    limb([[x-4,back,3],[heel,pad-2,2],[heel+4,pad,1]],[shade,0,0,0]);
    limb([[x+3,back,2],[x+2,pad-2,2],[x+5+7*jump,pad,1]],[shade,0,0,0]);
  }else T(x-5,back,x-4,min(-2,y-2),1,shade);
  O(x-2,back,n+1,n-1,skin);
  O(x-3,back-2,n-1,n-3,bright);
  if(sleek){
    T(x-2,back,u-2,v+2,4,'b',3);
    L(x-5,back-4,u-3,v,'c',2);
  }
  if(dart||bull){
    S(x-10,back-4,'.kk/kkkk/kkk...kk/......kk');
  }
  if(toad||gas){
    const r=Q((gas?8:wildArt?7:5)+sin(t*4)-2*hit+wind+2*snap-3*cue);
    if(wildArt&&toad){
      O(x-13,back-3,5,6,'A');O(x-14,back-4,4,5,'D');
      S(x-17,back-9,'..EE/.EFF/EEF/.E');
    }
    O(x-7,back-6,r,r,skin);
    O(x-7,back-7,r-1,r-1,'D');
    if(r>2)O(x-7,back-8,r-2,r-2,'l');
    S(x-10,back-8-r*.5,'..ww/.ww/ww');
    if(gas){
      O(x-11,back+1,5,4,'D');
      O(x-12,back,4,3,'E');
      S(x-8,back-11-r,'.ll/ll./.ll./..ll/.ll');
      if(wildArt){
        // The upper pouch deflates on the belch, leaving the smaller
        // air sacs visible along the side.
        const side=x-14-Q(2*wind+2*step),c=back-10-Q(1.3*sin(t*4)-3*cue);
        O(side,c,6,7,'e');O(side-1,c-1,5,6,'C');O(side-1,c-2,4,5,'D');
        S(side-5,c-6,'..EEE/.EEFEE/.EFE/EF');
        S(side-2,c+1,'..CCC/.CC...C/.B...C');
      }
    }
  }
  const pulse=Q(1.1*sin(t*4)+4*wind-2*strike+5*cue+flinch),chin=broad?6:sleek?4:big?8:5;
  const throatX=u+Q(bull?2:1),throatY=min(-chin-1,back+3,wildArt?-chin-max(0,Q(pulse*.5)):0);
  O(throatX,throatY,chin+pulse,chin-2+max(0,pulse*.5),bull?'g':toad||gas?'l':devil?'j':'F');
  if(sleek||broad)T(u,v+2,throatX,throatY,3,broad?'j':'F');
  if(craft){
    const rim=Q(chin+pulse);
    if(rim>1)S(throatX+rim-3,throatY-1,devil?'h/hh/.h':toad||gas?'F/FF/.F':'W/WW/.W');
    B(throatX-2,throatY+chin-2,4,1,toad||gas?'D':devil?'m':'a');
  }
  if(bull)S(throatX+3,throatY-1,'.y/.yy/.yy/yy');
  O(u,v,broad?13:big?10:7,5,skin);O(u,v-1,broad?13:big?10:7,4,bright);
  if(devil){
    if(broad){
      S(u-13,v-14,'w.......................w/ww.....................ww/.wy...................yw/.wyy.................yyw/.gyyy...............yyyg/..gyyg.............gyyg/..oggyy...........yyggo/...ogggo.........ogggo/....oggoo.......ooggo');
      S(u-9,v+1,'IIIIIkkIIIIIIIIII/IIwwkkkkkkkkkkwwI/.IIwGGGrrrGGGwwI/..JIIIIIIIIIIIJ');
    }else S(u-8,v-13,'w.............w/ww...........ww/.wy..........yw/.wyy........yyw/..yyyo....oyyy/...ooo....ooo');
  }
  // The eyes pop up independently of the jaw.
  for(const j of [1,-1]){
    const cx=u+j*(broad?7:big?5:4),cy=v-4+Q(4*flinch-2*wind-j*jump);
    O(cx,cy,3,4,skin);
    if(craft)S(cx-2,cy-4,devil?'.gg/ooog':toad?'.ss/fffs':dart||gas?'.cc/tttc':'.EE/CDDE');
    if(big){
      S(cx-2,cy-1,devil?'kkkkk/ggkkg/.ggg':'kkkkk/wwkkw/.www');
      B(cx-2,cy-2,4,1,bright);
    }else{
      S(cx-2,cy-2,craft?'.www/wwWkk/wwkkk/.www':'.www/wwkk/wwkk/.ww');
    }
  }
  const lips=u+(big?4:3),mouthY=v+2;
  if(strike>.18||follow>.7||cue>.18){
    O(lips,mouthY,big?6:4,2+2*cue,'G');L(lips-2,mouthY+1+2*cue,lips+3,mouthY+1+2*cue,'r',2);
    if(devil)S(lips-4,mouthY-1,'ww......ww/w........w');
  }else{
    S(lips-4,mouthY-1,'k......kk/.kkkkkkk');
  }
  const knee=x-(sleek?9:craft?7:5)-Q(painted?3*kick-2*wind:0);
  const toe=Q(x-(sleek?16:craft?12:8)-(big?10:8)*kick-3*strike),foot=Q(-2-3*jump);
  T(knee,back+1,toe-2,foot-3,2,shade);
  O(knee,back+2,big?6:4,big?5:4,skin);
  O(knee,back+1,big?4:3,big?4:3,bright);
  if(craft){
    // Knee rises over the folded shin. The ankle stretches with the jump.
    T(knee-4,back+2,toe-2,foot-2,2,shade,1);
    T(knee-4,back+2,toe-2,foot-3,1,skin,1);
    T(toe-2,foot-2,toe+3,foot,1,bright,0);
    L(toe-1,foot-1,toe-4,foot-4,bright);
    L(toe+2,foot-1,toe+5,foot-2,bright);
    const glint=devil?'g':toad?'s':dart?'i':gas?'c':bull?'D':'E';
    T(knee-3,back,knee+1,back-2,1,bright,0);
    L(knee-3,back,knee-1,back-2,glint);
    B(knee+1,back-1,2,1,glint);
    B(knee-1,back+2,2,1,skin);
    B(knee-3,back+3,1,1,skin);
    if(!dart&&big)B(knee+2,back+1,1,1,shade);
    if(!big||bull)S(u-6,v+1,dart?'.k.k/kkk':'CD.D/.CC');
  }
  if(dart)S(knee-2,back,'kkk/kkk/...kk');
  B(toe-2,foot,7,1,bright);B(toe+1,foot+1,5,1,skin);
  const reach=Q(x+(sleek?11:broad?14:craft?6:4)+4*strike+7*jump+step),palm=Q(foot-3*jump-3*flinch);
  if(painted){
    limb([[x+1,back+2,3],[x-1+2*jump,back+6-3*jump,2],[reach,palm-1,1]],
      [shade,0,0,0],[skin,0,-1,1],[bright,-1,-2,2]);
  }else if(craft){
    T(x+1,back+2,x-1,back+6,2,skin,2);
    T(x-1,back+6,reach,palm-1,2,skin,1);
    L(x-2,back+5,reach-1,palm-1,bright);
  }else T(x+1,back+2,reach,palm-1,2,skin,1);
  S(reach-1,palm,dart?'ccccc/c.c.c':devil?'ooooo/o.o.o':gas||toad?'ttttt/t.t.t':'DDDDD/D.D.D');
  return {x:lips+3,y:mouthY+1}
}
animal('frog tadpole_dart',craft?24:22,amphibian);
animal('tadpole_toad frog_bull',craft?26:24,amphibian);
animal('tadpole_gasbag',craft?32:30,amphibian);
animal('frog_devil',craft?30:28,amphibian);


// Hedgehogs. In the shooting forms, the shoulders compress and the whole
// fan rakes forward. The darkest quills stay visible behind the pale tips.
function hedgehog({S,O,B,T,L,gait,t,w,step,lift,wind,strike,follow,hit,cue,snap,flinch},id){
  const small=id==='hedgehog',rake=id==='hog_quill',ball=id==='hog_thornback';
  const radius=small?7:9;
  const x=Q((rake||ball?-3:3)*strike-wind+snap*2),y=Q(-abs(step)-hit);
  const u=x-2,v=y-(ball?15:radius+2)+Q(2*wind+2*flinch);
  const coat=small?'m':rake?'d':ball?'G':'j';
  for(const j of [-1,1]){
    if(painted){
      const [pace,rise]=gait(j>0,true,2.77),toe=u+3*j+Q(3*pace),sole=-4-Q(2*rise);
      T(u+3*j,v+3,toe,sole,1,'M');
      S(toe-1,sole,'NNNN/MNMM');
    }
    const h=u+j*(5+step*2),z=-3-2*max(0,lift*j);
    T(u+j*4,v+4,h,z,1,'G');B(h-1,z,4,2,'m');B(h,z+2,3,1,'h');
  }
  const n=small?8:ball?16:10;
  for(let i=0;i<n;i++){
    const f=i/(n-1),phase=sin(t*4-i)*.04;
    const a=rake?(-2.27+1.53*f+.59*strike-.5*wind):ball?(-3.6+f*4.8+strike*.44):
      (-3.34+f*2.74+phase+flinch*.36);
    const width=Q(radius*(small?1.48:ball?1.78:2)+flinch*4+6*cue+wind+(i%2?1:0)-3*follow);
    const l=cos(a),s=sin(a);
    const tipX=u+width*l+(rake?7:0),tipY=min(-3,v+width*s);
    const hx=u+width*l*.64+(rake?5:0),hy=v+width*s*.64;
    T(u+radius*.6*l,v+radius*.6*s,tipX,tipY,2,small?'m':rake?'w':'a',0);
    T(hx,hy,tipX,tipY,1,ball?'r':small?'j':'d',0);
    if(craft){
      L(u+radius*.6*l,v+radius*.6*s,hx,hy,small?'G':ball?'H':rake?'s':'j');
      L(hx,hy,hx+2*l,hy+2*s,ball?'o':small?'a':'f');
    }
    if(!small)L(Q(hx-l),Q(hy-s),Q(hx+l),Q(hy+s),'w');
    else if(painted)L(hx,hy,tipX,tipY,i%2?'a':'4');
  }
  O(u,v,radius+1,radius,coat);
  O(u+1,v-1,radius,radius-2,small?'j':rake?'f':ball?'m':'u');
  for(let i=0;i<3;i++){
    const a=u-5+i*4;
    T(a,v,a+(rake?4:-2),v-5,1,small?'m':ball?'r':'y',0);
  }
  const fx=u+radius-2+Q(strike-4*flinch-2*wind),fy=min(-7,v+2+Q(follow+3*flinch));
  if(flinch>.45)O(u+radius-4,v+3,5,5,coat);
  O(fx,fy,5,5,'a');
  S(fx-4,fy-4,'..mam/.mhhaaa/.mmmaaaa/.aayyyyaa/.ayyykkyyy/.ayywkkyyykk/..yyhhyyykkk/...yyyyyy/....aaa');
  if(craft){
    for(let i=0;i<3;i++){
      const a=u-6+i*3;
      T(a,v+3,a-3,v,1,coat,0);
      L(a,v+2,a-2,v,ball?'o':small?'a':rake?'s':'y');
      L(a,v-5,a+1,v-3,ball?'o':small?'j':rake?'s':'a');
    }
    S(fx-5,fy-6,'..jj/.jaaj/jhVVaj/mhVjaa/.mmaaay/..mayy/..ayyyWk/..ayyykk/.myyVV/..ayy');
    S(fx+6,fy+1,'.fk/kkk');
  }
  if(!small)L(fx,fy-2,fx+3,fy,'m');
  else if(painted){
    const [pace,rise]=gait(false,false,2.77);
    S(u-7+Q(2*pace),-5-Q(2*rise),'..jj/.j44/.4NN/.Nhh/Mxxx');
  }
  if(rake||ball)return {x:u+radius+4,y:v-5}
}
animal('hedgehog',20,hedgehog);
animal('hog_porcupine hog_quill',30,hedgehog);
animal('hog_thornback',32,hedgehog);

function armored({S,O,B,T,L,gait,limb,t,w,step,lift,wind,strike,follow,hit,arc,flinch,snap},id){
  const little=id==='hog_armadillo',club=id==='hog_ankylo';
  const x=Q(-2*wind-3*hit+3*strike),y=Q(-abs(lift)*2-hit);
  const u=x-2,v=y-(little?craft?14:11:club?14:16),rx=little?10:club?17:15,ry=little?8:club?10:14;
  const shade=club?'d':'m',mid=club?'f':'j',pale=club?'s':'a';
  // The armadillo tucks under its plates. Club tails follow the hip
  // through half a turn and hit on the same side as the actual target.
  const turn=little?0:arc(.23,.43,.87),side=1-2*turn,near=turn>.05;
  function tail(){
    const swing=little?0:arc(.29,.45,.91),tip=1-2*swing;
    let a=u-(rx-4)*side,b=v+2;
    for(let i=1;i<=9;i++){
      const f=i/9,h=u-(rx-4)*side-(little?craft?14:8:13)*f*tip+(little?(craft?4:9)*strike*f*f:0);
      const z=Q(v+2+f*((little?2:-4)-12*follow+(little?1:4)*wind+sin(t*4-f)*2+6*snap)+
        7*sin(swing*PI)-6*strike*f);
      T(a,b,h,z,little?1:2,i%3===0?mid:shade,little&&i>6?0:little?1:2);
      a=h;b=z;
    }
    if(!little){
      O(a,b,club?6:4,5,shade);
      O(a,b-1,club?5:3,3,mid);
      S(a-3,b-3,club?'.ww/ww..s/.ss':'.yy/yy/.aa');
      if(club)for(const j of [-1,1])T(a-3*tip,b+2*j,a-8*tip,b+5*j,2,'w',0);
    }
  }
  if(!near)tail();
  for(const j of [-1,1]){
    const toe=u+(rx-4+3*step-(little?4*flinch:3*turn))*j,sole=Q(-3-3*max(0,lift*j)-(little?4*flinch:0));
    if(painted&&little){
      for(let far=1;far>=0;far--){
        const [pace,rise]=gait(j>0,far,2.67);
        const foot=Q(u+(6-4*flinch)*j+4*pace+2*strike-3*far);
        const floor=Q(-3-3*rise-4*flinch-far);
        limb([[u+5*j,v+3,3],[u+3*j+2*pace,v+7,2],[foot,floor-1,2]],
          ['M',0,0,0],[far?'N':'4',-1,-1,1]);
        S(foot-2,floor,far?'NNNNN/MNMMM/MMMM':'4NNN/4444a/MNaay');
      }
      continue
    }
    if(craft&&little){
      T(u+j*(rx-5),v+3,toe-1,sole-1,2,shade,1);
      L(toe-2,sole-3,toe,sole-1,'N');
      S(toe-2,sole,'4NNN/4444a/MNaay');
      continue;
    }
    T(u+j*(rx-5),v+3,toe,sole-1,little?2:3,shade,2);
    S(toe-2,sole,club?'fffff/fsssss/swswsw':'jjjjj/jajaja/ayayay');
  }
  O(u,v,rx,ry,shade);
  O(u,v-2,rx,ry-1,mid);
  O(u-2,v-3,rx-3,ry-3,pale);
  if(little){
    if(painted){
      // Plates slide over the previous rim as the animal curls.
      for(let i=2;i>=-2;i--){
        const h=u+i*3,top=v-8+abs(i);
        const lip=h+i+Q(2*strike-step-i*flinch);
        limb([[h,top,1],[h+1,v-4,2],[lip,v+2,2],[lip-1,v+4,1]],
          ['N',0,0,0],['j',-1,-1,1]);
        L(h,top,h+1,v-3,'a',2);
        L(h+1,v-3,lip,v+2,'j',2);
        L(h,top,h+1,top+2,'S');
        B(lip-1,v+2,2,1,'4');
      }
    }else for(let i=-2;i<=2;i++){
      const h=u+i*3;
      L(h,v-8+abs(i),h+i,v+2,'j');
      B(h+i,v+2,2,2,'m');
    }
    S(u-6,v-7,'..yy/.yy/yy');
    if(craft){
      S(u-11,v+1,'..NNN44a/.NN44444/NN44444N/N4NNNNNN');
      S(u-10,v-7,'...44R/..444/.4a4/4a4/N4');
      S(u-10,v+4,'...MNN/..MNNNN/.NNN4N/MNaayM/MNNNNN');
      S(u-14,v+3,'..44/44NN/NNMM');
      T(u-10,v+3,u-4,v+8,2,'N',1);
    }
  }else{
    for(let row=0;row<2;row++)for(let i=0;i<4-row;i++){
      const px=u-10+7*i+row*3,py=v-2-row*6+abs(i-1);
      O(px,py,3,2,mid);O(px-1,py-1,2,1,pale);
    }
    if(club){
      for(let i=0;i<=5;i++){
        const h=u-14+i*5,z=v-10+abs(i-3);
        T(h,z,h-2,z-6+abs(i-2),2,'w',0);
        T(h,v+1,h-3,v+4,1,'y',0);
      }
    }else{
      S(u-10,v-ry-3,'....C..B/.C..CC.B.CC/BBBBCCCCCCC/.BB..B..CC');
      S(u-1,v-ry-1,'..m/.m/..m/.m/m');
    }
  }
  if(near)tail();
  if(turn>.55||little&&flinch>.62)return;
  const h=u+rx-2+Q((little?strike*3:-9*turn)-wind*3-4*flinch),z=v+Q(hit+4);
  if(club){
    O(h+1,z,7,6,'f');
    T(h,z-3,h-4,z-11,2,'w',0);
    S(h-3,z-5,'....ssss/..ssssssss/.swwsssssff/sssssssssssf/ffkkkkkkffff/.fffgkkffsss/..fffsssssffk/..ffsssssffkk/...ffdddddd/....fffff');
  }else{
    S(h-5,z-9,
      'mm/.mhm/.mhhm..mmm/..mhmjjjjjm/..mjjjaaaaj/.jjajjjjjjaa/.jjjaaaaaaaa/..jaaaakkjaaa/..jaaaykkyyaaa/..jaaaayyyyaakk/...jaaaaaaaaakk/....mmjjjjjj');
  }
}
animal('hog_armadillo',craft?25:22,armored);
// Tail-club fighters plant a staggered pair of forefeet, shift the weight
// onto the outside hip and swing the tip in front of their leading paw.
// The neck stays visible above the swing instead of turning into the tail.
function shieldback({S,O,B,T,L,limb,gait,t,w,step,lift,wind,strike,follow,hit,arc,flinch,snap,alt},id){
  const club=id==='hog_ankylo',sweep=arc(.25,.45,.88);
  const x=Q(-2*wind+2*strike+3*snap),y=Q(-abs(lift)*1.3+2*wind+strike+hit);
  const u=x-2,v=y-(club?20:21),shade=club?'d':'M',mid=club?'f':'N',pale=club?'s':'4';
  const dark=club?'k':'G',tip=club?'w':'a';
  function tail(){
    const release=Q(sin(sweep*PI)*8),rise=Q(13*wind+6*flinch);
    const hx=u-13+Q(7*sweep),hy=v+4;
    let a=hx,b=hy;
    const endX=u+Q(-31+66*sweep+2*step),endY=v+Q(5+2*sin(t*4)+3*sweep-6*follow-rise+3*snap-(alt?11*strike:0));
    for(let i=1;i<=13;i++){
      const f=i/13,h=Q(hx+(endX-hx)*f-6*sin(PI*f)*(1-sweep));
      const z=Q(hy+(endY-hy)*f+sin(f*PI)*(release+4+rise*.26+5*strike));
      const width=i<5?3:2;
      T(a,b,h,z,width,dark);
      T(a,b-1,h,z-1,width-1,i%3?mid:shade);
      if(i%4===0)L(h-1,z-3,h,z-2,pale);
      a=h;b=z;
    }
    if(club){
      for(const i of [-1,1])for(const j of [-1,1]){
        T(a+i*3,b+j*2,a+i*8,b+j*7,2,'s',0);
        L(a+i*4,b+j*3,a+i*8,b+j*7,'w');
      }
      S(a-7,b-6,
        '.....ddddd/...ddsssssdd/..dsswwwsssfd/.dsswwsssssffd/.dswsssffffffd/dssssffddfffffd/dssfffdddddfffd/dffffddffffdddd/.dffdfffffdddd/.ddfffffddddd/..ddffdddddd/....dddddd');
    }else S(a-6,b-6,
      '....MMMMM/..MM44a44MM/.M44aya444MM/.M4ay4NN444M/M44a4NNNNN44M/M4a4NN4a4NNNM/M44NN44NNNNNM/M4NNNNNNNNNNM/.MNNNNNNMNNM/.MMNNNNMMMMM/..MMMMMMMM/...MGGGGG');
  }
  if(sweep<=.1)tail();
  function legs(far){
    for(const j of [-1,1]){
      if(painted){
        const [pace,rise]=gait(j>0,far,2.65);
        const a=u+j*(club?11:10)-(far?4:0);
        const toe=Q(a+pace*5+j*(2+3*wind)+3*strike);
        const foot=Q(-4-3*rise-far-3*flinch);
        limb([[a,v+5,5],[a-j*3+pace*2,y-9-2*rise,4],[toe,foot-1,3]],
          [dark,0,0,0],[far?shade:mid,-1,-1,1],[far?shade:pale,-2,-2,3]);
        if(far)B(toe-2,foot,7,4,dark);
        else S(toe-3,foot,club?'dffdddd/dfffssff/dffwswsw/dddddddd':'MNNNMMM/MN44aa4a/MNaSyaya/MMMMMMMM');
        continue
      }
      const a=u+j*(club?11:10)+far*4,knee=a-j*3+step*j;
      const toe=Q(a+(far?-step:step)*j*4+j*(2+3*wind)+3*strike);
      const foot=Q(-4-3*max(0,j*lift*(far?-1:1))-far-3*flinch);
      T(a,v+5,knee,y-8,4,far?dark:shade,3);
      T(knee,y-8,toe,foot-1,3,far?dark:shade,2);
      if(far){B(toe-2,foot,7,4,dark);continue}
      T(a-1,v+5,knee-1,y-8,3,mid,2);
      L(knee-2,y-9,toe-2,foot-1,pale,2);
      S(toe-3,foot,club?'dffdddd/dfffssff/dffwswsw/dddddddd':'MNNNMMM/MN44aa4a/MNaSyaya/MMMMMMMM');
    }
  }
  legs(1);
  O(u,v+4,17,7,dark);O(u-2,v+2,16,7,mid);
  L(u-5,v+7,u+5,v+7,shade,2);
  legs(0);
  if(club){
    // Slate armour. Tall staggered spines cast a left-facing tooth pattern.
    O(u,v,20,10,'d');O(u-2,v-2,17,9,'f');
    for(let i=0;i<7;i++){
      const h=u-17+5*i,b=v-7+Q((3-i)**2*.54);
      T(h+1,b+1,h-2,b-9+abs(i-3),2,'s',0);
      L(h-2,b-9+abs(i-3),h-1,b-2,'w');
      S(h-2,b-3,'..ss/.sssss/swwsss/ssffff/fffddd/.dddd');
    }
    for(let i=0;i<5;i++){
      const h=u-17+i*7,b=v-2+Q(abs(2-i)*1.45);
      S(h,b,'..sssss/.swssssf/sssssfff/dfffffdd/.dddddd');
      T(h+3,b+3,h+1,b+8-(i%2),1,'s',0);
      L(h+2,b+3,h+1,b+7-i%2,'w');
    }
  }else{
    // Warm sandstone scales, clipped lower edge and a single tuft of moss.
    O(u,v,18,11,shade);O(u,v-2,18,11,mid);
    O(u-2,v-4,15,10,pale);
    for(let j=0;j<3;j++)for(let i=0;i<5-j;i++){
      const h=u-16+j*3+i*6,b=v-2-5*j+Q((i-2+j*.5)**2*.85);
      S(h,b,j===2?'..aaa/.ayyya/aaaaaaa/4aaaa44/.44444/..NNN':j===1?'..aaa/.ayaa4/aaaa444/4a44444/.4444N/..NNN':'..444/.44aa4/44aa444/4444NNN/.4NNNM/..MMM');
    }
    L(u-9,v+6,u+5,v+6,'4',2);
    S(u-11,v-16,'...D...l/...DD.CC.C/.CCDCBCBCCC/.BCBBBCBCCCD/..B.BB...CC');
    S(u-15,v-11,'...aya/..aa/..a/.a');
  }
  const h=u+Q(15+3*step-4*wind+3*snap-3*flinch+2*strike);
  const z=v+Q(3+2*wind-6*sweep-2*flinch+step);
  T(u+9,v+1,h+2,z,5,shade,4);
  if(club){
    S(h-5,z-11,'s.....s/sw....ss/.sw...sws/.sss..sss/..sssffffss/..fffswwsssss/..dfsssssfffss/..dssffddfffsss/..sffddkkkfffff/.fffddkyykffssssf/ddfffddgwkffsfkkf/dsffsssddfffffkkf/.dfssswssffdddddd/..dfssssfddkkkkk/...ddfffdddffff/....dddddddddd');
    T(h-2,z,h-7,z+5,1,'s',0);
    L(h-2,z,h-7,z+5,'w');
  }else S(h-5,z-10,
    'MM/.M4M....MM/.M4aM...MNMM/.MN4M..M4a4MM/..MNMN44a4aa4M/..MMN4aaa44444M/.MNN4aaNNN4444M/.M44a4MMkk44a4N/.M4a44yykk4aaa4aM/MNN44444NNaaayyaaM/.MNN44aaaaayyykkkK/..MNN4aaaayyyaaKKK/...MMN4aaMMMMMMM/....MN444444aaM/.....MMMMMMMMM');
  if(sweep>.1)tail();
}
animal('hog_glypto hog_ankylo',craft?38:34,craft?shieldback:armored);


// A skunk plants its forefeet and hikes its rump. The white stripe is the
// centreline of the plume, so it stays attached through the full recoil.
function skunk({S,B,O,L,T,limb,gait,t,step,lift,wind,strike,follow,hit,flinch,snap},id){
  const base=id==='skunk',reek=id==='skunk_reek',plush=reek||id==='skunk_bigstink';
  const x=Q(-3*strike+2*snap+3*wind),y=Q(-abs(step)-hit)-(craft?3:0);
  const rump=x-6,back=y-Q((plush?10:8)+5*strike+wind);
  const height=base?12:plush?15:14;
  const u=x+7+Q(2*wind+snap),v=Q(y-10+wind+2*strike-follow-3*flinch);
  const tail=[];
  for(let i=0;i<=13;i++){
    const f=i/13;
    const a=rump-Q(((base?7:4)+(craft?(base?2:3):0))*sin(PI*f)+step*f-2*sin(t*5-f)*f+wind*6*f-11*strike*f*f+6*snap*f);
    const b=back-height*f+Q((base?5:1)*f**5+f*(5*flinch-2*wind+3*follow));
    tail.push([a,b,Q(2+(plush?4:2)*sin(f*2.75))]);
  }
  if(painted)limb(tail,['d',0,0,0],['s',-1,0,1],['w',-2,-1,2]);
  else{
    for(const [a,b,r] of tail)O(a,b,r,r,'d');
    for(const [a,b,r] of tail)O(a-1,b,r-2,r-2,'w');
  }
  if(craft){
    for(let i=1;i<=13;i+=2){
      const [a,b,r]=tail[i],[h,z,n]=tail[i-1];
      L(h-n,z,a-r,b,'f');
      L(h+n-2,z,a+r-2,b,'s');
    }
    const [a,b]=tail[13];
    S(a-5,b-4,'w..w/.wsww/.swwww/..swwww/..swwww');
  }
  function feet(far){
    for(const j of [-1,1]){
      const [pace,lift]=gait(j>0,far);
      const a=x+5*j,foot=a+Q(4*pace+3*j*strike)-3*far;
      const sole=Q(-2-far-3*lift-(j<0?6*strike:0));
      limb([[a,back,3],[a-2,(back+sole)/2,2],[foot,sole-1,1]],
        ['k',0,0,0],['d',-1,-1,1],[far?'d':'f',-2,-2,2]);
      S(foot-1,sole,far?'dddd/kkkk':'ffss/dsdss');
    }
  }
  if(painted)feet(1);
  O(x-1,back,9,plush?8:6,'d');
  S(rump-1,back-5,'.wwwwwwww/.swwwwwwwww/..swwwwwwwww/......swwww');
  if(painted)feet(0);
  else for(const j of [-1,1]){
    const h=x+j*((craft?6:5)+step*3+3*strike),foot=Q(-2-3*max(0,j*lift)-(j<0?6*strike:0));
    T(x+j*5,back,h,foot-1,2,'k',1);
    B(h-1,foot,4,2,'d');
    if(craft){
      T(x+j*5-1,back+2,h-1,foot-2,1,'d',0);
      L(x+j*5-2,back+2,h-1,foot-3,'f');
      S(h-1,foot,'ffss/dsdss');
    }
  }
  if(plush){
    const p=x+Q(1+sin(t*4)+5*strike),q=Q(y-22+sin(t*5)-6*strike-5*follow);
    for(const [cx,cy,r] of [[-3,-2,5],[3,-4,5],[8,-1,4],[11,1,3]]){
      O(p+cx,q+cy,r,r,reek?'B':'D');
      O(p+cx-1,q+cy-1,r-1,r-1,reek?'D':'E');
    }
    if(craft){
      // Discrete eddies move away from the tail, catching the top light.
      const hi=reek?'E':'F',deep=reek?'C':'D';
      L(p-6,q-5,p-4,q-6,hi,2);
      L(p-2,q-4,p-1,q-2,deep);
      L(p+1,q-7,p+4,q-8,hi,2);
      L(p+4,q-4,p+5,q-1,deep);
      L(p+5,q-1,p+8,q+1,deep);
      L(p+5,q-3,p+7,q-4,hi);
      L(p+9,q,p+10,q,hi);
      B(p+13+sin(t*3),q-3+cos(t*3),2,2,reek?'D':'E');
      B(p-5+sin(t*3),q-9+cos(t*4),1,1,reek?'D':'E');
    }
    if(reek){
      for(let i=0;i<3;i++){
        const j=i*5.1;
        S(p+6+7*sin(t*4+j),q-3+5*cos(t*5+j),'w.w/.kk');
      }
    }
  }else if(!base){
    S(x-3+sin(t*3),y-26,'..l/.ll/.l/..l/..ll/.ll');
  }
  O(u,v,6,5,'d');
  S(u-6,v-7,
    'dd..wwww/.ddwwwwwww/.dsdddswww/.dsddddswww/.dddddddswww/ddddwwkddwww/ddddwwkdddsw/.dddddwwwwwwkk/..dddwwwwwwkkk/...dddddddd/.....dddd');
  if(craft){
    S(u-7,v-8,'ff/fVff/.VVfd/.ffdd/..dd/.fddW/..f.ww/..f...s/..ffVV');
    S(u+3,v,'.wwf/wwkk');
  }
  if(!base)B(u-2,v-2,4,1,'d');
  if(reek){
    S(u+4,v-5,'j.j/jaj/.aa/.aj/.aa/.aa');
    S(x-12,y-9,'..lll/.lDllll/llDDDll/lllDDDDD/..DDDDDDD/....DDDD');
  }
  else if(plush||strike>.5)S(u+1,v+2,'wwwww/.rrr');
  return {x:tail[12][0],y:tail[12][1]}
}
animal('skunk',craft?26:23,skunk);
animal('skunk_stinker',craft?30:27,skunk);
// The white arc belongs to Big Stink. Reek has a brush that springs
// straight up as he ducks beneath the dark vapour. Both release from
// the tip, which continues to move after the planted feet have stopped.
function spray({S,O,B,L,T,limb,gait,t,step,lift,wind,strike,follow,flinch,snap,alt,arc},id){
  const reek=id==='skunk_reek',load=arc(.14,.345,.47),kick=arc(.32,.48,.71);
  const x=Q(2*wind-3*strike+3*snap),y=Q(-abs(step)-flinch+follow);
  const hip=x-(reek?9:6),rump=y-(reek?11:13)-Q(6*kick+2*wind);
  const shoulder=x+Q((reek?8:5)+2*step+3*wind),back=y-(reek?9:12)+Q(2*kick);
  function feet(near){
    for(const d of [-1,1]){
      const dir=near?d:-d,u=d<0?hip:shoulder,v=d<0?rump:back;
      const [pace,rise]=painted?gait(d>0,!near):[dir*step,max(0,dir*lift)];
      const sole=-4-Q(3*rise+(d<0?6*kick:0));
      const paw=Q(d*(near?8:5)+4*pace+(d<0?-5*kick:1)+(d>0?2*flinch+3*kick:-wind+2*snap));
      const joint=Q((paw+u)*.5-3*d),h=Q(.5*(v+sole)+kick);
      if(painted){
        limb([[u,v,4],[joint,h,3],[paw,sole,1]],['k',0,0,0],['d',-1,0,1],[near?'f':'d',-2,-1,2]);
      }else{
        T(u,v,joint,h,3,'k',2);
        T(joint,h,paw,sole,2,'k',1);
        if(near){
          T(u-1,v,joint-1,h,2,'d',1);L(joint-1,h,paw-1,sole,'f');
        }
      }
      S(paw-1,sole,near?'ddd/dsffs/ffssfs/ds.s.s':'kkk/kddf/ddfff/f.f.f');
    }
  }
  const tip=hip+Q((reek?-8:5)-6*load+13*strike+2*sin(t*4)+3*step-5*snap);
  const top=rump-(reek?21:15)+Q(4*flinch+3*follow+step+(alt?3:0)*strike);
  const elbow=hip-(reek?5:13)+Q(3*wind-2*follow),h=rump-(reek?12:7);
  // A succession of rounded tufts avoids a flat corner in the bend.
  const curve=[];
  for(let i=0;i<=16;i++){
    const f=i/16,g=1-f;
    const a=Q(g*g*hip+2*g*f*(elbow-(reek?2:9))+f*f*tip);
    const b=Q(g*g*rump+2*g*f*(h-4)+f*f*top);
    curve.push([a,b,Q(2+4*sin(f*2.84))]);
  }
  for(const [a,b,r] of curve)O(a,b,r,r,'d');
  for(const [a,b,r] of curve)O(a-1,b-1,r-2,r-2,'w');
  for(let i=3;i<14;i+=3){
    const [a,b,r]=curve[i];
    S(a-r+1,b-1,'s/.s/.sw');
  }
  if(reek){
    S(tip-6,top-7,'w......s/wss...sw/wwss.sww/.wwwwwssw..s/.wwwwwswwss/.swwwsswww/..swswwwws/..sswwwww/..fsswwws');
    S(elbow-4,h-1,'wwws/swwwws/.sswwws/..fswws/...fsws');
  }else{
    S(tip-8,top-6,'..w/.wwww...w/.swwwwwwww/.wwwwwwwwwww/sswwwwwwwwwws/fffsswwwwwws/.fffsswwwws/..ddffffss');
  }
  feet(false);
  T(hip,rump,shoulder,back,reek?5:6,'k',4);
  T(hip-1,rump-2,shoulder,back-1,reek?4:5,'d',4);
  O(hip,rump,reek?6:7,reek?6:8,'d');
  T(hip-1,rump-5,shoulder,back-5,reek?1:2,'s',2);
  L(hip-2,rump-6,shoulder,back-6,'w',2);
  feet(true);
  S(hip-5,rump-2,'..ffff/.ffddd/ffdddd/ffd...d/fd');
  if(reek)S(hip-7,rump-5,'..lll/.lEEEDll/lEDDDDCCll/..DDCCCBCB/....DC..B');
  // Fuller cheek and smiling muzzle on the round animal. Reek squints
  // behind a peg on his longer nose.
  const u=shoulder+Q(3+wind+2*snap),v=back+Q(-1+kick-2*flinch-follow);
  S(u-6,v-8,'..dd.....fd/.fVfd..wwwdd/ffVVdfwwwwwww/dfddfffswwwwws/dddfffdddswwwws/dddffdddddswwww/dddffddwwkkdwwws/dddffdwwwkkdswwws/.dddffddwwwwwwwwwkk/.ddddffffswwwwwwkk/..ddddddddsswwwss/...kddddddddddd/....kkdddddd');
  if(flinch>.35)S(u+1,v-2,'dddddd/fffddd/..www');
  if(reek){
    S(u+6,v-4,'j.j/jaj/.aa/.aj/.aa/.aa');
    S(u+3,v+1,'wwwssskkk/.ssssskk/..ddddd');
  }else S(u+3,v+2,kick>.35?'wwwww/GwHHw/.rII/.VV':'wwwww/.rrr');
  const gasX=tip+Q((reek?13:5)+6*kick+6*follow+sin(t*4));
  const gasY=min(v-(reek?16:14),top+Q((reek?6:0)-5*follow+sin(t*5)));
  for(let j=0;j<3;j++){
    const a=gasX+j*(reek?5:6);
    const b=gasY+Q(sin(t*5-j*.7)+j*(reek?2:0)+(j===1?-2:1));
    const r=(reek?4:6)+Q(1.4*strike)-Number(j===2);
    O(a,b,r+1,r,reek?'B':'D');O(a,b-1,r,r-1,reek?'C':'E');
    S(a-3,b-r,reek?'..EEED/.EDDDDD/EDCCCCC/DC..BC':'..FFFF/.FFEEEEE/FEEEEDDD/ED..DD');
    L(a+1,b+1,a+3,b,reek?'D':'F');
  }
  if(reek)for(let j=0;j<3;j++){
    const beat=t*5+j*2.1;
    S(gasX+6+10*sin(beat),gasY-3+4*cos(beat),'w.w/.kk');
  }
  else B(gasX+18+sin(t*4),gasY-5+cos(t*6),2,2,'E');
  return {x:tip,y:top}
}
animal('skunk_bigstink skunk_reek',wildArt?39:craft?34:31,wildArt?spray:skunk);

function badger({S,B,O,T,L,limb,gait,t,step,lift,wind,strike,follow,hit,alt,snap,flinch},id){
  const dire=id==='skunk_dire',honey=id==='skunk_honey',hump=honey||dire;
  const x=Q(4*strike-2*wind+2*snap),y=Q(-abs(step)*2+wind-hit)-(craft?3:0);
  const u=x+Q((craft?8:6)+3*strike+snap),v=y-12+Q(follow*2+3*wind-2*strike+2*flinch);
  S(x-16,y-13+lift-4*flinch-3*wind,'kkk/.kkkk/.kkkkkk/..ddddddd');
  function legs(far){
    for(const j of [-1,1]){
      const [pace,rise]=gait(j>0,far,2.17);
      const toe=Q(x+j*((far?5:8)+(alt?9:3)*strike)+4*pace);
      const sole=Q(-3-far-3*rise-(j>0?4*wind+(alt?3:1)*strike:0));
      const knee=x+j*6-2+Q(2*pace),bend=y-5-Q(2*rise+wind);
      limb([[x+j*6,y-10,3],[knee,bend,3],[toe-1,sole-1,1]],
        ['k',0,0,0],['d',-1,-1,1],[far?'d':'f',-2,-2,2]);
      S(toe-2,sole,far?'ddddd/kkkkk/.d.d.d':dire?'fffffd/.ddddd/..wwwwww/...w.w.w':'ffddd/.ddddd/.w.w.w');
    }
  }
  if(painted)legs(true);
  else for(const j of [-1,1]){
    const toe=Q(x+j*((craft?8:6)+3*step+(alt?9:3)*strike)),sole=Q(-3-2*max(0,j*lift)-(j>0?4*wind+(alt?3:1)*strike:0));
    T(x+j*6,y-8,toe,sole-1,2,'k');
    if(dire&&j<0)B(toe-1,sole-3,4,3,'s');
    S(toe-2,sole,'ddddd/.ddddd/.w.w.w');
    if(craft){
      const elbow=x+j*6-2;
      T(x+j*6,y-8,elbow,y-5,2,'d',2);
      T(elbow,y-5,toe-1,sole-1,1,'d');
      L(elbow-1,y-5,toe-2,sole-1,'f');
      S(toe-2,sole,dire?'fffffd/.ddddd/..wwwwww/...w.w.w':'ffddd/.ddddd/.w.w.w');
    }
  }
  O(x-2,y-10,11,6,'k');
  O(x-2,y-(hump?15:13),11,hump?7:5,hump?'s':'f');
  O(x-3,y-11,10,6,'d');
  if(painted)legs(false);
  if(craft){
    T(x-10,y-15,x-7,y-17,2,'f',0);
    L(x-9,y-11,x-10,y-7,'f');
    S(x-11,y-9,'..ff/.ff/dff/f');
    if(hump){
      for(let j=0;j<6;j++){
        const a=x-10+3*j,b=y-17-Q(3*sin(j*.5));
        T(a,b,a-(dire?5:3)-2*wind,b-(dire?4:1)-2*strike,2,'s',0);
        L(a-1,b-1,a-(dire?5:3)-2*wind,b-(dire?4:1)-2*strike,'w');
      }
      S(x-5,y-17,'www.sssss/..sssff.../....f');
    }else S(x-9,y-17,'...sssssss/.sssss/sss');
  }
  if(hump){
    L(x-12+4*snap,y-26,x-7,y-19,'m');
    S(x-14+4*snap,y-27,'rr/rro/.oo');
    S(x-3,y-22,'.r...r/r...r/..rr/.r');
    if(dire){
      L(x+3,y-23,x-1,y-17,'s',2);
      L(x+4,y-26,x+2,y-23,'g',2);
      L(x-1,y-24,x+5,y-21,'g',2);
      L(x-9,y-17,x-5,y-13,'r');
    }
  }
  S(u-4,v-6,
    '.kk....ssss/kkkkssssssss/kssssswwwwwww/.ssddddddwwww/.ddkkkkkkddwww/.dddddwkkdddwww/.sdddddddddwwwwk/..sssdddddddwwkk/..sswwwwwwwwkkk/..dddddkkkkk/...ddddwwww/....dddddd');
  if(craft){
    S(u-4,v-7,'.ff/.sff..wwww/dffswww/dssww/ddd');
    S(u+1,v-1,'Wk/.k');
    S(u+9,v-1,'.ww/.wwk/wwkk/.kk');
    S(u+8,v,'..f/.kk');
    if(dire)S(u+2,v+3,'GGGkkkGGG/GrrrIrrr/..wwwww/..ddddd');
  }
  if(strike>.28)S(u+3,v+3,'wwkkkkww/.wrrrrw/..www');
  if(honey)S(u+4,v+3+strike*2,'.ggggg/ggyggyg/gygoygg/ggggggg/..g..gg/..g');
  if(dire){
    S(u,v-3,'rrr/..rr/..rr');S(u+1,v+3,'wwkwkwkk/wrrrrrr/.rrr');
  }
}
animal('skunk_badger',craft?23:20,badger);
animal('skunk_honey skunk_dire',craft?30:27,badger);


// A longer, lighter stride than the original boar. The armored backs hold
// level while the near pauldron follows the foot.
function warhog({S,O,T,B,L,limb,gait,t,w,step,lift,wind,strike,follow,hit,phase},id,s){
  const wild=id==='boar_warthog',razor=id==='boar_razorback';
  const lanky=wildArt&&wild;
  const drive=s.drive||0,check=drive*strike;
  const x=Q(4*strike-2*wind-3*hit),y=Q(-2*max(0,step)-hit)-(craft?3:0);
  const u=x+Q(4+2*strike+2*drive-3*check+(lanky?3+3*strike:0)),v=Q(y-14+2*wind+w-4*follow+lift+2*drive-3*check+(lanky?2+2*wind:0));
  const top=y-(wild?15:17);
  if(lanky){
    const tip=x-21-Q(3*drive-step),peak=y-22+Q(3*lift-4*wind+2*strike);
    L(x-12,y-14,tip,y-14+step,'m',2);L(tip,y-14+step,tip-1,peak,'j');
    S(tip-4,peak-3,'d..d/dd.dd/.dfdd/..ddd/...d');
    T(x+1,y-13,u+2,v,5,'m');
  }else{
    L(x-12,y-14,x-16,y-22+lift*2,'m',2);
    S(x-18,y-25+lift*2,'dd/dddd/.ddd/..dd');
  }
  for(let far=1;far>=0;far--){
    for(const j of [-1,1]){
      const a=phase+far*.78+(j<0?3.54:0);
      const [stride,bend]=painted?gait(j>0,far,2.65-.85*drive):[w*sin(a),max(0,w*cos(a))];
      const hip=x+j*(craft?8:7)-3*far,knee=Q(hip+stride*2+3*j*bend-(craft?1:0)),h=Q(y-7-2*bend);
      const foot=Q(hip+j+stride*6-2*bend+strike*2+2*j*drive+(lanky?j*3:0)-(painted?far*2:0));
      const sole=Q(-3-3*bend-2*max(0,step)-(j<0?4*check:0)),shade=far?'G':'m';
      if(painted){
        limb([[hip,y-12,wild?3:4],[knee-j*2,h,3],[foot,sole-1,1]],
          ['G',0,0,0],[far?'M':'m',-1,-1,1],[far?'m':'j',-2,-2,2]);
      }else{
        T(hip,y-11,knee,h,wild?2:3,shade,2);
        T(knee,h,foot,sole-1,2,shade,1);
      }
      S(foot-1,sole,'ddd/ddkk/kkkk');
      if(craft&&!far){
        L(knee-1,h-2,foot,sole-1,'j');
        S(foot-1,sole,'fffd/dddk/kfkf');
      }
    }
  }
  O(x-3,y-12,12,7,'G');O(x-4,y-14,12,7,'m');
  O(x-9,top,7,6,wild?'j':'m');
  if(wild){
    for(let i=0;i<7;i++){
      const h=x-11+3*i;
      const high=y-24-2*sin(i*.6+lift*.2);
      T(h,y-20,h-3-w,high,2,'d',0);
      if(lanky){
        const quiff=Q(2*sin(i*.9+step)+2*wind-3*strike);
        T(h,y-20,h-5-3*w,high-3+quiff,1,'d',0);
        L(h-1,y-20,h-4-w,high-1+quiff,'f');
      }
    }
    S(x-7,y-15,'...jjj/.jj/..j/..jj');
  }else{
    O(x-2,top,13,10,'d');O(x-3,top-2,12,8,razor?'d':'f');
    for(let i=0;i<4;i++){
      const h=x-13+5*i,b=top-8+Q((i-2)**2*.8);
      if(razor){
        T(h+2,b,h-2,b-8,2,'s',0);
        L(h-2,b-8,h+2,b-3,'w');
      }
      S(h,b,razor?'...s/.ffdd/fffdd/fdddd/ddddd/dgddd/.ddd':'..ss/.ssss/sffff/fffff/fffff/fgffd/.fdd');
    }
    O(x,top+3+lift*2,6,6,'d');
    O(x,top+2+lift*2,5,5,'s');
    O(x,top+3+lift*2,5,4,razor?'k':'f');
    if(razor){
      T(x,top+3,x-10,top,2,'s',0);
      L(x-10,top,x,top+2,'w');
    }else S(x-2,top+2+lift*2,'.ggg/gyyyg/gyyyg/.ggg');
  }
  if(craft){
    if(wild){
      S(x-15,y-20,'...aaaaa/..aaajj/.aajj/ajjj/ajjjm/jjjm/jjm/jm');
      T(x-5,y-17,x-8,y-13,2,'j',0);
      S(x-14,y-16,'aaj/.jjm..m/..jm..mm/...j..mm/....jjm/..jjjm/.jjmm');
      S(x-6,y-18,'jj..jjj/.jmm.jj/.jm..j/.m.....j/..j...j/..j...m/....mmm');
      L(x-7,y-9,x-4,y-7,'N');
      L(x-2,y-10,x-3,y-7,'G');
      for(let i=0;i<5;i++)T(x-10+i*3,y-19,x-13+i*3,y-23-(i%2),1,'f',0);
    }else{
      for(let i=0;i<4;i++){
        const a=x-13+5*i,b=top-8+Q((i-2)**2*.8);
        S(a,b,razor?'..ss/.ssf/ffdd/fdd/k/ky':'..ww/.wss/ssff/sff/d/dy');
      }
      S(x-5,top+lift*2-2,'...ww/.wws/.ss/s/f/f');
      S(x-4,top+lift*2+5,razor?'f..ff/..dfdd/....ddd':'f.ddff/.ddffs/..ddd');
    }
  }
  O(u+3,v,7,7,'m');
  S(u-1,v-8,
    '..mmmmm/.mjuummm/.mjjjuumm/.mjjjmmmm/mmmmmkkkmm/mmmjmywkkmm/mmjmmwggmmm/mjmmmmmmmmmm/mmmmmjjmmmmm/.mmmmmmmmhhhhhh/.mmmmmjjhhhhhhh/..mmmmmhhhmmhmm/...mmmmhhhmmhmm/....mmmmmhhhhh');
  if(wild){
    S(u-3,v-10,'mm/mjjm/.muumm/.mmumm/.mmmmm/..mmm');
    S(u+1,v-1,'.jjj/.mjm/..m');
  }else{
    S(u-3,v-10,razor?
      'ww...sf/ssw.sffdd/.ssffdddd/.ffddddddd/fffdddddddd/dddddddddddd/dgdddkkkrrrd/dddddddkkrrd/dddsffdddddd/dssddfddgdd':
      '....ssssss/..ssswwwwws/.sssssssssss/.ssffffffffff/sffffffffffff/sfgfffffffffff/fffffddddkkkkf/ffdddffddfffff/dddfffddfdgfff');
  }
  S(u+1,v-5,razor?'kkk/.krr/.krr':wild?'kkk/.ykk/.ww':'kkk/.wkk/.ww');
  if(craft){
    if(wild){
      S(u-3,v-10,'ja/jaja/.jOOjm/.mOOmm/.jmm');
      S(u-3,v-4,'jj/.jj/..j/ja/jjj/.jm/..m');
    }
    else S(u-3,v-10,razor?'WW...ss/ssW.sf/..sff': '....swwww/..sswwwwwws/.sssss');
    S(u+7,v+1,'.qqqqqq/.hqqqqh/hhMmhmM/xhMmhmM/.xhhhhh/..xx');
    S(u+2,v-4,razor?'W/r':'W/w');
  }
  S(u+9,v-6,'....w/...ww/...ww/..www/..ww/..ww/.ww/.ww');
  S(u,v-6,'......w/......w/.....ww/.....ww/....www/....www/...www/..wwww/.wwww/wwww/yyy');
  if(lanky){
    S(u-3,v-4,'..jajj/.ajjjj/ajmm/.jmm/.jjm/..m');
    S(u+6,v-10,'......w/.....ww/.....ww/....wwy/....ww/.w.ww/wwwwy/wwwwy/..yy');
    S(u+10,v+1,'..qqqh/.qhxhhx/hhMxMHx/hhMxMMx/.xxxxh/..NNN');
  }
}
animal('boar_warthog',craft?30:27,warhog);
animal('boar_warpig',craft?31:28,warhog);
animal('boar_razorback',craft?37:34,warhog);

// The large herbivores rock between diagonal pairs of feet. The near
// shoulder and the head lag behind the planted knee on impact.
function heavy({S,T,B,L,O,gait,limb,t,w,step,lift,wind,strike,follow,hit,phase,arc,cue,flinch,snap},id,s){
  const mammoth=id==='rhino_mammoth',shag=id!=='rhino';
  const wool=wildArt&&shag&&!mammoth;
  const drive=s.drive||0,plant=max(strike,drive*.69),toss=max(follow,cue);
  const pose=FO.flags.frames&&FO.fine.hoofPose(s,mammoth);
  const x=pose?pose.x:Q(5*strike-3*wind+3*snap),y=pose?pose.y:Q(-2*abs(step)+2*plant-hit);
  const hip=x-(mammoth?13:wool?17:15),shoulder=x+(wool?9:7),back=y-(mammoth?26:22);
  const coat=shag?'m':'f',shadow=shag?'G':'d',light=shag?'j':'s';
  const fore=sin(t*2.8)*.75;
  T(hip-5,back-1,hip-9,y-12+lift,1,coat);
  S(hip-11,y-14+lift,'dd/.ddd/.ddd/..dd/..d');
  function feet(far){
    for(const j of [-1,1]){
      const corner=j>0?shoulder:hip;
      if(painted){
        // A short stride in the mammoth. The rhino reaches out as its
        // head drops, then straightens the planted knee under the load.
        let foot,sole,knee,h;
        if(pose){
          const [reach,rise,shift,bend]=pose.foot(j>0,far);
          const base=corner-x;
          foot=base-5*far+reach;
          sole=-4-far-rise-Q(j>0?4*cue:0);
          knee=base-3*far-2*j+shift;
          h=-10-bend+Q(y/2);
        }else{
          const [pace,rise]=gait(j>0,far,mammoth?1.8:2.4);
          foot=Q(corner-5*far+pace*((mammoth?5:7)+2*drive)+4*j*plant-rise);
          sole=Q(-4-far-rise*5-(j<0?4*strike*drive:5*toss));
          knee=Q(corner-3*far+3*pace+j*(2*rise-2+plant));h=Q(y-10-3*rise);
        }
        limb([[corner-3*far,back+4,6],[knee,h,5],[foot,sole-1,3]],
          [shadow,0,0,0],[far?shadow:coat,-1,-1,1],[far?coat:light,-2,-2,3]);
        if(far)S(foot-4,sole,shag?'GGGGGGG/GmmmmmG/GNmmNmG/GGGGGGG':'ddddddd/dfffffd/dffdfdd/ddddddd');
        else{
          if(shag)S(knee-4,h-4,'mmjmmmjmm/mmmmmmmmm/mGmmmGmm/.Gmm.Gm/..m');
          S(foot-4,sole,mammoth?'.GGGGGG/.mmymyym/Gyaaayaa/GGGGGGGG':'.dddddd/fffsssss/ddsfsfsf/dddddddd');
        }
        continue
      }
      const a=phase+far*2.72,pace=w*sin(a),height=max(0,j*w*cos(a));
      const foot=Q(corner-4*far+j*(pace*(7+2*drive)+4*plant)-height);
      const sole=Q(-4-height*5-(j<0?4*strike*drive:5*toss));
      const knee=Q(corner-3*far+j*(3*pace+2*height-2)),h=Q(y-10-3*height);
      T(corner-3*far,back+4,knee,h,5,far?shadow:coat,4);
      T(knee,h,foot,sole-1,4,shadow,3);
      if(!far){
        T(knee-1,h-1,foot-1,sole-1,2,coat);
        if(shag)S(knee-4,h-4,'mmjmmmjmm/mmmmmmmmm/mGmmmGmm/.Gmm.Gm/..m');
        S(foot-4,sole,mammoth?'.GGGGGG/.mmymyym/Gyaaayaa/GGGGGGGG':'.dddddd/fffsssss/ddsfsfsf/dddddddd');
      }
    }
  }
  feet(1);
  O(x-4,back,20,13,shadow);
  O(x-5,back-3,20,12,coat);
  O(x-2,back-5,16,11,light);
  O(x-4,back-2,19,11,coat);
  O(hip,back,10,12,coat);O(hip-1,back-2,8,8,light);
  O(hip+1,back,8,9,coat);
  feet(0);
  O(shoulder-1,back,10,13,shadow);
  O(shoulder-2,back-2,10,12,coat);
  if(shag){
    O(x-2,back-7,16,10,'m');
    O(x-4,back-11,13,6,'j');
    for(let i=0;i<9;i++){
      const h=x-19+4*i,z=back-14+Q((i-4)**2*.27);
      T(h,z,h-2,z+6+(i%3),2,i%2?'m':'j',0);
      T(h,back+6,h+lift-3*drive+4*flinch,back+13-(i%3),2,i%3?'m':'G',0);
    }
    if(wool){
      // A high shoulder hump drops in front of the shoulder on impact.
      const humX=x+Q(2+4*plant),humY=back-16+Q(4*plant-3*wind+2*fore);
      O(humX,humY,13,8,'m');
      O(humX-2,humY-2,10,6,'j');
      for(let i=0;i<6;i++){
        const a=humX-12+4*i,b=humY-6+Q((i-3)**2*.45);
        T(a,b,a-2-3*drive,b+8+i%3,2,i%2?'j':'N',0);
        L(a-1,b,a-2,b+4,'a');
      }
      S(humX-14,humY-9,
        '..........wwwwww/.......wwWWWWwwwww/.....wwwWWwwwwwwwsss/...swwwwwwwwwwwsssssww/.swwwwsswwwwwssws..ssw/wwswws..swss..sws...sw/ws..s...sw.....s.....s/s.......s');
    }else if(!mammoth)S(x-14,back-18,'......sswwwwws/..sswwwwwwwwwwwws/.swwsswwsswwwwwwwwss/wwws..sww..ss..swww/...s...s.........w');
  }else{
    S(shoulder-10,back-14,'..ssssssssssss/.sssssssfffsssss/ssssssff....ssss/sssss/sss');
    S(hip-7,back-7,'..ssss/.sssss/ssss/sss/ss/s');
    L(x-6,back-5,x-6,back+5,'d');L(x-6,back+5,x-3,back+7,'d');
    L(shoulder-6,back+3,shoulder-3,back+7,'s',2);
  }
  if(craft){
    if(shag){
      for(let i=0;i<7;i++){
        const a=x-18+4*i,h=back-11+Q((i-3)**2*.6);
        T(a,h,a-1-2*drive,h+5+i%3,2,'m',0);
        L(a-1,h-1,a-2-2*drive,h+3+i%3,i%2?'j':'N');
        T(a,back+4,a-3*drive,back+10+i%3,1,i%2?'N':'G',0);
      }
      S(hip-8,back-6,'..jjjj/.jaaj/jajj/jaj/jj./j.j/.j');
      S(shoulder-9,back-4,'jj..jjj/.jj..jjj/.jj..jj/..j...j/..j');
    }else{
      // The shoulder fold curves around the planted leg.
      S(hip-7,back-8,'...wwww/..wss/.wss/sss');
      T(hip+5,back+1,hip+2,back+7,1,'d',0);
      S(hip-5,back+2,'s/ss/.ss/..sf/..ff/..dd');
      S(shoulder-8,back-14,'..wwwssssss/.wsssssff/sss/ss');
      T(shoulder-7,back-7,shoulder-9,back-3,1,'s',0);
      L(shoulder-8,back+4,shoulder-4,back+9,'d');
    }
  }
  const u=shoulder+5+(wool?3:0)+(pose?pose.headX+Q(drive):Q(3*plant-2*wind+snap));
  const v=back+(wool?2:0)+(pose?pose.headY+Q(fore+drive*3-6*cue):Q(fore+2*w+3*wind+3*plant-7*toss-3*flinch));
  if(!mammoth){
    O(u+3,v,10,11,shadow);O(u+3,v-1,10,10,coat);
    O(u+10,v+3,9,7,coat);
    O(u+13,v+6,7,4,shadow);
    S(u+10,v+1,shag?
      '.mmmmmmmm/.mjjjmmmm/mjjjjmmmG/mmjjJmmmG/mmjjjmmmm/.mmmmmmm':
      '.ffffffff/.ffssssff/fssssssfk/fssfffffk/fffffffff/.fffffff');
    S(u-5,v-14,shag?'Gmm/Gmmmj/.Gmmjj/.Gmmmm/.GGmmm/..GGmm':'dff/dssff/.dssff/.dssff/.ddfff/..ddff');
    if(shag){
      S(u-4,v-12,'.....jjjj/..jjjjaajjj/.jjjjjjjjjjj/jjjjmmjjjmmjj/mmjmmmmjmmmmj/mjmmmmmjmmmm/mm..mm..m..m');
      T(u+7,v-5,u+5,v-14,3,'y',0);
    }
    const horn=wool?22:shag?18:14;
    for(let i=0;i<horn;i++){
      const f=i/horn,dx=Q(u+14+f*f*(wool?12:7)+f*(7*plant-4*toss)),r=Q((1-f)*(wool?5:4));
      const z=v-i+Q(f*5*plant);
      B(dx-r,z,2*r+1,1,'y');B(dx,z,r+1,1,'w');
    }
    S(u,v-5,'kkk/..kkk/..kkkkk/..wwkkk/...wwkk');
    if(craft){
      S(u-5,v-13,shag?'ja/jaa/.jj/.m':'sw/sss/.sf/.f');
      S(u+13,v+2,shag?'jaaa/.aaja/..GGG/.mGGG':'ssss/.wwss/..kkk/.dkkk');
      S(u,v-7,shag?'aajjj/.jjjjjj/....jjj/.....mmm/..W':'sssf/.sssss/....ssf/.....fff/..W');
      S(u+10,v-2,'a/aa/aaaaa');
    }
    if(wool)S(u-2,v+4,'mmjjmmmmm/mjmmmmmjm/.mmjmmmmm/..jmmmmmj/.jmmmgm/.mGGmG/.m..mG/....G');
    else if(shag)S(u-2,v+4,'mmjjmmmmm/mjmmmmm/.mm.mm/.m...m');
    else S(u+2,v+4,'dd/..ddd/...dddd');
  }else{
    // The tusks rotate up with the toss, while the trunk curls a beat later.
    function tusk(dx,dy,far){
      let a=dx,b=dy;
      for(let i=1;i<=15;i++){
        const f=i/15;
        const h=dx+17*f+3*sin(f*PI),z=dy+7*sin(f*PI)-7*f-11*f*toss;
        T(a,b,h,z,Q((1-f)*2),far?'a':'w',Q((1-f)*2));a=h;b=z;
      }
    }
    tusk(u+6,v+6,true);
    O(u,v-4,12,13,'m');
    O(u-1,v-10,10,7,'j');
    O(u,v-5,10,9,'m');
    const curl=max(arc(.1,.53,.93),cue,flinch);
    let a=u+8,b=v;
    for(let i=1;i<=20;i++){
      const f=i/20,d=f*(2.6+curl*.6);
      const h=u+8+13*(1-cos(d))*.55+f*5*curl;
      const z=min(-4,v+18*sin(d)-6*curl*f+f*2*sin(t*3)-7*f*cue);
      const size=4-Q(2*f);
      T(a,b,h,z,size,'G');T(a,b-1,h,z-1,size-1,i%5?'m':'j');
      a=h;b=z;
    }
    O(a,b,3,2,'j');S(a-2,b-1,'G.G/G.G');
    const ear=u-8-Q(4*drive+5*flinch+4*toss);
    O(ear,v,8,11,'G');O(ear,v-2,8,10,'u');O(ear-1,v-2,6,8,'m');
    S(u-3,v-16,'jjjjjjjjjjj/.aaaaajjjjj/..ajjjaajjj/..jjj.jjj./..jj...j');
    S(u,v-4,'kkk/.kkkkk/..wwkk/..wykk');
    if(craft){
      S(ear-7,v-11,'...jjjjj/..jaaaaj/.jaNjjj/jajNNN/jjNNN/jNNN/jNN/.NNNN/..NNN/..N');
      S(ear-4,v+2,'JOO/..OO/...O/..OO/..O./.O');
      S(u,v-10,'..jjjj/.jajjjjj/jajjjjj/jjjjj/.jjj/....jj/...jjjj/..W');
      S(u+8,v+1,'..jjjj/.jjj/..j/....jj');
    }
    tusk(u+3,v+5,false);
  }
  return {seat:{x:x+1,y:back-(shag?14:11)}};
}
animal('rhino',38,heavy);
animal('rhino_woolly',42,heavy);
animal('rhino_mammoth',45,heavy);

})(window.FO);
