// Articulated field-size siege engines, wicker and shield companies.
// The simulator owns contact timing. All coordinates are relative to the feet.
;(function(F){
'use strict'
if(!F?.redraw)return
const painted=window.FO.flags.painted
const frames=painted&&window.FO.flags.frames
const {round:q,max,min,abs,sin,cos,PI}=Math
const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t))
const pulse=(a,l,m,r)=>ease((a-l)/(m-l))-ease((a-m)/(r-m))

// The tread stays planted. An integer number of spoke intervals per
// stride keeps the wheel continuous when the gait wraps round to zero.
function wheel(p,x,iron,angle){
 const {stamp:S,oval:O,line:L}=p,y=-10
 if(painted){
   // Let the tyre catch light across the leading quadrant. The spokes
   // revolve inside this rim. The cast shadow stays below the hub.
   O(x,y,9,9,iron?'d':'M')
   O(x-.7,y-1,8,8,iron?'8':'P')
   O(x,y,7,7,iron?'f':'N')
   O(x,y,6,6,iron?'d':'M')
 }else{
   O(x,y,9,9,'K');O(x,y,8,8,iron?'f':'j');O(x,y,7,7,iron?'d':'N')
   O(x,y,6,6,'k')
 }
 for(let i=0;i<4;i++){
   const u=q(cos(angle+PI*i/4)*6),v=q(sin(angle+PI*i/4)*6)
   L(x-u,y-v,x+u,y+v,iron?'f':'M',2)
   L(x-u,y-v,x+u,y+v,iron?'8':'P')
 }
 O(x,y,4,4,iron?'d':'M');
 O(x,y,3,3,iron?'f':'O');
 S(x-2,y-2,iron?'.888./8Hnr8/8Jrrf/frrnf/.ddd.':'.aag./af8fa/assfd/gffdd/.MMM.')
 S(x-7,y-9,iron?'.....88888/...ss.....8/..s..8/.8/8..8': '.....PPPaa/...aa.....P/..a..g/.P/P..g')
 for(let i=0;i<8;i++){
   const a=angle+i*PI/4
   const bright=painted&&sin(a)+cos(a)<-.35
   S(x+q(8*cos(a)),y+q(8*sin(a)),bright?(iron?'w':'y'):(iron?'8':'a'))
 }
}
function stone(p,x,y,r){
 const {poly:F,line:L,oval:O}=p
 O(x,y,r+1,r+1,painted?'d':'k');O(x,y,r,r,'d')
 F('f',[x-r,y],[x-r+2,y-r+1],[x+1,y-r],[x+r,y-2],[x+1,y+r-2],[x-r+2,y+r-2])
 F('8',[x-r,y],[x-r+2,y-r+1],[x+1,y-r],[x+r-1,y-3],[x+1,y],[x-2,y-1])
 L(x-r+2,y-r+2,x,y-r+1,'s',2);L(x-2,y-r+1,x+1,y-r,'w')
 L(x+r-2,y,x+r-4,y+2,'8')
}
function pivot(p,x,y){
 const {oval:O,stamp:S}=p;
 O(x,y,5,5,painted?'d':'K');O(x,y,4,4,'f');O(x,y,3,3,'d');
 S(x-3,y-4,'..sss/.s...8/s.ggg/s.yaaj/..ygjj/...jj/....8')
}

// Three different timings. The beam snaps through on the firing tick,
// the flag and suspension overshoot, the weight settles on the return.
function carriage(s,m){
 const a=s.swing
 const pass=ease((a-.265)/.185)-ease((a-.61)/.31)
 const spring=pulse(a,.45,.507,.606)-.48*pulse(a,.51,.61,.70)
 const hitch=pulse(a,.37,.475,.64)-.35*pulse(a,.48,.66,.84)
 const reload=pulse(a,.76,.895,1)
 const shock=(s.backhit?-1:1)*(s.hit-.5*(s.recoil||0))
 const roll=s.stride*1.5*(s.walk?1:0)-.23*hitch-.15*shock
 const bounce=q(.5*m.breath-1.3*abs(m.step)+.36*m.wind+1.3*spring+.85*m.hurt)
 const x=q(-1.65*hitch-2.3*shock+.8*m.step)
 return {pass,spring,hitch,reload,shock,roll,bounce,x}
}
// Beam ends and iron bands turn around the same trunnion.
function beam(p,x,y,angle,long,short,wide){
 const {line:L}=p,dx=cos(angle),dy=sin(angle)
 const back=q(x-long*dx),high=q(y-long*dy),fore=q(x+short*dx),low=q(y+short*dy)
 const w=wide?3:2
 L(back-w,high-w,fore-w,low-w,painted?'M':'K',2*w+1)
 L(back-w+1,high-w+1,fore-w+1,low-w+1,'N',2*w-1)
 L(back-w+1,high-w+1,fore-w+1,low-w+1,'O',w)
 L(back-w,high-w,fore-w,low-w,'P',2)
 L(back-w,high-w,x-w,y-w,'a')
 for(const r of [short*.59,-long*.54,-long+2]){
   const u=x+r*dx,v=y+r*dy
   L(u-dy*w-1,v+dx*w-1,u+dy*w-1,v-dx*w-1,'d',3)
   L(u-dy*w-1,v+dx*w-1,u+dy*w-1,v-dx*w-1,'8')
   L(u,v,u+dy*w,v-dx*w,'f')
 }
 return {back,high,fore,low}
}
F.redraw('catapult_trebuchet',(p,s,m)=>{
 const {stamp:S,poly:P,line:L,box:B}=p
 const {pass,spring,hitch,reload,shock,roll,bounce,x}=carriage(s,m)
 const y=-40+bounce
 // Tapered shear legs rise from the wheel carriage.
 P('M',[-20,-15],[x-3,y-3],[x+2,y-3],[18,-15],[11,-15],[x,y+6],[-12,-15])
 P('O',[-17,-15],[x-2,y-1],[x+1,y-1],[14,-15],[11,-15],[x,y+6],[-12,-15])
 L(-19,-15,x-3,y-2,'P',2);L(x+1,y+2,13,-16,'j')
 L(-17,-17,x-4,y,'a');L(x,y+10,7,-17,'N',2)
 B(-10,-25,21,4,'M');B(-10,-25,20,2,'P');B(-9,-25,17,1,'a')
 for(const u of [-9,6])S(u,-26,'fff/8wf/8ff/ddd/KKK')
 B(-23,-17,47,8,'M');B(-23,-17,47,5,'O');B(-23,-17,47,1,'a');
 B(-19,-14,33,1,'N');B(-21,-10,42,1,'K');
 for(const x of [-22,-6,4,19])S(x,-17,'s888/8fwf/fdfd/fdfd/fddf/dddd/ffff/KKKK')
 const pole=x-2-q(2*hitch+shock)
 L(x-2,y-1,pole,y-18,'N',2)
 S(pole-1,y-21,'.y/gyg/.g')
 for(let i=0;i<12;i++){
   const top=y-18+q(i*.22+i*.13*(sin(s.time*6-i*.55)-1.6*hitch-m.step))
   const h=q(6-i*.42)
   B(pole+1+i,top,1,h,'n')
   B(pole+1+i,top,1,max(1,h-1),i<4?'r':'I')
   if(i<6)B(pole+1+i,top,1,1,'o')
 }
 const angle=.38-.51*m.wind+1.73*pass+.155*spring-.055*reload+.055*shock+.025*m.breath
 const {back,high,fore,low}=beam(p,x,y,angle,33,19,false)
 // The loose winding line falls behind the axle on release.
 const tight=1-pass
 const cordX=q((-23-3*spring)*pass+(x-16*cos(angle))*tight)
 const cordY=q((-26+3*hitch)*pass+(y-16*sin(angle))*tight)
 L(-14,-20,cordX,cordY,'M',2);L(-14,-20,cordX,cordY,'a')
 if(pass>.18)L(cordX,cordY,cordX-4*pass,cordY+pass*(5+2*spring),'N')
 // The pouch hangs vertically at rest and trails the moving tip before
 // coming level for release. It swings freely while the beam returns.
 const open=ease((s.swing-.35)/.10)-ease((s.swing-.59)/.3)
 const pendulum=.14+open*(s.alt?1.31:1.53)-1.02*pulse(s.swing,.26,.37,.446)+.38*spring
    -.46*pulse(s.swing,.59,.77,.93)+.13*m.step+.18*shock+.065*sin(s.time*4)
 const px=q(back+sin(pendulum)*15),py=q(high+cos(pendulum)*15)
 const rigX=q(8*cos(pendulum)),rigY=q(5*sin(pendulum))
 L(back,high,px-rigX,py+rigY,'M',2);L(back,high,px+rigX,py-rigY,'N',2)
 L(back,high,px-rigX,py+rigY,'a');L(back,high,px+rigX,py-rigY,'a')
 if(s.swing<.45||s.swing>.86)stone(p,px,py-q(reload*4),7)
 if(open<.53){
   S(px-9,py-1,'MM...............MM/NNN.............NNN/.NOO...........OON/.NPPPO.......OPPPN/..MMNPPPOOOPPPNMM/....MNNNNNNNNNM/......MMMMMMM')
 }else{
   P('M',[px-rigX,py+rigY],[px+5,py+3],[px+8,py-3],[px+rigX,py-rigY])
   L(px+rigX,py-rigY,px+8,py-4,'P',2);L(px+8,py-4,px+4,py+2,'O',2)
 }
 const tx=fore,ty=low
 const bx=tx+q(5*hitch-4*spring+1.3*sin(s.time*3)-2*m.step+2*shock)
 const by=ty+q(7-2*pass)
 L(tx,ty,bx-5,by,'K',3);L(tx,ty,bx+4,by,'K',2);L(tx,ty,bx-5,by,'8');L(tx,ty,bx+4,by,'8')
 S(tx-2,ty-2,'.fff/fssff/f88dd/fddd/.dd')
 S(bx-7,by,'..888888888888/.ssssssssssssf/8888888888888ff/8fffffffffffdfd/fd8ffffffff8ddd/fd8d888888d8ddd/fd8dffffffd8ddd/fd8dddddddd8ddd/.fffffffffffdd/..ddddddddddd/...KKKKKKKKK')
 pivot(p,x,y);wheel(p,-16,false,roll);wheel(p,16,false,roll)
 return {x:px,y:py}
})

