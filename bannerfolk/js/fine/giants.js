// Stone, snow and burrowers. All points are in battlefield pixels at the
// contact plane. The drawing reports its moving jaw or hand to the renderer.
;(function(F){
'use strict'
if(!F?.finish||!window.FO.flags.finish)return
const {round:q,max,min,sin,cos,abs,PI}=Math
const recoil=s=>(s.backhit?1:-1)*((s.hit||0)-.42*(s.recoil||0))
function local(p,x,y){
  return (k,...points)=>p.poly(k,...points.map(([u,v])=>[u+x,v+y]))
}
function beam(p,x,y,u,v,w,k){
  const a=(w-1)/2
  p.line(x-a,y-a,u-a,v-a,k,w)
}
function ramp(t){t=min(1,max(0,t));return t*t*(3-2*t)}

// Each set of knots describes a different posture at rest. The bottom
// joint stays planted as a wave of compression runs down from the jaws.
const worms={
  grub:       ['Gmuajy',[-1,-4,8],[-5,-10,7],[-4,-16,6],[1,-21,6]],
  grub_borer: ['GmJajy',[-4,-7,16],[-8,-14,14],[-9,-22,13],[-5,-30,13],[1,-36,12]],
  worm:       ['Gmujag',[-5,-10,24],[-10,-22,22],[-14,-34,20],[-12,-46,20],[-6,-57,18],[2,-64,17]],
  grub_leech: ['GzpvVq',[-4,-5,12],[-7,-13,10],[-7,-20,9],[-2,-26,8],[5,-30,8]],
  grub_lamprey:['kdibcs',[-3,-6,14],[-9,-13,14],[-12,-22,12],[-10,-30,10],[-5,-38,11],[2,-42,12]],
  grub_maw:   ['GnrJhy',[-3,-8,23],[-8,-16,22],[-12,-26,20],[-14,-37,19],[-9,-47,17],[1,-53,16]]
}
for(const [id,[inks,...spine]] of Object.entries(worms))F.finish(id,(p,s,m)=>{
  const [gap,deep,body,ridge,light,tip]=inks
  const {step,wind:w,strike:a,returning:b,hurt}=m
  const small=id==='grub',big=id==='worm',blood=id==='grub_maw',blue=id==='grub_lamprey',leech=id==='grub_leech'
  const low=leech||blue||blood,t=s.time||0,snap=recoil(s),walk=s.walk||0
  let x,y
  for(let i=0;i<spine.length;i++){
    const f=i/(spine.length-1),[u,v,r]=spine[i],delay=(1-f)*.24
    const hit=ramp((s.swing-.27-delay)/.18)*(1-ramp((s.swing-.46-delay)/.42))
    const roll=sin(t*3-i*.79)+2*walk*sin(s.stride-i*.91)
    x=q(u+f*(roll+r*(hit*1.25-w*.52+.57*snap+.2*b)))
    y=q(v+f*(1.2*roll+r*(.53*hit-.33*w+.27*hurt+.22*b)+a*(s.aimY||0)*.6))
    const P=local(p,x,y),h=q(r*.4)
    // Layered back plates, an exposed strip of throat and a chipped spine.
    P(gap,[-r,-h],[-r+5,-h-3],[r-4,-h-3],[r+1,1],[r-4,h],[-r+5,h],[-r-1,1])
    P(deep,[-r,-h],[-3,-h-5],[r-2,-h],[r,1],[r-5,h-1],[-r+6,h-1],[-r,0])
    P(body,[-r,-h-2],[-3,-h-5],[r-2,-h],[r-1,-1],[r-6,2],[0,0],[-r+2,h-1])
    P(ridge,[-r,-h-2],[-r+3,-h-4],[3,-h-5],[-3,-1],[-r+3,1])
    P(light,[-r+1,-h],[-r+4,-h-3],[-3,-h-2],[-r+5,-h+1])
    P(deep,[2,-h-1],[5,-2],[2,h-1],[0,0])
    p.line(x+6,y-h+2,x+r-3,y-h,light)
    if(r>11){
      P(gap,[-r+4,h-2],[-6,1],[1,1],[6,3],[r-1,-h+3],[r-3,h-2],[7,h-1],[-1,4])
      P(deep,[4,3],[r-2,-h+5],[r-4,3],[8,h-1])
      P(body,[7,2],[r-2,-h+4],[r-7,2])
      P(ridge,[-r+2,-h],[-3,-h+1],[1,-1],[-6,0],[-r+4,h-2])
      P(light,[-r+2,-h+1],[-r+7,-h+1],[-r+12,-h+4],[-r+3,0])
      p.line(x-r+4,y-h+2,x-r+7,y-h+1,tip)
      p.stamp(x-r+5,y+1,blood?'rJ/.r':blue?'bi/di':'.ja/uj')
    }
    if(i&&(big||blood||blue)){
      const reach=big&&i%2?12:blood?8:4
      P(deep,[-r+4,4],[-r-reach,-h-6],[-r+6,-h])
      P(light,[-r+2,-1],[-r-reach,-h-6],[-r+5,-h+1])
      P(tip,[-r-reach,-h-6],[-r+2,-h],[-r,-h])
    }
  }
  if(small){
    p.stamp(x-10,y-9,'....uuujjjjjj/...uajjaaaayyyj/..uajagyyyyywwyj/.mjagyyayyyaayyyj/.ujgyyyyyyyyyyyyj/mujaaykkgyyyykkay/mmujaakkgyyyykkaj/.mujhaagyyyyygyj/..mmujhaaaaaajj/...mmmujjjjjju')
    for(const side of [-1,1]){
      const u=x+1+6*side
      p.line(u,y-7,u+4*side-step,y-13+hurt*3,'j')
      p.stamp(u+4*side-step-1,y-14+hurt*3,'yy/gj')
    }
    if(w+a>.3)p.stamp(x-2,y-2,'myGGGyj/.mGGGm/..uju')
    return {x:x+6,y:y-1}
  }
  // A foreshortened ring seen from its left flank. The deep inner mouth
  // and the nearer row of hooked teeth move on different axes.
  const r=big?24:blood?22:blue?15:leech?11:16
  const cx=x+q(.55*r),cy=y-q(.14*r)
  const h=q(r*(.47+.18*w+.24*a-.19*b-.09*hurt)+1)
  const rx=q(r*.78+1+2*w),P=local(p,cx,cy)
  if(leech||blue)for(const side of [-1,1]){
    const X=cx-r-5+q(sin(t*4+side)*3-4*w),Y=cy+side*(r+5)+q(b*4)
    beam(p,cx-r+6,cy+side*5,X,Y,3,deep)
    p.line(cx-r+6,cy+side*4,X,Y,light)
    p.stamp(X-1,Y-1,blue?'ccw/icb':'.V/Vr/n')
  }
  p.oval(cx-5,cy,r+3,h+5,deep)
  p.oval(cx-5,cy-2,r+2,h+4,body)
  P(ridge,[-r-6,-4],[-r-1,-h-3],[-3,-h-6],[2,-h-3],[-r,-4])
  P(light,[-r-5,-5],[-r-1,-h-2],[-6,-h-5],[-r+2,-h+1])
  P(deep,[-r-6,2],[-r-1,7],[-r+6,h+2],[-r-1,h-1])
  p.oval(cx,cy,r,h+4,ridge)
  p.oval(cx,cy+1,r-1,h+2,low?'n':'m')
  p.oval(cx+1,cy+1,rx,h+1,'G')
  p.oval(cx+2,cy,rx-2,h,'k')
  if(low){
    const gap=q(h*.45)
    p.oval(cx+1,cy,rx-4,gap,blue?'z':'n')
    p.oval(cx+2,cy,rx-6,max(1,gap-2),'k')
    if(blood||blue)for(let i=0;i<9;i++){
      const theta=i*2*PI/9
      p.line(cx+2+(rx-5)*cos(theta),cy+gap*sin(theta),cx+2+(rx-8)*cos(theta),cy+(gap-2)*sin(theta),blue?'v':'h')
    }
  }
  const count=big||blood?10:leech?6:8
  for(const side of [-1,1])for(let i=0;i<count;i++){
    const th=(i+.5)/count*PI
    const X=q(rx*cos(th)),Y=side*q((h+1)*sin(th))
    const fang=q(min(h*.72,r*(i%3===1?.34:.22)))+1
    const U=q(X*(1-fang/(r*1.4)))-1,V=Y-side*q(fang*(.42+.58*sin(th)))
    const edge=side>0?'a':'y'
    P(side>0?'m':'j',[X-2,Y+side*2],[X+2,Y+side],[U,V])
    P(edge,[X-1,Y],[X+1,Y],[U,V])
    if(side<0)p.line(cx+X,cy+Y,cx+U,cy+V,'w')
  }
  for(const side of [-1,1]){
    const u=side<0?-r+1:r-3
    if(!low){
      P('j',[u-4,0],[u+3,5],[u+side*7,-h-8],[u+side*3,-h])
      P('a',[u-3,-1],[u,3],[u+side*7,-h-8],[u+side*2,-h+1])
      P('w',[u,-5],[u+side*7,-h-8],[u+side*3,-h+1])
    }
    if(blood){
      const v=u+side*(w*3+2-a*3)
      P('H',[u-side*7,-h-2],[u,-h-4],[v+side*5,-1],[u,h+3],[u-side*7,h],[v,2])
      P('I',[u-side*8,-h-3],[u,-h-4],[v+side*3,-3],[v,0])
      P('o',[u-side*10,-h-4],[u,-h-4],[v+side*3,-3],[u-2*side,-h+2])
      P('a',[v,5],[v+side*5,-3],[v+side*4,-h-6])
      P('w',[v+side*5,-6],[v+side*4,-h-10],[v+side*2,-4])
    }
    if(blood||big)P(tip,[u-2,4],[u,9],[u+side*5,h+5],[u+2,7])
  }
  p.line(cx-r+7,cy-h-3,cx-2,cy-h-5,tip,2)
  p.line(cx-r+8,cy+h+2,cx,cy+h+4,body,2)
  return {x:cx+rx,y:cy}
})

// Scavengers. Their short sprint folds at the knees. The glue crew hauls
// a sloshing pot while the second line braces to hook a much taller foe.
const goblins='goblin gob_glue gob_flytrap gob_sticky gob_underdog gob_giantkiller gob_toppler'
goblins.split(' ').forEach((id,n)=>F.finish(id,(p,s,m)=>{
  const {step,lift,other,wind:w,strike:a,returning:b,hurt:h}=m
  const j=recoil(s),glue=n>0&&n<4,band=n>=4,trap=n===2
  const x=q(-2-3*w+4*a+b+2*j+step),y=q(-10+abs(step)+h+2*b-w-a+(m.breath>.6?1:0))
  function boot(far,up){
    const side=far?1:-1,foot=q(side*(4+4*step+2*a-w)+x*.27)
    const ankle=q(-1-3*up-Number(far)),knee=q((x+foot)/2+3+2*up)
    beam(p,x-2,y+2,knee,y+5,3,far?'A':'e')
    beam(p,knee,y+5,foot,ankle-1,2,far?'d':'C')
    p.stamp(foot-1,ankle-2,far?'.B/ted/dddd':'CC/DEE/ABBe')
  }
  boot(true,other)
  // Far elbow leads. The near shoulder drives up into the hit.
  const tx=q(x+7+4*a-4*w),ty=q(y-1+2*step-5*a+3*h)
  beam(p,x,y,tx,ty,2,'A');p.stamp(tx,ty-1,'DE/CB')
  if(glue){
    const bx=x-7-q(2*step+a),by=y-3-q(h*2-w)
    p.stamp(bx-4,by-4,n===3?'..y....y/..orrrro/.CyyyyyyC/.ClCBBBBC/ClDEFEEEDC/CDEgggDEDC/.ClEgEDCB/..ABBBBA':
      '..mmmmm/.jayyyaaj/..uEEdm/.utccbtd/utcllCted/utcllBted/.metttet/..muuum')
    if(n===3)p.stamp(bx-2,by-7,'..o/.go/.r')
    else if(trap)p.stamp(bx-5,by-7,'v....v/.v..v/..vp/.v..v')
    else p.stamp(bx-5,by-2,'ll/.l/.l')
  }
  p.stamp(x-5,y-3,'...BCCCCC/..DDEDDDC/.CDEDDDBB/CBBBCBBBA/.tctteet/..tteeA/..mmjja/..Bedke')
  boot(false,lift)
  const hx=x+q(2+a+2*j-w),hy=y-7+q(2*a+2*h-b)
  p.stamp(hx-8,hy-4,'......DDDDDDD/.....DEEEEEDDC/....CDDEEEEEDDC/...CDDEEEEEEDDC/..CDEEDkkkDEEkk/..CDDEDkywkEEkw/..BCDDDDkkkEEED/...BCDEEEDEEDlEDC/....BCDDEEEEDCBB/.....ABEWkGGWk/......BCDEFDE/.......BBCBB')
  p.stamp(hx-11,hy-1,'EEDlD/.DaaEEl/..Cj4EDl/...BCDDl/.....BC')
  p.stamp(hx-2,hy,'kkkE..k/.gyk../.wyK/..k')
  p.stamp(x-5,y-2,'...bc/..ibbb/.ibbbbd/.dbbdd')
  if(a>.55||h>.6)p.stamp(hx,hy+4,'WkkkWk/.kGGk/.ErDC/.BC')
  if(band){
    p.stamp(hx-6,hy-6,n===4?'....DDDDDD/...DEEEEEDD/..CDEDDDDDDD/.CBBCCCBBBBC/rrrooJrrrrrrr/.nrrrnnnnnn':
      '.....wwss/..wws88888s/.ws88ff8s8ff/.s8ffdbbffdd/rrJooooJrrrrr/.nnrrnnnnnn')
    const tip=hx-13-q(a*3-w*3),bend=hy-3+q(2*step-a*3+h*3)
    p.line(tip,bend,hx-5,hy-2,'n',2);p.line(tip,bend,hx-5,hy-2,'r')
    if(n>=5)p.stamp(hx-7,hy-8,'w.............w/yw...........wy/.ayyy.....yyya/..jjj.....jjj')
    if(n===6)p.stamp(hx-7,hy-10,'.rJJJr/rrrnrroor/.....nrrr/.......oo')
  }else{
    p.stamp(hx-7,hy-8,'.....swss/....ws8888s.../...ws88ffff8../..s888ffdddfd/..fdddkkkkkkk/.wwsssssssssss/..fdddfffffff')
    p.stamp(hx-10,hy-7,'ss/88ss/..ffss/....ff')
  }
  const grip=q(x-7+17*a-4*w+step-2*b),level=q(y+2-2*a-3*w-2*h+2*b)
  const elbow=q((x+grip)*.5-3),elbowY=q(level+3+a)
  beam(p,x-3,y-1,elbow,elbowY,3,'B')
  beam(p,elbow,elbowY,grip,level,3,'C')
  p.line(elbow,elbowY-1,grip,level-1,'l')
  p.stamp(x-6,y-1,'..ci/.ciiib/bibbd/.bd')
  let point
  if(!glue){
    const tip=grip+q(-5+15*a-4*w),topy=level-q((band?10:8)+w*3-3*a)
    point={x:tip,y:topy}
    beam(p,grip,level+1,tip,topy,2,'m')
    p.line(grip,level,tip,topy,'a')
    if(n===6)p.stamp(tip-4,topy-3,'..yyyyyyy/.ygjjjaaa/ggaaaajjja/.uujjjjmu/...mmjm')
    else p.stamp(tip-2,topy-2,n===5?'...wwwww/..wsssss/..s88ff8/..f8dd8s/.....ds':'..w/.ws/.s8/.df')
  }else if(trap){
    p.stamp(grip-1,level-5,'l..l/.ll/EDDE/.CC/..B')
  }
  p.stamp(grip-1,level-1,'lED/DCB/.BA')
  return point||{x:grip,y:level}
}))

// Sandstone, steel and fired clay. Pivot a separate bevelled block at each
// bearing. On the alternate blow the shoulder drops to put the fist down.
const stone={
  golem:'Gm4ajy',golem_magnet:'2df8sw',golem_lodestone:'kdbics',
  golem_kiln:'GmIJag',golem_lava:'k2GjIo',golem_volcano:'k2GnrJ'
}
for(const [id,ink] of Object.entries(stone))F.finish(id,(p,s,m)=>{
  const [dark,rib,side,front,lit,glint]=ink
  const iron=id==='golem_magnet'||id==='golem_lodestone',magnet=id==='golem_lodestone'
  const kiln=id==='golem_kiln',vent=id==='golem_volcano',hot=kiln||vent||id==='golem_lava'
  const {wind:w,strike:a,returning:b,step,lift,other,hurt}=m
  const j=recoil(s),slam=s.alt?a:0,load=abs(step)+w*2
  const x=q(5*a-5*w+5*j+step+2*b),y=q(-24+load+hurt*4+2*b+5*slam+1.2*m.breath)
  const coal=hot?'o':'c',fire=hot?'g':'w'
  function face(X,Y,W,H,bright=true){
    const P=local(p,X,Y),u=q(W/2),v=q(H/2),bevel=min(3,q(u*.55))
    const e=u-bevel,g=bright?front:side
    P(dark,[-u,-v+2],[-e,-v],[e,-v],[u,-v+2],[u,v-2],[e,v],[-e,v],[-u,v-2])
    P(rib,[-u,-v+2],[-e,-v],[u-2,-v],[u,v-3],[e,v-1],[-e,v-1],[-u,v-3])
    P(g,[-u,-v+3],[-e,-v],[e-1,-v],[e,-v+3],[e-1,v-2],[-e,v-2],[-u,v-4])
    P(bright?lit:front,[-u,-v+2],[-e,-v],[e,-v],[e-2,-v+2],[-e,-v+3],[-u,v-3])
    p.line(X-e,Y-v,X+e-1,Y-v,bright?glint:lit)
    p.line(X+e,Y-v+3,X+e,Y+v-3,side)
    if(H>10){
      P(side,[-e,v-3],[e-1,1],[e-1,v-2],[-e,v-2])
      p.line(X-e,Y+v-1,X+e-2,Y+v-1,rib)
    }
  }
  function leg(far,l){
    const d=far?1:-1,fx=q(d*(9-6*step+3*a)-2*w),fy=q(-4-5*l-Number(far))
    const knee=q((fx+x)/2+d*4+3*l),ky=q(fy-6+b+w)
    beam(p,x,y+8,knee,ky,7,dark)
    beam(p,knee,ky,fx,fy,6,rib)
    face(knee,ky,10,9,!far)
    face(fx,fy,13,6,!far)
    p.line(fx-4,fy+1,fx+2,fy+1,side)
  }
  function fist(far){
    const side=far?1:-1
    const u=x+side*(iron||hot?11:13),v=y-5+q(far?2*w-a:3*step-2*w+a)
    const X=far?q(x+(iron||hot?18:21)-4*a+5*w+2*j):q(x-(iron||hot?16:18)+4*step+w*7+42*a-slam*11+j*2+7*b)
    const Y=min(iron?-7:far?-6:-8,far?q(y+9-7*w+4*step):q(y+11-step*4-24*w-9*a+9*slam-6*hurt+2*b))
    const U=q((u+X)/2+side*(5+5*w)),V=q((v+Y)/2+3-w*6+5*a)
    beam(p,u,v,U,V,9,dark);beam(p,U,V,X,Y,10,dark)
    beam(p,U,V-1,X,Y-1,5,side<0?front:rib)
    face(U,V,10,10,false)
    face(u,v,iron||hot?12:14,iron||hot?11:13,!far)
    if(hot)p.stamp(u-2,v-4,'rJ/.Jg/..oJ/.o')
    if(iron){
      const I=local(p,X,Y)
      I('d',[-7,-6],[2,-6],[2,6],[-7,6])
      I('f',[-7,-4],[-4,-6],[-2,-5],[-2,3],[-7,4])
      I('s',[-7,-5],[-5,-6],[0,-6],[0,-4],[-6,-3])
      for(const e of [-1,1]){
        const h=q((4+2*w-a)*e)
        p.box(X-3,Y+h-2,11,5,e<0?'b':'n')
        p.box(X-3,Y+h-2,9,3,e<0?'i':'r')
        p.box(X-1,Y+h-2,6,1,e<0?'c':'J')
        p.stamp(X+6,Y+h-2,'wws/sss/sss/88f/ffd')
      }
    }else{
      face(X,Y,far?10:hot?14:16,far?10:hot?12:13,!far)
      for(let i=-1;i<=1;i++){
        const px=X+3*i,py=Y+3-abs(i)
        p.line(px,py-1,px,py+2,dark)
        p.put(px+1,py-1,hot?'J':lit)
      }
      if(hot)p.stamp(X-4,Y-5,'.go/..og/.JJ/..ro/..og')
    }
  }
  leg(true,other);leg(false,lift);fist(true)
  face(x,y+8,17,9,false)
  face(x,y,hot||iron?23:25,17)
  if(hot){
    p.stamp(x-6,y-6,'..mmmujjjumm/.mGGGGGGGGGGu/mGJooooogoJIG/mGooygywygJIG/mGgoJggyggoJG/mGgggygygggoG/mGoggogggJJJG/mGJoJJoJJrrIG/.mGGGGGGGGGG/.uujjaaajjuu')
    if(kiln)for(let i=-3;i<6;i+=4)p.box(x+i,y-3,2,5,'m')
  }else{
    p.stamp(x-5,y-6,'....ddddd/...d88ffdd/..dfbbbbfdd/.d8ibcwcibfd/dfbcwwwwcibd/dfbcwwwccbbd/.dfbcwcibbd/..ddibbffd/...ddd88d/.....ddd')
  }
  // The vents trail a fraction behind the shoulder.
  if(hot)for(let i=0;i<(vent?3:kiln?2:1);i++){
    const u=x-10+i*4,v=y-11-i+q(1.25*sin(s.time*6+i))
    face(u,v,5,10,false)
    p.box(u-3,v-6,6,2,'2')
    p.box(u-2,v-6,4,1,coal)
    if(!kiln){
      const n=q(2*sin(s.time*7+i*3)+j-2*a)
      p.poly('r',[u-3,v-7],[u+n-2,v-10],[u+n+1,v-12],[u+2,v-8])
      p.poly('o',[u-2,v-7],[u+n,v-11],[u+2,v-8])
      p.line(u,v-7,u+n,v-10,fire)
    }
  }
  const hx=x+q(4+2*a+3*j),hy=y-(iron||hot?11:12)+q(hurt-w)
  if(magnet){
    for(const i of [-1,1]){
      const u=hx+i*6
      p.line(u,hy-1,u+i*3,hy-11,i<0?'r':'b',4)
      p.stamp(u+i*3,hy-12,'www/ss8/88f')
    }
  }
  face(hx,hy,14,11)
  p.stamp(hx-4,hy-2,hot?'G2222222222/G2gyggJgygg/G2gggGGJggG/.GrrGGGGrG/..mGm.GmG':'d2222222222/d2cwwcfcwwc/d2iicbbcii2/.dfdddddfd/..fdf.fdf')
  p.line(hx-4,hy-3,hx+5,hy-4,lit)
  fist(false)
})

// The folded membranes become buttresses along the pedestal. On waking,
// those same ribs lift and spread, led by the wing's hooked first knuckle.
const sentries={
  gargoyle:'2df8sw',garg_grotesque:'kd8fsw',garg_maker:'kdbics',
  garg_cathedral:'2muagy',garg_vigil:'dzpvsw',garg_spout:'kebics',garg_storm:'2dbcws'
}
for(const [base,ink] of Object.entries(sentries))for(const awake of [false,true]){
  F.finish(base+(awake?'_awake':''),(p,s,m)=>{
    const big=base==='garg_cathedral',stone=base==='garg_grotesque',maker=base==='garg_maker'
    const storm=base==='garg_storm',water=storm||base==='garg_spout',ward=base==='garg_vigil'
    const [deep,shade,edge,mid,lit,key]=ink
    const {wind:w,strike:a,returning:b,step,lift,other,hurt}=m
    const j=recoil(s),time=s.time||0,breath=s.breath||0,attack=max(a,breath)
    const slide=awake?1:0,gait=s.walk||0
    // A crouched stone body and a separate airborne silhouette. When
    // asleep the eyes may still turn if a statue is struck or possessed.
    const x=q(1+step*2-4*w+attack*(big?10:6)+j*4+b)
    const y=q((big?-24:-15)-slide*2+attack*3+b+hurt*2-3*w-abs(step)*2)
    const gold=maker||big||storm,trim=gold?'g':lit,shine=gold?'y':key
    const S=(u,v,rows)=>p.stamp(x+u,y+v,rows)
    function block(u,v,W,H){
      p.oval(u,v,W,H,shade)
      p.oval(u-1,v-1,W-1,H-1,edge)
      p.oval(u-1,v-2,max(1,W-2),max(1,H-2),mid)
      p.line(u-W+2,v-H+1,u,v-H,lit)
    }
    if(!awake){
      const r=big?19:12
      p.box(-r+2,-6,2*r-4,6,shade);p.box(-r+4,-3,r*2-9,2,edge)
      p.box(-r,-6,r*2,3,mid);p.box(-r,-6,r*2,1,lit)
      for(let i=-r+4;i<r-2;i+=6)p.box(i,-3,2,2,deep)
      p.line(-r+1,-5,-r+5,-5,key)
    }
    const wingBeat=awake?(cos(s.stride)*gait+sin(time*5)*(.52-.4*gait)):0
    function wing(far){
      const d=far?1:-1
      const lean=awake?d*(big?17:ward?13:10):d*(big?13:8)
      const root=x+d*(big?8:4)-3,sy=y-(big?8:5)
      const top=sy+q(-7-(big?5:0)-wingBeat*(big?10:6)-w*6+hurt*5+a*3-slide*2)
      const bend=x+lean+q(3*step-3*b-5*a)
      const span=awake?(big?17:ward?16:storm?10:12):big?4:3
      const tip=bend+d*span+q(-6*attack+4*j+3*step)
      const Y=awake?top+q((big?11:8)+wingBeat*10-6*a+4*w):y+q((big?12:8)+hurt)
      const sail=big?(far?'d':'b'):ward?'p':far?deep:edge
      const inlay=big?'i':far?shade:mid
      const pin=far?edge:trim
      const innerY=awake?sy+q(4+wingBeat*6):Y-2
      const fingers=big?4:3,knuckles=[]
      for(let i=0;i<=fingers;i++){
        const t=i/fingers
        knuckles.push([q(tip+t*(root-tip)),q(Y+t*(innerY-Y)+4*sin(t*PI))])
      }
      // Open a notch in the trailing edge between each pair of ribs.
      for(let i=0;i<fingers;i++){
        const [u,v]=knuckles[i],[e,f]=knuckles[i+1]
        const back=q((e+u)*.48+.04*bend),high=q((v+f)/2)-(awake?(big?6:4):2)
        p.poly(sail,[bend,top+1],[u,v],[back,high],[e,f])
        p.poly(inlay,[bend,top+2],[u-d,v-3],[back,high-1])
      }
      for(const [i,[u,v]] of knuckles.entries()){
        beam(p,bend,top,u,v,big?3:2,far?shade:edge)
        p.line(bend,top,u,v-1,i===0?pin:far?mid:lit)
        if(big)p.line(u,v,u-1,v-4,'y')
      }
      beam(p,root,sy+3,bend,top,big?5:3,edge)
      p.line(root,sy+1,bend,top,pin,big?2:1)
      p.line(bend,top-1,tip,Y,pin)
      p.line(bend,top-1,bend+d*2,top-4,shine)
      if(big||maker){
        p.stamp(bend-2,top-7,'..y/.ywg/.ygy/.gog/yyggg/.uou')
        if(big)p.stamp(bend-2,top-2,'ggggg/gwwwg/.jgj')
      }
    }
    wing(true)
    const tx=x-q((big?24:15)+step*3+w*4),ty=y+q(8+sin(time*4)*2+step*3)
    if(awake){
      beam(p,x,y+5,x-10,y+8,big?5:3,shade)
      beam(p,x-10,y+8,tx,ty,2,edge)
      p.line(tx,ty,tx-2,ty-4,mid)
      p.stamp(tx-5,ty-6,'888/.8f/..f')
    }
    for(const d of [1,-1]){
      const fx=x+d*(big?9:5)+q(d*step*3-5*attack)
      const level=awake?y+(big?20:13)+q(d*4*step-4*b):q(-6-2*(d===1?lift:other))
      const knee=fx+(awake?3:1)
      beam(p,x,y+3,knee,level-6,big?9:5,shade)
      beam(p,knee,level-6,fx,level-2,big?7:4,edge)
      p.line(knee,level-8,fx,level-3,mid,2)
      block(fx,level-4,big?5:3,big?4:3)
      p.box(fx-2,level-3,big?9:6,3,edge)
      for(let i=0;i<3;i++){
        const u=fx-2+i*(big?4:3)
        p.line(u,level-2,u+1,level-1,mid)
        p.line(u+1,level-2,u+2,level-1,trim)
      }
    }
    block(x-1,y,big?12:7,big?12:7)
    wing(false)
    if(big){
      S(-6,-6,'....yyyyyyy/...yyggggggy/..yygjabajgyy/.yggjbcccbjgg/yggbccwwccbbgg/yjgbbcwwcbbbgy/.yjabccccbbjy/..uggbbbbgju/...uyggggyu/....ujggju/.....uyyu')
      S(-10,3,'gggj..............jggg/jgyy..............yygj')
    }else if(ward||maker||storm)S(-2,-1,'..w/.wyw/wybyw/.wyw/..w')
    function arm(far){
      const dir=far?1:-1
      const u=x+dir*(big?10:6),v=y-(big?3:1)+q(5*a)
      const X=u+q((big?24:17)*(!!s.alt===far?a:a*.26)+2+dir*(2*w+step*2)+j+(far?3:0))
      const Y=awake?v+q((big?14:10)-w*9-a*12+step*dir*2+2*b):q(-7-w*4-a*6+2*step*dir)
      const elbow=q((X+u)/2+dir*(big?5:3)),V=q((Y+v)/2-3*w+abs(step)+5*a)
      const r=big?8:stone?6:4
      beam(p,u,v,elbow,V,r,shade);beam(p,elbow,V,X,Y,r,edge)
      p.line(elbow,V-1,X,Y-2,lit,2)
      block(u,v,r-1,r-1)
      if(stone||big)p.line(u-3,v-1,u-4,v-6,trim,2)
      p.box(X-1,Y-2,r,3,mid)
      for(let i=0;i<3;i++)p.line(X+i*2,Y-1,X+i*2+1,Y+1,trim)
      if(awake){
        block(X+1,Y-1,big?5:3,big?4:3)
        for(let i=0;i<3;i++){
          const claw=X-2+i*(big?4:3)
          p.line(claw,Y-1,claw+1,Y+2,lit,2)
          p.put(claw+2,Y+2,shine);p.put(claw+1,Y+3,shine)
        }
      }
    }
    arm(true);arm(false)
    const hx=x+q((big?5:3)+attack*(water?6:3)+2*j-w)
    const hy=y+q((big?-12:-7)+3*attack+2*hurt+2*b+(awake?-2:0))
    const P=local(p,hx,hy)
    const teeth=awake?'w':mid,eye=awake?water?'w':gold?'y':'g':shade
    if(big){
      block(hx,hy,10,9)
      for(const d of [-1,1]){
        P('j',[d*4,-4],[d*12,-13],[d*10,-3],[d*6,0])
        P('y',[d*6,-4],[d*12,-13],[d*9,-4])
      }
      p.stamp(hx-6,hy-13,'......y/.y...ywy...y/.yg..ywy..gy/.ygygggggygy/..ggjjbjjgg/..gyycccyyg/...jgggggj')
      p.stamp(hx-7,hy-3,'yyggggjjyyggy/.yujjjggjjjg/..umukukkmu/...jujuju')
      p.box(hx-3,hy-1,3,2,eye);p.box(hx+5,hy-1,3,2,eye)
      p.stamp(hx-3,hy+1,'...yyggg/.yyggajggj/ygggmmmmjg/jmGwwkwwmu/.mGkkkkkm/..jgjjgju/...jygyj')
    }else{
      for(const d of [-1,1]){
        P(edge,[d*3,-3],[d*8,-7],[d*6,0],[d*3,1])
        p.line(hx+d*3,hy-4,hx+d*8,hy-7,lit)
      }
      block(hx,hy,6,5)
      if(ward||maker||storm){
        p.line(hx-5,hy-4,hx-8,hy-10,trim,2)
        p.line(hx+3,hy-4,hx+6,hy-9,trim,2)
        p.stamp(hx-2,hy-7,maker?'..y/.ywy/.ygj/ggggg/ujjju':'..w/.wcw/.wib/sssss/8fff8')
      }
      p.box(hx-3,hy-1,10,3,deep)
      p.box(hx-2,hy,3,1+slide,eye);p.box(hx+5,hy,2,1+slide,eye)
      p.line(hx-4,hy-3,hx+1,hy-1,lit)
      const muzzle=hx+(water?10:6),open=q((3+2*breath)*attack)
      p.box(hx-1,hy+2,muzzle-hx+2,4+open,deep)
      p.box(hx,hy+1,muzzle-hx+1,3,mid)
      p.line(hx+2,hy+1,muzzle-1,hy+1,lit)
      p.box(muzzle-2,hy+2,2,1,shade)
      p.box(hx,hy+5+open,muzzle-hx,2,edge)
      p.put(hx+1,hy+4,teeth);p.put(muzzle-2,hy+4,teeth)
      if(awake){
        p.box(hx-2,hy,3,2,eye);p.put(hx+5,hy,eye)
        p.put(hx-1,hy,'w')
        p.line(hx+1,hy+4,hx+2,hy+5,'w')
      }
      if(water){
        p.line(muzzle,hy+2,muzzle+1,hy-1,lit,2)
        p.line(muzzle-1,hy+2,muzzle,hy+1,shade)
        p.line(hx+1,hy+6+open,muzzle-1,hy+6+open,lit)
        p.line(hx+2,hy+4,muzzle-1,hy+4,awake?'c':mid)
        if(breath)p.stamp(muzzle-2,hy+4,'cwcc/wcc')
        return {x:muzzle,y:hy+5+open*.5}
      }
    }
    return {x:hx+6,y:hy+4}
  })
}

// Snowball throwers. Lead skate slides to a stop, scarf catches up late,
// then the mitten lets go on the actual release frame.
'snowman snow_blizzard snow_avalanche snow_roller snow_slush snow_icebound snow_permafrost'.split(' ').forEach((id,n)=>F.finish(id,(p,s,m)=>{
  const {step,wind:w,strike:a,returning:b,hurt:h,other,lift}=m
  const x=q(step*2+4*a-3*w+recoil(s)*4+b),y=q(-11+abs(step)+b+2*h-w)
  const hx=x+q(1+2*a+2*recoil(s)),hy=y-12+q(a+2*h+b)
  const scarf=['r','i','b','g','t','c','v'][n],fold=['n','b','d','u','e','b','z'][n]
  const blade=n===3,ice=n>4,glasses=n===2||blade
  function ball(u,v,r){
    p.oval(u,v,r,r,'8');p.oval(u,v-1,r,r-1,'s')
    p.oval(u-1,v-2,r-1,r-2,'W')
    p.line(u-r+2,v+2,u+1,v+2,'w')
    if(r>6)p.stamp(u+2,v+1,'..ws/.wss/sw8')
  }
  const ax=x+q(13+2*w-6*a+step),ay=y-6+q(4*step+3*w-2*a)
  beam(p,x+3,y-3,ax,ay,3,'M')
  p.line(ax-3,ay,ax+2,ay-3,'a')
  p.stamp(ax-2,ay-2,'.jj/j4aaj/..M4M')
  for(let i=-1;i<=1;i+=2){
    const xx=q(i*5+5*step*i+2*a)
    const yy=-q(1+(i<0?lift:other)*2)
    p.line(xx-4,yy,xx+4,yy,blade?'j':'f')
    p.line(xx+3,yy,xx+6,yy-2,blade?'y':'s')
    p.box(xx-3,yy-3,6,3,'d')
    if(blade)p.stamp(xx-2,yy-4,'ggggg/yujua')
  }
  ball(x,y+2,blade?10:8)
  if(blade){
    p.stamp(x-11,y+1,'yggggggggggggggggggggg/jjjjjjjjoooJooojuuuuum/umumumumgyyyggumumumum/mmumumumgyjgygmmumumum/..uuuuuuugggguuuuuuu')
  }else if(n===4)p.stamp(x-11,y+3,'.wsc....s/wwwwwwwws/.ccwwssss/..c..ss/.....s')
  else for(let i=0;i<2;i++)p.stamp(x+2+i,y+i*4,'df/kd')
  const end=x-q(16+step*2+3*a-w*4),tip=y+q(-4+4*sin(4*(s.time||0))+3*step-7*a+4*h)
  beam(p,x-5,y-6,end+3,tip,4,fold)
  beam(p,x-6,y-7,end,tip-1,2,scarf)
  p.line(end,tip,end-3,tip+2,scarf,2)
  p.line(end+2,tip+1,end+1,tip+4,fold)
  ball(hx,hy,8)
  p.oval(hx-1,hy-2,6,5,'W')
  p.stamp(hx-8,hy-3,'s/sw/sw/ss/.ssc/..sssw')
  // The near eye stays visible above the turning collar.
  p.stamp(hx-2,hy-1,h>.45?'ddd....dd':'kk.....kk/kk.....kk')
  if(glasses)p.stamp(hx-6,hy-3,'ggggggggggggggg/uuugkkkkkgkkkku/..gkcibkkgkibkkg/..gkibkkkgkbkkkg/...gggggg.ggggg')
  p.stamp(hx+2,hy+1,'ggoooooJJ/.oJJJJ/..u')
  if(!h)p.stamp(hx,hy+3,'k....d/.d.d')
  p.oval(x,y-5,9,3,fold)
  p.line(x-8,y-6,x+7,y-6,scarf,2)
  p.stamp(x-7,y-7,'yw/y')
  if(ice)p.stamp(x-9,y-5,n===6?'wccwccwwwcwwcwcwcw/.cc.cwiiciccc.ci/.ci..ci..ci...i/.i...i/.....i':'sscw.....wc/..c......c')
  const X=hx-q(2*w+3*recoil(s)+a),Y=hy-4-q(h*5)
  if(ice){
    for(let i=-2;i<=2;i++){
      const u=X+3*i,H=(n===6?13:8)-2*abs(i)
      p.poly('b',[u-3,Y],[u+i*2,Y-H],[u+3,Y-1])
      p.poly('c',[u-2,Y-2],[u+i*2,Y-H],[u,Y-2])
      p.line(u+i*2,Y-H,u-1,Y-3,'w')
    }
    p.box(X-8,Y-2,17,3,fold);p.box(X-7,Y-2,15,1,scarf)
    p.stamp(X,Y-4,'.w/wcw/.i')
  }else if(blade){
    p.stamp(X-10,Y-7,'.....yyyyyyyy/...yygggggggggo/..ygooooooooooju/.ygoouuuuuuuuuuu/.goojjjjMMuuuuju/ygggggggggggggggggy/uyyyyyyyyyyyyyyygggo')
  }else{
    p.stamp(X-9,Y-9,'....ff8888888/...8ffdddddddf/...8dd22222222/...8dd22222222/...fdd22222222/...fdd22222222/...fdd22222222/.8888888888888888/ffdddddddddddddddf/.d22222222222222d')
    p.box(X-6,Y-4,11,2,scarf);p.box(X-5,Y-4,2,1,'w')
    if(n)p.stamp(X-7,Y-10,'...wwwwwwww/..wWWWWWWWWWw/.wWWwwwwwwwwwws/.cccw..cc..ss/..c.....c')
    if(n===1)p.stamp(X-9,Y-12,'....wwww/..wWWWWWWw/.wwwWwwwwww/ccccc...cc/..c.....c')
    if(n===4)p.stamp(X-11,Y-2,'..wwwww/.wwwwwwwwss/cc..ccw/.c...c/.....c')
  }
  const u=q(x-11+step*2+29*a-3*w+6*b),v=q(y-1-17*w-6*a+4*b+step+h*2)
  const elbow=q((u+x-5)*.5-4-4*w),bend=q((v+y-3)*.5+4-3*a)
  beam(p,x-5,y-2,elbow,bend,2,'M');beam(p,elbow,bend,u,v,2,'M')
  p.line(elbow,bend-1,u,v-1,'j')
  p.line(elbow,bend,elbow-3,bend-2,'4')
  p.oval(u,v,3,3,fold);p.oval(u-1,v-1,2,2,scarf)
  p.line(u-2,v-2,u,v-3,'w')
  if(s.swing<.45||s.swing>.82)ball(u+1,v-4,[4,5,6,7,4,4,5][n])
  return {x:u+1,y:v-4}
}))

// Ogre cousins. They share the original flat brow, tusks and low belt.
// The throwers catch on an open palm. A club swing starts in the hips,
// crosses above the head, then drops below the knuckles on recovery.
const cousins='ogre_glutton ogre_bully ogre_stomper ogre_hurler ogre_juggler ogre_boulder'
cousins.split(' ').forEach((id,n)=>F.finish(id,(p,s,m)=>{
  const {step,wind:w,strike:a,returning:b,hurt:h}=m
  const big=n===0,bully=n===1,stomp=n===2,thrower=n>2,juggler=n===4,rock=n===5
  const j=recoil(s),t=s.time||0,f=s.swing||0
  const crest=ramp((f-.2)/.16)*(1-ramp((f-.36)/.09))
  const x=q(3*step+7*j+10*a-8*w+2*b),y=q(1.6*m.breath+4*a+3*b-3*w-abs(step)*3-3*h)
  const [ink,lo,mid,top,lit]=['GHIJh','2GHIx','GHIJh','df4ja','Gmuoh','GHIuP'][n]
  function muscle(u,v,r,z,col=mid){
    p.oval(u,v,r,z,ink);p.oval(u,v-2,r-1,z-2,lo)
    p.oval(u-2,v-3,r-3,z-4,col)
    p.oval(u-4,v-5,r-6,z-7,top)
  }
  function curve(...nodes){F.sweep(p,F.ridge(nodes),[[ink,0,0,0],[lo,0,-1,1],[mid,-1,-3,3],[top,-2,-6,6]])}
  const hand=(u,v,open)=>{
    muscle(u,v,11,10)
    for(let i=0;i<4;i++){
      const off=Math.abs(i-1.5),xx=u-8+5*i,yy=v+(open?-12:5)+q(open?off*3:-off*2)
      if(open)beam(p,xx,v,xx+i-1,yy,5,lo)
      p.oval(xx,yy,3,5,lo);p.oval(xx,yy-1,2,4,mid);p.box(xx-1,yy-4,3,2,top)
      p.line(xx-2,yy+3,xx+1,yy+4,ink)
    }
    p.oval(u+7,v-3,4,5,lo);p.oval(u+8,v-5,4,3,top)
    p.box(u+8,v-7,3,2,lit)
  }
  // The stomper plants the raised foot first and the gut drops a beat later.
  for(const d of [1,-1]){
    const far=d>0,k=q(16*d+11*d*step+(far?9:-16)*a+(stomp&&far?14*w:0)-2)
    const Y=q(-6-10*(far?m.lift:m.other)-(far?(stomp?19:6)*w:3*a)-Number(far))
    // Keep a flat planted heel, a distinct shin and a break at the knee.
    const knee=k+4+q(2*step+(far?2:9)*a)
    curve([x*.46+d*13,-26+y*.4,9],[knee,Y-11+q(far?0:6*a),8],[k-1,Y,6])
    p.oval(knee+2,Y-11,5,4,far?lo:mid)
    p.line(knee-2,Y-13,knee+3,Y-13,far?mid:top,2)
    const S=local(p,k,Y)
    S(ink,[-8,-4],[3,-5],[9,-1],[13,4],[11,6],[-8,6],[-9,4])
    S(lo,[-8,-3],[1,-4],[9,-1],[12,4],[-8,4])
    S(mid,[-7,-2],[2,-4],[8,-1],[9,2],[-8,2])
    S(top,[-7,0],[-2,-3],[4,-2],[6,0])
    for(let toe=0;toe<3;toe++){
      const u=k+1+4*toe
      p.box(u,Y+1,4,4,lo);p.box(u,Y+1,3,3,mid);p.box(u,Y+1,2,1,top)
    }
    if(stomp){
      p.stamp(k-10,Y-9,'...ffff8888888888f/..fsswwss88888fffff/.fsffff8ffffffdddddf/.dfgggfffffffgggffdd/.dfgajfffffffagjffdd/.ddddddddddddddddddddf')
      p.oval(k+2,Y,11,5,'f')
      p.line(k-9,Y+4,k+12,Y+4,'d',2)
      p.line(k-4,Y-3,k+10,Y-3,'s',2)
      p.line(k-8,Y+2,k+11,Y+2,'8')
      p.box(k-4,Y-1,2,2,'d');p.box(k+2,Y-2,2,2,'d')
    }
  }
  const farX=q(x+(thrower?35:31)-(thrower?20:13)*a+4*w-7*step),farY=q(y-32-8*h-14*w+5*step+5*a)
  curve([x+13,y-57,14],[farX-1,farY-12,10],[farX,farY,8])
  hand(farX,farY,thrower&&w>.6)
  const R=big?31:bully?28:25,Y=y-42+q((big?3:1)*b+abs(step))
  const chest=local(p,x,Y)
  chest(ink,[-23,-19],[-9,-26],[16,-23],[27,-9],[R+3,1],[R,10],[R-4,16],[9,20],[-18,16],[-25,7])
  chest(lo,[-23,-18],[-12,-25],[14,-23],[25,-10],[R+2,2],[R-3,14],[9,18],[-21,14])
  chest(mid,[-22,-13],[-8,-20],[17,-18],[R,-4],[R,7],[R-6,13],[4,15],[-19,12])
  chest(top,[-9,-10],[9,-14],[19,-11],[R-2,-3],[R-3,6],[16,11],[2,12],[-12,8])
  p.stamp(x+14,Y+3,'...u/..mu/..mm/..h')
  p.line(x+1,Y-9,x+8,Y-11,lit,2)
  const belt=q(y*.56)-23,buckle=x+10
  const beltX=q(x*.55)
  p.oval(beltX,belt,21,6,juggler?'8':'d')
  p.line(beltX-19,belt-4,buckle+5,belt-3,juggler?'i':'G',6)
  p.line(beltX-20,belt-5,buckle+7,belt-4,'N',2)
  p.stamp(buckle-6,belt-6,'yyggggggggggg/yggaaaaaagggg/ggKKKKKKKKKgg/ggKKKKKKKKKgg/ggKKKKggggggg/ggKKKKKKKKKgg/ggKKKKKKKKKgg/ggggggggggggg/jjjjjjjjjjjjj')
  if(big){
    const S=local(p,x,Y)
    S('s',[-11,-23],[15,-22],[16,-9],[7,2],[-6,-2])
    S('w',[-11,-23],[13,-22],[15,-10],[6,0],[-6,-4])
    p.stamp(x-1,Y-11,'.uu.......o/..J....u.ou/..oJ...u.uu/..uu.....u/..u.....u')
  }
  if(thrower){
    beam(p,x-18,y-59,buckle-3,y-27,6,juggler?'b':rock?'d':'M')
    p.line(x-14,y-61,buckle+1,y-28,juggler?'c':rock?'s':'a',2)
  }
  const X=x+4+q(7*a+5*j-3*w),H=y-(rock?63:big?68:stomp||juggler?66:69)+q(2*b-4*h+step+4*a)
  // Keep the original three-quarter portrait. The far eye is shorter,
  // the flattened bridge overhangs the smile, and only the tusks show.
  const P=local(p,X,H)
  const [beard,deep,skin,cheek,shine]=['GHIJh','GHIIx','GHIJh','df4ja','Gmuoh','GHIJh'][n]
  P('k',[-18,-7],[-14,-13],[-6,-17],[10,-17],[16,-13],[17,-5],[12,2],[-17,3])
  P('d',[-16,-8],[-10,-13],[-4,-15],[10,-15],[14,-12],[2,-12],[-11,-4],[-14,-1])
  p.box(X+4,H-15,5,1,'f')
  P(beard,[-16,-3],[-8,-11],[3,-12],[14,-11],[17,-6],[18,3],[21,7],[18,13],[12,19],[0,19],[-10,14],[-13,6],[-17,3])
  P(deep,[-12,-4],[-4,-11],[12,-11],[16,-6],[16,5],[19,8],[13,14],[-5,14],[-11,8])
  P(skin,[-11,-4],[-4,-11],[12,-11],[16,-7],[14,-6],[7,-5],[5,-3],[-9,-2],[-10,3],[-12,4])
  P(cheek,[-8,-6],[-4,-10],[4,-10],[1,-8],[-4,-6])
  p.box(X-6,H-8,3,2,shine);p.box(X+7,H-10,3,2,shine)
  p.box(X-18,H-1,6,3,skin);p.box(X-18,H,3,2,cheek)
  p.box(X-14,H,2,5,beard)
  const jaw=q(H+10+(s.alt?1:4)*a+2*w+2*b-2*h),J=local(p,X,jaw)
  J(beard,[-10,-5],[-6,-8],[18,-7],[21,-2],[16,6],[10,10],[1,10],[-6,6])
  J(deep,[-9,-6],[17,-8],[20,-2],[14,6],[10,8],[0,8],[-7,3])
  J(skin,[-8,-6],[17,-6],[18,-2],[14,4],[9,7],[1,7],[-6,3])
  J('k',[-6,-6],[17,-6],[14,0],[10,2],[1,2],[-4,0])
  p.box(X-2,jaw-3,16,3,bully?'z':juggler?'b':n===3?'r':'n')
  if(a>.5)p.box(X+2,jaw-6,8,2,'H')
  p.stamp(X-8,jaw-5,'w.........................w/ww.......................ww/www.....................www/www....................wwww/.www...................www/.wwww.................wwww/..wwww...............wwww/...wwww.............wwww/....www.............www/......w.............w')
  p.box(X+1,jaw+4,10,2,cheek);p.box(X+2,jaw+4,6,1,shine)
  P(beard,[-8,-2],[5,-2],[9,-3],[16,-3],[18,3],[10,3],[8,1],[-8,4])
  p.box(X-6,H-1,8,5,'k');p.box(X+10,H-1,7,5,'k')
  if(h<.67){
    p.box(X-3,H,5,2,'g');p.box(X-3,H,2,2,'w')
    p.box(X+12,H,3,2,'g');p.box(X+14,H,1,2,'w')
    p.box(X-3,H+2,5,1,'k');p.box(X+12,H+2,4,1,'k')
  }else{
    p.line(X-6,H,X+1,H+2,deep,2)
    p.line(X+11,H+2,X+16,H,deep,2)
  }
  P(skin,[-10,4],[-3,4],[1,6],[-1,7],[-7,7],[-10,5])
  p.box(X-9,H+4,5,2,cheek)
  P(deep,[3,0],[8,0],[11,4],[16,4],[18,6],[16,9],[2,9],[-1,6])
  P(skin,[5,1],[8,1],[10,4],[15,4],[13,6],[5,6])
  p.box(X+6,H+4,4,1,shine)
  p.box(X+2,H+7,4,2,beard);p.box(X+12,H+7,3,2,beard)
  if(bully||stomp){
    p.oval(X-1,H-16,19,6,'f');p.oval(X-3,H-17,16,5,'8')
    p.line(X-19,H-14,X+15,H-14,'d',4)
    p.line(X-18,H-15,X+15,H-15,'s')
    p.line(X-18,H-13,X+15,H-13,'g',2)
    for(let i=-17;i<18;i+=9)p.box(X+i,H-13,2,2,'g')
    p.line(X-13,H-20,X-7,H-21,'s',2)
    if(bully)p.stamp(X-3,H-22,'ss8888f/.s888ff/.s88ff/.s88ff/.s88ff/.s88ff/.s88ff/.s88ff/.s88ff')
    if(stomp)for(let k of [-1,1]){
      p.poly('a',[X+k*11,H-15],[X+k*24,H-25],[X+k*23,H-17],[X+k*17,H-11])
      p.line(X+k*11,H-15,X+k*24,H-25,'w',2)
    }
  }else if(juggler){
    for(const d of [-1,0,1]){
      const xx=X+q(d*23+step*4-a*9),yy=H-20+q(5*d*d+2*sin(t*4+d))
      p.poly(d?'r':'b',[X-16+d*6,H-12],[xx,yy-6],[X+12+d*6,H-11])
      p.oval(xx,yy-6,3,3,'g');p.put(xx-1,yy-7,'w')
    }
    p.line(X-20,H-11,X+15,H-11,'g',3)
  }else if(n===3){
    p.line(X-20,H-9,X+15,H-9,'r',3)
    p.poly('r',[X-17,H-10],[X-32-7*a,H-15+4*step],[X-29,H-10],[X-18,H-8])
  }
  const sx=x-23+q(7*a),sy=y-52+q(4*b-6*w-7*crest)
  const u=q(x-(stomp?24:25)-13*w+(thrower?61:49)*a-6*step+10*b+10*crest-(juggler?4:0))
  const v=q(y-25-(thrower?37:33)*w-(rock?14:thrower?12:11)*a-20*crest+4*step-8*h+2*b)
  curve([sx,sy,12],[(sx+u)/2-8*(1-a),.54*sy+.46*v+6-9*crest,9],[u,v,9])
  muscle(sx,sy,13,13)
  p.line(sx-10,sy-3,sx-7,sy-7,top,2)
  if(bully||stomp||rock||n===3){
    p.oval(sx,sy-5,15,9,'d')
    p.oval(sx-1,sy-7,14,7,n===3?'j':'f')
    p.oval(sx-3,sy-10,9,3,n===3?'g':'8')
    p.line(sx-14,sy-6,sx+12,sy-6,n===3?'g':'8',2)
    p.line(sx-13,sy-11,sx-4,sy-14,n===3?'y':'w',2)
    for(let i=-11;i<=11;i+=7)p.box(sx+i,sy-3,3,3,'g')
    if(rock)for(let i=-1;i<=1;i++)p.stamp(sx+8*i-2,sy-21+3*abs(i),'..w/..ws/.sws/.sss/.sss8/s8888/88fff')
  }
  let tip=u+10,high=v
  if(!thrower){
    tip=q(u-(stomp?22:25)-9*w+52*a+25*crest+20*b)
    high=min(-17,q(v-27+2*w+26*a+17*b+6*h+(s.alt?-11*a:0)))
    beam(p,u+3,v+4,tip,high,7,'M');beam(p,u,v,tip,high,4,'j')
    p.oval(tip,high,10,12,big?'u':stomp?'d':'M')
    p.oval(tip-1,high-3,8,9,big?'J':stomp?'8':'j')
    if(big){
      p.oval(tip+4,high+8,7,7,'u')
      p.oval(tip+3,high+6,7,8,'J')
      p.oval(tip-3,high-7,6,5,'o')
      p.stamp(tip-7,high-12,'..hhhhh/.hhhhh/hh/h')
      p.stamp(tip-7,high-2,'.....ouu/....ouu/...ouu/..ouu/.....o....ouu/.........ouu/........ouu/.......ouu')
      p.stamp(tip-6,high-18,'.WW...WW/WWWw.wWWW/wWWWWWWW/.ywWWww/...ww/...yy/...ww')
    }else{
      beam(p,tip-10,high+2,tip+10,high+2,4,'d')
      p.line(tip-10,high,tip+10,high,'s',2)
      p.stamp(tip-6,high-11,'...sssss/.swws/ss/s')
      for(let i=-8;i<11;i+=8)p.box(tip+i,high+2,2,2,'g')
      if(stomp)for(const d of [-1,1]){
        p.poly('s',[tip+d*9,high-4],[tip+d*13,high-10],[tip+d*8,high-10]);p.line(tip+d*10,high-10,tip+d*13,high-10,'w')
      }else{
        p.line(tip-3,high-10,tip-4,high-3,'N');p.line(tip,high-12,tip+1,high-5,'P',2)
      }
    }
  }
  hand(u,v,thrower&&(a>.3||juggler))
  if(juggler)for(let i=0;i<3;i++){
    // When the arm is already overhead there is less room for the toss.
    // Keep the orbit intact through the overlapping windup and recoil.
    const center=max(-121,v-32-29*(a+b*(1-a)))
    const tau=t*3.9+2*PI*i/3,X=q(u-10+12*cos(tau)),Y=q(center+14*sin(tau))
    p.oval(X,Y,6,6,'dbn'[i]);p.oval(X-1,Y-2,5,4,'igr'[i]);p.box(X-3,Y-4,3,2,'w')
  }
  if(rock&&(f<.45||f>.9)){
    const B=local(p,u,v-10)
    B('d',[-13,-3],[-8,-11],[7,-12],[13,-6],[10,1],[-10,2])
    B('f',[-13,-3],[-8,-11],[6,-12],[11,-6],[6,-1],[-10,1])
    B('8',[-13,-4],[-8,-11],[6,-12],[0,-6])
    B('s',[-12,-5],[-8,-11],[6,-12],[-5,-8])
  }
  return {x:tip,y:high}
}))
})(window.FO.fine)
