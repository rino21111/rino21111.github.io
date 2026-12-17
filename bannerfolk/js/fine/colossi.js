;(function(F){
'use strict'
if (!F?.redraw) return;
const painted=window.FO.flags.painted

// Articulated silhouettes for the four heaviest creatures. All shoulders,
// teeth and contact points are plotted on the same native field grid.
const {round:Q,abs,hypot,sin,cos,max,min,PI}=Math
const mix=(a,b,f)=>a+(b-a)*f
const crush=s=>(s.backhit?1:-1)*((s.hit||0)-.48*(s.recoil||0))
const pulse=(v,a,b,c,d)=>{
  const ramp=(x,y)=>{const f=max(0,min(1,(v-x)/(y-x)));return f*f*(3-2*f)}
  return ramp(a,b)-ramp(c,d)
}
function at(p,x,y){
  x=Q(x);y=Q(y)
  return {
    stamp:(u,v,s)=>p.stamp(x+u,y+v,s),
    box:(u,v,w,h,c)=>p.box(x+u,y+v,w,h,c),
    oval:(u,v,w,h,c)=>p.oval(x+u,y+v,w,h,c),
    poly:(c,...a)=>p.poly(c,...a.map(([u,v])=>[x+u,y+v])),
    line:(u,v,a,b,c,n)=>p.line(x+u,y+v,x+a,y+b,c,n)
  }
}
const {ridge,sweep}=F
function dragonHead(p,x,y,j,gape,t,jet){
  const b=at(p,x,y)
  const light=j===3||j===1
  const shade=light?'I':'H',red=light?'J':'I',hot=light?'g':'J'
  const open=gape>4
  // Layered crest and swept temple horns.
  b.poly('G',[-6,2],[-14,6],[-13,0],[-18,-4],[-12,-5],[-16,-12],[-3,-8],[4,-4],[1,4])
  b.poly('I',[-8,-1],[-14,-2],[-11,-4],[-13,-8],[-5,-6],[-2,-3])
  b.poly('n',[-11,0],[-12,4],[-6,2],[-3,-3])
  if(j!==0){
    const tilt=Q(1.4*sin(12*t)-1-jet*3)
    b.poly('H',[-7,-6],[-10,-15],[-5,-12],[-3,-20+tilt],[0,-15],[3,-12],[4,-6])
    b.poly('J',[-6,-6],[-9,-14],[-5,-11],[-3,-17+tilt],[0,-11],[3,-9],[0,-4])
    b.poly('g',[-4,-6],[-6,-10],[-3,-9],[-3,-14+tilt],[1,-7])
    b.stamp(-4,-10,'.y/.yy/.yw/wwy/.yg')
    if(j===1){
      b.stamp(-11,-19,'o/oo/Jo/..J...r/..o...go/..gJ..ygo/.oggJ.ggo/...gOogyg/....gggygg')
      b.stamp(-3+sin(t*13),-22+tilt,'.....o/....JJ/..JJJ/.oJ...o/.ogJ..o/.ogJ.oo/.oygJog/.oygggo/.ogyygo/.oyywyg')
    }else if(j===3)b.stamp(-10+sin(t*11),-18+tilt,'..o/..o.J/.JO.J/..ooOg/...ooog/....ogg')
    else b.stamp(-5+sin(t*14),-16+tilt,'...r...o/..oJ..J/..oJoJo/.JogJo/..goo')
  }else b.stamp(-9+sin(t*12),-18+sin(t*15)-jet*3,'..r/..oo/..oo.r/..og.oo/.rogooo/rogygoo/rogyygo/.ogywgo/..oggoo/..roog')
  b.poly('G',[-6,-4],[-14,-8],[-17,-14],[-12,-11],[-3,-10],[0,-6])
  b.poly('a',[-6,-5],[-13,-8],[-16,-13],[-12,-10],[-4,-9])
  b.line(-15,-12,-12,-10,'y')
  b.line(-12,-10,-6,-9,'w')
  // The hinge stays tucked behind the cheek as the mandible opens.
  const chin=Q(max(6,5+gape)),tip=Q(17-.28*gape)
  b.poly('k',[-7,2],[15,0],[tip,chin-4],[tip-3,chin],[-2,8],[-6,5])
  b.poly('n',[1,4],[9,2],[6,chin-3],[-1,5])
  b.poly('H',[-5,4],[2,5],[tip,chin-3],[tip-2,chin],[-1,8])
  b.line(1,6,tip-2,chin-2,red,2)
  b.line(7,chin-3,tip-1,chin-3,'a')
  if(open){
    b.poly('r',[0,4],[5,5],[9,chin-6],[13,chin-5],[12,chin-3],[6,chin-4])
    b.stamp(tip-4,chin-7,'..w/..w/.yw/.yy')
    b.stamp(6,chin-7,'w/wy/yy')
  }
  b.poly(painted?'H':'G',[-10,-4],[-7,-10],[0,-11],[8,-8],[11,-4],[19,-3],[21,0],[19,3],[9,3],[6,2],[2,5],[-6,6],[-11,2])
  b.poly(shade,[-9,-4],[-5,-9],[1,-10],[7,-7],[10,-3],[18,-2],[19,0],[13,1],[7,0],[-3,4],[-8,1])
  b.poly(red,[-8,-6],[-4,-9],[2,-9],[6,-7],[3,-5],[-3,-2],[-8,-3])
  b.poly(red,[7,-5],[11,-3],[19,-3],[20,-1],[11,-1],[6,-2])
  b.stamp(10,-3,'..ooogoo/.IIJJJJgg/IIIIIIkkII/.HHHHHHHH')
  b.stamp(-10,-4,'oI/ooI..I/.IIIooI/..IIJJJI/..HIIJI/..HHII/....H')
  b.stamp(-2,-7,'IIIIIJJg/.kkkkkk/..kWWgk/...kygk/...Hkkk/.....IJ')
  b.line(-3,-8,3,-6,hot)
  b.line(4,-6,6,-7,hot)
  b.stamp(7,2,'.wy...w...ww/.wy.......w/..y.......w')
  if(!open)b.stamp(11,3,'..y/.yy')
  if(painted){
    b.line(-7,-8,-2,-10,light?'g':'J',2)
    b.line(10,-3,17,-3,light?'g':'o')
    b.stamp(-3,-7,light?'..yyggg/.goooo':'..ggooo/.oJJJI')
  }
  if(light)b.stamp(-6,-9,'..gggg/.oohhI/..JJ')
  if(jet>.18){
    b.stamp(2,4,'..rrrr/..roooo/.roggggogg/..oyyyygggoo')
    b.stamp(11,5+sin(t*16),'..oog/...oggyywoo/.oogywwyygggo/..oggyyggg/....ooo')
  }
  return {x:Q(x)+19,y:Q(y)+Q(.44*chin)}
}
F.redraw('hydra_hell',(p,s,m)=>{
  const {wind,strike,step,lift,other,returning,hurt,breath}=m
  const time=s.time||0,flinch=crush(s),jet=s.breath||0,release=max(jet,strike)
  const count=min(9,s.unit?.ts?.heads||4)
  const x=Q(step*1.7-wind*3+4*flinch),bobY=Q(-24+2*strike-2.2*abs(step)+3*wind+2*hurt-breath)
  const base=painted?min(-21,bobY):bobY
  const paint=at(p,x,0)
  const heads=[]
  function snake(a,j,hx,hy,gape,phase){
    const a1=ridge(a)
    // Rear necks fall into shadow, front neck catches firelight.
    const lit=j===3||j===1
    const deep=lit?'H':'G',red=lit?'I':'H',edge=lit?'J':'I'
    for(let k=1;k<=3;k++){
      const [x,y,r]=a1[Q(a1.length*k/5)]
      const b=at(p,Q(x-r+2),Q(y))
      b.poly('G',[-4,-4],[4,-2],[6,4],[0,1])
      b.line(-4,-4,0,-2,edge)
    }
    if(painted){
      sweep(p,a1,[[deep,0,0,0],[red,-1,-1,1],[edge,-2,-2,3],[red,0,-1,3],[deep,2,1,4]])
    }else sweep(p,a1,[['k',0,0,0],[deep,0,0,1],[red,-1,-1,2],[edge,-2,-1,4],[red,0,0,4]])
    for(let k=2;k<=8;k++){
      const i=Q((a1.length-1)*k/10)
      const [x,y,r]=a1[i],[u,v]=a1[i+1]
      const n=hypot(u-x,v-y)||1,dx=(y-v)/n,dy=(u-x)/n
      const r1=r-2,r2=max(0,r1-3)
      p.line(x+dx*r2,y+dy*r2,x+dx*r1,y+dy*r1,lit?'o':'I',2)
      if(k%2)p.stamp(x-dx*r2-1,y-dy*r2-2,'..J/.I/.H')
    }
    heads.push({hx,hy,j,gape,phase})
  }
  function foot(hip,y,reach,far,side){
    const move=side*step,up=(side>0?lift:other)*(1-.7*release)
    const toe=Q(hip+reach+7*move),z=-5-Q((far?3:5)*up)
    const elbow=Q(x+hip+(hip<0?-5:5)+2*move+4*up)
    sweep(p,ridge([[hip+x,y,8],[elbow,-12+z+5,6],[toe,z-1,4]]),[['G',0,0,0],[far?'H':'I',0,-1,2],['H',1,0,3]])
    const b=at(p,toe,z)
    if(painted&&!far)b.stamp(-7,-7,'....oooJJJ/..ooJJJIIII/.JJIIIIIHHH/IIIIIHHHHHH')
    b.stamp(-4,-3,'...HHHHH/..HIIIHHHH/.HIIIIIIHHH/HHJIIIIHHHGH/HIIHIIHHIHHGG/HHaHHHaHHHaHH/HaayHaayHaayH/HHHyHHHyHHHy')
  }
  // The tip drops behind the hips as the opposite feet take the load.
  const lash=4*sin(time*3.8)-6*step+7*returning-8*flinch
  const tail=ridge([[-12+x,base+8,12],[-34+x,-14+wind,8],[-53+x+7*strike,-8-1.5*abs(step),4],
    [-64+6*strike,-14+lash*.28,3],[-62-2*strike,-23+7*strike+lash*.5,2],[-55-8*strike+4*step,-26+4*strike+lash,1]])
  sweep(p,tail,[['G',0,0,0],['I',0,-1,1],['J',0,-2,3],['H',1,0,3]])
  foot(-18,base+5,-10,true,1);foot(15,base+4,16,true,-1)
  paint.stamp(-46+4*strike,-13,'...II..JJ./..IJJ.IIIH/IJJI.HHIIII/HIHHIH.HH/..HH')
  // Coil and release four different spines. Roll the bend ahead of the jaw
  // on the way out, let the tips lag when the planted feet arrest the bite.
  const coiled=[
    [[-17,-25,10],[-34,-31,8],[-53,-41,7],[-54,-53,6],[-53,-55,5]],
    [[-4,-24,12],[-8,-48,9],[-18,-64,8],[-21,-78,7],[-13,-84,6]],
    [[3,-26,10],[27,-38,9],[47,-48,7],[39,-65,7],[42,-74,6]],
    [[-8,-23,12],[3,-35,9],[-5,-42,7],[-5,-50,7],[-1,-51,6]]]
  const sprung=[
    [[-13,-22,11],[-31,-34,9],[-46,-46,7],[-57,-63,6],[-54,-68,6]],
    [[-5,-25,11],[-8,-47,9],[-16,-65,8],[-14,-80,7],[-6,-82,6]],
    [[0,-28,10],[16,-45,9],[18,-52,7],[24,-58,6],[33,-59,6]],
    [[6,-23,12],[28,-19,11],[44,-31,9],[58,-37,8],[71,-33,7]]]
  for(let i=0;i<count;i++){
    const lead=i===count-1,j=lead?3:i%3
    const phase=time+i*1.49
    const delay=lead?0:.035*(s.alt?i%4:3-i%4)
    const stab=max(jet,pulse(s.swing||0,.28+delay,.45+delay,.50+delay,.86+delay))
    const roar=pulse(s.swing||0,.16+delay,.41+delay,.47+delay,.61+delay)
    const sway=2.6*sin(phase*2.8)+2*step*cos(i)+flinch*(j===1?8:5)
    const bob=1.9*sin(phase*3.7)+2*step*sin(i)-hurt*(j===1?5:2)
    const pull=wind*(s.alt&&lead?10:7)*(1-jet)
    let spine
    if(count<=4){
      spine=coiled[j].map(([u,v,r],k)=>{
        const [a,b,w]=sprung[j][k],f=k/4
        const bite=mix(release,stab,f)
        const arc=lead?(s.alt?9:3)*sin(PI*bite):j===2?-7*bite:0
        const dx=f*(sway-pull+returning*(lead?7:-3))+x*(1-f)
        const dip=lead?-2:j===1?-7:4
        const dy=f*(bob+arc+wind*dip+returning*(lead?7:2)+(lead?(s.aimY||0)*bite:0))+(base+24)*(1-f)
        return [mix(u,a,bite)+dx,mix(v,b,bite)+dy,mix(r,w,bite)]
      })
    }else{
      // Regrown heads occupy a second tier. Keep a muzzle-sized gap
      // between each pair so count and target remain readable at nine.
      const high=Math.ceil(count/2),rear=i<high,n=rear?high:count-high
      const side=(rear?i:i-high)-(n-1)/2
      const span=rear?(n===5?41:47):45
      const u=side*span+(rear&&n===5?8:0)
      const v=rear?-103+3*side*side:-54+1.6*side*side
      const curl=4*sin(phase*3+side)+step*2
      const hx=u+sway*.55-.6*pull+stab*(lead?77-u:7)+flinch
      const hy=v+bob*.83+4*wind+3*returning+stab*(lead?17+(s.aimY||0):5)
      if(rear){
        spine=[[x+side*6,base,10],[.46*u+x+curl,-47,9],[.86*hx+side*4,-65+curl,8],
          [max(-95,hx+4*side-7),.89*hy,6],[hx,hy,5]]
      }else{
        spine=[[x+side*6,base,10],[.37*hx+x,-34+curl+stab*10,9],[.75*hx+curl,hy+9,8],
          [hx-10,hy+1-curl*.45,7],[hx,hy,6]]
      }
    }
    const [u,v]=spine[4]
    const gape=Q(min(13,max(0,(j===2?5:2)+sin(phase*4)+roar*(lead?9:5)+2*wind+9*jet-4*returning-2*hurt)))
    snake(spine,j,u+3,lead?min(v-2,-28):v-2,gape,phase)
  }
  let mouth
  for(const {hx,hy,j,gape,phase} of heads)mouth=dragonHead(p,hx,hy,j,gape,phase,jet)
  paint.oval(-3,base+5,26,14,'G')
  paint.oval(-5,base+4,24,13,'H')
  paint.oval(-8,base+1,20,8,'I')
  for(let i=0;i<4;i++){
    const b=at(paint,5+i,base+3*i)
    b.poly('G',[-8,-2],[0,0],[8,-1],[5,3],[-2,4],[-7,2])
    b.poly(i<2?'o':'I',[-7,-2],[0,0],[7,-1],[4,1],[-1,2],[-6,0])
  }
  paint.oval(-16,base+6,12,10,'G')
  paint.oval(-17,base+4,11,9,'I')
  paint.stamp(-26,base-3,'.....oJJJoo/..oJJJIIIIJ/.oJIHHIIJJJI/JJIHIIHHIJI/.IIHJIIIHH/..IHHHHHH')
  foot(-16,base+7,-4-13*strike-2*wind,false,-1)
  foot(14+3*strike,base+3,3+5*strike-4*wind,false,1)
  paint.stamp(-24,base+1,'.JJoooJ/.ooJJI/IJJIH/HIIH/.HH')
  paint.stamp(-23,base+6,'..IIIIII/.IIHHIIIHH/IIHHIIHHIIHH/HHIHIIHIIH/..HHHH')
  paint.stamp(-2,base-7,'.oJJJ/.JIIHIJ/IHIIHJII/HIHJJIH/.HIII/.HHH')
  paint.stamp(5+2*strike,base-5,'.....HHHHH/...HHIIIIIIH/..HIJJJJIIIIH/.HIooooJJJIIIH/.IIIJJJJJIIIIH/HHIIIIIHIIIHHH/..HHHHIHHHHG/....GHHHHG')
  paint.stamp(-14,base+3,'..oJI/.JII/JII.H/IHH./.IH/.HH')
  paint.stamp(-20,base+9,'JII/JI.H/I.HIHI/.HIHH')
  paint.stamp(-3,base+5,'...Joo/.IIJo/IJJJII/.IHHI')
  paint.stamp(10+2*strike,base+2,'..JJoJJ/.JJJJIIJ/IJIIHHIIH/.IIHHIIH/.HHHH')
  return mouth
});

// The mother carries two young in the clear leading edge. The third
// rides the crest and lifts off as the mass of gel rolls into the lunge.
F.redraw('slime_mother',(p,s,m)=>{
  const {step,lift,other,wind,strike,returning,breath,hurt}=m
  const time=s.time||0,kick=crush(s),spread=3.5*step+4*wind+5*hurt-3*returning
  const b=at(p,3*strike-3*wind+kick*3,0)
  const roll=3*step+2*breath-9*wind+6*kick+3*returning+(painted?3*sin(time*3-.8)*breath+4*returning:0)
  const crown=6*step+2.2*breath+8*wind+7*hurt-5*returning
  // Blue floor reflections pool at the base. The crown trails the leading
  // edge on compression, then overshoots as the weight rolls back.
  function point(x,y,u,v){
    const z=mix(x,u,strike),h=mix(y,v,strike)
    const upper=max(0,min(1,(-h-6)/51))
    const side=z<0?-1:1,foot=max(0,1-abs(h+7)/14)
    const crawl=side>0?lift:other
    const wave=painted?sin(PI*upper)*(3*step+side*4*hurt-5*returning):0
    return [z+upper*roll+side*spread*(1-upper*.86)+foot*2*(lift-other)+wave,
      h+upper*crown-3*crawl*foot*min(1,abs(z)/22)+upper*side*(2*wind+step)]
  }
  function layer(ink,knots){
    b.poly(ink,...ridge(knots.map(q=>point(...q)),true))
  }
  layer('A',[[-35,-4,-43,-6],[-39,-10,-39,-12],[-35,-17,-37,-12],[-29,-21,-33,-12],[-28,-33,-27,-19],[-24,-46,-18,-35],[-14,-51,-9,-39],[-10,-59,3,-49],[-2,-64,17,-51],[7,-63,27,-45],[17,-58,31,-40],[23,-49,40,-36],[31,-41,48,-25],[35,-27,49,-12],[34,-19,43,-6],[39,-13,37,-5],[38,-6,31,-1],[27,-2,7,-3],[8,-3,-6,-2],[-3,-1,-18,-5],[-19,-3,-28,-3]])
  layer('e',[[-36,-7,-41,-6],[-37,-14,-37,-10],[-29,-22,-30,-11],[-25,-40,-20,-28],[-18,-48,-11,-36],[-11,-50,5,-48],[-8,-57,11,-49],[1,-63,17,-50],[16,-56,29,-41],[22,-48,39,-35],[31,-38,46,-24],[33,-24,47,-17],[30,-14,43,-10],[34,-9,35,-9],[24,-7,26,-7],[13,-6,17,-9],[2,-8,3,-8],[-14,-6,-11,-10],[-20,-8,-28,-8]])
  layer('t',[[-34,-16,-34,-10],[-28,-22,-28,-13],[-26,-35,-18,-32],[-22,-44,-8,-37],[-11,-50,6,-47],[-6,-58,14,-48],[1,-61,26,-42],[13,-58,32,-37],[19,-50,40,-32],[28,-42,45,-24],[31,-31,43,-16],[29,-24,39,-15],[26,-21,35,-12],[29,-14,28,-12],[20,-10,13,-11],[7,-12,3,-14],[-3,-10,-7,-12],[-14,-13,-19,-14],[-24,-10,-26,-11]])
  layer('c',[[-28,-32,-26,-19],[-22,-45,-18,-33],[-11,-50,-10,-39],[-7,-57,0,-45],[2,-61,15,-50],[11,-59,23,-47],[18,-54,20,-45],[13,-55,11,-45],[6,-57,0,-42],[-3,-55,-9,-35],[-6,-49,-14,-33],[-18,-42,-21,-23]])
  const glint=(x,y,u,v,pattern)=>b.stamp(...point(x,y,u,v),pattern)
  glint(-17,-47,-5,-40,'....cccc/...ccc/..wwww/.wwwwc/wwwwc/wwc/c')
  glint(1,-60,9,-48,'wwwwwww/..wwwwww/......ww')
  glint(23,-46,30,-40,'cc/.cc/.ccc/..ccc/...cc/....c')
  glint(-27,-35,-23,-26,'....c/..ccc/.ccc/ccc/wwc/ww/ww/cc/c')
  glint(31,-34,40,-33,'cc/cc/cc/.c/.c/.c/.c/c')
  glint(-35,-12,-39,-10,'...ccc/..ccc/.wwc/wwc/cc')
  glint(29,-8,39,-10,'....cc/...cc/cccc')
  glint(-16,-37,-3,-29,'...c..w/.....c/c../..c/c...cc')
  glint(24,-20,24,-15,'...c./..c.c/..c.c/...c')
  glint(-7,-40,9,-41,'c...ccc/....cc/c')
  b.poly('b',point(-17,-5,-25,-8),[2,-7],[17,-7],point(34,-10,28,-8),point(33,-6,22,-5),[9,-4],[2,-4])
  glint(-31,-7,-37,-7,'ccc/..cccc/.....ccccccc.......cc/............ccccccccccccccc.....ccccccc/...........................ccccc')
  glint(11,-7,3,-7,'........ccccccc/..cccccc')
  // The two submerged young lag by different amounts. Only the one riding
  // on top can be thrown clear. It sinks back into the wake after contact.
  const young=(x,y,n)=>{
    const c=at(b,x,y)
    c.oval(0,0,9,8,'A')
    c.oval(0,-1,8,7,'c')
    c.oval(1,0,7,7,'t')
    c.stamp(-7,-6,'....wwww/..www/.ww/c')
    c.stamp(-5,4,'cc.........c/.cccc..cccc/....ccc')
    if((n===0&&strike>.55)||hurt>.48)c.stamp(-4,-2,'kk.....kk/.kk...kk/..k...k/kk.....kk/...kkk')
    else c.stamp(-4,-3,'.kk.....kk/.kw.....kw/.kk.....kk/.kk.....kk/....k.k/.....k')
  }
  young(-19+3*strike-spread*.42,-17-4*strike+2*sin(time*4.4)-3*other,0)
  young(-2+5*strike+2*lift,-14-2*strike+sin(time*5)-3*lift+2*returning,1)
  const fly=max(hurt,strike,pulse(s.swing||0,.39,.54,.63,.8))
  const bx=-17+roll+8*strike+5*returning-2*other
  const by=-57+crown+12*strike-10*fly-3*other+1.5*sin(time*6)
  young(bx,by,2)
  if(fly<.3)b.stamp(bx-7,by+7,'..ccc....ccc/...ccccccc/.....tttt/......tt')
  b.stamp(bx-11-4*fly,by-11+15*fly+2*sin(time*6),'..cc/.cwcc/.cttt/..te')
  if(fly>.18){
    b.stamp(bx+9,by-2,'..cc/.wccc/.ctt/..t')
    b.stamp(-33-8*fly,-14-11*fly+4*returning,'..ccc/.cwctc/.ccctt/..ett/...e')
  }
  const [fx,fy]=point(12,-37,27,-29)
  const face=at(b,fx,fy),blink=sin(time*1.8+(s.variant||0)*3)>.993
  for(const d of [-1,1]){
    const x=Q(d*(9.5+.5*strike)),y=Q(d*(step+strike*.55))
    if(hurt>.52){
      face.line(x-3*d,y,x+3*d,y-3,'k',2)
      face.line(x-3*d,y,x+3*d,y+3,'k',2)
    }else if(blink)face.stamp(x-4,y,'kkkkkkkkk/.kkkkkkk')
    else{
      const r=Q(6-strike-2*wind)
      face.oval(x,y,4,r,'A')
      face.oval(x,y-1,4,r,'k')
      face.stamp(x-2,y-r+1,'..www/.wwww/.www')
      face.stamp(x+1,y+r-4,'..c/.cc')
    }
    if(strike+wind>.47)face.line(x+d,y-7,x-4*d,y-5,'k',2)
    if(strike<.5)face.stamp(x+6*d-2,y+5,'cccc/ccc')
  }
  if(hurt>.38)face.stamp(-6,7,'...kk....kk/..k..kkkk..k/kk..........k')
  else if(strike>.49)face.stamp(-7,5,'kkkkkkkkkkkkkk/kkkkkkkkkkkkkk/.kkkkkkkkkkkk/.kknnnnnnnnkk/..knrrrrrrnk/..krrrrrrrnk/...krVVVrrk/....kkkkkk')
  else if(wind>.6||returning>.65)face.stamp(-2,6,'.kkk/kkkkk/knnnk/kkkkk/.kkk')
  else face.stamp(-5,6,'k..........k/kk........kk/.kkkkkkkkkk/...kk..kk')
});

// Three differently angled faces and four hands. The rear pair are
// dragged along by the leading body's step, one catching the ground.
F.redraw('zombie_heap',(p,s,m)=>{
  const {step,lift,other,wind,strike,returning,breath,hurt}=m
  const limp=max(0,-step),t=s.time||0,kick=crush(s),drag=sin(4.7*t)
  const x=Q(5*strike+4*kick-4*wind+limp*2+returning)
  const y=Q(2*strike+2*wind+2*hurt+1.7*returning-2*lift+limp-breath)
  const b=at(p,x,y)
  // Bent shin and crooked supporting foot.
  const limb=(a,lit)=>sweep(p,ridge(a),painted?
    (lit?[['A',0,0,0],['B',-1,-1,1],['C',-2,-2,3],['B',0,0,3]]:
         [['A',0,0,0],['d',0,-1,1],['f',-1,-2,3]]):lit?
    [['k',0,0,0],['A',0,0,1],['B',0,-1,2],['C',-1,-2,3]]:
    [['k',0,0,0],['d',0,0,1],['A',0,-1,2]])
  for(const d of [-1,1]){
    // The rear foot drags rather than matching the leading high step.
    const foot=Q(d*(9+5*strike+6*step+2*wind)),up=d>0?6*lift+(painted&&other>0?0:wind):1.8*other
    const knee=Q(foot*.64+x*.53+d*2+4+up)
    limb([[x+d*7,y-16,5],[knee,-9-up*.6,5],[foot,(painted?-5:-4)-up,4]],d===1)
    p.stamp(foot-5,-7-up,painted?'...ffdddd/..ffsfffdd/..ddffffdd/.ABBBBBCCC/..CBBCCBBCCB/.BBBBBBBBBB/.AAAAAAAAAA':'...Addddd/..AddffdfA/..dddddddA/.AABBBCCCC/AABBBCBBBCBB/AAABAAABAAAB/kkkkkkkkkkkk')
  }
  const back=Q(-20-strike-5*step-4*wind+3*kick+2*drag)
  const hand=Q(-7-10*strike-5*lift-3*wind+2*returning-3*hurt)
  limb([[-11+x,y-29,5],[back+2,y-22,4],[back-2,hand,3]],false)
  p.stamp(back-6,hand-4,'...AAAA/..ABBBBC/.ABBBBCA/.ABBAABA/ABA.AA.A/A.A.A..A/A.A')
  const lag=Q(1-6*strike+3*wind-2*step-3*kick+1.2*drag)
  const far=Q(19+11*strike+3*wind-3*step+5*returning+2*kick)
  const farY=Q(-18-2*strike-7*wind+2*step-3*hurt+2*drag)
  limb([[x+8,y-28,5],[x+20+2*wind,y-30+3*step,4],[x+far,y+farY,4]],false)
  b.stamp(far-4,farY-2,'AAAABBB/BAACAABA/.AAA..BA/..AA..BA/..AA...A/.AA')
  // The left skull is seen from the side with its jaw hanging.
  const skull=at(b,-20+lag,-47-strike+wind+drag+2*step-3*hurt)
  skull.stamp(0,0,'........ddddd/.....ddfffddAA/....dfddBCCBBA/...dfdBCCCCCCBA/..ddABCCCCBBBCBA/.ddABCCBBBBAAAABA/.dABBBCCBAkkkAABA/.dABBBCCBAkygAABA/.AAABBBBBAkgkABAA/.ABAAAABBBAAAABBB/.ACBAABBBBBBBBABC/..ABABBAkkkkkkkAA/..AAAABkkwwkkwwA/...dAABkkkkkkkk/....dAABknkk/.....dAABknk..w/......AAABCCCCB/.......AAAABBB')
  skull.stamp(5,6,'BCCC.B/CCC.AA/C..AB')
  // Ribcage, twisted cloth and broad collar holding the mass together.
  b.poly(painted?'A':'k',[-14,-35],[3,-42],[14,-35],[19,-24],[18,-15],[9,-8],[-8,-7],[-17,-13],[-20,-24])
  b.poly('d',[-13,-34],[0,-38],[14,-34],[17,-23],[12,-14],[-2,-11],[-16,-13],[-19,-23])
  b.poly('z',[-14,-32],[4,-34],[13,-30],[10,-22],[-6,-13],[-17,-16],[-17,-25])
  b.poly('A',[-9,-32],[5,-37],[14,-32],[15,-25],[10,-20],[4,-18],[-7,-23])
  b.poly('B',[-7,-31],[3,-37],[11,-33],[14,-26],[12,-23],[8,-27],[7,-24],[-6,-23])
  b.stamp(-13,-33,'...ddffff/ddfffsfffd./ffssffddddd/ffddddkkkk/dddkkkk/dddd/fddf')
  b.stamp(-18,-21,'..fff.../..fdd../.dddff/dzddfff..df/zzzddffffdf/zzzzddffddd/zzzzzzddd')
  b.stamp(3,-26,'...AA..C/..ABA...B/.AAC.BAA/ABCCBABA/CBB..BB/BB..B')
  b.stamp(9,-24,'...A.BB/.AA.ACB/.ABCBBA/.BCCA/BCB')
  // A smaller face buried sideways in the folds at the hip.
  b.stamp(-12-2*strike+step,-22-strike+drag+2*limp,painted?
    '......ffBBBBB/....ffBCCCCCBBB/...fBBCCDDCCBBB/..fBBCCCCBBBBBAA/.fBCCCBAkBBBBBAAA/dBBCCBkykBAAAABAA/dBBCBBkkkBAkgkBAA/ABBBBBAABBAkykBAA/ABBBBBBBABBAABAAA/.AABBkkkBBBBBBAA/.AABkwwkkkkBBAAA/..AABknkkwwkAAA/...AABkkkknAAA/....AABBBBBAA/.....AAAAAA':
    '......kkkkkkk/....kkdAAAAAAkk/...kdABCCCCBBAk/..kdABCCCBBBBBak/.kdABBAAkBBBBBAAk/kdABBAkykBAAAABAk/kdABBAkkkBAkgkBAk/kdABBBAABBAkykBAk/kdABBBBBABBAABAAk/.kABBkkkBBBBBBAk/.kABkwwkkkkBBAAk/..kABknkkwwkAAk/...kABkkkknAAk/....kABBBBAAk/.....kkkkkk')
  b.stamp(-19,-14,'..ff..ffdd/..ffddfffdd/..ddffdddzz/.dd.ddzzz../.d..zzz/....zz/....z')
  b.stamp(5,-14,'.zdddddddddd/.fddffffddddd/ddffffddzzd/ddddzzz.z.d/dd.zzz..z/.z..z')
  // The front skull has a heavy lip and one eye in shadow.
  const hx=Q(5+5*strike-2*wind+1.8*step+4*kick+2*returning+(painted?2*strike-2*hurt:0))
  const hy=Q(-45-strike+wind-2*hurt+1.7*returning-.9*sin(4*t)-lift)
  const head=at(b,hx,hy)
  if(painted)head.stamp(-10,-10,
    '........fffffff/.....ffsssffffBB/....fsfffCCCCCCBBB/...ffssBBCCDDDDCCCBB/..ffsfBCCCDDDDDCCCBBA/.dfdfBBCCDDCCCCCCBBBA/dddABBCCCCCCBAAAABBBA/dAABBBCCCBBBAAAAAACBA/ABBCDCBAAkkkAAkkAAABA/ABBCBBBAkkkkkAkkkkkBA/ABCCBBBAkgwwkkAkywkBA/ABBCBBBBAkygkAAkggkAA/.ABBBBBBAAkkABBAAAAAAB/.AAABBBBBBBBBBBAaABBB/.AAABBBBCBAAAAAAABBA/..AABBBBBAkkkkkkkkkA/..AABBBBkwwkkwwwkkA/..AAABBBBkkkkkkkkk/...AAABBBkkknkkknk/....AAABBknnnnnnk/.....AAAABAAAAAAB/......AAABBBBBAA/.........AAAAAAA')
  else head.stamp(-10,-10,'........kkkkkkkk/.....kkkddffffddkk/....kddfffsffddBBCk/...kdfffdBBCCCCCCCBk/..kdffABCCCCCDCCCCBBk/.kdddABCCDDCCCCCBBBBA/kddAAABCCCCBBAAAABBBA/kdABBAABBBBAAAAAAACBA/kdABCCBAAkkkAAkkAAABA/kAABBBBAkkkkkAkkkkkBA/kABABBBAkgwwkkAkywkBA/kABABBBBAkygkAAkggkAA/.kAABBBBAAkkABBAAAAAAB/.kAAAAABBBBBBBBAaABBB/.kAAABBBBBAAAAAAABBA/..kAAABBBAkkkkkkkkkA/..kAABBBkwwkkwwwkkA/..kAABBBAkkkkkkkkk/...kAABBAkkknkkknk/....kAABBAknnnnnk/.....kAAABAAAAAAk/......kkkABBBBAAk/.........kkkkkkk')
  if(!painted)head.stamp(-4,-9,'....ff/.fffdd/ddddBB')
  head.stamp(-10,1,'BA/CA/CB/AA')
  const shout=pulse(s.swing||0,.17,.39,.57,.75)
  if(shout>.38||hurt>.47){
    head.stamp(-2,4,'kkk........kk/.kkkkkkkkkk/kkwwkkwwwwkk/kkkkkkkkkkkk/kknkkkkkkkkn/.knnnnnnnnnk/.kwnnnnwwnk/..kBBBBBBBA/..kkAAAAAk/....kkkkk')
  }
  if(hurt>.56)head.stamp(-2,-1,'Akkk...kkk/.AAA...AAA/kkk.....kk')
  // Wind the shoulder back, then unfurl the forearm on either a rising
  // hook or a descending rake. The fingers open before the elbow locks.
  const rise=s.alt?-1:1,attack=s.swing||0
  const pass=pulse(attack,.30,.4,.41,.47)
  const rake=pulse(attack,.46,.60,.61,.9)
  const aim=(s.aimY||0)*strike
  const swing=rise*(7*rake-6*pass)+aim
  const sx=x-4*strike-3*wind,sy=y-24-3*strike-2*wind
  const ex=Q(sx+7+1.6*strike-4*wind-3*step+(painted?5*strike+2*rake:0)),ey=Q(sy+4-3*strike+2*wind+3*rake-drag)
  const wx=Q(20+11*strike-9*wind-4*step+6*kick+3*returning)
  const wy=Q(-24-6*strike-10*wind*rise+2*step+3*hurt+drag+swing)
  limb([[sx,sy,6],[ex,ey,6],[.53*wx+.47*ex,.57*wy+.43*ey+2,5],[wx,wy,4]],true)
  const open=attack>.26&&attack<.75
  const claw=at(p,wx,wy)
  claw.stamp(-3,-4,open?'....CCCCC/..CCCCBBBA/.BCBBBBBBA/ABBBBBBAAA/ABBBABBBBB/AABAABBBAA/.AA..BAA.A/...BAA...A/...A....A':'...BCBBA/..BCCCBB/.BCBBBBBA/ABBBBBABA/ABBBAA.AB/AAAA.A..A/.AA..A.A')
  if(open)claw.stamp(-3,-6,'.....ADDDDD/..CCCDDCCCCBD/.CDBBBAAA..CA/.CCCBBB....A/CCBBBBCCCCBCCB/BBBBABBBBAAAAB/BBBBAAABCC...A/BAAAA.IIAB...A/..AA..AAA/..BAA')
  else claw.stamp(-4,-7,'....AAAC/..CCCAAAB/.CCCCAB.B/.BCCBAA/.BBBBBBBBB/.BBCBBBABA/BBBBBAA.AA/AAABBA.AA/.AAAA.')
  p.stamp(mix(ex,wx,.36)-1,mix(ey,wy,.36)-4,'...A/..Ae/.AC/.f/BA/BA/BA/.d')
  if(painted){
    p.oval(ex,ey,5,4,'B')
    p.oval(ex-1,ey-1,4,3,'C')
    p.line(ex-1,ey-3,ex+3,ey-4,'D',2)
    p.line(ex+4,ey-3,mix(ex,wx,.74),mix(ey,wy,.74)-3,'C',2)
    skull.stamp(4,2,'..ffssff/.ffCCCCBB/BBCCDCC')
    skull.stamp(7,5,'.AA/AAkkyk/ABkggk/.AAkk')
    p.stamp(ex-1,ey-4,'.DDCC/CCBCB/.BBBA')
    p.stamp(wx-2,wy-4,'..CCDCC/.CCCB/BB')
  }else p.stamp(ex-2,ey-4,'..DDDDC/.CCCBB./.BBBA..')
  p.stamp(sx-8+2*strike,sy-5,'....dfsf/...fssfff/..ffddffdd/.fddzdffdd/dfddzddffzd/fddzzzzdzd/fdzfzdfdd/.zddzfdd/..dzdf/....df')
  b.stamp(-14,-36-3*strike,'...fw/..fwff/.fsff/fdsdd/dfd')
  b.stamp(-14+step,-14,'....ff/..ffd/fddf/dfd')
  p.stamp(back-4,hand-5,'BC/CBC/BCC/.AA')
  b.stamp(-14-step,-19-3*strike,'ff/fd/..f/..d')
});

// The back scutes slide over each other as the body kinks, then
// fan apart on the outside of the bend. The lower jaw follows last.
F.redraw('grub_dune',(p,s,m)=>{
  const {step,wind,strike,returning,breath,hurt}=m
  const kick=crush(s),t=s.time||0,aim=(s.aimY||0)*.65,attack=s.swing||0
  const buried=[[-5,painted?-10:-9,20,-.08],[-9,-18,19,-.24],[-12,-27,18,-.12],[-12,-36,18,.08],[-8,-45,17,.37],[-2,-51,15,.6]]
  const extended=[[-6,painted?-10:-9,18,-.14],[-10,-19,18,-.25],[-10,-30,18,.16],[-6,-40,18,.54],[3,-47,17,.92],[12,-48,15,1.37]]
  const plates=buried.map(([x,y,w,r],i)=>{
    // Travel the compression along the trunk. Keep the lowest ring buried
    // throughout. Each higher ring pivots to present a different plane.
    const f=i/5,delay=(1-f)*.16
    const lunge=pulse(attack,.28+delay,.45+delay,.53+delay,.86+delay)
    const roll=(s.walk||0)*sin((s.stride||0)-i*.88)
    const wave=sin(4*t-i*.82)
    const dx=wave*1.6+roll*4-wind*9+kick*7+returning*3
    const dy=1.4*wave+2*roll+6*hurt-7*wind+aim*strike+7*returning
    const angle=.09*wave+.19*roll-.36*wind+.35*kick+.11*returning
    const [u,v,a,b]=extended[i]
    return [mix(x,u,lunge)+f*dx,mix(y,v,lunge)+f*dy,Q(mix(w,a,lunge)),mix(r,b,lunge)+f*angle]
  })
  const joint=(x,y,r)=>{
    const c=cos(r),s=sin(r)
    const move=([u,v])=>[Q(x+u*c-v*s),Q(y+u*s+v*c)]
    return (ink,...a)=>p.poly(ink,...a.map(move))
  }
  for(const [i,[x,y,w,r]] of plates.entries()){
    const f=joint(x,y,r),mid=i>0?'u':'m'
    f(painted?'H':'k',[-w,-6],[-w+4,-11],[0,-13],[w-1,-8],[w,1],[w-3,6],[w-11,8],[-w+9,8],[-w+3,5],[-w,2])
    f(painted?'m':'G',[-w+1,-6],[-w+6,-9],[0,-12],[w-1,-7],[w-1,1],[w-5,6],[3,7],[-w+9,7],[-w,0])
    f('H',[-w+1,-6],[w-2,-6],[w-3,3],[w-9,6],[-w+10,5],[-w,0])
    f(mid,[-w+2,-6],[-w+11,-9],[w-4,-7],[w-4,3],[w-11,4],[-w+12,4],[-w+3,1])
    // Dark groove dividing the projecting back from the ridged throat.
    f('G',[2,-7],[8,-2],[6,3],[1,5],[0,3],[3,1])
    f('I',[4,-8],[w-3,-6],[w-4,1],[w-9,3],[7,3],[9,-1])
    f('J',[6,-7],[w-1,-6],[w-4,-1],[w-10,1],[10,1],[12,-1])
    f('o',[w-8,-5],[w-2,-6],[w-4,-3],[w-9,-2])
    f('I',[-w+1,-9],[-w+6,-12],[-3,-10],[5,-4],[3,1],[-4,3],[-w+8,2],[-w,-2])
    f('J',[-w+1,-8],[-w+5,-13],[-6,-10],[4,-5],[-5,-2],[-w+5,-3])
    f('o',[-w+1,-6],[-w+7,-10],[-w+14,-7],[-w+9,-4],[-w+4,-4])
    f('g',[-w+2,-8],[-w+6,-10],[-w+10,-9],[-w+5,-7])
    f('m',[-w+4,-2],[-w+9,-1],[-w+14,-2],[-w+13,0],[-w+8,0])
    f('u',[-6,-6],[-1,-3],[-4,-1])
    if(painted){
      // Scales pick up the light on the outside of the bend, then
      // slide into the next plate's shadow as the neck straightens.
      f('J',[-w,-6],[-w+4,-4],[-6,-3],[-12,1],[-w+2,-1])
      f('o',[-w+1,-7],[-w+7,-6],[-w+9,-4],[-w+2,-3])
      f('g',[-w+1,-8],[-w+6,-7],[-w+1,-6])
      f('I',[-w+5,2],[-5,4],[0,3],[-4,5],[-w+10,5])
    }
    if(i===1||i===3||i===4){
      f(painted?'N':'G',[-w+5,-9],[-w-6,-12],[-w-3,-5],[-w+4,0],[-w+8,-5])
      f('j',[-w+5,-7],[-w-5,-11],[-w-2,-5],[-w+3,-2],[-w+6,-5])
      f('a',[-w+4,-7],[-w-5,-11],[-w-2,-7],[-w+2,-5])
      f('y',[-w-5,-11],[-w-3,-8],[-w+1,-7])
    }
  }
  const clamp=pulse(attack,.46,.61,.66,.88)
  const x=7+18*strike+3*sin(4*t)+4*step+10*kick-14*wind+7*clamp
  const y=-60+2*breath+3*step+8*hurt-9*wind+(14+aim)*strike+(s.alt?3:9)*returning
  const jaw=Q(max(10,17+2*breath+4*wind+6*strike-11*clamp-6*hurt))
  const tension=(jaw-17)/6
  const h=at(p,x,y)
  // Deep red mouth behind a faceted orange face shield.
  h.poly(painted?'I':'k',[-22,-11],[-12,-21],[-2,-24],[10,-23],[21,-15],[24,-6],[23,9],[16,18],[7,22],[-7,20],[-19,10],[-23,1])
  h.poly('m',[-21,-10],[-13,-19],[-3,-23],[10,-22],[20,-14],[23,-6],[22,9],[15,17],[7,21],[-7,19],[-18,10],[-22,1])
  h.poly('u',[-20,-12],[-6,-22],[7,-22],[20,-14],[22,-6],[19,10],[10,17],[-6,16],[-17,10],[-20,1])
  h.poly('I',[-17,-9],[5,-22],[18,-15],[21,-6],[20,10],[11,17],[-8,14],[-13,6])
  h.poly('J',[-15,-11],[3,-19],[17,-15],[21,-5],[19,9],[7,16],[-7,13],[-12,3])
  h.poly('G',[-15,-3],[-5,-12],[11,-12],[19,-8],[23,-1],[22,10],[14,17],[3,20],[-10,13],[-14,8])
  // The throat recedes toward the hinge.
  const ox=5+Q(2*tension+clamp)
  h.oval(ox,3,16+2*tension,12+4*tension,'k')
  h.oval(ox-3,4,9,8,'G')
  h.oval(ox-3,4,7,6,'n')
  h.oval(ox-4,4,6,6,'k')
  h.stamp(ox-10,2,'..H/H/H/I/.I.../..III/...nnn')
  // Paired side plates flare like the jaws of a drill.
  const flare=Q(4*wind-3*clamp-3*hurt)
  h.poly(painted?'N':'G',[-11,-8],[-15,-11],[-25-flare,-22+flare],[-23,-13],[-20,-6],[-12,2])
  h.poly('a',[-12,-8],[-18,-13],[-24-flare,-20+flare],[-21,-10],[-15,-4])
  h.poly('w',[-17,-11],[-24-flare,-20+flare],[-21,-13])
  h.poly(painted?'N':'G',[10,-14],[20+flare,-20+flare],[17,-12],[13,-6])
  h.poly('a',[11,-13],[19+flare,-19+flare],[16,-11])
  h.poly('o',[-21,-11],[-12,-19],[0,-22],[11,-21],[18,-15],[8,-15],[-2,-13],[-12,-10],[-21,-6])
  h.poly('g',[-16,-13],[-8,-19],[2,-21],[9,-20],[1,-18],[-6,-16],[-11,-11])
  if(painted){
    h.poly('J',[-20,-10],[-13,-18],[-2,-23],[7,-23],[10,-20],[-7,-17])
    h.poly('g',[-19,-11],[-11,-18],[-2,-21],[6,-21],[-4,-18],[-13,-13])
    h.line(-11,-17,-3,-20,'y',2)
    h.line(-9,-18,-6,-19,'w')
  }
  h.line(-13,-14,-7,-18,'y')
  h.stamp(-3,-20,'..yyyyggg/.ggggoo')
  // Hooded golden eyes.
  h.stamp(-17,-13+hurt-wind,'..uJJJ/uuuuIIIu/IGGGGGGIIu/GkkkggkGIII/GkkkywkkGII/.GkkggkkkGI/..GGkkkkGGI/....mGGG')
  h.stamp(12,-15+hurt-wind,'...uIIII/..uuGGG/.Imkkgk/IIkkkyk/IGkkgk/..GGG')
  if(hurt>.45){
    h.stamp(-16,-10,'uIIIIII/kkkIIIII/.GGkkkkG/..GGGkk')
    h.stamp(14,-13,'IIIIII/.Gkkk/kkk')
  }
  h.poly('I',[-7,-11],[1,-16],[12,-15],[14,-11],[10,-8],[1,-8])
  h.poly('J',[-4,-12],[2,-16],[10,-14],[12,-11],[7,-12],[3,-11])
  h.stamp(-1,-14,'..ooogg/.Jgoooo/.IuIJJIu/..IIII')
  // The deep bite clamps once the forward motion has stopped.
  h.poly(painted?'H':'k',[-14,7],[-6,jaw-2],[1,jaw],[11,jaw-2],[17,jaw-6],[jaw,9],[18,jaw-1],[7,jaw+4],[-4,jaw+4],[-14,jaw-1],[-17,11])
  h.poly('H',[-15,8],[-4,jaw],[9,jaw],[17,jaw-3],[21,11],[17,jaw-1],[6,jaw+3],[-4,jaw+3],[-13,jaw-2])
  h.poly('I',[-15,6],[-5,jaw-3],[7,jaw-2],[18,jaw-6],[21,11],[14,jaw],[2,jaw+1],[-10,jaw-2])
  if(painted)h.poly('o',[-12,jaw-5],[-6,jaw-2],[2,jaw],[9,jaw-1],[4,jaw+1],[-5,jaw+1])
  h.line(-9,jaw-3,0,jaw+1,'J')
  h.line(0,jaw+1,11,jaw-1,'o')
  h.stamp(-16,7,'IJJII/.IIIIJI/..HmIII/..mHHII')
  // Alternating tooth lengths leave an unbroken black pocket.
  const tooth=(x0,y0,u,v,width,lit)=>{
    h.poly('j',[x0-width,y0],[x0+width,y0],[u,v])
    h.poly(lit?'w':'y',[x0-width+1,y0],[x0+1,y0],[u,v])
    if(lit)h.box(x0-1,y0,2,1,'w')
  }
  for(const [a,b,c,d,e] of [[-11,0,-7,4,2],[-8,-5,-5,1,2],[-4,-7,-1,0,3],[1,-9,3,-4,2],[6,-10,6,-5,2],[11,-10,10,-2,3],[16,-8,15,-2,2],[20,-5,18,-1,2],[22,0,20,3,2]])tooth(a,b,c,d,e,a<13)
  for(const [a,b,c,d,e] of [[-10,-8,-6,-10,2],[-6,-4,-4,-9,2],[-2,-2,0,-8,3],[4,-1,4,-6,2],[9,-2,9,-8,2],[14,-4,12,-9,3],[18,-6,16,-11,2]])tooth(a,b+jaw,c,d+jaw,e,a<12)
  if(jaw>18){
    h.poly('H',[22,-4],[25,1],[25,9],[21,16],[16,18],[19,13],[22,9],[23,4])
    h.poly('J',[22,-4],[24,1],[24,9],[21,14],[22,9],[23,4])
    h.stamp(19,4,'....J/..yyo/.wyyo/..ayI/..aJ')
  }
  h.stamp(-20,-4,'JIo/.Joo/..JoI/..IJI/..mHH/..mHII/...uHJI/....mIJI')
});

})(window.FO.fine);