const wolfFace=[
   '............8.........f',
   '............88.......ff',
   '............88sf....fdf',
   '............888sffddfdf',
   '........fff888ff8ffffdf',
   '.....ff888888fffff88fff',
   '...ff888ss8ffffffff88f',
   '.....ff88fffffdddfff88f',
   '......fffffdddddddf8888f',
   '....fff8fffdkkkddff8888ff',
   '..fff88fffddknrrkkff8888fff',
   '....ffffdddkkrrJry8ff888888888',
   '...fffdddffddkkkffffff8888sffkk',
   '..ffddddfff8ffdddddfffffffddkkk',
   '.ffddkkdff8ffffdddddffffffddkk',
   '...kkkdfffffffddddkkksssffsss',
   '....kddfffffddddkkkHkkwwHHsw',
   '...kddffddddddkkkHHnHHwHHHs',
   '..kddffdddddddkHHnnnHHHHHH',
   '...kffdddddddddffffff8888f',
   '....fdddddkkkkdddffffffff',
   '....ddddkk.....ddddddddd',
   '.....kkk.........kkkkk'
 ].join('/')
F.redraw('catapult_warwolf',(p,s,m)=>{
 const {stamp:S,line:L,box:B}=p
 const {pass,spring,hitch,reload,shock,roll,bounce,x}=carriage(s,m)
 const y=-33+bounce
 // Red-lacquered chassis. The wolf is a suspended iron casting.
 B(-26,-19,50,9,'K');B(-26,-19,50,6,'H');B(-25,-18,49,2,'n')
 B(-24,-19,47,1,'O');B(-16,-13,34,2,'d')
 for(const j of [-1,1]){
   L(x-4,y-1,j*16-4,-19,'K',8);L(x-3,y-1,j*16-3,-19,'d',6)
   L(x-2,y-1,j*16-2,-19,'f',3);L(x-2,y-1,j*16-2,-19,'8')
   S(j*10-2,-24,'kffff/8888s/df8df/dfddf/KKKKK')
 }
 S(-6,-19,'ggg......ggg/.gggg..gggg/..jjggggjj/....jggj/.....jj')
 const angle=.015-.41*m.wind+1.98*pass+.18*spring-.13*reload+.072*shock+.025*m.breath
 const {back,high,fore,low}=beam(p,x,y,angle,24,13,true)
 // Three stones ride on a curved iron cradle. Each clears the lip
 // separately when the cart reloads.
 const tilt=(s.alt?.43:.53)*pass+.21*spring+.07*m.step-.08*m.wind
 const arc=(i)=>q(i*tilt-.031*i*i)
 const rockY=high-7+q(2*pass)
 if(s.swing<.45||s.swing>.835){
   const load=(at)=>q(2*(1-ease((s.swing-at)/.056))*(s.swing>.8))
   stone(p,back-6,rockY+q(-5*tilt)-load(.835),5)
   if(s.swing<.45||s.swing>.875)stone(p,back+7,rockY+q(5*tilt)-load(.875),5)
   if(s.swing<.45||s.swing>.917)stone(p,back,rockY-9-load(.917),5)
 }
 for(let i=-14;i<=14;i++){
   const u=back+i,v=high-1+arc(i),h=abs(i)>12?3:5
   B(u,v,1,h,'d');B(u,v,1,2,'8')
   if(i<-7||i>9)B(u,v,1,1,'s')
 }
 const dx=q(10+2*hitch+2*spring+2*m.wind-2*shock+.68*m.step)
 const dy=q(-34+4*pass-3*m.wind+spring+1.8*shock+m.step+.8*m.breath)
 L(fore-2,low-2,dx+4,dy+2,'K',5);L(fore-1,low-1,dx+4,dy+2,'8',2)
 S(fore-2,low-2,'..ss8/.8ff8f/ddf8dd/kddddk/.kkkk')
 S(dx-5,dy-10,wolfFace)
 pivot(p,x,y)
 wheel(p,-17,true,roll);wheel(p,16,true,roll)
 return {x:back,y:rockY}
})

