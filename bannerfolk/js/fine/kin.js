// Small field portraits. Keep movement in whole pixels, including the
// fastest part of a hop, a wingbeat, or the lid lifting off a crate.
;(function(F){
'use strict'
const FO=window.FO
if(!F?.finish||!FO.flags.finish)return
const {round:q,abs,min,max,sin,cos}=Math
const flinch=s=>(s.backhit?1:-1)*((s.hit||0)-.42*(s.recoil||0))
F.finish('conway',(p,s,m)=>{
  const {step,wind:w,strike:a,hurt:h,returning:b}=m
  const x=q(step+2*a-2*w+2*flinch(s)),y=q(-7+h+abs(step)-w)
  for(const d of [-1,1]){
    const u=q(d*(3+step*2))
    p.line(x+d*2,y,u,-2,'j',2);p.line(u,-1,u+3,-1,'o')
  }
  p.stamp(x-10,y-5-q(2*a+h-b),'Ws/Wws.s/sWWsws/.swwwss/..8sws/...88f')
  p.stamp(x-7,y-3,'....wwwwss/..wWWWWwwws/.wWWWWWWwwws/sWWWWWWwwwws/swwWWwwwwsss/.sswwwwwsss/..8ssssss8/....8ff8')
  p.stamp(x-6-q(2*w),y-1-q(3*h+b),'...swww/.swwWWws/sswwwss/.sswss/..888')
  const X=x+q(3+4*a-w),Y=y+q(-5+6*a-2*w+2*b)
  p.line(x+2,y-2,X,Y,'s',4);p.line(x+2,y-2,X,Y,'w',3)
  p.stamp(X-2,Y-6,'..r.r/.JrJrr/.nrnn/.swwws/swWWwww/swWWkwwggo/.swwwwgoo/..swrr/...rn')
  return {x:X+7,y:Y}
})
F.finish('fibrabbit',(p,s,m)=>{
  const {step,wind:w,strike:a,hurt:h,returning:b}=m
  const x=q(1+step+2*flinch(s)+2*a-2*w),y=q(-5+h+2*w+b-abs(step))
  const ear=q(3*step-6*a+h*3-w)
  p.stamp(x-9,y-2,'.ww/wwww/swws/.ss')
  p.stamp(x-6,y-4,'...www/..wWWwws/.wWWWwwww/swWWWWwwws/swWsswwwww/swssswssws/.s8ssswss/..8ffff8')
  const X=x+q(3+3*a-w),Y=y+q(-4+a*2+b+2*h)
  p.line(x,y-2,X,Y,'s',3)
  for(const d of [0,1]){
    const base=X-2+3*d,u=base+ear-2+d,v=Y-7-q(w+h*2*d-a*2)
    p.line(base,Y-2,u,v,d?'W':'s',2)
    p.line(base,Y-2,u,v+1,d?'V':'w')
  }
  p.stamp(X-3,Y-3,'..sww/.wWWww/.wWWwww/swWWkww/sswwwwww/.sswwwV/..sff')
  p.stamp(x-6-q(step*2),y-1,'.www/wwwws/swwss/.sswwww/..888ss')
  p.line(x+2,y+1,x+3+q(3*step+4*a),-2-q(2*m.lift),'s',2)
  p.line(x-4,y+2,x-3-q(4*step+3*a),-2-q(2*m.other),'w',2)
  return {x:X+4,y:Y}
})
F.finish('boid',(p,s,m)=>{
  const a=max(m.strike,s.beastCue||0),x=q(2*a+2*flinch(s)-m.wind),y=-7+q(m.step+2*a)
  const flap=sin(10*(s.time||0)+s.stride)*(.5+.5*s.walk)
  const Y=y-q(flap*7+6+3*m.wind-4*a-3*m.hurt)
  p.poly('d',[x-2,y],[x+1,Y-1],[x+3,Y-3],[x+2,y])
  p.poly('i',[x-4,y-1],[x-11,y-3-q(2*a+m.step)],[x-8,y+1],[x-11,y+3],[x-2,y+2])
  p.line(x-3,y+1,x-11,y-3-q(2*a+m.step),'b')
  p.line(x-3,y+1,x-10,y+3-q(2*a),'d')
  p.stamp(x-6,y-2,'........icc/..bbiiiiibbb/...iiiccbkwkg/..biccibbbboog/..dbwwwwws/....8sss')
  p.poly('b',[x-5,y+1],[x-10,Y-4],[x-6,Y-3],[x-1,Y+1],[x+1,y+1])
  p.line(x-6,y,x-9,Y-3,'d')
  p.line(x-3,y,x-6,Y,'i',2)
  p.line(x-1,y,x-4,Y,'c')
  return {x:x+7,y}
})
F.finish('catbox',(p,s,m)=>{
  const k=max(s.beastCue||0,m.strike),j=flinch(s)
  const v=q(1.25*m.breath+7*k+3*m.wind+4*m.hurt+m.returning*3),u=q(j*4+k*2)
  p.box(-13,-25,27,25,'M');p.box(-12,-24,25,14,'5')
  const y=-21-q(k*4),x=-5+u
  p.stamp(x,y-5,'2...........2/22.........22/222.......222/2p222222222p2/2k555555555k2/2555555555552/25yy55555yy52/25gk55555kg52/255555V555552/.22kkk5kkk22')
  // Dark tape joins the flaps. The lid tips at one corner on contact.
  p.box(-14,-16,28,16,'M');p.box(-13,-16,20,15,'a')
  p.box(-13,-15,20,1,'y');p.box(7,-16,7,14,'4')
  p.line(7,-16,12,-19,'M');p.line(10,-16,14,-18,'j')
  p.stamp(-8,-14,'..MMMMM/.MMMMMMM/MM....MMM/MM....MMM/......MMM/.....MMM/...MMMM/...MM/...MM/........./...MM/...MM')
  p.stamp(8,-11,'y...y/y.y.y/yyy.y/yy.yy/.yy/yy.y')
  p.box(-13,-2,20,1,'j')
  for(let i=0;i<30;i++){
    const X=i-15+u,Y=-27-v+q((i-9)*(.09+j*.24-.24*k))
    p.box(X,Y,1,5,i>18?'j':'a');p.put(X,Y,'y');p.put(X,Y+4,'M')
    if(i===7||i===8)p.box(X,Y,1,4,'w')
  }
  if(k>.4)p.stamp(3,-19,'.d2dd/22222/wwwww/.sws')
})
F.finish('zeno',(p,s,m)=>{
  const {wind:w,strike:a,hurt:h,step,returning:b}=m
  const j=flinch(s),x=q(-3+step+2*a-2*w+3*j),y=q(-13+h+abs(step)+2*b)
  for(const d of [-1,1]){
    const u=q(x+d*9-step*4),v=-q(1+2*m.other)
    p.line(x+d*7,y,u,v-4,'A',4)
    p.stamp(u,v-4,'CBB/BBBB/AAAB')
  }
  const u=x+q(20+7*a-5*h-4*w),v=y+q(-3-4*w+3*a-abs(step))
  p.line(x+7,y-1,u,v,'B',5);p.line(x+7,y-1,u,v,'D',3)
  p.stamp(u-2,v-4,'..llEEE/.DDEEEED/CDDEkkDEC/CDDEkwEDD/BCDDDEEEE/.ABBBCAA/.CyEEDDD/..CDC')
  p.oval(x,y-6,16,11,'A')
  p.oval(x,y-7,15,10,'C')
  p.oval(x-2,y-9,12,8,'D')
  p.line(x-15,y-6,x-11,y-13,'B',2)
  p.line(x+10,y-12,x+14,y-4,'B',2)
  p.stamp(x-12,y-17,'.......DEEEEEDD/.....DEyylEEEEEDD/...DDCDEEEEDCDCDED/..DEDBCDDDDCBCDDDEED/.CDDDBBCCCBBCCCDDDDCC/.CDCBBAAABBCBAABBCCCBC/..BBDDEEEEDBDDEEBCBBCCB/CBDEEEEDDDBCDEEEEBBCDEC/CBDDDDDDCBBDDDDDCBBCCC/BBCCCCCCBABCCCCCCBABBB')
  p.stamp(x-16,y-8,'...BBBCBBBCBBBBBBCCCBBBCBBB/...CBBBDDDDCBBBBDDDDCBBBBBCC/..DDDCBBDDDDDDDDDDDDCBBDDDCCC/.CEEEDDDCCCCCDDDCCCCCCCDDDDDDDC')
  p.stamp(x-14,y-5,'..BBCCCCCBBCCCCBBCCCCCCCB/..CCDDDDDDDDDDDDDDDDDDDDCC/.CEEEEDDEEEEDEEDEEEEDDDDEDC/AyllylElyyllylElllllElyllEEEC/ABBBCCBBCCCCCBCCCCCBCCCCCBBA/..ABBBBBBBBBBBBBBBBBBBBBBA/...AAAACCCCCCCCCCCCAAAA')
  p.line(x-12,y+2,x+12,y+2,'a',2)
  p.line(x-9,y+4,x+9,y+4,'4',2)
  p.line(x-7,y+6,x+7,y+6,'M')
  for(const d of [-1,1]){
    const u=q(x+d*9+step*4),v=-q(d===1?m.lift*3:m.other*3)
    p.line(x+d*9-2,y,u-2,v-7,'B',6)
    p.line(x+d*9-1,y+1,u-1,v-6,'C',4)
    p.stamp(u-2,v-7,'CCCCD/CCDDDD/BCDDDDC/BCDEDDD/BBCCDDCC/BBBCCCCB/AyAyAyAy')
  }
  return {x:u+6,y:v}
})

// The rare forms keep Matt's long hair and formal clothes. The final
// portrait has three short horns, two round eyes and a flat pink mouth.
if(!FO.flags.likeness)return
function path(p,nodes,...layers){F.sweep(p,F.ridge(nodes),layers)}
for(const [id,r] of [['grungus',14],['darkgrungus',17],['darkestgrungus',23]]){
  F.finish(id,(p,s,m)=>{
    const abyss=r===23,dark=r===17,{wind:w,strike:a,returning:b,step,hurt:h}=m
    const j=flinch(s),t=s.time||0
    const hide=abyss?'5':dark?'2':'0',shadow=abyss?'5':dark?'k':'1',light=abyss?'k':dark?'z':'E'
    const hair=abyss?'5':dark?'k':'M',sheen=abyss?'k':dark?'2':'N',glint=abyss?'2':dark?'z':'O'
    const move=q(r*(step*.12+j*.26+a*.29-w*.23+b*.11)),x=move+q(r*.1)
    const rise=abyss?12:dark?7:6
    const y=q(-1.47*r-rise+abs(step)*2+h*3+b*2-a+sin(t*3)),crown=y-r
    // Secondary motion of the two long locks lags the attacking shoulder.
    for(const d of [1,-1]){
      const fan=sin(t*4+d)
      const end=q(d*r*(1.26+.28*w+.29*h+.26*b)+fan*3-7*a-4*step)
      const tip=q(-6-rise*.44-abs(fan)*4-w*4-b*5+step*d*2)
      path(p,[[x+d*.7*r,y-r*.54,.29*r],[x+d*1.18*r,y,.28*r],
        [end,tip-7,r*.21],[end-3*d,tip,1]],[hair,0,0,0],[sheen,-2,-2,2])
      p.line(end-3*d,tip-2,end-d,tip-8,sheen)
      const foot=q(d*(r*.35+2+5*step+3*a)-2*w),Y=q(-1-4*(d>0?m.lift:m.other)-Number(d>0))
      path(p,[[move+d*.22*r,-r-rise*.55,r*.22],[foot+2,-9-2*abs(step),r*.17],[foot,Y-2,3]],['5',0,0,0],[abyss?'k':'d',-1,-1,2])
      p.stamp(foot-3,Y-3,'kkk222kk/k5555555/55555555555/55555555555')
    }
    const fist=(far)=>{
      const d=far?1:-1,reach=(!!s.alt===far)?a:a*.2
      const X=q(move+r*(d*.94+reach*(far?.9:2.68)+d*.4*w-.28*step+.2*j))
      const Y=q(-r*.61-rise*.73-r*(reach*.33+w*.64)+step*d*3+h*2)
      const elbow=q(.45*(X+move)+r*d*(.52-reach*.43))
      path(p,[[move+d*.58*r,-r-rise,r*.3],[elbow,Y+4,r*.26],[X,Y,r*.27]],['5',0,0,0],[dark?'2':abyss?'k':'d',-1,-2,2])
      p.oval(X,Y,.32*r,.31*r,shadow);p.oval(X-1,Y-1,.29*r,.25*r,hide)
      for(let i=0;i<3;i++){
        const xx=X-4+3*i
        p.box(xx,Y-3,2,2,light)
        p.box(xx+1,Y+2,1,2,abyss?'k':'K')
      }
    }
    fist(true)
    p.oval(move,-.86*r-rise,r*.76,r*.56,shadow)
    for(const d of [-1,1]){
      p.poly(abyss?'5':'K',[move+d*r,y],[move+.74*r*d,-r*.31-rise],[move+.21*r*d,-.45*r-rise],[move+d*.1*r,-.92*r-rise])
      p.line(move+d*.65*r,y+r*.49,move+d*.29*r,-r*.6-rise,abyss?'k':'d',2)
    }
    if(!abyss)p.stamp(move-2,-r*.98-rise,'...../.KKK/.kkk/..k/..k/.kkk/.kkk/..k')
    p.oval(x,y,r,r*.83,shadow);p.oval(x+1,y-2,r-1,r*.72,hide)
    p.oval(x-2,y-r*.53,r,r*.58,hair)
    p.poly(hair,[x-r-2,y-5],[x-r,y+5],[x-.64*r,y-.17*r],[x-.25*r,y-.39*r],[x+.2*r,y-.46*r],[x+.77*r,y-.07*r],[x+.93*r,y+2],[x+.85*r,y-r*.54])
    // Scalloped fringe and the part from the original portrait.
    for(let i=0;i<5;i++){
      const u=x+q((i-2)*r*.36),v=crown+q(r*(.38+.04*cos(i*3)))
      p.oval(u,v,r*.28,r*.29,hair)
      p.line(u-q(r*.25),v-1,u-2,v-q(.25*r),sheen,2)
      if(i===1||i===4)p.line(u-4,v-q(.24*r),u-2,v-q(.26*r),glint)
    }
    if(dark||abyss)for(const d of [-1,1]){
      p.poly(sheen,[x+d*r*.49,crown+5],[x+d*r*.95,crown-(abyss?9:5)],[x+d*r*.82,crown+6])
      p.line(x+d*.57*r,crown+4,x+d*.95*r,crown-(abyss?9:5),glint)
    }
    if(abyss){
      p.poly('k',[x-3,crown-8],[x+3,crown-8],[x,crown+4])
      p.line(x-3,crown-8,x+2,crown-8,'2')
      for(const d of [-1,1]){
        const u=x+d*8+2
        p.oval(u,y+1,4,h>.7?2:4,'W')
        p.oval(u+1,y+1,2,2,'5')
      }
      const gap=q(2+4*w+2*b+2*h)
      p.oval(x+2,y+11,10,gap+1,'3');p.oval(x+2,y+11,8,gap-1,'5')
    }else if(dark){
      p.stamp(x-10,y-2,'6...................6/666...............666/66V666.........666V66/.66W6666.....6666W66/.66666666...66666666/..6...............6')
      p.stamp(x-7,y+6,'.6.............6/..66.........66/...WW6666666WW/....W..WW...W/........W')
    }else{
      p.stamp(x-7,y-3,'kk............kk/.kkk........kkk/.gykkk....kkkyg/gyyyyk....kyyyyg/gyykyy....yykyyg/.gyyy......yyyg/..gg........gg')
      p.stamp(x-5,y+5,w>.3?'..kkkkkkkk/.kWWkkkkWWk/kkWkkHHkkWkk/.kkkkkkkkkk':'..kkkkkkkk/.kkWWkkWWkk/kkkWkkkkWkkk/.kkkkkkkkkk')
    }
    fist(false)
  })
}

// Nemo's curls, drop ear, white grin and green bow tie follow the dinosaur
// pose. The jaw shuts on the bite while his plumed tail counters the dive.
F.finish('nemorex',(p,s,m)=>{
  const {wind:w,strike:a,returning:b,step,lift,other,hurt:h}=m
  const j=flinch(s),x=q(-5+3*step+6*a-5*w+5*j),y=q(-22+2*abs(step)+3*h+3*b+2*a)
  const wag=q(sin((s.time||0)*5)*4+step*4+9*a-7*w+3*h)
  path(p,[[x-3,y+2,10],[x-17,-19-wag*.32,7],[-30,-23-wag,5],[-35,-24-wag,1]],['M',0,0,0],['O',0,-1,1],['P',-2,-3,3])
  p.stamp(-36,-28-wag,'..PPR...PP/.PRRPPOPRRP/PRROOPPRPOP/OOOPPPOOONNN/.OOOOOONNN/..NNNNNM')
  function hind(far,l){
    const d=far?1:-1,u=q(8*d+step*d*7+4*a),Y=q(-4-l*7-Number(far))
    path(p,[[x+d*5,y,9],[u+3,Y-7,5],[u-2,Y,3]],['M',0,0,0],[far?'N':'O',-1,-1,1],['P',0,-2,3])
    p.stamp(u-5,Y-3,'...OPPPPP/..OPPRRRPP/.OOPPPPPPPP/NNOPPPROPPPP/NNOOOOOLLOLLL/.MMNNNWLWLWLW/..MMMMMMMMMM')
  }
  hind(true,other)
  const X=x+q(14+8*a+4*j-3*w),Y=y+q(-15-7*w+5*a+2*h-b)
  path(p,[[x-5,y+1,12],[x+3,y-4,14],[X-4,Y,11]],['N',0,0,0],['O',0,-2,2],['P',-3,-3,5])
  hind(false,lift)
  // The green shorts sit across both thighs, above the moving knees.
  p.poly('T',[x-10,y+2],[x+8,y],[x+13,y+9],[x+3,y+11],[x+1,y+8],[x-9,y+11],[x-13,y+5])
  p.poly('U',[x-10,y+2],[x+8,y],[x+12,y+6],[x+4,y+8],[x+1,y+5],[x-9,y+8])
  p.line(x-9,y+3,x+6,y+1,'D',2)
  p.stamp(x-3,y+5,'TT...D/.TD/.TC/.TT')
  for(const [u,v] of [[-14,-5],[-8,-10],[-4,-4],[-10,0],[-7,-1]]){
    p.stamp(x+u,y+v,'..RP/.PRRP/POOOP/ON..O')
  }
  p.stamp(x+5,y-5,'TT.......TT/TTUUTTTUUTT/TUCCUEUCCUT/.TUUUgUUUT/.TTTT.TTTT')
  const paw=x+q(17+5*a-3*w),pawY=y+q(4+step*3-4*a)
  path(p,[[x+10,y,4],[paw,pawY,2]],['N',0,0,0],['P',0,-1,1])
  p.stamp(paw-1,pawY,'POP/OWPWL/.W.W')
  const gap=q(max(0,1+7*w+4*b+2*h-a))
  p.oval(X+5,Y+5+gap*.5,12,5+gap*.5,'M')
  p.box(X-2,Y+2,21,5+gap,'K')
  if(gap>=2)p.oval(X+9,Y+6+gap,6,3,'V')
  p.stamp(X-4,Y+7+gap,'NNPPPPPRPPPPPPPPPPPPPPPP/NNOOPPPPPPPPPPPPPPPPPPO/..NNNOOOOOOOOOOOOOONNN/....MMMMNNNNNNNNN')
  for(let i=0;i<5;i++)p.stamp(X+4*i,Y+4+gap,'..W/.WL/WLL')
  p.oval(X-1,Y-3,15,12,'O')
  p.oval(X,Y-5,14,11,'P')
  for(const [u,v] of [[-13,-8],[-10,-12],[-4,-14],[2,-15],[8,-13],[12,-8]]){
    p.oval(X+u,Y+v,4,3,'P')
    p.stamp(X+u-3,Y+v-3,'..RRR/.RqR/RPP/PPOO/...O')
  }
  p.oval(X+8,Y,13,6,'P')
  p.oval(X+10,Y+1,10,4,'R')
  p.stamp(X+16,Y-4,'.KKKKK/KfWKKKK/KWKKKKK/KKKKKKK/.KKKKK/..KKK')
  p.stamp(X-20-q(3*a),Y-11-q(4*w+step*2),'..OOO..OO/.OPPPPOOOOP/ORPPOOPPOOO/POOOOOOOOON/OPOONOOOONN/OONNNNONNMM/NOONNOONNM/.NONNNNMM/..MMMMM')
  for(const d of [-1,1]){
    p.stamp(X+5*d,Y-8,h>.6?'..../..../KKKKK':'.KKK/KKKKK/KWWKK/KWKKK/.KKK')
    p.line(X+2+8*d,Y-12,X+2+3*d,Y-10,'K',2)
  }
  p.stamp(X-3,Y+1,'K......................K/KK....................KK/.KKK................KKK/..KKKKKKKKKKKKKKKKKKKK/..KWWKWWKKWWKKWWKKWWK/....W..W...W...W...W')
  return {x:X+19,y:Y+5}
})
})(window.FO.fine)