// A sole moves forward only while the knee is lifted. On a brace or a
// hit the gait shortens and the heel takes the load before the hip moves.
const boots={
  quilt:['d','f','8','..ffff/.s8fffd/ffddfffd/dddddKKd/KKKKKKKK','.8s8/ff8ff/dfdfd/.ddd'],
  steel:['d','f','8','.fffs/.88ff/f8f888f/fddddfd/KKKKKKK','.ss88/sww8f/888ff/ffffd'],
  bronze:['M','j','g','..jgg/.gggjj/.jjggjj/jjMMMMMM/KKKKKKKK','.yygg/ggggj/jjjgg/.jjj'],
  wicker:['M','N','j','..NNN/.NjOM/.ggPj/MOOONN/MNNNjMM','.jNP/NNPNN/ggPPj/MjjM']
}
// Limit the bright facets to the near leg. The rear ankle remains
// legible against the ground even when the knees cross.
const greaves={
 quilt:['..88f/.ss88f/.8ffdf/ff8fffd/dddffddd','..88f/.s8ff/ff8fd/.fdd'],
 steel:['..ss8/.wws8f/.s88ff/s88888f/ffdddfdd','..ss8/.wwss8/s888ff/.ffdd'],
 bronze:['..gggj/.yyggj/.ggjNN/ggyyggj/NjjjjjNN','.yygg/wyggjj/ggjjN/.jjN']
}
// Press, follow, drop, nod, leading toe (x, lift), shield (x, lift).
// Take the incoming weight on a bent back knee. The lead boot lands
// slightly before the boss of the shield and stays put through recoil.
const bash=[
 [0,0,0,0, 0,0, 0,0],
 [0,0,1,0, 0,0,-1,1],
 [0,0,2,1,-1,1,-2,2],
 [0,0,2,1,-1,2,-2,3],
 [.23,0,1,0, 1,3,-1,2],
 [.57,0,0,0, 3,1, 1,1],
 [1,0,0,0, 4,0, 2,0],
 [.96,.31,1,1, 4,0, 1,0],
 [.45,1,1,0, 4,0, 0,-2],
 [.12,.7,1,-1, 3,1,-1,-2],
 [0,.34,0,0, 2,2,-1,-1],
 [0,.12,0,0, 0,0, 0,0]
]
const bootStep=[[0,4],[5,3],[7,0],[4,0],[0,0],[-4,0],[-7,0],[-5,2]]
function boot(s,b,side,spread){
 const [sx,sy]=bootStep[((s.gait>>2)+(side<0?4:0))&7]
 const [,,,,lead,lift]=b.cel
 const back=side<0,catchStep=back!==!!s.backhit?3*b.recoil:0
 const x=side*(spread+2*b.guard+catchStep)+(back?-b.press:lead)
 const up=back?0:lift
 return [q(-1+x+(sx-x)*b.walk),-q(up+(sy-up)*b.walk)]
}
function balance(s,m){
 const a=s.swing,side=s.alt?-1:1
 if(frames&&(a||s.walk||m.brace||m.hurt)){
   const cel=bash[F.strokeFrame(s)], [press,follow,drop,tilt]=cel
   const recoil=s.recoil||0,shock=(s.backhit?-1:1)*(s.hit-.56*recoil)
   const guard=m.brace*(1-.82*press)
   const gait=1-.9*max(guard,press,m.hurt,m.wind)
   const walk=s.walk*gait,step=m.step*gait
   const bob=q(drop+1.7*guard-1.4*s.hit+1.6*recoil+walk*[-1,-1,0,1][(s.gait>>2)&3])
   const nod=tilt-q(shock)
   // Wrist tucks behind a loaded shield. On recovery it leads the
   // helmet back out while the rear heel catches up.
   const reach=cel[6]+q(2*recoil-2*s.hit)
   const raise=cel[7]+q(2*guard+2*s.hit+2*m.lift*gait)
   return {side,press,follow,guard,recoil,shock,gait,walk,step,bob,nod,cel,reach,raise}
 }
 const press=pulse(a,.31,.48,.79)
 const follow=pulse(a,.46,.60,.91)
 const guard=m.brace*(1-.82*press)
 const recoil=s.recoil||0
 const shock=(s.backhit?-1:1)*(s.hit-.6*recoil)
 const gait=1-.77*max(guard,press,m.hurt)
 const walk=s.walk*gait
 const step=m.step*gait
 const dip=q(1.1*(m.lift+m.other)*gait+.67*m.breath*(1-s.walk)*(1-m.strike))
 const bob=q(1.17*m.wind+1.15*guard+.83*m.returning-1.6*s.hit+.8*recoil)-dip
 const nod=q(.37*m.wind-.68*m.returning+m.breath*.27-1.1*shock)
 return {side,press,follow,guard,recoil,shock,gait,walk,step,bob,nod,reach:0,raise:0}
}
function march(p,s,m,state,x,y,kind,spread){
 const {stamp:S,line:L}=p
 const {press,guard,gait,walk,step,recoil}=state
 const [rim,mid,lit,toe,knee]=boots[kind]
 const straw=kind==='wicker'
 let shin
 for(const side of [1,-1]){
   const lift=(side>0?m.lift:m.other)*gait
   const catchStep=(s.backhit?side>0:side<0)?side*4*recoil:0
   const plant=(side>0?3:5)*max(press,guard)+1.25*m.wind+.7*m.drive
   const stride=side*(spread*(1-.76*walk)+step*(straw?7:6)+plant)
   const [ankle,ground]=state.cel?boot(s,state,side,spread):[q(stride-1.5+catchStep-.85*lift),q(-4.5*lift)]
   const kx=q((ankle+x)*.5+1.3+side*1.2+3.4*lift+1.1*guard+1.3*press)
   const ky=min(ground-5,q(y*.35-8+1.3*lift+1.1*press))
   const hip=x+side*2
   if(painted&&!straw){
     const near=side<0
     const [sole,cap]=greaves[kind]
     L(hip-2,y-14,kx-2,ky-2,rim,5)
     L(hip-2,y-14,kx-2,ky-2,mid,near?4:3)
     L(kx-2,ky-1,ankle-2,ground-6,rim,5)
     L(kx-2,ky-1,ankle-2,ground-6,mid,near?4:3)
     if(near)L(kx-2,ky-1,ankle-1,ground-6,lit,2)
     S(kx-2,ky-2,near?cap:knee)
     S(ankle-2,ground-5,near?sole:toe)
     continue
   }
   L(hip-2,y-14,kx-2,ky-2,rim,straw?4:5)
   L(hip-1,y-14,kx-1,ky-2,mid,3)
   L(kx-2,ky-2,ankle-2,ground-6,rim,4)
   L(kx-1,ky-1,ankle-1,ground-5,mid,3)
   L(kx-1,ky-1,ankle-1,ground-5,lit)
   S(kx-2,ky-2,knee)
   S(ankle-2,ground-5,toe)
   if(straw&&side<0)shin={x:q(.36*kx+.64*ankle),y:ground-4}
 }
 return shin
}
// Shoulder to elbow to cuff. The wrist locks onto the painted shield
// while the elbow tucks in toward the belt as the guard is raised.
function forearm(p,x,y,ex,ey,grip,level,gold){
 const {stamp:S,line:L}=p
 const edge=gold?'M':'d',low=gold?'j':'f',hi=gold?'g':'8'
 L(x-2,y-2,ex-2,ey-2,edge,5);L(x-1,y-1,ex-1,ey-1,low,3)
 L(ex-2,ey-2,grip-2,level-2,painted?edge:'k',5)
 L(ex-1,ey-1,grip-1,level-1,low,4)
 L(ex-1,ey-2,grip-1,level-2,hi,2)
 if(painted){
   L(ex-1,ey-2,q((ex+grip)*.5),q((ey+level)*.5)-2,gold?'y':'s')
   S(ex-3,ey-3,gold?'..yyg/.ywggg/gggjjj/.gjjN/..jN':'..ss8/.sww8f/s88fff/.8ffd/..dd')
   S(grip-3,level-3,gold?'..ggg/.yyggg/gjjggj/jjgjj/.jNN':'..888/.ss88f/888ff/ff8ff/.fdd')
   return
 }
 S(ex-2,ey-2,gold?'.gggy/gyggj/gjjju/jjuu':'.ffff/ssffd/fffdd/dddd')
 S(grip-3,level-2,gold?'..ggg/jyyyy/.gggj/.jjju':'..ss8/.s8s8/8fw8s/s8f88/8ddff')
}


// Native pixel parts for the bronze guard and the wicker giant. Baked
// highlights stay attached to the armour as the joints move.
const aegisHead=[
 '.........yyygg',
 '...tttcywwwwggga',
 '..tccvtwwwwwygggj',
 '.tccctewwwwyyggaa',
 '.tttjygyyywwyyyyyyy',
 'eeettggjNjgggggggggj',
 '..eetgjNMkkkkkkkggj',
 '...eeegNMkkkcWWkjgg',
 '.....AgNgMkkkkkkjg',
 '.....NjgggGkkkkgjN',
 '......NggggGkkkjj',
 '.......jjgggNkkj',
 '........MNjjgjk'
].join('/')
const aegisWing=[
 'w....w',
 'yw...yw',
 '.yyw..yyw...w',
 '.gywwyygyw.yy',
 '..yyyggggygye',
 'w..ggyyggggj',
 'yyw..gggygjj',
 '.yywggggjjjN',
 '..ggggggNoj',
 '...gggNNjN',
 '....jNNNN'
].join('/')
const aegisPlate=[
 '......yyy',
 '....wwwwyyga',
 '...wwwwwwyggg',
 '..wwwwwwwgggg',
 '.ywwwwwwwgggga',
 '.wwwwwwwwgggaa',
 '.ywwwwwwygggaaN',
 'gywwwwyygggaajN',
 'gywwwyygggaaajM',
 'ggggyggggaaajNG',
 'ggggggggaaajjN',
 '.ggggggaaajjNM',
 '.ggggaaaajjNNG',
 '..aaaaajjjNNM',
 '..jajjjjNNMM',
 '...MjNNNNMG',
 '......GGG'
].join('/')
const aegisSkirt=[
 '.......t',
 '...ccccctttt',
 '..cctttttttte',
 '.ctctctctctcte',
 '.ctttttttettte',
 'ttttetetettetek',
 '.etteteteteete',
 '.ctettAteteAte',
 '.ttAtetteteAte',
 'ttettettAteAteA',
 '.eA.AAeAkeA.eA'
].join('/')
const aegisShoulder=[
 '.......g',
 '....ywwwggg',
 '..ywwwwyggaj',
 '..wwwwyygajN',
 '.gwyyygaajNM',
 '.gggaaajNNM',
 '.aaajjNNMGG',
 'gwwNNNMMGNG',
 'ggaajjjNMG',
 'jjjNNNMGG',
 '..MMGG'
].join('/')
const aegisFace=[
 '........wwwwyy',
 '......Pwwwwwwwgg',
 '.....wwwwwEEECCgg',
 '....wwwwEDEEEDCDgg',
 '...jwwwCEDCEDCCDDE',
 '..jwwwCBEAUCCDABCBj',
 '..wwwwUTBDDEDDUBCCU',
 '.jwwwEEBCDCDDCUDCAUG',
 '.jwwwECADCBCDCUDTCUG',
 'jywwEEDTCCCUDCCCCCUB',
 'jywwEDDUTTABCCTTBBAB',
 'jywwEDBCWwATCTwWTABB',
 'jywwDDBCCTBCDUATTTBT',
 'jgwwCDDATCUDDDCUTABT',
 'jgwyCDDBUCCDDDCCAABA',
 'jgggCCCCBTAABAATUCTG',
 'jgggCCCCTBCCUCTBBBT',
 'jgggCCCCCCTCCBABBTA',
 '.jgggCCCUUUAAABBBTG',
 '.jgggUUUUUUUUBBBTG',
 '.jjgggUUUUUUBBBTk',
 '..jagggBBBBBBTTGG',
 '...NaaaaaTTTTANG',
 '....NjjaajjjNN',
 '.....MMNNNNMG',
 '........GG'
].join('/')
const wickerMask=[
 '.N',
 '.Oj.j..a',
 '..PajP.a..j',
 '..jPaaPjj.P',
 '...NggajjOO',
 '...OMNNNjPM',
 '....jPPjNNNj',
 '....NHGGGMNGN',
 '....MHuGkGGGo',
 '.....GHogWyoN',
 '.....MHIoNMM',
 '......NjNHMG',
 '......MNNMm',
 '.......jNM'
].join('/')
const wickerChest=[
 '.....NjOjNNNNN',
 '..NNjPPajOooOjjNM',
 '.NjjNHOooggoONjjN',
 'NNMNHoggywyoONMN',
 'MNMHooyywywygOINM',
 'MNNNNjgwwyywygOHM',
 'GHNPNNjjjywwyooNN',
 '.HHOoOHNNjjggjjNG',
 '.HNOoyogOOjjNNMM',
 '.MNNryywyogjMNG',
 '.NNPNNyyyooNMM',
 '..NNNjPPOjONM',
 '..MNMNNjjNNN',
 '.MNPMNNMNMM',
 '.jNNMNMGGNNM',
 'N.MNM.MNG..M',
 '..M..G..M'
].join('/')
const wickerShoulder=[
 '........PjjN',
 '.....NOagyggP',
 '....jjaygaNjjO',
 '...jPajPNMHNG',
 '..PajNNMHGGM',
 '.NjNNMNMH...G',
 '.jPNONNM'
].join('/')
const wickerRoot=[
 '.....NNNjNN',
 '....jPPajNN',
 '....NNNMMNM',
 '...MNPNNGGGM',
 '..MNjNNMMNH',
 '..NjM.NM.MH',
 '..NM..GM..M',
 '..M...NN',
 '.M....M'
].join('/')
const wickerPalm=[
 '....M....M',
 '...N.....N',
 '...MO...NM',
 '..M.N..NMM.M',
 '..NMNM.NM.N',
 '...NOMNNNM',
 'P...MHNMN',
 '.ON.OHNMM',
 '.jNOONMM',
 '..jPOGM',
 '..NNNHG',
 '.MONMM',
 'MjNNM',
 'NjNMM',
 'NMMG'
].join('/')
const wickerReach=[
 '..........N',
 '.......aNNN',
 '.....NjNMM..M',
 '....MNMG..NN',
 '...MNNNMMMG',
 '..MjjjNNNN...M',
 '..NNNMG..MMNN',
 '.NjNMM......M',
 'MNNM',
 'MNMG'
].join('/')
const wickerClutch=[
 '...jaajjP',
 '..PNNNNjPj',
 '..MNjN.NNMN',
 'jjjPjjNj..N',
 'aNNjjjjjjjjNN',
 'MNMNNN....NMM',
 'MMMNJNNN....M',
 '..GMH..NMN',
 '........GM'
].join('/')

// Keep the clasp fixed to the shoulder. The upper and lower corners
// trail it by different amounts, opening a fold as the bash lands.
function mantle(p,s,b,x,y){
 const {poly:P,line:L}=p
 const {walk,step,shock,press,follow}=b
 const wind=min(1,.82*walk+.9*press+.62*follow+.48*b.recoil)
 const wave=sin(s.time*5.1-1.3)+1.5*step
 const a=x-5,h=y-23
 const tip=x-18-q(9*wind+2*follow-1.4*step)
 const lip=q(-13-8*wind+wave+1.5*shock)
 const fold=tip+q(6+5*wind),rise=lip-4-q(1.4*wind+wave)
 const hem=tip+q(2+4*wind),low=q(-6-11*wind-1.6*follow+sin(s.time*5.1-2.5)+step)
 const belly=q((a+hem)*.5),drop=min(-5,low+q(1+5*wind))
 P('A',[a,h],[tip+2,lip],[hem+4,low-1],[hem,low],[belly,drop],[x+2,y-12])
 P('e',[a,h],[fold,rise+2],[tip+2,lip],[hem+7,low-2],[hem,low-1],[belly-2,drop-2],[x,y-14])
 P('t',[a,h-2],[fold+4,rise],[fold,rise],[tip,lip],[tip+5,lip],[belly,low-2],[a+2,h+6])
 L(tip+2,lip-1,fold,rise,'c')
 L(fold,rise,fold+3,rise,'c')
 P('e',[tip+4,lip],[fold-1,rise+4],[belly+2,low-3],[a,low-1],[belly,low-2])
 L(hem,low-1,belly,low-2,'t')
 L(hem,low-1,hem+1,low-2,'c')
}
function bronzeStride(p,s,m,b,x,y){
 const {stamp:S,line:L}=p
 const {walk,step,press,guard,gait,recoil}=b
 for(const side of [1,-1]){
   const near=side<0,lift=(near?m.other:m.lift)*gait
   const catchHeel=(near!==!!s.backhit)?4*recoil:0
   const [tx,ty]=b.cel?boot(s,b,side,8):[q(-1+side*(8*(1-walk)+7*step+4*press+2*guard+catchHeel)),-q(4*lift)]
   const kx=q((tx+x)/2+1+4*side*(1-walk)+4.7*lift+press+guard)
   const ky=q(-9+1.3*lift+.5*y-press)
   L(x-2,y-15,kx-3,ky-2,'M',6)
   L(x-2,y-16,kx-2,ky-2,near?'j':'N',4)
   L(kx-3,ky-1,tx-2,ty-5,near?'N':'M',5)
   L(kx-2,ky-1,tx-2,ty-4,near?'g':'j',3)
   L(kx-1,ky,tx-1,ty-4,near?'y':'a')
   S(kx-3,ky-2,near?'.wwwgg/.wwwgg/ggyggaM/.gaajN/.jjNNG':'.gwyga/.ywgaj/aggajNG/.jjjNM/.MMMGG')
   if(near&&lift<.45)S(tx-3,ty-5,'.ygjjj/gggjjNN')
   if(!near)S(tx-3,ty-5,'.jggjjN/jjjNNN')
   S(tx-3,ty-3,near?'.jgyyyygg/.jggggygjj/.MNNNNNNNN':'.PPPPwyga/jjjjjjNNG/.MMMMMMG')
 }
}
function aegis(p,s,m){
 const {stamp:S,line:L}=p
 const b=balance(s,m)
 const {side,press,follow,guard,shock,step,bob,nod}=b
 const x=q(-3+7*press-2*m.wind+2*guard+step-3*shock)
 const y=q(3.4*press+1.4*guard+.76*bob+.46*follow)
 const hip=q(x-1.4*press-1.7*follow-.8*step),drop=q(y*.44)
 mantle(p,s,b,x,y)
 bronzeStride(p,s,m,b,hip,drop)
 S(hip-8,drop-19,aegisSkirt)
 S(x-7,y-28,aegisPlate)
 // A locked fist pushes through the boss. The elbow lifts first, then
 // the shoulder drives through the line and settles on the return.
 const u=max(x+12,q(10+11*press+2*follow+4*guard+1.7*step+1.7*b.walk-3*shock-3*m.wind+b.reach))
 const v=min(-14,q(-14-(side>0?4:7)*press-3*guard-3*m.wind+3*follow+step+2*shock-3*b.walk-b.raise))
 const ex=x-8+q(7*press+2*guard-2*step+2*follow-shock)
 const ey=q(y-16-3*press-2*guard-2*m.wind+step)
 const grip=u-9-q(9*(1-press-guard*.55)-step-2*m.wind)
 const level=min(-10,q(-11+step+shock-4*press-3*guard-2*m.wind+follow))
 L(x+1,y-20,u-5,v-2,'N',5)
 L(x-7,y-22,ex-3,ey-2,'M',6)
 L(ex-3,ey-2,grip-3,level-2,'M',6)
 L(ex-3,ey-2,grip-3,level-3,'j',5)
 L(ex-2,ey-2,grip-2,level-3,'g',3)
 L(ex-1,ey-2,grip-1,level-3,'y')
 S(grip-5,level-3,'..gggggj/.jywwgygg/jjgggggjM/NNjjjjjM/MjjNMNNM/..NNMN')
 S(x-11+q(1.25*step+guard),y-25-q(guard+.9*m.wind),aegisShoulder)
 const hx=x+q(-1.4*shock+follow+.55*step),hy=y+nod-q(guard)
 S(hx-14-q(follow+step),hy-40+q(1.5*follow+step+shock),aegisWing)
 S(hx-10,hy-34,aegisHead)
 if(m.hurt>.55)S(hx+2,hy-27,'kkk/.cc')
 S(u-10,v-12,aegisFace)
 if(press+guard>.5)S(u-2,v-1,'WW....WW')
 if(press>.32)S(u-5+q(press*5),v-12,'.W/WWW/.W')
 return {shield:{x:u,y:v}}
}

// Bind boughs around a load-bearing core. Exposed twigs face the sun
// on the near side, leaving the far arm in the shadow of the firebox.
function bough(p,x,y,u,v,near){
 const {line:L,stamp:S}=p
 L(x-2,y-2,u-2,v-2,near?'M':'G',5)
 L(x-2,y-2,u-2,v-2,'N',4)
 L(x-1,y-2,u-2,v-2,near?'j':'M',2)
 if(near)L(x-2,y-1,.5*(x+u)-2,.5*(y+v)-1,'P')
 L(x,y,u,v,near?'M':'N')
 S(u-2,v-2,near?'.jjNN/jPNNM/NjNMM/.NMN':'.NjNN/NjNNM/MNNMG/.MMG')
}
// Blow the three jets back into the slipstream. Detached embers rise
// out of phase with the knots of light inside the rib cage.
function kiln(p,s,b,x,y){
 const {line:L,stamp:S}=p
 const t=s.time+.18*(s.variant||0)
 const wind=3.8*b.walk+5.8*b.press+4*b.follow-2*b.shock
 for(let i=0;i<3;i++){
   const phase=13*t+i*1.7,flare=sin(phase)
   const u=x-10+3*i,v=y-25
   const tip=u-2-wind+1.3*cos(phase)
   const high=v-7+1.7*flare+wind*.18
   L(u-1,v-2,tip,high,'r',2)
   L(u,v-2,tip,high+2,'o',2)
   L(u,v,tip+1,high+1,'o',2)
   L(u,v,tip+1,high+3,'g')
   if(flare<-.4)S(tip-1,high-2,'o')
 }
 S(x-11,y-30,'..oogo/.ogoggo/roggygggo/.ogyygyygo/.rogywwygo/..rooyyygo')
}
function effigy(p,s,m){
 const {stamp:S,line:L}=p
 const b=balance(s,m)
 const {side,press,follow,shock,step,bob,nod,gait,walk,recoil}=b
 const x=q(4*press+follow-3*m.wind+1.4*step-3*shock)
 const y=q(1.85*press+.83*bob+1.1*follow)
 const t=s.time+.18*(s.variant||0)
 for(const j of [1,-1]){
   const near=j<0,lift=(near?m.other:m.lift)*gait
   const [tx,ty]=b.cel?boot(s,b,j,8):[q(-1+j*(8*(1-walk)+8*step+(near?4:1)*press+1.4*m.wind+(near!==!!s.backhit?5*recoil:0))),-q(5.6*lift)]
   const kx=q((tx+x)*.5+1.4+2.5*j*(1-walk)+3.5*lift+press)
   const ky=q(-8+y*.5-lift)
   bough(p,x-1,y-11,kx,ky,near)
   bough(p,kx,ky,tx,ty-3,near)
   if(near)S(kx-3,ky-2,'..jPPNj/.NjONNM/NjNNMM/.NMM')
   S(tx-4,ty-3,near?'...jONNMM/..OjNMNNjN/.NMGGMMGMM':'....ONNj/...NjjNNMjN/..MGMMMGGMM')
 }
 // Far arm levers the open hand above the shoulder. First the wrist
 // unfolds, then the fingers close, catching the arm on the back swing.
 const elbow=x+11+q(-1.8*step-1.3*m.wind)
 const ey=y-17+q(step-4*m.wind-3*press+shock)
 const palm=q(14+5*press+3*follow-5*m.wind-2*shock-2*step)
 const py=q(-16-5*press-5*m.wind+step+shock+2*follow+.8*m.breath)
 bough(p,x+5,y-23,elbow,ey,false)
 bough(p,elbow,ey,palm,py,false)
 const curl=press+.65*follow
 if(curl>.82)S(palm-2,py-7,wickerReach)
 else if(curl>.36)S(palm-2,py-10,'........N/...M...N/..NM..NM...N/..NM..M..NN/..NjNNM.NM/.NNjjNNNM...M/.NMjjNNM.NMM/MNNjNNNNNM/MNNM.M....M/GMM')
 else S(palm-2,py-12,wickerPalm)
 kiln(p,s,b,x,y)
 S(x-8,y-26,wickerChest)
 const flare=sin(11*t)
 if(flare+press>.42)S(x-2,y-23,'gywy/ywwwy/gywyy')
 if(flare<0)S(x-3,y-17,'ogyy/gywy/.g')
 const hx=x+q(4*press+follow-1.5*m.wind+step-1.7*shock)
 const hy=y+q(2*press+nod-.85*m.wind+follow)
 L(x+1,y-25,hx+3,hy-27,'M',3)
 L(x+1,y-25,hx+3,hy-27,'N')
 S(x,y-26,'..NjN/.jjNM/NOjNN')
 S(hx-4,hy-38,wickerMask)
 if(m.hurt>.56)S(hx+1,hy-29,'HGGGGo')
 // The dragging hand swings in a long arc from the rear shoulder.
 // Fingers uncurl through the sweep, then rake down after contact.
 const reach=pulse(s.swing,.23,.46,.83)
 const sweep=pulse(s.swing,.29,.43,.63)
 const ex=x-13+q(9*reach+2*step-3*m.wind+shock)
 const ey2=y-16+q(1.2*step-4*m.wind+2.3*reach+shock)
 const wx=q(-15+33*reach+4*follow-5*m.wind+4*step-2*shock)
 const wy=min(-10,q(-11-2*reach-4*m.wind+side*7*(reach-sweep)-2*follow+1.5*step-3*m.hurt))
 bough(p,x-7,y-23,ex,ey2,true)
 bough(p,ex,ey2,wx,wy,true)
 S(x-15+q(2*reach+step),y-26+q(2*reach-2*m.wind),wickerShoulder)
 if(reach>.25){
   const cx=q((ex+wx)*.5),cy=q((ey2+wy)*.5)
   S(cx-4,cy-3,'..NOooOjj/.NNjPPjNNN/hjjaajONj/NNMMNNNMM/.MGGMGG')
   S(ex-4,ey2-3,'...PNNjj/.jNNMMNj/NNMNjNMM/.MONNPPj/..GMNNO')
 }
 if(reach>.72)S(wx-4,wy-4,wickerClutch)
 else if(reach>.34)S(wx-3,wy-1,'..jjNNNN/.PNNNjjNNN/NNPNNM..NNM/NjjMNNN...M/.NN.M.NN/.NM..M.NNM/..M..MM..M/......M')
 else S(wx-7,wy-2,wickerRoot)
}

// Bound straw twists around a cross-pole. The lead bundle sweeps down
// and rebounds as the rear heel catches up, taking the fire with it.
function tinder(p,x,y,t,tail,scale){
 const {line:L,stamp:S}=p
 const sway=q(sin(t*7+x*.17)-tail)
 const height=q(scale+1.6*sin(11*t+y*.35))
 L(x-1,y-2,x+sway-1,y-height,'r',2)
 L(x+sway,y-height,x+sway*1.6,y-height-2,'o')
 L(x+1,y-2,x+1+sway,y-height+1,'o')
 S(x-3,y-5,'.r...r/.ro.or/rooyor/royyoo/.oyo/.ro')
 if(sin(10*t+1)>.35)S(x-2-sway,y-height-4,'o')
}
const wovenBody=[
  '.MMOOONNOOOMM',
  'NNgagPggPaggMN',
  'gPPjOOjrjOPjPa',
  '.OOjnroyrnOOj',
  '.MjPgoWyorjOM',
  '..ggjroyjagg',
  '..ONProrPNjM',
  '...jjggggjj',
  '..PNMOjPMNOj',
  '.MPONPjaaNPOj',
  'MOPMNjjNjNMOjM',
  'jM..j.N.a..Nj'
 ].join('/')
const wovenMask=[
  '..P.j..P..ga',
  '.gOPa.gPjgP',
  '..jPaaPjgj',
  '.Pggggggggg',
  '.NOjPaaPgPM',
  'MjMMNNNNMMjM',
  'NPMoykkkroNOM',
  '.OMyykkkyyMOM',
  '.jONNNMMNPOj',
  '..gggaagggg',
  '..NPNrPrNPO',
  '...MN..MjM'
 ].join('/')
F.redraw('peasant_wicker',painted?effigy:(p,s,m)=>{
 const {stamp:S,line:L}=p
 const b=balance(s,m)
 const {press,side,guard,shock,step,bob,nod,follow}=b
 const x=q(3*press-2*m.wind+1.2*step-3*shock+guard)
 const y=q(.83*bob+.4*press+.8*follow)
 const shin=march(p,s,m,b,x,y,'wicker',6)
 const cx=x,cy=y-18
 // The pole pivots as one solid piece. A delayed snap loosens the fibres.
 const sweep=side*(.31*press-.69*m.wind+.34*follow)
 const angle=sweep+.18*step-.25*shock+.055*m.breath+.13*guard
 const dx=q(13*cos(angle))+q(press),dy=q(11*sin(angle))
 const lx=x-dx,ly=min(-8,cy-1-dy),rx=x+dx,ry=min(-8,cy-1+dy)
 L(lx-1,ly-2,rx,ry-2,'M',4);L(lx-1,ly-1,rx,ry-1,'P')
 for(const j of [-1,1]){
   const u=j<0?lx:rx,v=j<0?ly:ry
   const twist=sin(s.time*5+j)+2*b.follow-j*shock
   S(u-2,v-3,'..P.P/.gPPjg/MNjgPj/MgagNPj/.PajP/.PMj')
   for(let i=-2;i<=2;i++){
     const tx=u+j*(4+(i%2?0:2)),ty=min(-2,v+j*dy*.32+i*1.65+twist)
     L(u,v,tx,ty,i%2?'P':'g')
     if(!i)L(u,v,tx,ty,'a',2)
     if(i===-2)S(tx-j,ty-1,'y')
     S(tx,ty,i<0?'y':'j')
   }
   S(u-(j<0?0:3),v-2,'gag/NjN/PPa/NjM/.jj')
 }
 S(cx-7,cy-2,wovenBody)
 const hx=cx+q(2*press-1.3*m.wind-1.7*shock+.8*step)
 const hy=cy-10+nod
 S(hx-6,hy,wovenMask)
 if(s.hit>.45)S(hx-3,hy+6,'NNkkkNN/rrkkkrr')
 // Independent flames sit inside the crown, the trailing shin and the
 // leading hand. Small sparks come and go with the tongues of flame.
 const fire=s.time+.21*(s.variant||0)
 tinder(p,hx,hy+4,fire,step+2*press-shock,5)
 tinder(p,shin.x,shin.y,fire+.34,.9*step+press,4)
 if(press+follow>.16)tinder(p,rx+2,ry+1,fire+.67,3*press-1,4+press*2)
})

// The curved reflection tracks the tilt of the shield. Both the moving
// glint and the world-space arrow anchor are tied to its brass rim.
const glass=[
   '......y',
   '.....gyg',
   '....gygyg',
   '..gggyggggg',
   '.ggjjjjjjjgg',
   '.gjbbbbbbbjj',
   'ggbiiiccciibg',
   'ygbiicccccibg',
   'ygbiiicccciig',
   'ggbciicccciig',
   'gjbccicccciig',
   'ggbccccccciig',
   'ygbcccccciiig',
   'ygbicccciiibg',
   'ggbiicciiibbg',
   'gjbiiiiiibbbg',
   'ggbiiiiibbbdg',
   'ggbiiiibbbbdg',
   'ggjbiibbbbbdg',
   'ggjbibbbddfdg',
   '.gjbbbddffdg',
   '.ggjdff8ffjg',
   '..ggjjjjjjg',
   '...ggggggg',
   '.....jjj'
 ]
const silverCoat=[
   '..dddbbbdd',
   '.8ffiicibff',
   'sf8iiccbddf',
   '8fiiicibbddf',
   '.8fiibiibfd',
   '.ddbbiiiddd',
   '.dffffgajgf',
   '.ddddjjjjdd',
   '.iibbgff8iib',
   'biibbgjdiibbd',
   'bbbdjg.ddddbd',
   'dff8f'
 ].join('/')
const silverHelm=[
   '.....ggg',
   '....gyygj',
   '...sswwwwss',
   '..swWwwwsss8',
   '.swWwwssss888',
   '.swwsss88ffff',
   'gwwss88fffffff',
   'gyyyyyggggggggg',
   'jgggdddddddddgj',
   '.88fkwwwkkwwkg',
   '.ff8kccikkcckg',
   '.f8fdkkkkkkkg',
   '..8s8f88ffgg',
   '...88ff8ff',
   '....fffddd'
 ].join('/')
F.redraw('shield_mirror',(p,s,m)=>{
 const {stamp:S,poly:P,line:L}=p
 const b=balance(s,m)
 const {side,press,follow,guard,shock,step,bob,nod}=b
 const x=q(-4+4*press-1.5*m.wind+step-3*shock+.7*guard)
 const y=-28+q(.71*bob+1.45*press+.42*follow)
 const trail=q(1.8*step-4*press-4*s.walk+2*shock-2*follow)
 const hem=q(-6-6*press-4*s.walk+1.4*m.breath-3*m.hurt)
 const edge=min(x-8,-15+trail)
 P('d',[x-3,y+7],[edge+2,hem-8],[edge+4,hem-5],[edge,hem],[x-5,y+19])
 P('b',[x-3,y+8],[edge+3,hem-7],[edge+5,hem-5],[edge+2,hem-2],[x-6,y+17])
 P('i',[x-4,y+9],[edge+3,hem-7],[edge+4,hem-6],[x-7,y+12])
 L(edge+3,hem-3,x-7,y+13,'i')
 march(p,s,m,b,x,y+27,'steel',5)
 const at=(u,v,tile)=>S(x+u,y+v,tile)
 at(-4,7,silverCoat)
 at(-3,15,'biiibbjggg/bbbbdjgayj/ddbbddgjj/ibbd.ibbd')
 const hx=x+q(.75*press-.7*guard-shock),hy=y+nod
 // A winged crest. Each stiff feather swings on its own quill.
 for(let i=0;i<3;i++){
   const root=hx-i,base=hy-1
   const end=root-1-i*4-2*press-2*s.walk+2*shock
   const tip=base-7-i*.75+q(1.5*press+.85*step+.62*sin(s.time*5+i))
   L(root,base,end,tip,'8',3)
   L(root,base-1,end,tip,'w',2)
   L(root+1,base,end+1,tip+3,'s')
   L(root,base,end+2,tip+5,'c',2)
 }
 if(painted){
   S(hx-6,hy-4,'.....ggg/....gyygj/...sswwwwss/..swWwwwsss8/.swWwwssss888/.swwsss88ffff/gwwss88fffffff/gyyyyyggggggggg/jgggdkkkkkkkkgj/.gg8fkkkcWWkkg/.f88sfkkkkkkg/.f8ff8fkkkkkg/..8888fffkkg/...88ffffdk/....ffdddk')
 }else S(hx-6,hy-4,silverHelm)
 if(s.hit>.5)S(hx-2,hy+5,painted?'ffkkkkkk/.fkkcc':'kkkkkkkk/ccckkcc')
 const sx=max(hx+11,q(7+7*press+1.6*follow+2*guard-2*m.wind-3*shock+.7*step+b.reach))
 const sy=min(-26,q(-28+bob+(side>0?2:-3)*press+2*follow-2*guard+2*shock+step-b.raise))
 const tilt=.22-2.4*press-.97*guard+1.2*m.wind+1.55*shock+.7*step
 const rim=j=>sx+q(tilt*(j-11)/22)
 forearm(p,x-2,y+11,x+2+q(3*press),y+14-q(guard),sx+1,sy+13,false)
 at(-6,9,'..sswwws/.swWssss8/swwwss888/ss88888ff/ggggjjjjd/.ffddddd/..ddgaj')
 for(let j=0;j<glass.length;j++)S(rim(j),sy+j,glass[j])
 const gleam=q(2+8*press+2*guard+2*shock+2*m.breath)
 const trace=q(1.3*m.breath+3*press-1.6*guard)
 for(let i=2;i<=10;i++){
   const row=q(11-.63*(i-2))+trace
   S(rim(row)+i,sy+row,'.w/wW/s/./w/././s')
 }
 const flash=min(12,max(1,gleam))
 S(sx+flash-2,sy+9-q(press),press+m.hurt+guard>.54?
    '..w/..W/.wWw/wWWWWw/.wWw/..W/..w':'..w/..W/wWWWw/..W/..w')
 return {shield:{x:sx+6,y:sy+12}}
})

// A low wrist strap keeps the board settled while walking. On a brace
// its foot digs in and the crest and boards lean out over the front rank.
F.redraw('shield_pavise',(p,s,m)=>{
 const {stamp:S,line:L,poly:P,box:B}=p
 const b=balance(s,m)
 const {side,press,follow,shock,guard,step,bob,nod}=b
 const x=q(-5+6*press+follow-2*m.wind+1.3*guard+step-3.4*shock)
 const y=-1+q(.74*bob+1.77*press+.6*follow+.85*guard)
 march(p,s,m,b,x,y,'quilt',5)
 P('d',[x-4,y-22],[x+7,y-23],[x+8,y-12],[x,y-11],[x-8,y-10])
 S(x-7,y-21,'...biiibbbbd/..biiibgbbbbd/.bbbiibgbbbbd/.dbbbibgbbdd/.ddbbbbgbdd/.KKKKKggKKK/.dNNNNjgNNN/.dbbbbgbbbbd/dbbiibgbbbbd/dbbibbgdbbbbd/bbbdbdgddbbbd/ddddddddd')
 const hx=x+q(.5*press-.77*guard-shock),hy=y+nod
 // Crest: a bound root, tapered streamers and a trailing tip.
 const tip=15+q(4*press+3*follow+3*s.walk+1.3*m.drive)
 for(let i=tip;i>=0;i--){
   const f=i/tip
   const rise=sin(PI*f)
   const drop=(4-3.7*press-4*s.walk+2*shock)*f
   const lift=sin(s.time*5.7-f*4)*f+step*1.75*f
   const u=hx-i+1,v=hy-32+q(drop+lift-6.45*rise)
   const h=q(4+1.8*rise-2*f)
   B(u,v,1,h,'d');B(u,v,1,h-1,'b')
   if(i<tip-1)B(u,v,1,1,i===6?'c':'i')
 }
 if(painted){
   S(hx-6,hy-33,'.....sssg/...sWws8gss/..wwwws8gss8/.swwws88gf88f/.wwwss88gffff/sssss888gyyygg/s88fffkkkkkkkkk/88ff88fkkwyyyk/ff88s88kkkkkk/f8s8ff8fkkkk/.8s88fffkkfk/.88fffddkfk/..fffdddkk/....ddddk')
 }else S(hx-6,hy-33,'.....sssg/...sWwsfgfs/..swwssfgffs/.swssssfgffsf/.ssssfffgffff/ssfffffsgsssfs/ssssdkkkkkkkkkk/fffdkkfgwyyyykk/fffdskkkkkkkk/dfdssfdfssfdd/.ddfsfdfsfdfd/.ddfffdfdfdf/..ddfffffff/....dddddd')
 if(m.hurt>.58)S(hx+2,hy-26,'kkkkkk/.gggg')
 const sx=max(hx+11,q(6+10*press+4.8*guard-1.5*m.wind-3.5*shock+1.15*step+2*follow+b.reach))
 const sy=min(-24,q(-26+bob+2*press-guard-(side<0?3:0)*press-1.2*m.hurt-b.raise))
 const slant=1-5*press-2.7*guard+1.7*step+2.1*shock+1.8*m.wind
 const elbow=x-2+q(3*press+2*guard),ey=y-14+q(follow-guard)
 forearm(p,x-5,y-20,elbow,ey,sx,sy+10,false)
 S(x-8,y-23,'...ssssf/..wwssffs/.wssffdddf/ssssfffffd/ffdddffddd/.ffsfffd/.dffddd/..dddd')
 for(let j=0;j<23;j++){
   const a=sx+q(slant*j/22),v=sy+j
   const f=Math.max(0,4-j*2),e=Math.max(0,2-j)
   B(a+f,v,15-f-e,1,'N');B(a+2+f,v,13-f-e,1,'g')
   if(j>0&&j<22)B(a+3+f,v,10-f-e,1,'b')
   if(j>1&&j<21)B(a+4+f,v,4-f,1,'i')
   if(j>2&&j<21)B(a+9,v,4,1,'d')
   if(j>3&&j<21)B(a+9,v,3,1,'b')
   if(j>2&&j<22)B(a+8,v,1,1,'g')
   if(j%7===3)B(a+2,v,1,1,'w')
   if(j===0)B(a+f,v,9,1,'y')
   if(painted){
     // Beaten rim and a broad reflected plane across the convex face.
     if(j<17)B(a+2+f,v,1,1,j<7?'y':'g')
     if(j>1&&j<20)B(a+4+f,v,1,1,j<8?'c':'i')
     if(j===1)B(a+f+2,v,8,1,'y')
     if(j===21)B(a+3,v,10,1,'j')
     if(j===22)B(a+1,v,13,1,'N')
     if(j===4||j===18)B(a+12,v,1,1,'y')
   }
 }
 const center=sx+q(slant*.5)+8
 S(center-4,sy+6,'....w/...wyw/..wygyw/.wygogyw/wygogogyw/.ygogogy/..ygggy/...ygy/....y')
 return {shield:{x:center,y:sy+11}}
})

// The shield roof rocks on the supporting hand. Its overhang and the
// front rim leave a slice of light where the bronze visor looks through.
F.redraw('hoplite_testudo',(p,s,m)=>{
 const {stamp:S,line:L,poly:P,box:B}=p
 const b=balance(s,m)
 const {side,press,follow,guard,shock,step,bob,nod}=b
 const x=q(-3+4*press-2*m.wind+step-3*shock+guard)
 const y=-1+q(bob*.76+1.33*press+.69*guard)
 const skirt=q(2*step-3*follow-3*press+1.4*shock-2*s.walk)
 P('n',[x-5,y-19],[x+4,y-17],[x+5,y-9],[x-11+skirt,y-6])
 P('r',[x-5,y-18],[x-1,y-15],[x-10+skirt,y-8])
 march(p,s,m,b,x,y,'bronze',6)
 S(x-7,y-19,'..gggyyggg/.gggjggjjjg/.jgjggjjjju/.jjjggjjjuu/.ujjjjjjuu/.MMMgggMMM/.nnrrrnrrn/.nrrrnnrrrn/nrrrnnnrrrn/nnn...nnn')
 const hx=x+q(.82*press-.66*guard-.8*shock),hy=y+q(.59*nod)
 const ox=x-16+q(2*press+step-1.3*shock)
 const roof=min(hy-32,y-33+q(1.4*guard+follow-.8*step-2*m.wind-1.5*m.hurt))
 const tilt=-4+6*press+2.7*follow+4*guard-2*m.wind+2.7*step-5*shock
 // Elbow bends in front of the cape as the overhead board closes.
 const arm=x-10+q(1.3*step-1.4*guard),ey=y-22+q(nod*.7)
 L(x-6,y-17,arm,ey,'M',4)
 L(arm,ey,ox+8,roof+3,'j',3)
 S(arm-1,ey-2,'.yyy/gggj/jjuj/uuuu')
 if(painted){
   S(hx-6,hy-29,'...yywyyg/..yywwygga/.yywwygggjj/.yyggggjgggj/gggyyyyyyyygg/ggjjkkkkkkkkj/jgjggkkwyykg/.jgggNkkkkkg/.jgggjNkkkkg/.jggjNkkkKg/..jjjNkkkg/...NjNkk')
 }else S(hx-6,hy-29,'...yyyygg/..ywgggggj/.yyggggggjj/.yggjjjjjggg/jggggyyyyyygg/jggjkkkkkkkkk/jggkwwggkkgy/.jgkkkMkkkg/.jggkkMkkkg/.jgggkMkkkg/..jjggMkk.j/...ujjMkk')
 if(m.hurt>.54)S(hx-2,hy-23,'kkkkkkkk/..ggkkg')
 // One stroke is high, the other slips out beneath the board.
 const end=q(20+9*m.strike-9*m.wind+2*follow+step-3*shock+1.5*m.drive)
 const eyTip=q(-17+bob*.5+3*step+5*m.wind+side*2*m.strike+4*follow+4*shock-guard)
 const base=q(-8+9*m.strike-9*m.wind+step-3*shock)
 const butt=q(y-11-2*step-4*m.wind-side*2*press-3*shock)
 L(base,butt,end,eyTip,'M',2);L(base,butt,end,eyTip,'j')
 S(end-1,eyTip-2,'...sw/..swww/swwwwwwww/fffffff/..ff')
 S(x-11,y-17,'..wwwy/.wygggg/yyggjjj/ggjjjjj/jjjjuu')
 const sx=max(hx+6,x+q(6+4*press+2.2*guard+1.6*step+1.6*follow+b.reach))
 const sy=min(-17,-18+q(.6*bob+1.2*press-guard-.66*m.wind-b.raise))
 forearm(p,x-7,y-15,x-2,y-12,sx,sy+6,true)
 S(x-9,y-17,'.GGG/.rrnn/rrnnn/jjjuu')
 S(sx,sy,'yyyyyyyyyyyyyg/ggrrrrrrrrrrjg/ggrooooooorngg/ggrrrgyggrrngg/ggnrgyyygrrngg/ggnrggggrrrngg/ggnrryggrrrngg/ggnrryggnrrngg/ggnrryggnrrngg/ggnrryggnrrngg/ggnrryggnrrngg/ggnrryggnrrngg/ggnrrrrrrrnngg/jjnnnnnnnnnngj/jggggggggggggg/.Jjjjjjjjjjjj')
 if(painted)S(sx,sy,'..wwyyyygggggg/.wyggggggj...j/gyo..........j/gyo/gyo/gyo/gg/gg/gg/gg/gg/gg/gj/jj/jjggggggggggjj/.NNjjjjjjjjjN')
 for(let i=0;i<31;i++){
   const v=roof+q(tilt*(i-15)/30),n=i<4?4-i:i>27?i-27:0
  B(ox+i,v+n,1,6-n,painted?'H':'M')
  if(i>0&&i<30)B(ox+i,v+4,1,1,'g')
  if(i>2&&i<29){B(ox+i,v+n,1,4-n,'r');B(ox+i,v+n,1,1,'y')}
  if(i>6&&i<26)B(ox+i,v+2,1,1,'n')
  if(i===6||i===22)B(ox+i,v,2,4,'g')
  if(painted&&i>3&&i<13)B(ox+i,v,1,1,i<10?'w':'y')
 }
 return {shield:{x:sx+7,y:sy+7}}
})

// Each of the snakes has a short articulated neck. They look up from
// the rim on a block, flare out on contact and recoil after the shove.
function snakes(p,s,m,b,u,v,hx){
 const {line:L,stamp:S}=p
 const flare=min(1,max(b.press,b.guard*.72,m.hurt*.84))
 for(const side of [-1,1]){
   const coil=sin(s.time*4.2+side*.94)+b.step
   const root=u+side*4,y=v-7
   const middle=root+side*(2+flare)
   const high=q(y-4-3*flare+coil)
   const ex=max(hx+10,q(middle+side*(1+3*flare+sin(s.time*3.5))-.8*b.shock))
   const ey=q(high+3.4*flare+.62*coil+1.4*b.follow)
   L(root-1,y-1,middle-1,high-1,'C',3)
   L(middle-1,high-1,ex-1,ey-1,'D',3)
   L(root-1,y-1,middle-1,high-1,'l')
   L(middle-1,high-1,ex-1,ey-1,'E')
   S(ex-2,ey-1,side<0?'.DDD/DDkDC/.DDC':'.DDD/CDkDD/.CDD')
   if(flare>.68)S(ex+side,ey+2,'r/r')
 }
}
F.redraw('shield_aegis',painted?aegis:(p,s,m)=>{
 const {stamp:S,poly:P,line:L,oval:O}=p
 const b=balance(s,m)
 const {side,press,follow,guard,shock,step,bob,nod}=b
 const x=q(-4+4*press-2*m.wind+step-3*shock+1.3*guard)
 const y=-1+q(bob*.65+press+1.05*follow)
 // Emerald mantle fans open on the downswing.
 const tip=q(-16-6*press-4*s.walk-3*follow+2*shock+2*step)
 const hem=q(-4-7*press-6*s.walk-4*follow+m.breath-4*m.hurt)
 P('e',[x-4,y-25],[x+3,y-15],[x-6,-6],[tip,hem],[x-11,y-13])
 P('t',[x-4,y-24],[x-3,y-16],[tip+1,hem-1])
 P('C',[x-5,y-23],[x-2,y-16],[x-11+q(.3*step),y-10])
 march(p,s,m,b,x,y,'bronze',5)
 S(x-6,y-22,'...yggggy/.ggggggggg/gyyyyyggggg/ggggjjjjggg/jjjgggggjjg/.jgwwygjjg/.jjjggjjjj/.MMMMMMMMM/.geetttteeg/geetttteeeeg/yeetteeeegg/gggggggggggg')
 const hx=x+q(.7*press-.66*guard-shock),hy=y+nod
 S(hx-7,hy-35,'.........y/...y....yg/y..yg..yyg/yg.yg.yyggg/yygygyyyggg/gyyyyygygggg/.gggggggggggj/.gjjjkkkKKKKK/.jggKcWWkKccK/.jggKKKKKKKK/.jjggkKKKKKg/..jjggkkkkkg/...jjggkkkg/....jjgggg')
 if(s.hit>.55)S(hx-2,hy-27,'KKKKKKKK/gggg.KK')
 const u=max(hx+16,q(12+7*press+3.5*guard-1.5*m.wind-3.5*shock+step+1.5*follow))
 const v=min(-12,q(-14+(side>0?-1:-4)*press+2*follow-1.8*guard+step-2*m.wind+shock))
 L(x+2,y-18,u-4,v-1,'M',5);L(x+2,y-19,u-3,v-1,'g',3)
 forearm(p,x-6,y-17,x-4+q(4*press),y-13+q(guard),u-6,v,true)
 S(x-10,y-22,'...gwwwg/..gyygggg/.gyggggjjj/ggggjgjjuu/juuujjugg/.ggggggg')
 O(u,v,9+q(press),10,'N');O(u,v-1,9,9,'g');O(u,v-1,8,8,'T');O(u+1,v-2,7,7,'C')
 S(u-7,v-7,'..lDDDDDDDD/.DEEDkkDDEEd/.DkDEkkEDkkD/.DDkkEEkkDDC/.TkWWkDkWWkT/.UTkkkDkkkTU/..UTUDDDUTU/..CTTkkkTTC/...UDwwwwU/..UUwTTTTwU/...TwUUTwT/....TTTTT')
 S(u-5,v-13,'....yg/..ggggj/.ggjggjj/ggj.jggjj/ggjgg.jgj/..gggggg')
 snakes(p,s,m,b,u,v,hx)
 if(press>.4){
   S(u-4,v,'..kkkk/kkggggkk/kwwwwwwk/TkkkkkkT/.TTkkTT')
   S(u-5,v-4,'yww.....yww')
 }else if(m.hurt>.3)S(u-4,v-4,'kkk...kkk')
 return {shield:{x:u,y:v-1}}
})

})(window.FO.fine)
