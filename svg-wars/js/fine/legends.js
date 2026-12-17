// High-detail monsters and the pot goblin. The three rigs come from the
// original desktop study and draw directly into native-size cached frames.
(function(FO){
'use strict';
const f=FO.fine;if(!f)return;
const craft=FO.flags.craft;
const painted=craft&&FO.flags.redraw&&FO.flags.painted;
// Cinder drake. The two wings fold at the wrist and trail the upstroke.
// A single indexed pixel grid keeps scale and joints consistent at every zoom.
function midDragon(c,x,y,h,s){
  const {round,ceil,abs,sin,cos,min,max,sqrt,PI}=Math
  const W=173,H=128,grid=midDragon.grid||(midDragon.grid=new Uint8Array(W*H)),colors={k:'#170f20',q:'#28172c',m:'#422039',p:'#67253f',b:'#8a2535',r:'#b02d30',a:'#de4024',f:'#ff6726',s:'#ff993c',u:'#ba5930',d:'#7b372f',g:'#f9bc54',G:'#ffe497',Y:'#fff451',w:'#fffadc'}
  grid.fill(0)
  const id=s.def.id, family=s.def.tree?.branch, tier=s.def.tree?.tier||0;
  // Ice has a jagged glass sail, storm has swept pinions, gold has a
  // scalloped crest. Leave the fire dragon from The Thaw intact.
  const ice=family==='B',storm=family==='C',gold=family==='D';
  const tones=ice?['2d3052','334e7c','406793','4687ba','61b3d2','9ee2fb','ecffff','bffbff','5d86b3','263155','c5fbff','ffffff','a3faff']
    :storm?['291d4e','493074','58328a','7050ae','8864cf','af8feb','cbcaff','87faff','504a86','2c2051','47c8fc','73f9ff','9affff']
    :gold?['3c182c','692132','954026','a65120','cf7427','eb9a2b','ffc847','fff09e','a45c28','692f23','ffde52','fffba9','fffc8b']
    :id==='drg_comet'?['351127','711321','971629','c4271d','dc3c1d','fb5e18','ff9a1d','ffdb3d','d3371d','6e2532','ffdc32','fff4b3','ffffff']:null;
  if(tones)for(const [i,v] of tones.entries())colors['qmpbrafsudgGY'[i]]='#'+v;
  const late=craft&&FO.flags.redraw&&tier===3
  const comet=late&&id==='drg_comet',blizzard=late&&ice,thunder=late&&storm,gilder=late&&gold
  if(late)Object.assign(colors,{V:'#91f584',R:'#f6344a',W:'#fef9dc'})
  const keys=Object.keys(colors),K=Object.fromEntries(keys.map((v,i)=>[v,i+1]))
  function paint(x,y,n,i){
    const start=(round(y)+26)*W+round(x)+90
    grid.fill(i,start,start+n)
  }
  function stamp(x,y,art){
    let dx=0
    for(let i=0;i<art.length;i++){
      const a=art[i]
      if(a==='/'){y++;dx=0;continue}
      if(K[a])paint(x+dx,y,1,K[a])
      dx++
    }
  }
  function oval(x,y,a,b,col){
    a=round(a);b=round(b)
    for(let j=-b;j<=b;j++){
      const r=round(a*sqrt(1-(j/(b+.3))**2))
      paint(x-r,y+j,2*r+1,K[col])
    }
  }
  function stroke(A,B,r,col,last=r){
    const dx=B[0]-A[0],dy=B[1]-A[1],n=max(1,ceil(max(abs(dx),abs(dy))))
    for(let j=0;j<=n;j++){
      const u=j/n,k=round(r+(last-r)*u)
      oval(A[0]+u*dx,A[1]+u*dy,k,k,col)
    }
  }
  function poly(col,...v){
    let y0=100,y1=-24
    for(const p of v){y0=min(p[1],y0);y1=max(p[1],y1)}
    for(let j=ceil(y0);j<y1;j++){
      const xs=[]
      for(let i=0;i<v.length;i++){
        const A=v[i],B=v[(i+1)%v.length]
        if((A[1]>j)!==(B[1]>j))xs.push(round(A[0]+(B[0]-A[0])*(j-A[1])/(B[1]-A[1])))
      }
      xs.sort((a,b)=>a-b)
      for(let i=1;i<xs.length;i+=2)paint(xs[i-1],j,xs[i]-xs[i-1]+1,K[col])
    }
  }
  const mix=(a,b,f)=>a+(b-a)*f,lerp=(A,B,f)=>[mix(A[0],B[0],f),mix(A[1],B[1],f)],plus=(p,a,b)=>[p[0]+a,p[1]+b]
  const t=s.time,br=s.breath||0,hit=s.hit||0,run=s.walk||0,flap=t*(comet?7.1:blizzard?3.7:thunder?4.1:gilder?2.7:tier===1?8:tier===3?5.4:6.5)+.21*sin(t*6.5)
  const ground=gilder||!s.def.flying&&s.tick!==-1,phase=s.stride||0
  const ease=u=>(u=min(1,max(0,u)),u*u*(3-2*u))
  const a=s.swing||0,settle=s.recoil||0,flinch=s.backhit?hit:-hit
  const charge=(1-br)*ease(a/.26)*(1-ease((a-.28)/.16))
  const lunge=ease((a-.29)/.16)*(1-ease((a-.5)/.28))*(1-br)
  const catchUp=ease((a-.48)/.18)*(1-ease((a-.67)/.33))
  let X=4*flinch+run*2+3*lunge-3*charge+settle
  let Y=(ground?56+1.5*cos(phase*2)*run:45+cos(flap-.65)*3.2)+sin(t*2)*1.2-2*hit-br+2*settle-3*charge+2*lunge
  // Late forms keep the family jaw and colour ramps. The flight path,
  // load-bearing joints and wing anatomy are different for each branch.
  const fire=max(lunge,br),wake=sin(flap-.73)
  if(comet){
    X+=5*fire-3*charge-2*catchUp
    Y+=-5*charge+10*lunge-6*catchUp-3*wake
  }else if(blizzard){
    X+=2*charge-3*fire
    Y+=3*wake-4*charge-4*fire-2*hit
  }else if(thunder){
    X+=-4*charge+4*fire
    Y+=3*cos(flap*.65)-4*charge+4*fire
  }else if(gilder){
    X+=-5+2*run+4*fire
    Y+=1+3*lunge-4*charge+4*hit
  }
  function crystal(A,B,r,lit=true){
    const dx=B[0]-A[0],dy=B[1]-A[1],n=max(1,sqrt(dx*dx+dy*dy))
    const L=plus(A,-dy*r/n,dx*r/n),R=plus(A,dy*r/n,-dx*r/n),M=lerp(A,B,.18)
    poly(lit?'r':'p',L,B,R,A)
    poly(lit?'g':'a',L,B,M,A)
    stroke(L,B,0,lit?'w':'f');stroke(R,B,0,'m')
    stroke(A,M,1,'u',0)
  }
  function snowWing(far){
    const beat=flap+(far?.45:0)
    const rise=mix(cos(beat),1,charge),trail=sin(beat-.45)
    const sweep=5*fire+3*hit,root=[X+(far?5:-2),Y-8]
    const elbow=plus(root,-11-3*trail,-13-4*rise+sweep*.4)
    const wrist=plus(root,far?13:-17,-28-10*rise+sweep)
    wrist[1]=max(-8,wrist[1])
    const tip=plus(wrist,-35-5*rise-6*fire,5+6*trail+6*fire)
    tip[0]=max(-73,tip[0])
    // Fans of overlapping tapered primaries. Each catches up to the
    // wrist at a different point of the downstroke.
    for(let i=6;i>=0;i--){
      const f=i/6,lag=sin(beat-.4-i*.19)
      const A=lerp(tip,wrist,f)
      const rootFeather=plus(A,0,-1-5*sin(PI*f))
      const E=plus(A,-11+14*f+(i%2)*3,9+19*f+9*lag+7*fire-4*charge+[1,6,-4,3,0,5,-3][i])
      const B=plus(E,6,-7-2*lag)
      const M=plus(E,-4,-10-5*f)
      poly(far?'m':'p',rootFeather,plus(A,8,-2),B,E,M)
      poly(far?'p':'r',rootFeather,plus(A,6,0),B,plus(E,1,-3),M)
      poly(far?'b':'f',rootFeather,plus(A,4,0),B,lerp(rootFeather,M,.72))
      stroke(M,E,0,far?'b':'a')
      stroke(plus(A,1,1),B,1,far?'p':'a',0)
      if(i%2)crystal(plus(E,1,-5),plus(E,-2,i===3?9:6),3,!far)
      else if(!far)stamp(E[0]-2,E[1]-5,'gggg/.GG/..G/..w')
      if(!far)crystal(rootFeather,plus(rootFeather,-8,-5-(i%3)*2),3)
    }
    stroke(root,elbow,4,far?'m':'p',5)
    stroke(elbow,wrist,4,far?'p':'b',3)
    stroke(plus(elbow,0,-2),wrist,2,far?'r':'f',1)
    stroke(tip,wrist,2,far?'p':'r',3)
    stroke(tip,plus(wrist,0,-2),0,far?'b':'G',2)
    if(!far)stamp(wrist[0]-5,wrist[1]-5,'.....W/...WGW/.WWGGff/GGffffaaa/.Gffaaarr/..ffarrb')
  }
  function coalWing(far){
    const beat=flap+(far?.39:0)
    const rise=mix(cos(beat),1,charge),trail=sin(beat)
    const root=[X+(far?6:-2),Y-7],fold=fire*.86+hit*.28
    const elbow=plus(root,-10,-9-7*rise+6*fold)
    const wrist=plus(root,far?7:-12,-22-10*rise-5*charge+9*fold)
    wrist[1]=max(-9,wrist[1])
    const edge=plus(wrist,-27-3*trail,-2-6*fire+6*trail)
    edge[1]=max(-12,edge[1])
    const farTip=plus(edge,-17-3*rise,-2+6*trail+4*fold)
    farTip[1]=max(-16,farTip[1])
    const tips=[farTip,plus(edge,-9,10+7*trail+2*rise),plus(edge,0,18+5*trail+4*rise),plus(edge,12,25+6*trail+4*rise),plus(root,-11,4)]
    poly(far?'q':'m',wrist,edge,farTip,tips[1],elbow,root)
    poly(far?'p':'b',wrist,edge,lerp(farTip,wrist,.36),elbow)
    for(let i=0;i<4;i++){
      const A=tips[i],B=tips[i+1],C=lerp(lerp(A,B,.55),wrist,.32)
      poly(far?'q':'m',wrist,A,C,B)
      poly(far?'m':'p',wrist,lerp(A,wrist,.24),C,lerp(B,wrist,.24))
      poly(far?'p':'b',wrist,lerp(A,wrist,.43),lerp(C,wrist,.15))
      stroke(wrist,A,2,'q',0)
      if(!far){
        const kink=plus(lerp(wrist,A,.46),-1,3)
        stroke(wrist,kink,1,'f',0);stroke(kink,lerp(wrist,A,.83),0,'s')
        const ember=plus(A,-5-2*cos(t*11+i),-2+3*sin(t*14+i))
        stroke(lerp(A,wrist,.15),ember,2,'r',0)
        stroke(A,ember,1,'g',0)
      }
    }
    stroke(root,elbow,4,'q',5);stroke(elbow,wrist,4,'p',3)
    stroke(elbow,wrist,2,far?'p':'r',1)
    stroke(wrist,edge,2,'q',2);stroke(edge,farTip,2,'q',0)
    stroke(plus(wrist,0,-2),plus(edge,0,-2),1,'r',0)
    for(let i=0;i<3;i++){
      const H=lerp(wrist,edge,.1+i*.31)
      const K=plus(H,-10-i,-5-i)
      stroke(H,K,3,'q',0);stroke(plus(H,0,-2),K,1,far?'p':'a',0)
    }
  }
  function mantle(){
    const shoulder=[X+8,Y-12],hinge=[X-10-3*charge,Y-22+3*hit-3*lunge]
    const hem=[X-34-4*fire,Y-2+2*sin(flap)]
    poly('q',shoulder,hinge,hem,plus(hem,15,5),plus(shoulder,0,5))
    for(let i=0;i<6;i++){
      const A=lerp(shoulder,hinge,i/5),B=plus(hem,27-i*5,[2,0,3,3,1,-3][i]+2*sin(flap+i))
      stroke(A,B,5,'d',3);stroke(plus(A,0,-1),plus(B,0,-1),3,'r',2)
      for(let j=0;j<3;j++){
        const [tx,ty]=lerp(A,B,1-j*.31)
        stamp(tx-4,ty-4,j===0?'...G/.Ggggg/Gggggga/gfffffa/uaaaauu/.duuud':j===1?'..ffss/.ffssss/fsssfffa/.ffaaauu/..auuud':'..ffaa/.ffffaa/ffffaar/ffaaarr/aaarrr')
      }
    }
    stroke(hinge,shoulder,3,'p',4);stroke(plus(hinge,0,-2),plus(shoulder,0,-2),2,'g',1)
  }
  function wing(far){
    if(thunder)return
    if(gilder){if(!far)mantle();return}
    if(comet)return coalWing(far)
    if(blizzard)return snowWing(far)
    // Grounded drakes fold the wrist back against the spine. Flying forms
    // flare before a cast and sweep down as the neck extends.
    const a=flap+(far?.22:0),flare=max(charge,hit*.86),tuck=max(lunge,settle*.7)
    const spread=ground?max(flare,tuck*.35,br*.37):1
    const lift=mix(mix(ground?.36+.13*sin(t*3):cos(a),1,flare),-.25,tuck)
    const drag=mix(.11*sin(t*3.3),sin(a),spread)*(1-.74*flare)
    const root=[X+(far?7:3),Y-5],elbow=plus(root,-12+lift*3,-6-lift*10)
    const young=craft&&tier===1
    const wrist=plus(root,(far?10:-9)+5*lift-3*drag,-19-14*lift+7*drag+(young?6:0))
    const A=wrist,B=elbow,C=root,down=(1-lift)*.5
    const tips=[[ -54,4,-40,38],[-43,18,-27,50],[-33,25,-11,53],[-18,32,-1,48],[-5,35,8,28]]
    const points=tips.map(([a,b,c,d],i)=>plus(A,mix(a,c,down)+(far?3:0)+drag*(i+1),mix(b,d*.9,down)-drag*(8-i*1.5)))
    if(storm)points.forEach((p,j)=>{p[0]-=6+j*1.35;p[1]-=(j%2)*8});
    if(ice)points.forEach((p,j)=>{p[1]+=j%2?6:-3});
    if(ground)points.forEach((p,j)=>{
      p[0]=mix(A[0]-39+j*9,p[0],spread)
      p[1]=mix(Y-4+j*3+2*sin(t*3.3-j*.3),p[1],spread)
    })
    if(young)points.forEach((p,i)=>{
      p[0]=mix(A[0],p[0],.69)
      p[1]=mix(A[1],p[1],.74)+i
    })
    points.push(plus(root,-16,4))
    const lip=plus(A,(young?-17:-27)+down*7,-2+down*8-drag*5)
    poly(far?'p':'a',A,lip,points[0])
    for(let i=0;i<points.length-1;i++){
      const D=points[i],E=points[i+1],fold=lerp(lerp(D,E,.5),A,i===4?.19:.17)
      const P=lerp(lerp(D,E,.19),A,.1),Q=lerp(lerp(D,E,.82),A,.11)
      poly(far?'m':'b',A,D,P,fold,Q,E)
      poly(far?'p':i<2?'a':'r',A,lerp(D,A,.24),lerp(fold,A,.04),lerp(E,A,.27))
      poly(far?'b':i<2?'f':'a',A,lerp(D,A,.36),lerp(fold,A,.2))
      if(!far&&i!==4){
        const [gx,gy]=lerp(A,fold,.66)
        if(i<3)stamp(gx-1,gy-1,'..s/.ss/fa')
        stroke(lerp(A,D,.52),lerp(A,D,.88),1,'m',0)
        stroke(lerp(A,D,.28),lerp(A,D,.69),0,'r')
      }
    }
    poly(far?'m':'p',A,points[4],points[5],C)
    for(const P of points.slice(0,-1)){
      if(ice&&!far){
        const tooth=plus(P,-3,5);
        poly('m',P,plus(P,4,-5),tooth);
        stroke(P,tooth,1,'G',0)
      }
      if(storm&&!far)stroke(lerp(A,P,.6),P,1,'g',0)
      stroke(A,P,1,far?'q':'p',0)
      stroke(A,lerp(A,P,.5),0,far?'p':'s')
    }
    stroke(points[0],lip,0,'q',1)
    stroke(lip,A,1,far?'m':'q',2)
    stroke(plus(lip,0,-1),plus(A,0,-2),0,far?'r':'f')
    stroke(C,B,3,'q',2);stroke(B,A,2,'q')
    stroke(plus(C,0,-1),plus(B,0,-1),2,far?'m':'r',1)
    stroke(plus(B,0,-2),plus(A,0,-1),1,far?'p':'a')
    stroke(plus(B,0,-2),plus(A,0,-2),0,far?'b':'s')
    oval(...A,3,3,far?'p':'r')
    stamp(A[0]-3,A[1]-8,far?'.....g/....gu/...gu/..gud/.uud/.ud/bbd': '......G/.....Gg/....Ggu/...Ggsu/..Ggud/..guud/.guud/.aauf/bbfaa')
    // The leading edge supplies a distinct profile even with the wing folded.
    if(craft&&!far&&!young&&id!=='dragon'){
      for(let i=0;i<(tier===3?4:2);i++){
        const base=lerp(A,lip,.2+i*.23)
        const tip=plus(base,-4-i*2,(tier===3?-11:-8)+i-lift*2)
        if(ice){
          poly('q',plus(base,4,1),tip,plus(base,-4,-3),plus(base,-4,0))
          poly('a',plus(base,3,0),tip,plus(base,-3,-2),plus(base,-3,0))
          stroke(tip,base,0,'w')
          stroke(plus(base,1,-1),lerp(tip,base,.28),1,'g',0)
        }else if(storm){
          const bend=plus(base,-7,-3)
          poly('q',base,bend,plus(tip,-6,0),plus(base,-1,-5),plus(base,2,0))
          stroke(plus(base,0,-2),plus(tip,-6,0),1,'g',0)
          stamp(base[0]-3,base[1]-3,'..G/.Gw/Gg')
        }else if(gold){
          stamp(base[0]-5,base[1]-7,'...G/..GGg/.GGYgg/GYggggu/ggaauuu/guuuudd/udddddd')
        }else{
          const blaze=plus(tip,-3,3*sin(t*10+i))
          stroke(base,blaze,3,'r',0)
          stroke(base,lerp(base,blaze,.77),2,'f',0)
          stroke(base,lerp(base,blaze,.48),1,'G',0)
        }
      }
    }
  }
  wing(true)
  // Receding limbs
  function leg(px,py,front,far){
    const delay=painted?(far?.58:0)+(front?0:.48):0
    const k=sin(flap-.9-delay)*2,ank=sin(flap-1.4-delay)*2
    const p=[px,py],knee=plus(p,front?-3:5,8+k),heel=plus(knee,front?8+br*4:-11-run*3,6+ank)
    if(ground){
      const u=phase+(front?0:PI)+(far?PI:0),swing=run*sin(u),lift=run*max(0,cos(u))
      knee[0]+=(front?-1:1)*3+5*swing+3*lift
      knee[1]=py+8-4*lift+(front?1:-1)*charge*2
      heel[0]=(front?18:-19)+(far?-4:3)+9*swing+(front?6*lunge:-3*br)
      heel[1]=76-7*lift-(front&&!far?6*charge:0)
      if(painted){
        heel[0]-=3*lift
        heel[1]-=far?2:0
        knee[0]+=2*catchUp+(front?2:-2)*settle
      }
    }else{
      const pull=charge+hit*.7+run*.6
      knee[1]-=3*pull;heel[1]-=7*pull-3*settle
      heel[0]+=front?7*lunge-4*charge:-4*br
      if(painted){
        // Feet drift after the downstroke, then curl under the belly.
        const trail=sin(flap-1.9-delay)
        heel[0]+=2*trail-3*catchUp-2*run+(far?-2:1)
        heel[1]+=trail-2*far
        knee[0]+=sin(flap-.98-delay)
      }
    }
    stroke(p,knee,front?3:5,far?'q':'m',3)
    stroke(knee,heel,2,'q',1)
    if(!far){
      stroke(plus(p,0,-1),plus(knee,0,-1),front?2:4,'b',2)
      stroke(plus(knee,0,-1),plus(heel,0,-1),1,'m')
      if(front)stamp(px-4,py-4,'...ffs/..sfaar/.faarrrr/aaarrbbr/rrbbrrr/bbbrab/bmmb')
      else stamp(px-4,py-5,'...fffa/..sffaaar/.ffaaarrrb/aaarrbbrrr/arrbbraaabr/rrbbbrrrbbr/bbbbrrmbbb/bmmmbbppb/.qmmmmpb')
    }
    stamp(heel[0]-3,heel[1]-1,far?'mmpm/qmmmp/qkqumu/.q.duu/..d..u':'pmbbb/.mrabbp/.qmmmbbm/.qgqgqgg/..G.g..G/...G.g')
  }
  // A wingless storm serpent. The lower loop reaches forward first,
  // followed by the spine and finally the lightning-shaped tip.
  function coils(){
    const wave=sin(flap-.9),lash=sin(flap-2.1)
    const control=[[X-65,Y+8+11*lash],[X-51,Y+1+10*wave],[X-44,Y-15+9*wave],
      [X-33,Y-17+8*wave],[X-25,Y+4+7*wave],[X-19,Y+16+3*charge-8*fire],
      [X-6,Y+18-7*fire],[X+5,Y+10-3*fire],[X+10,Y-1]]
    const curve=[]
    for(let j=0;j<control.length-1;j++){
      const A=control[max(0,j-1)],B=control[j],C=control[j+1],D=control[min(j+2,8)]
      for(let i=0;i<6;i++){
        const f=i/6,s=f*f,u=s*f
        curve.push([0,1].map(k=>B[k]+.5*(C[k]-A[k])*f+.5*(2*A[k]-5*B[k]+4*C[k]-D[k])*s+.5*(3*(B[k]-C[k])+D[k]-A[k])*u))
      }
    }
    const [tx,ty]=curve[0]
    stamp(tx-9,ty-10,'Gg/ggggg/.gggggg/..gffggg/....fgGGg/...gGGgg/..gGggg/.gggggggggg/..aaagGGggg/.....aagggg/.......aba')
    // Tucked rear talons, then the long ridged coil.
    leg(...curve[18],false,true);leg(...curve[43],true,true)
    for(let j=0;j<curve.length;j++){
      const v=curve[j],radius=min(8,2+j*.22)
      oval(...v,radius+1,radius+1,'q')
      oval(v[0],v[1]-1,radius,radius,'p')
      oval(v[0],v[1]-3,radius-1,radius-2,'b')

      if(j<40&&j%4===1){
        stamp(v[0]-6,v[1]-radius-4,'...gg/..gGGg/.ggfffs/gfffrra/..arrbb/.rbbp')
        stamp(v[0]-3,v[1]-3,'.a/.fa/fa/pb')
      }
    }
    // Continuous belly highlights follow the curve after the overlapping
    // segments have been drawn, then scattered scales break the edge.
    for(let i=4;i<curve.length;i++){
      const A=curve[i-1],B=curve[i],r=min(8,2+i*.22)
      stroke(plus(A,0,r*.66),plus(B,0,r*.66),1,'r')
      stroke(plus(A,0,r*.8),plus(B,0,r*.8),0,'f')
      if(i%4===0){
        stamp(B[0],B[1]+r*.6,'..gfg/.ggfu/.ffu')
        stamp(B[0]-3,B[1]-3,'.f/afr/abr')
      }
    }
    for(const i of [16,42]){
      const root=curve[i],elbow=plus(root,i===16?-6:3,7+2*wave),claw=plus(elbow,7+4*fire,6+3*wave)
      stroke(root,elbow,4,'p',3);stroke(elbow,claw,3,'m',2)
      stroke(plus(root,0,-2),elbow,2,'r',1)
      stamp(claw[0]-2,claw[1]-2,'..aaa/baraaar/prrrbbbg/.rrbg.gG/.bgG..g/..G')
    }
    oval(X+8,Y,10,9,'p')
  }
  if(thunder)coils()
  else{
    leg(X-5,Y+3,false,true);leg(X+12,Y,true,true)
    // Tail whip with a glowing arrowhead. Each segment follows the preceding one.
    const tail=[]
    for(let j=0;j<=40;j++){
      const u=j/40
      const whip=9*charge-8*lunge+6*catchUp+7*hit-4*settle
      if(comet){
        tail.push([X-10-49*u,Y+4-7*u+10*sin(u*PI)+4*u*sin(flap-6*u)-12*fire*u+whip*u*u*.5])
        continue
      }
      if(blizzard){
        tail.push([X-10-48*u+15*u**3,Y+4+15*sin(PI*u*.86)+9*u*cos(flap-3*u)-5*fire*u])
        continue
      }
      if(gilder){
        tail.push([X-9-55*u+12*u**4,Y+4+9*sin(3*u)-8*u**2+4*u*sin(flap-5*u)])
        continue
      }
      tail.push([X-10-60*u+14*u**4+3*abs(flinch)*u,Y+2+14*sin(u*PI*1.25)+10*u*sin(t*3.6-6*u)-4*run*u+whip*u*u])
    }
    for(let layer=0;layer<4;layer++)for(let i=40;i>0;i--){
      const P=tail[i],Q=tail[i-1],r=1+8*(1-i/40)**2
      if(layer===0)stroke(P,Q,r,'q');if(layer===1)stroke(plus(P,0,-1),plus(Q,0,-1),r*.73,'b')
      if(layer===2)stroke(plus(P,0,-r),plus(Q,0,-r),r*.21,'a')
      if(layer===3&&i%5===0){
        if(i<24)stamp(P[0]-1,P[1]-1,'..f/.sa/am/q')
        const A=plus(P,0,-r)
        poly('q',plus(A,1,1),plus(A,-3,-r*.55-3),plus(A,5,-1))
        stroke(plus(A,3,-1),plus(A,-2,-r*.55-2),0,'s')
      }
    }
    const [tx,ty]=tail[40]
    stamp(tx-5,ty-9,'....g/....ff/...sff/...Ysf/..fYsar/..fGsfr/.asYfab/.fsfrrbr/afrqrbbbr/br.qb..ba/r..q....r')
    if(comet){
      for(let i=0;i<5;i++){
        const root=tail[40-i*3]
        const tip=[max(-86,root[0]-12-3*sin(t*14+i)),root[1]-4+4*sin(t*11+i)-5*fire]
        stroke(root,tip,4,'b',0);stroke(root,lerp(root,tip,.84),3,'f',0)
        stroke(root,lerp(root,tip,.58),2,'G',0)
      }
    }else if(gilder){
      // A low, three-deep mound tucked into the elbow of the tail.
      for(let j=2;j>=0;j--){
        for(let i=0;i<7-2*j;i++){
          const px=-55+7*i+6*j+2*sin(i*11+j)
          stamp(px,76-j*4,'..GGGG/.Ggssgg/Gsssssgg/gggggggg/uuuuuuu')
        }
      }
    }else if(blizzard){
      for(let j=18;j<40;j+=5)crystal(tail[j],plus(tail[j],-8,8*sin(j*.2)-6),3)
    }else if(tier===3){
      for(let i=0;i<4;i++)stamp(tx-3-i*3,ty-14+sin(t*9+i*3)*5+i*4,storm?'Gg/.G/.gG':ice?'.G/GwG/.G':gold?'ggg/gsg/ggg':'...f/.ff/fssg/.fga/..a')
    }
    oval(X,Y,20,12,'q');oval(X-2,Y-2,19,10,'b')
    oval(X-3,Y-5,16,6,'r')
    stamp(X-8,Y+3,'......ppppqrraaaaabb/....mppbbraassffaff/.mmmppaagsssuuaabb/ppppaafggguuubbmm/..pbbgsuuuuubbmq/...ppbbddbbmmq')
    leg(X-13,Y+1,false,false)
  }
  // Curled neck stretches forward during exhalation
  let hx=X+20+12*br+(gold?13:8)*lunge+5*flinch-6*charge-3*catchUp
  let hy=Y-24+br*(ground?9:13)+lunge*(storm?2:s.alt?5:11)+sin(t*3.7)-6*charge-3*hit+5*settle+2*catchUp
  if(comet){
    hx=min(55,hx+7+3*fire)
    hy+=7+4*lunge-4*charge
  }else if(thunder){
    hx=min(55,hx+5+7*fire)
    hy=max(7,hy-3-6*charge+3*fire)
  }else if(blizzard){
    hx+=4*fire-2*charge
    hy+=2+4*charge+5*fire
  }else if(gilder){
    hx=min(55,hx+5+2*fire)
    hy=min(52,hy+5+3*charge)
  }
  const arc=[]
  for(let j=0;j<=25;j++){
    const u=j/25
    arc.push([mix(X+9,hx+6,u)+3*sin(2*PI*u),mix(Y,hy+5,u)-4*sin(PI*u)])
  }
  for(let j=0;j<25;j++){
    const A=arc[j],n=10-j*.15
    oval(...A,n,n,'q')
    oval(A[0]+1,A[1],n-1,n-1,'b')
    oval(A[0]+3,A[1]+1,n-3,n-2,'u')
    if(j%4===0)stamp(A[0]+3,A[1]+3,'..ggg/.sgsu/uuub')
  }
  for(let j=3;j<23;j+=5){
    const A=arc[j]
    stamp(A[0]-13,A[1]-6,'s/faaff/.rrraa/..pprrf/...mpbaa/....mmbbr/......qmm/.......qq')
    stamp(A[0]-6,A[1]-1,'...fa/.bfab/apaab/mbbm/.qm')
  }
  for(let j=4;j<=21;j+=4){
    const [xx,yy]=arc[j]
    stamp(xx+2,yy,'.gss/.fgsu/gggud/uddd')
    stamp(xx-4,yy-2,'..a/.sf/fa/mb')
    if(!gold&&max(charge,br,lunge)>.25&&(br||lunge||j<charge*25))
      stamp(xx+3,yy+1,storm?'..w/.Gw/Yw':ice?'.ww/YG/ww':'.GYY/GYs')
  }
  if(!thunder)leg(X+10,Y+1,true,false)
  wing(false)
  if(blizzard||thunder){
    // The snow ruff hangs in long white locks. The storm mane curls
    // into banks of small clouds and sparks when the neck unfurls.
    for(let j=7;j<25;j+=4){
      const [ax,ay]=arc[j],lift=3*sin(flap+.35*j)
      if(blizzard){
        const A=[ax-6,ay-2],B=plus(A,-9-4*fire,7+lift)
        stroke(A,B,4,'a',0)
        stroke(plus(A,-2,-2),B,2,'G',0)
        stroke(plus(A,-4,-2),B,1,'w',0)
        stroke(plus(A,-6,3),B,0,'r')
        stamp(ax-13,ay+1,'..g/..fg/.agg/ff/..G')
        stamp(ax+4,ay,'..G/..GGG/.ggGG/..ggg/..af/..f')
      }else{
        const x=ax-13-3*charge,y=ay-4+lift
        oval(x,y,7,5,'p');oval(x-2,y-2,5,4,'r')
        stamp(x-7,y-7,'....fff/...fsssaf/..fsffaaa/.fsfaaarr/ffarraar/.aarrrr/..rrbb')
      }
    }
  }
  // Crown, long swept horns and moving lower jaw
  function horn(px,py){
    stamp(px,py,'G/gG/ugGG/.uugGGG/..duugggGGG/...dduggggggGG/.....dduuuuggGG/.......ddduuugg/.........ddduuu/...........dddu')
  }
  if(craft&&tier===1){
    stamp(hx-8,hy-10,'Gg.....G/.Ggs...Gg/..Ggss.sga/...gffsafra/....fabbrbb')
  }else if(late){
    for(let i=0;i<3;i++){
      const A=[hx-4+i*4,hy-2],B=plus(A,-12+i*4,-13-(i%2)*4)
      if(blizzard)crystal(A,B,4)
      if(comet){
        const B=plus(A,-20+i,-3-3*i+3*fire)
        stroke(A,B,4,'q',0)
        stroke(plus(A,-1,-3),B,1,'r',0)
      }
      if(thunder&&i<2){
        const base=plus(A,-1+4*i,-5)
        const end=plus(base,-14+7*i,-8-3*i)
        stroke(A,base,3,'u',2);stroke(base,end,2,'g',1)
        stroke(plus(A,0,-1),base,2,'g',1)
        stroke(plus(base,0,-1),end,1,'w',0)
        stroke(lerp(base,end,.6),plus(end,4,-7),1,'g',0)
        stroke(plus(end,2,2),plus(end,-5,0),1,'g',0)
      }
      if(gilder){
        stroke(A,plus(B,1,5),3,'d',0);stroke(plus(A,0,-1),plus(B,2,4),2,'g',0)
      }
    }
  }else if(tier===3||gold||storm){
    const spines=2+tier;
    for(let i=0;i<spines;i++){
      const A=[hx+i*3-7,hy+2],B=plus(A,-11+i*3,-10-i*2);
      stroke(A,B,3,'q',0);
      stroke(plus(A,0,-1),B,2,gold?'s':ice?'G':'a',0);
      if(tier===3)stamp(B[0]-1,B[1]-3,storm?'G/.Gg/GG/.G':'.G/GsG/.s')
    }
  }
  if(!late)horn(hx-6,hy-10)
  stamp(hx-7,hy-5,'f...........aa/af......ffaarrra/..aaaafaaaaarrrfr/.bbrraaarrrbbrrraa/...bbabrrbbqqbbraa/....pbbrbqqkkmmbrr/...bbbrbbmmmkYkYkbaf/..brrrbmmmqmgGYGmbrraf...ff/..abbbbqmbbqqqqmbbraaafffffa/.....mmqbbbbbbbaaaaarrraarrra/...bbrbqqmbrrraaarrbbbrbbkkba/..ampbbqqmbbbrrrbbbmbbbmqmmb/.....pmqqmqmbbmmmqqqqqqqqqq/.......qqmkqkkgkqkgkkkgkkG/........qqqkkkgkkkGkkkGkkG/..........qkkkGkkkkkkk')
  if(!late)horn(hx-13,hy-8)
  if(hit>.52)stamp(hx+5,hy+1,'qqqq/qbb')
  stamp(hx-6,hy-1,'....sffa/...faaarr/.brrrbpp/bbppppm/qmmmmm')
  if(craft&&gold&&tier>1){
    stamp(hx-8,hy-15,'G.....G.....G/Gg...GwG...gG/gGg..GYG..gGg/ugGg.GYG.gGgu/uggGGYYYGgggu/.ggggGGGgggg/.YaagbbbgaaY/.ggggbwbgggg/..YgggbgggY/..udddddduu')
  }else if(gold)stamp(hx-4,hy-9,'G...G...G/Gg.gGg.gG/ggggggggg/.sgryrgs/.sgggggs')
  if(ice)stamp(hx-14,hy+2,'Gg/gggGgg/.ggaaaaggg/..gggaaaag/.gggggagaa/G...ggg');
  if(storm)stamp(hx-13,hy-2,'gggggggggg/....ggGGG/.....gGG/....ggggggggg/.......gggg');
  const gape=max(br,charge*(gold?1:.56),lunge*(gold?.29:.85),hit*.48)
  const jaw=[hx+4,hy+9],tip=plus(jaw,14-gape*2,1+gape*8)
  if(gape>.22)poly('q',jaw,plus(jaw,13,0),tip)
  stroke(jaw,tip,2,'q',1);stroke(plus(jaw,0,1),plus(tip,0,1),1,'b',0)
  stamp(hx+7,hy+7,'g...g....G/.G..G....G/.G')
  const mouth=[hx+19,hy+9+gape*3]
  if(gilder){
    for(let i=0;i<4;i++){
      const root=plus(jaw,i*3-3,2+i*gape)
      const end=plus(root,-6-4*fire+sin(flap+i),14-i+2*charge)
      stroke(root,end,3,'u',0);stroke(plus(root,1,0),end,2,'s',0)
      stroke(plus(root,2,1),end,1,'W',0)
    }
    stamp(hx-4,hy-10,'.R/RYR/.R')
    if(hit<=.52)stamp(hx+4,hy+2,'VwV')
    for(let i=0;i<3;i++){
      const p=[X-10-i*8,Y-28+5*i+sin(flap)]
      stroke(plus(p,0,8),p,4,'d',3)
      stamp(p[0]-4,p[1]+1,'..sfff/.sffaaa/ssfauuua/.aauuuaa/..aufaa/..aara')
      stamp(p[0]-4,p[1]-3,'...GGG/..GgggG/.GgRRRgg/GgRWRRRgg/GgRRRRRgg/ggRRRRRgu/uggbbbggu/.ugggggu/..uuuuu')
      if(cos(flap*2-i*.94)>.87)stamp(p[0]-3,p[1]-5,'..W/..W/GWWWG/..W/..W')
    }
  }else if(thunder){
    for(let side=0;side<2;side++){
      let point=[hx+14,hy+6]
      for(let i=1;i<=15;i++){
        const v=i/15
        const next=[hx+14-(side?34:40)*v+2*sin(v*6),hy+6+(side?1:4)*sin(v*5)+v*(side?-2:4)+4*v*sin(flap-8*v)]
        stroke(point,next,0,side?'g':'G')
        point=next
      }
    }
  }else if(comet){
    stamp(hx-8,hy-2,'..r/rrrff/.rbrrfrf/...rrrff/.....fr')
    if(hit<=.52)stamp(hx+4,hy+2,'Gwg')
    // Light the fissures along the breast as heat builds.
    for(let i=6;i<20;i+=4){
      const [x,y]=arc[i]
      stamp(x-3,y-3,max(br,charge)>.32?'..f/.fg/fg/..fgg/....f':'.b/..r/.ar/.b')
    }
  }
  if(br>.08){
    const notch=plus(jaw,8,br*3)
    poly('f',jaw,plus(mouth,0,-2*br),plus(mouth,0,2*br))
    stroke(notch,mouth,round(br*2),'Y',1)
    stroke(plus(notch,1,0),mouth,0,'w')
  }
  const scale=h/82,edges=[]
  c.save();c.translate(round(x),round(y));c.scale(s.face,1)
  for(let i=0;i<=W;i++)edges.push(round((i-90)*scale))
  for(let j=1;j<H-1;j++){
    const top=round((j-108)*scale),bottom=round((j-107)*scale)
    if(top===bottom)continue
    let start=0,last=0
    for(let i=1;i<W;i++){
      const k=j*W+i,v=grid[k]||(!FO.flags.painted&&(grid[k-1]||grid[k+1]||grid[k-W]||grid[k+W])?1:0)
      if(v===last)continue
      if(last){c.fillStyle=colors[keys[last-1]];c.fillRect(edges[start],top,edges[i]-edges[start],bottom-top)}
      start=i;last=v
    }
  }
  c.restore()
  return {x:x+mouth[0]*scale*s.face,y:y+(mouth[1]-82)*scale}
}
// Mid-scale bull. The pieces move on a common pixel grid at the joints.
function midBull(c,x,y,h,s){
  const {round,sin,cos,max,min}=Math,w=132,H=96,grid=midBull.grid||(midBull.grid=new Uint8Array(w*H))
  grid.fill(0)
  const keys=' kqmnpdbafsrutXHJLVWOGYo'
  const palette=['','#170f1e','#2a192b','#452339','#65374a','#905366','#55212a','#883329','#b6512d','#d77739','#ffac58','#74172d','#b72732','#eb4831','#ff8049','#986045','#cc8960','#efb773','#ffe2a9','#fff5ce','#b2621a','#ffac25','#ffdf4a','#836174']
  const id=s.def.id,bronze=id==='mino_brazen',royal=id==='mino_lord',guard=s.def.tree?.branch==='B';
  if(bronze){
    palette.splice(2,9,'#301426','#812721','#b34721','#db5b18','#6c2427','#af4d21','#e1771e','#ffa733','#ffe481')
  }else if(guard){
    palette.splice(2,9,'#141329','#262944','#494261','#7b79a0','#271e38','#58517a','#736797','#aca1b8','#e1d1c4')
  }
  const idx=midBull.idx||(midBull.idx=Object.fromEntries([...keys].map((e,i)=>[e,i])))
  function put(x,y,i){grid[(round(y)+30)*w+round(x)+60]=i}
  function stamp(x,y,art){
    let dx=0
    for(let i=0;i<art.length;i++){
      const a=art[i]
      if(a==='/'){y++;dx=0}
      else {if(idx[a])put(x+dx,y,idx[a]);dx++}
    }
  }
  function blob(x,y,r,v,col){
    const a=round(x),b=round(y)
    for(let j=-v;j<=v;j++){
      const l=round(Math.sqrt(1-(j/(v+.4))**2)*r)
      const center=(b+j+30)*w+60+a
      grid.fill(idx[col],center-l,center+l+1)
    }
  }
  function limb(x,y,x1,y1,r,col){
    // Preserve the original sampling of the static portrait.
    const n=max(1,Math.ceil(Math.hypot(x1-x,s.tick===-1?y1:y1-y)*.7))
    for(let i=0;i<=n;i++)blob(x+(x1-x)*i/n,y+(y1-y)*i/n,r,r,col)
  }
  const t=s.time,walk=s.walk,phase=s.stride,step=cos(phase)*walk,a=s.swing,hit=s.hit
  function ease(n){n=min(1,max(0,n));return n*n*(3-2*n)}
  function beat(l,m,n){return ease((a-l)/(m-l))-ease((a-m)/(n-m))}
  const cock=beat(0,.29,.44),impact=beat(.29,.45,.64),back=beat(.51,.67,1),drive=beat(.23,.45,.84)
  // Runners tuck the fist to lead with the horns. Guards raise their
  // whole shoulder for a chop. The unarmed alternate is a rising hook.
  const chop=id==='mino_axe'||royal,rush=s.drive||0,gore=s.def.tree?.branch==='A'?drive:0
  const hook=s.alt&&!chop&&!gore?impact:0,settle=s.recoil||0,rear=s.backhit?1:-1
  const X=-3*cock+5*drive-1.5*back+4*rear*hit+walk+step*.7+2*rush-2*settle*rear
  const Y=sin(t*2.8)*.72+walk*(1.5*cos(phase*2-.3)-.45)+cock*1.6+drive*1.9-back*1.2-hit*2+2*rush+3*settle-3*hook
  const hipX=X*.5-2-(painted?step+drive*1.5:0),hipY=32+Y*.64
  let tx=hipX-3,ty=hipY
  for(let i=1;i<=12;i++){
    const px=hipX-3-i*1.74,py=hipY+4*sin(i*.23)+i*(.15*sin(t*4)-.33*walk)+(i/12)**2*(5*cock-8*impact-7*hit)
    limb(tx,ty,px,py,0,'d');tx=px;ty=py
  }
  stamp(tx-2,ty,'..na/.mmq/nqqk/qkkq/q.kk/...q')
  for(const side of [1,-1]){
    const lift=max(0,-sin(phase)*side)*walk
    const fx=painted?side*(12*(1-walk)+step*12+cock*1.5+3*drive)-1.4-4*lift+side*settle*2:
      side*(12-6*walk+step*11+cock*1.5+3*drive)-1.4
    const fy=48-8*lift-(side>0?cock*5:drive*4)-settle*(side>0?0:3)-(painted&&side>0?1:0)
    const thigh=hipX+side*5,knee=thigh+4+side*step*3+lift*4+(painted?3*drive+2*cock:0),ky=hipY+6-lift*4
    const heel=fx-2-(side+1)*2,hy=fy-5
    limb(thigh,hipY-2,knee,ky,4,'q')
    limb(thigh,hipY-1,knee,ky-1,3,'d')
    limb(knee,ky,heel,hy,2,'q')
    limb(heel,hy,fx,fy-1,2,'m')
    limb(thigh-1,hipY,knee,ky-1,2,side===1?'b':'a')
    limb(knee,ky-1,heel,hy-1,1,'d')
    if(painted){
      if(side<0){
        limb(knee-2,ky-2,heel-1,hy-2,1,'b')
        stamp(knee-3,ky-3,'..faa/.faabb/aaabbd/bbbdd')
      }
      stamp(fx-4,fy-3,side>0?'...bbb/..bbbdm/.bnmmpmm/nmmqqmmmq/qqqqkqqqq':'...fab/..afabb/.ffnppmn/snppmmppm/mmmqqqmmm')
    }else stamp(fx-4,fy-3,'...bab/..aabbak/.fankpmm/snomkmpmq/mmmqkqqqq')
  }
  // Far arm tucked under the jaw
  const ox=X+9-3*drive+3*cock-step*2,oy=28+Y+drive*4
  limb(X+6,18+Y,ox+2,oy+5,4,'d')
  stamp(ox-5,oy-3,'..faabb/.faaabbdb/fabffabbd/abbaaabbdd/.fabbbbddk/.abaaabddk/.bbbabbddk/..babbbdq/...bbddq/....qqk')
  // Silhouette and broken rim light of mane
  blob(X-3,Y+19,15,14,'q')
  blob(X-2,Y+13,14,11,'m')
  stamp(X-20,Y+1,'...................fsn..sn/.............sfaanmmnmmmnmq/............saannmmmmmqqmnqk/.......sffnnnmmqqmmqkkqqmqkk/.....sannmmmqqnmkkqkkkqqkkk/....fnmmqkkkqqqmmkkqkqqkqkk/...fmmqqkmnnnmqqkqqkkkkqkkk/.sfnmmqkffammqqkqqkmqkkkqqk/.nmmqkkfnmmqkqqkqqqmqqkkqkk/fmmkkknmmqqmqqmqkqqkqkkqkqq/qqkqknmqkqqkkmmqkkkqkkkqqkk/kqmqkqkkqmkkqqkmkkqqkkqmqqk/kkmqkkkqkmqqqkqqkqqkkkmmqkk/kqkkqkkqkmqqkqkmqkqkkqmkqkq')
  stamp(X-4,Y+14,'qmmkkmqqkkmmqkqkk/qkkqkkmkqqnkqkkqk/kqqkqmqqmqkqmqkkk/mqkkkqqmqkqmqqkkq/nmkqkqkkkqmqkkqmq/qqkmqkkkqmqkkkmmq/qkmmqkkqmqkkqmqqk/kmqkqkkqqkkqmqkkk/mqqmkkkmqkqqqkkqk/kkqqkmqqqkkqkkqq/mqqkmqqkqkkkqkmq/mqkmqqkkkqmmkmq/qqnqqkmqkmqkqmq/qmqqkmqqkmkqqk/qmkkmqqkqkkqk/mkkqmqkkqkkk/qqqmkqkkqqk/kmqkkqkmkk/mqqkkkmqk/kqkkqqkk')
  // Head, far horn, cheek, brass nose ring, near horn
  const hx=X+4+drive*2+hit*3*rear+5*gore+3*rush,hy=Y+cock*2+drive*2-hit*3+7*rush+4*gore-3*back+3*settle
  stamp(hx+8,hy+4,'........V/........VL/.........VJ/.........LLH/.........JLH/........JLJH/......VLLJHH/..VVVLLJJHH/LLLJJJHHHH/JJJJHHHdd/HHHHddd')
  stamp(hx-2,hy+7,'....mfannmq/...nmqqmqnnnq/..nmqqmkkmqmmn/.qqkmmqkkkqqqqmq/.kqmmqkmkqqkkqqqk/qqkmqqkkmkqqkkqqq/mmqqqqkbkmqkqkkkq/mmqmkqbbkkmqkkqkk/.mqkkqbakYGkmkkkq/.qmkkqbakkkbqkmkk/..qqkqdbafabbk.qk/..qkkqbaannnppk.k/..mqkqdapmqnppnk/..qqkqbnmkkmmqnk/...qkmqmmnkmmpkk/...kqqkqqqkkqkk/....qkkqkkkmkk/.....qkmkkk')
  stamp(hx+8,hy+21,'G...O/WG..G/.OGG')
  stamp(hx-5,hy+14,'afnaabk/.bdbbq/..ddq')
  stamp(hx-4,hy,'..........V/..........VJ/.........VVJ/........VVLJ/......VVVLJH/...VVVVLLJJH/..VWVLLJJHH/.VWLLJJHHH/VVLJJHHH/VLJHHHH/LJHHHJLL/JHHHHJJLL/HddHHHJJJH/.dddHHHHHH/....ddddd')
  if(t&&((t+s.variant*.41)%4.7)>4.47)stamp(hx+15,hy+19,'......o/....oo/ooo')
  if(id==='mino_gorer'||bronze){
    stamp(hx+12,hy+4,'..........W/.........WW/........WWV/......WWVV/...WWVVVVL/WWVVVLLL/VVLLJJ/LLJJ');
    stamp(hx-12,hy+1,'W/WV/.WVV/.WWVV/..WWVVVV/...WVVVVVVV/....VVLLLLLL/.....LLLJJJJJ')
  }
  if(id==='mino_bull')stamp(hx-9,hy+1,'ttttuuuuuutt/.uuuuuuuutt/.tttuutttt');
  if(guard)stamp(hx-13,hy+1,'....WWGGGGGGGGGG/..WGGGJJJJJJJJGGG/.WGGJqqqqGGGGqJGG/GGGJqGGGqGqqGqqGG/GGJqqGqGqGqGGqqGG/GGJqGGqGqGqqqqGG/.GJqqqqGqGGGGGG/.JGGGGGGG');
  if(royal)stamp(hx,hy-6,'W.....W.....W/WG...WWG...GW/WG...GGG...GW/.WG.GGuGG.GG/.GGGGuWuGGGG/.GGGGGuGGGGG/..JJJJJJJJJ')
  if(craft&&id!=='minotaur'){
    if(guard){
      // A long swept helm, with the crest bending away from the wind-up.
      const tipX=hx-18-3*walk-6*drive,tipY=hy-(royal?8:4)+2*sin(t*4)+4*hit
      limb(hx-2,hy+3,tipX+5,tipY,3,'r')
      limb(hx-2,hy+2,tipX+4,tipY-2,1,'t')
      stamp(tipX-5,tipY-3,'.......tttttttt/.....ttXXttttt/...ttXtttttuu/..ttttuuuurr/.tuuurrr/tuurrr/urrr/rr/r')
      stamp(hx-12,hy+5,'WGOGG/GOJOG/GJqJO/OJqJO/JqmJ/JqnJ/.JnJ/.J')
      if(royal)stamp(hx-1,hy-9,'......W/.....WYW/W....GYG....W/WG..GGOGG..GW/WGGGGXWXGGGGW/.GGOGrtrGOGG/.GGGGGrGGGGG/..OJJJJJJJO')
    }else if(bronze){
      stamp(hx-9,hy-3,'...WYYGGGGGO/..WYGGGOOOGGG/.WGGGOObbbaabG/WGOOObaXttXXabG/GObbbaXWWWWYtaGO/ObaXWYYttttYGGOJ/baXWttOOOGGGOOJ/aXWttOGGGGOOJJ/ttOGGGGOJJJ')
      stamp(hx+5,hy+14,'..WYYG/.GYttG/GGGOOJ')
      stamp(hx-13,hy-11,'W/WV/.WV/.WWV/..WVV/..WVVV/...WVVVV/....WVVVVV/....WWVVVVVV/.....WWVVVLLL/......WVVLJJJJ/.......VLJJGGGO/........JGGOOO')
      stamp(hx+16,hy-4,'.......W/......WW/.....WWV/....WWV/...WWVV/..WWVVV/.WVVVVL/WVVLJJ/LLLJJ/JJJ')
    }else if(id==='mino_gorer'){
      for(const k of [-1,1]){
        const x=hx+4+k*15,y=hy+6
        limb(x,y,x+k*8,y-6,2,'J')
        limb(x,y-1,x+k*8,y-7,1,'V')
        limb(x+k*8,y-7,x+k*9,y-12,0,'W')
        stamp(x-3,y-2,'..WW/WWGGO/GGGGOO/.OOOOJ')
      }
    }else{
      const knot=hx-8,band=hy+2
      limb(knot,band,knot-11-4*walk,band-3*sin(t*4)+2*hit,1,'r')
      stamp(knot-5,band-2,'tttt/ttXttu/.uuurr/..rrr')
      stamp(hx-4,hy,'..........W/.........WV/.........W/.......WV')
    }
  }
  // Bell lags the stride and carries past the impact
  const angle=-.14+sin(phase+.74)*walk*.54+.1*sin(t*4)+.48*cock-.85*impact+.78*back-hit*.68*rear+settle*.6*rear
  const bx=X+1+sin(angle)*7,by=Y+17+cos(angle)*6
  stamp(X-3,Y+8,'...tu/..Xur/..tr/..ur/.tu/.Xur/.ur/.tu/.Xur/utuur/rtutu/..rur')
  limb(X+1,Y+18,bx,by-3,1,'r');limb(X,Y+18,bx,by-3,0,'t')
  stamp(bx-3,by-4,'...G/..WOW/..GGO/.OGWGO/.OGWGOO/.OGYGOO/OGGGGGGO/kkkkkkkk/...OG')
  // Near shoulder and striking fist
  const shoulderX=X-10+5*drive-2*cock+(painted?1.4*step:0),shoulderY=Y+17+step-(painted?cock+hit:0)
  const reach=(s.aimX||0)*impact, lift=(s.aimY||0)*impact
  const ex=shoulderX-4-4*cock+16*drive-step*3+reach*.4-10*gore-3*rush-5*hit
  const ey=shoulderY+10-cock*(chop?11:4)-drive*3+lift*.35-5*hit-4*hook
  const kn=ex+10+14*impact-7*cock-step*3+reach*.6-14*gore-5*rush-4*hook
  const ky=ey+15-12*drive-9*cock-4*back+step+lift*.65+5*gore-6*hook-5*settle+(chop?6*drive:0)
  limb(shoulderX,shoulderY,ex,ey,5,'d')
  limb(shoulderX-2,shoulderY,ex-2,ey-1,4,'b')
  stamp(shoulderX-7,shoulderY-6,'......sfaa/....sffaaabb/..sffaaabaabb/.sffaaabaaaabb/sffaaabaaaaaabb/sfaaabaaaaaaabb/faabbaaafaaabbb/faabbaaafaaabbd/aabbbaaaaaabbbd/abbbbaaaabbbbd/.abbbaabbbbbd/..bbbbbbdd')
  if(craft&&(bronze||guard)){
    const sx=shoulderX-10,sy=shoulderY-10
    stamp(sx,sy,bronze?
      '........WWYYY/.....WYYGGGGGGO/...WYGGGOOOOOGGO/..WGGGOObaaaaaOOO/.YGGOOaaXWWXXaaaO/YYGOOaaXWYYYXaaaO/YGGOaaXXYGGYXbbbO/GGOaaaXXYYYYXbbbO/GGOaaaaXXXXabbbbJ/OOaaaabbbbbbbbbJJ/ObbbbbbbbbbJJJJJ/JJJJJJJJJJJJ':
      '.......WWVVVVV/....WWVVssfffaa/...WVsffaaaabbaa/..WVsffaaabbbbaa/.VVsfaabbbbnnnnbb/.Vsfaabbnnnmmmmm/Vsfaabbnmmmqqqqq/sfaabnmmmqqqqkkk/faabnmqqqkkkkk/abmmqqkkk/mqqkk')
    if(chop){
      stamp(sx+2,sy+2,'....WWGG/...WGGGGG/..WGGJJJGG/.WGGJqqJGGO/GGOJqGGqJGO/GOJqqGGqJGO/OJqqqqqqJGO/JqGGGGGGGO/.JOOOOOOJ')
      if(royal)stamp(sx-2,sy-4,'W......W/WG.....WG/WGG...WGG/.WGG.WGGGO/.GGGWGGGOO/..OGGGOOJ/..JOOJJ')
    }
  }
  limb(ex,ey,kn,ky,4,'d')
  limb(ex-1,ey,kn-1,ky,3,'a')
  stamp(ex-5,ey-6,'...faa/.sfaabbab/.faabbaaab/ffaabaaaaab/faabbaaaabb/aabbbbbabbd/abbabbabbbd/bbfaabbdd/bafaabbd/.aabbd')
  const mx=kn*.49+ex*.51,my=ky*.49+ey*.51
  stamp(mx-6,my-5,'....rruuurr/...utttttrrr/.uttrrrrtttu/uttVVVVVVVtr/rrVVrVVrrVrr/rVVrrVrrrVVr/rVrVVVrVVVrr/rrVVrrrVrrru/urrrrttttuur/.uttturrtru/..urrr..rr')
  stamp(kn-5,ky-4,'...dbaaba/..dbafaaab/.dbbafaaabb/.bbaaabaabb/.baaaabaabb/fbbaabaabab/abaaababbab/babaaabbbbb/bbbdbbdbbd/.dd.dd.dd')
  if(chop){
    const dx=20*impact-5-5*cock+5*back,ax=kn+dx,ay=ky-22+19*impact+10*back-4*cock;
    limb(kn,ky-3,ax,ay,1,'q');limb(kn,ky-3,ax,ay,0,'J')
    stamp(ax-10,ay-5,'W...................W/WG.................GW/WVGG....WWG.....GGGVW/WVVGGGGGGWGGGGGGGGVVW/.WVVVGGGGGGGGGGGVVVW/.WVVVVVLLuLLLVVVVVW/..WVVLLLLLLLLLLVVW/..WLLJJJJGJJJJJLLW/...WLJqqqJqqqqJLW/...WJq.......qJW/..W.............W')
  }
  // Rounding output boundaries independently keeps edges crisp at fractional zoom.
  c.save()
  c.translate(round(x),round(y));c.scale(s.face<0?-1:1,1)
  const r=h/50,edges=[]
  for(let i=0;i<=w;i++)edges.push(round((i-60)*r))
  for(let j=1;j<H-1;j++){
    const top=round((j-80)*r),bottom=round((j-79)*r)
    if(top===bottom)continue
    let start=0,last=0
    for(let i=1;i<w;i++){
      const k=j*w+i,v=grid[k]||(!FO.flags.painted&&(grid[k-1]||grid[k+1]||grid[k-w]||grid[k+w])?1:0)
      if(v===last)continue
      if(last){c.fillStyle=palette[last];c.fillRect(edges[start],top,edges[i]-edges[start],bottom-top)}
      start=i;last=v
    }
  }
  c.restore()
}
// Shared pixel pieces. Draw each piece once at native resolution so the crowd
// costs a few drawImage calls per fighter, even during the opening rush.
function makePieces(c) {
  const ink = {
    k:'#191422',m:'#392638',p:'#63404a',r:'#ba5150',a:'#f58a51',s:'#fed59c',
    e:'#805626',o:'#a58a24',l:'#d2b736',y:'#f5db56',w:'#fff8d7',f:'#ff981b',
    b:'#2d355a',d:'#3c5191',u:'#6489cc',i:'#9fc9ec',v:'#282234',
    j:'#484056',h:'#685d72',g:'#a68a91',n:'#d7b5a8',t:'#ffead4',
    z:'#72a336',x:'#c7ed58',q:'#f2ffbc',A:'#8c402d',B:'#c56632',D:'#f2a345'
  };
  const tiles=new Map();
  return function piece(c,x,y,rows){
    let tile=tiles.get(rows);
    if(!tile){
      const lines=rows.split('/'),w=Math.max(...lines.map(l=>l.length)),h=lines.length;
      tile=typeof document==='undefined'?new c.canvas.constructor(w,h):document.createElement('canvas');
      tile.width=w;tile.height=h;
      const brush=tile.getContext('2d');
      lines.forEach((line,j)=>{
        for(let i=0;i<line.length;i++){
          const col=ink[line[i]];
          if(col){brush.fillStyle=col;brush.fillRect(i,j,1,1)}
        }
      });
      tiles.set(rows,tile);
    }
    c.drawImage(tile,Math.round(x),Math.round(y));
  }
}

function midGoblin(c,x,y,h,s){
  const paint=midGoblin.tiles||(midGoblin.tiles=makePieces(c));
  const {round,sin,cos,abs,max}=Math;
  const {face=1,variant=0,walk=0,swing=0,hit=0,stride=0,scared=false,air=0,time=0,glue=false}=s;
  const id=s.def.id,rank=s.def.tree?.tier||0;
  // Preserve a full stride across the wrap from gait 31 back to zero.
  const phase=stride+(.12+.03*variant)*sin(stride*2), step=sin(phase)*walk;
  const bob=abs(step), leap=scared?2.6:1.8;
  const peak=(p,d)=>max(0,1-abs(swing-p)/d);
  const coil=peak(.27,.24),lunge=peak(.45,.17),flinch=max(hit,air),land=peak(.64,.25),settle=s.recoil||0;
  const vault=(!glue&&(rank>=2||s.alt)?4:1)*lunge,jerk=s.backhit?flinch:-flinch;
  const X=4*lunge-3*coil+3*jerk+land, Y=-leap*bob+2*coil+hit-air+(scared?-1:0)-vault+land;
  const headX=X+1+walk-sin(phase)*.35*walk+jerk+settle;
  const headY=Y-16-.65*sin(time*4)*(1-walk)-scared;
  const flap=sin(phase*2-.7)*walk;
  const foot=cos(phase);
  c.save();c.translate(round(x),round(y));c.scale(face*h/21,h/21);c.imageSmoothingEnabled=false;

  // Split the run into the planted leg, heel flick and airborne reach.
  if(air||scared&&bob>.39||vault>2||flinch>.56){
    // Both feet leave the ground for a split second on each panicked bound.
    const kick=-7+Y*.72;
    paint(c,-12,kick,'.........kkk/kk.....kkoeek/kok..kkoook/kylkkoook/.kllook/..kkkk');
    paint(c,-3,kick,'kkk/kyyk....kkk/.kylk..kylk/..kylkkylk/...kyyylk/....kkkk');
  }else{
    paint(c,-2+5*step,-7+Y*.3-max(0,foot)*2*walk,'..kkk/.kooek/.klok/..kek/..kok/..kllk/..kkkkk');
    paint(c,-7-4*step,-7+Y*.22-max(0,-foot)*2.5*walk,step>.47?
      '......kkk/....klylok/..kkoloek/kyyleekk/kkkkk':
      '...kkk/..klylk/.kloek/.kyok/..klo/..kyylk/.kkkkkkk');
  }
  // The far hand momentarily catches the ground, then sweeps under the chin.
  paint(c,2+X+2*step,(scared||air?-14:-9)+Y,scared||air?
    '......k.k.k/......klylk/......kllyk/.....klyek/..kkkleek/.klllekk/koeekk/kk':
    '...kk/.kkllk/kooolk/kekklk/...klok/....kok/....kykk/...kllolk/..kkk.kkk');
  paint(c,X-9,-10+Y,'....kkkkkk/..kbduuudbkk/.kbbddddbllok/kdbbbdbbboylk/kkvbbvvbbbek/k.kvvk.ddk/..kk...bk');
  paint(c,X-11,-8+Y+flap,flap>0?
    '...kbdk/..kddbk/kkbbkk/kbkk/kk':'kk..kbk/.kbddbk/..kbkk/..kk');
  if(glue)paint(c,X-9,-12+Y,'..kk/.kaak/kkqqkk/kqxzzk/kxxzzk/.kzzk/..kk');

  // Broad leaf ear, sharp jaw, one gold eye under the brow and a copper nose.
  paint(c,headX-14,headY+2+flap*.6,'..kkkkkkkk/kyyyyllooook/..kraarrppoo/....karaaroe/......kkrrke/........kkk');
  paint(c,headX-4,headY,scared||flinch>.12?
    '..kkkkkkk/.kollllyyk/kolewwwwwk/kooywwkkwk/kloywwwkwaak/kollyylkaak/.kylwkwkk/..kokkkk/..kolwwk/...kyyk/....kk':
    '..kkkkkkk/.kolllyyyk/kolelyyylk/klekkkeoyk/kolkfwwkyyak/kollkkklaask/.koyllkaakk/..kklwwkk/..klwkwk/...kyyk/....kk');
  if(!s.bare)midPan(c,headX-1-coil-2*jerk-2*settle,headY-2+flap*.6-3*flinch-vault*.5-4*settle+land,scared||air||settle>.4);
  // Bent elbows, a spread hand on the ground and a sharp forward swipe.
  const reach=step*4+8*lunge-3*coil;
  if(scared||air||flinch>.56){
    paint(c,X-12,-15+Y+flap*2,'k.k.k/klyyk/klolk/.kyok/..kylk/...kylkk/....kyyolk/.....kklllk/.......kkk');
  }else if(lunge>.3){
    paint(c,X-3,-9+Y-(s.alt?2:0),'...........kkk/...kkkkkk.kylkk/.kyyyyyyylylllk/klooolllllkykk/kkkkkkkkkk.kllk/...........kk');
  }else{
    paint(c,X-5,-9+Y,'..kk/.kylk/kylok/.kyok/..klo/..kkk');
    paint(c,X-6+reach*.54,-6+Y+(step>.4?-1:0),step<-.35?
      '...kkk/..kyylk/.kyyok/kyook/kok.k/kk':'...kkk/..kyylk/..kyok/.kyyk/kylylk/kk.k.kk');
  }
  if(id==='gob_flytrap'||id==='gob_sticky'){
    paint(c,X-14-2*lunge,Y-16+flap-2*settle,'..kkkkk/.kqxxxzk/kqxxxxzzk/kqxxxzzzk/kzxxzzzzk/.kzzzzzk/..kkkkk');
    if(id==='gob_sticky')paint(c,X-15,Y-20,'..kk/..kzk/kkzxkkkk/kzxqxxzk/kxzxxzzk/.kkzzzk/..kzk');
  }
  if(id==='gob_underdog')paint(c,headX-11,headY,'rrr...rrrrrrrrrr/.raarrrrraaaaarr/rrr..rrrrrrrrrrr');
  if(id==='gob_giantkiller'||id==='gob_toppler'){
    paint(c,headX-8,headY-7,'w.............w/ww...........ww/.wwssstttttssw/..saaajjjjaas/....hhhhggg');
    paint(c,X-12,Y-11,'rrrrrrr/.aarrrra/..rrraar/rrraar');
    if(id==='gob_toppler')paint(c,headX-10,headY-11,'..aaaaaa/rrraaaaaar/ra....raarr/r......rraar/.........rrr')
  }
  c.restore();
}
function midPan(c,x,y,tipped){
  const paint=midGoblin.tiles||(midGoblin.tiles=makePieces(c));
  paint(c,x-9,y+(tipped?-2:0),'kkk/kghkk/.kghkk/..kkhhk/....kkk');
  paint(c,x-5,y-3,'...kkkkkk/..knnggghk/.khgntgkhjk/.kjhngghhjk/khjhnghhjjjk/kjjhgnnnnggk/.kkkkkkkkkkkk');
}


for(const d of FO.unitList){
  const base=d.tree?.base||d.id;
  if(d.id==='dragon'||base==='babydragon'){
    if(d.id==='babydragon')f.add(d.id,craft?32:23,craft?fledgling:hatchling);
    else f.add(d.id,80,midDragon,true);
  }
  if(base==='minotaur')f.add(d.id,48,midBull,true);
  if(base==='goblin'){
    if(craft)f.add(d.id,30,potGoblin);
    else f.add(d.id,19,(c,x,y,h,s)=>midGoblin(c,x,y,h,{...s,glue:d.tree?.branch==='A'}),true)
  }
}
// A loose saucepan bounces one beat behind the ears. Glue sloshes forward
// on impact. The other branch vaults higher and catches itself on one hand.
function potGoblin(p,id,s){
  const {round:Q,sin,cos,abs,max}=Math,{walk:w,stride:g,hit,swing:a,time:t,scared}=s;
  const tier=s.def.tree?.tier||0,glue=s.def.tree?.branch==='A';
  const pulse=(v,k)=>max(0,1-abs(a-v)/k);
  const wind=pulse(.27,.23),leap=pulse(.45,.17),land=pulse(.66,.25),settle=s.recoil||0;
  const step=sin(g)*w,rise=cos(g)*w,flap=w*sin(g*2-.7),air=s.air||0;
  const lift=leap*(glue?1:tier>=2||s.alt?6:3),reel=(s.backhit?1:-1)*max(hit,air);
  const x=Q(6*leap-4*wind+5*reel+2*land),y=Q(-abs(step)*(scared?4:2)+2*wind-2*hit-air-lift+land);
  const A=(i,j,z)=>p.stamp(x+i,y+j,z),L=(i,j,u,v,c,r)=>p.line(x+i,y+j,x+u,y+v,c,r);
  const panic=scared||air||hit>.6;
  if(painted){
    // Hunched haunches. The second foot lands later in the vault. The
    // toe remains fixed while the knee folds up to meet the tunic.
    const airborne=panic||lift>3
    for(const d of [1,-1]){
      const up=max(0,d*rise),near=d<0
      const toe=Q(-3+d*(5*(1-w)+6*step+3*wind)-3*up+(near?-6:2)*leap-(airborne?6:0))
      const heel=Q((airborne?-5-2*d:-4-y)-(near?0:1)-4*up)
      const knee=Q((toe-3)/2+3+3*up+2*wind+d),high=Q(heel-4+land)
      L(-5+d*3,-11,knee-2,high-2,'B',5)
      L(knee-2,high-2,toe-2,heel-1,'B',4)
      L(knee-1,high-2,toe-2,heel-1,near?'D':'C',3)
      A(knee-2,high-2,near?'.EEl/llDD/DDCC':'.DD/DDD/CCB')
      A(toe-2,heel,near?'llDD/EllDD/DDlllDD/BBCCBBB':'DDC/DCCC/CDDDCC/BBBBBB')
    }
  }else for(const d of [1,-1]){
    const curl=max(0,d*rise),kick=(panic||lift>3)?1:0;
    const foot=Q(-3+d*(4+6*step+4*wind)-4*curl-6*leap-6*kick);
    const ground=Q(-3-y*(1-kick)-4*curl-2*kick);
    L(-5,-10,foot-1,ground,'1',4);
    L(-5,-10,foot,ground,'l',2);
    A(foot-2,ground,kick?'ylD/llD/11':'yllD/llDDDD/111111')
  }
  const reach=Q(10+11*leap-5*wind+3*step),palm=Q(-7-6*leap+3*land-11*panic);
  if(painted){
    const elbow=Q(4+6*leap+step-2*wind),bend=Q(-7-5*leap-4*panic+land)
    L(1,-13,elbow-2,bend-2,'B',5);L(1,-13,elbow-2,bend-2,'C',3)
    L(elbow-2,bend-2,reach-2,palm-1,'B',4);L(elbow-2,bend-2,reach-2,palm-1,'D',2)
  }else{
    L(1,-13,reach-2,palm,'1',4);L(1,-13,reach-2,palm,'l',2)
  }
  A(reach-2,palm-2,panic?'y.y..y/y.D.y/.ylll/.ll1':'..DDDD/yyl/.yllDD/.ll1/..1');
  if(painted){
    A(-9,-16,'....iibbbbb/...iiibbbbbb/..iibbbffffbb/.ibbbffddddbbb/ibbbffddddbbbf/ibbffbbbbbbiif/bffbbiiibbbbbf/fbbbbiibbbfff/fbbbbbffffdd/fbffffddddd/ddddd..ddd')
    A(-16,-12+flap,'.......biiib/...iibbbbbb/..ibbbbbff/.bbfffffd/ffdd..dd/d')
  }else{
    A(-10,-16,'.....bbbbbb/...iibbbbbbbi/..ibbfffffbbbl/.ibbffdddddbbb1/ibbfddddddibbb11/bbfddbbbbbbbdd11/bbdbbiiiibbbdd1/ddbibbbffddbd1/dfbddddfdddd1/.dddddkkdddd/.kkk..kd..k');
    A(-15,-10+flap,'........bi/...biibbb/..ibbbdd/bbdddd/dd..d');
  }
  if(glue){
    const px=-15-tier-3*wind+2*leap,py=-15-tier+flap;
    if(tier>1)A(px-3,py-2,'...eeeeeee/..etcccccte/.etcllllctte/ettlDEElltte/ettlEEElllte/ettlllllllte/.ettlllltte/..eettttee/....eeee');
    A(px,py,'..jjjjj/..jOOOj/.ettttte/etccyltte/etEDEElte/etlllllte/.tllDlte/..tttte');
    if(tier===3)A(px-4,py-6-2*leap,'...D/.EDDD...ED/DEEEED.ED/..DEEDDD/....DDD/....D.D')
  }
  const u=Q(1+w+reel+settle+leap),v=Q(-24-.9*sin(t*4)*(1-w)-panic+wind);
  const H=(i,j,z)=>A(u+i,v+j,z);
  H(-17,1+flap,'yyyDDDDDDll/.yllgggggllll/..yloooohhhgll1/....llorrrroll1/......1loorrj1/........111j1');
  if(painted)H(-7,0,'.....EElDDDD/...EllyylllDDD/..Elllyyyyyllll/.Ellyyyyyyggglll/Dlllllygggggggll/DllDlllllgggggll/CDlDlllllllgaylll/CDDDlllDEEllyyggg/CCDDllEyyyEllljj/.BCDlEEyyyDllj/.BCCDlllljjjj/..BCCDkkkkkk/..BCDDlllyyl/...BCDDlEEl/....BCCCC');
  else H(-7,0,'.....yyyyyyyy/...yyDDyyyyyyy/.1lDDyyyyyggggg/.lDDyyyyyggggggl/1lDyyylgggggaggl/1lDyyyllllgggggl/1lDyylllllllgayll/1lDyylllllllyyggg/1lllyyyyyyyylljj/.1llyyyyyyyllj/.1llllllljjjj/..1lllKKKKKK/..1lllllyyyl/...1lllyyyl/....11111');
  H(-3,2,panic||hit>.2?'..kkkkk/.kWWWWWk/kWWWWWWk/kWWWkkWk/kWWWkkWk/.kWWWWk/..kkkk':'KK.....KK/.KKK..KK/..KKKKKK/.jKWWWK/.jKgWWK/..KKKK');
  H(6,6,'..yggg/.gggoo/goooO/OOOj');
  H(-2,10,panic||leap>.5?'..kWWkkWWk/.kkWkkkkWk/kkkrrrkkk/.krrrrk/..jjjj':'.k...kWWWk/..kkk..W/...W');
  if(!s.bare){
    const py=Q(flap-4*hit-3*settle-2*leap+land),px=Q(-wind-2*reel);
    H(px-17,py-7,'ss/sffdd/.ddffdd/...ddffd/.....ddd');
    if(painted)H(px-10,py-8,'.......sswwwss/....ssWWWsssssf/...sWWWss8888fff/..sWWss888fffff8f/.sWsss88ffffddff8f/sWsss88fffddddffff/ssss88ffffddddffff/888ffffffffffff888/sswwwwwssssssssssss/888ssss888888fffff/ffffddddddddddddd');
    else H(px-10,py-8,'.......WWWWWW/....WssWsssssssf/...WssWssfffffssd/..WssWsssffddffssd/.WssWssssfddddffsf/WssWsssfffdddddfff/WssWssfffdddddddff/sffffdddddddddffff/sssssWWWWWWWWsssss/ffffffffffffffffff/ddddddddddddddddddd');
    if(glue)H(px-8,py-2,tier===3?'..yDDlllyyDDDD/DEEEEEDDDDDDEElll/llllDDllllllDDDDll/.l..D..ll....DD/.l..l..l......l/....l/....l':'..yDDlllyyDDDD/DDllllDDDDDDllll/.ll...ll....lll/.l....l......l');
    if(!glue&&tier){
      H(px-17-wind*3,py-2+flap,'rrr...Jrrrrrrrn/.rJJJrrnrrrnnn/..nnrrrnrrnn/.rnrr..nn/nrr');
      H(px-11,py-1,'rrrrJJJJJJJJJrrrrrrr/nnrrrrrrrrrrrrrrrrrr/nnnnnrrnnnnnnnnnnn');
      if(tier>=2)H(px-13,py-10,'W....................W/Wy..................yW/Wyy................yyW/.Wyyya..........ayyyW/..WyaaaggggggggaayyW/...ajjjgyyLyyggjjja/......jgaaggagj');
      if(tier===3)H(px-12,py-15-2*leap,'...oJJJJJJJJ/..oJggoJrrrrrr/.oJgJrrrrrnnnrrr/oJgJrrnnn...nnrr/oJrrrn.......nnn/orrrn/rrn/rn')
    }
  }
  if(painted){
    const elbow=Q(-12+step+8*leap-3*wind+2*land),bend=Q(-8-4*leap-5*panic)
    const hand=Q(-13+3*step+17*leap-3*wind+13*land),tip=Q(-6-y*land+3*land-4*leap-13*panic)
    L(-8,-14,elbow-2,bend-2,'B',5);L(-8,-14,elbow-2,bend-2,'D',4)
    A(-11,-14,'..ciib/.iibbbf/ibbfff/bffdd')
    L(elbow-2,bend-2,hand-2,tip-2,'B',5);L(elbow-2,bend-2,hand-2,tip-2,'D',3)
    L(elbow-2,bend-2,hand-2,tip-2,'l')
    A(hand-2,tip-1,panic?'y.y.y/.yDy/.yll/.1ll':'..yEl/.EllDD/llDllDD/D.D..D')
    return
  }
  const arm=Q(-9+3*step+12*leap-3*wind),finger=Q(-5+3*land-5*leap-14*panic);
  L(-7,-12,arm,finger,'1',4);L(-7,-12,arm,finger,'l',3);L(-7,-12,arm,finger,'D',1);
  A(arm-2,finger-1,panic?'y.y.y/.yDy/.yll/.1ll':'..yll/.yDDll/ylylyly/y.l..l')
}
function fledgling(p,id,s){
  const {sin,cos,round:Q,max,abs}=Math,pulse=(a,d)=>max(0,1-abs(s.swing-a)/d);
  const bite=pulse(.45,.18),coil=pulse(.26,.2),land=pulse(.66,.25);
  const flap=sin(s.time*10),step=sin(s.stride)*s.walk,rise=cos(s.stride)*s.walk,hit=s.hit;
  const x=Q(5*bite-3*coil+(s.backhit?4:-4)*hit),y=Q(-flap+2*coil-2*abs(step)-2*bite+land);
  const A=(i,j,z)=>p.stamp(x+i,y+j,z);
  if(painted){
    // The little drake still runs on two feet. The tail curls back
    // through the landing and the wingtip trails its wrist.
    const L=(u,v,b,d,c,n=1)=>p.line(x+u,y+v,x+b,y+d,c,n)
    const wave=sin(s.time*6),flick=Q(3*wave-4*bite-4*hit+2*land)
    const root=Q(-25-2*s.walk-2*bite),tip=-14+flick
    L(-10,-10,root+8,-9+flick*.2,'H',5)
    L(-10,-10,root+8,-9+flick*.2,'r',3)
    L(root+8,-9+flick*.2,root+4,-11+flick*.58,'n',4)
    L(root+8,-9+flick*.2,root+4,-11+flick*.58,'I',2)
    L(root+4,-11+flick*.58,root,tip,'n',3)
    L(root+4,-11+flick*.58,root,tip,'J',2)
    A(root-2,tip-6,'..y/.ygo/.ygJJ/ygJor/Joorrr/.rrrnn/..rrn')
    for(const k of [1,-1]){
      const up=max(0,k*rise),far=k>0
      const toe=Q(-3-x*.5+k*(5*(1-s.walk)+6*step+2*bite)-2*up)
      const heel=Q(-5-4*up-y-(far?1:0))
      const knee=Q((toe-2)/2+2+2*up+k*2),high=Q(heel-3-2*up)
      L(-6+k*3,-12,knee-2,high-2,far?'H':'n',5)
      L(knee-2,high-2,toe-2,heel,far?'H':'n',4)
      L(knee-2,high-2,toe-2,heel,far?'I':'r',2)
      A(toe-2,heel,far?'IIH/IIHH/HHIHHH/HHHaaa/.M.M.M':'Jrrn/rJrrrn/rrrnnnn/nnwyywy/.w..w.y')
    }
    A(-12,-20,'......Jrrrrrrr/....JooJrrrrrrn/...JoooJJrrrraay/..JoJJJrrrrragyyg/.oJJJJrrrrngyyyyg/JJJrrJJrrngywwyyg/rrrrrrrrnggwwyyyg/rrrrrrrnnggyyyyga/nrrrrrrnggaaaggg/.nnrrrrggyyyyyg/.nrrrrggyyyyga/..nrrrgaaaaag/..nnrrggyyyg/...nnnngggg/.....HHnnn')
    A(-11,-12,'..JooJ/.oJJJrr/JJJrrrrn/rrrrrrn/rnnrrn/.nnnn')
    const wrist=Q(-11+2*flap-2*coil+2*bite),top=Q(-23+4*flap-4*coil-3*hit+3*land)
    const trail=Q(-16+4*sin(s.time*10-.8)-3*coil-3*hit+2*land)
    for(let n=0;n<7;n++){
      const col=Q(wrist+1+(-15-wrist)*n/7)
      L(col,top+n*.6,-8-n,trail+2-Math.sin(n*.45)*2,'n',2)
    }
    L(-6,-16,wrist,top,'n',5)
    L(-6,-16,wrist,top,'J',3)
    L(wrist,top,-17,trail,'n',4)
    L(wrist,top,-17,trail,'J',2)
    L(wrist+1,top,-12,trail,'I',3)
    A(wrist-3,top-2,'....w/..Jgy/.JooJr/Joorrrn/rrnnrJn')
    A(-18,trail-1,'..Jrrrn/.Jrnnrnn/JrnHHnnn/nnH..n.H/n....n')
    const u=Q(-2+5*bite-2*coil+(s.backhit?2:-2)*hit)
    const v=Q(-30+(s.alt?2:6)*bite+land-2*hit+.8*sin(s.time*5))
    L(1,-18,u+1,v+10,'r',6)
    A(u,v,'W..........W/Wy........Wy/.Wy..oJJ.Wy/.yygoooJJyg/..JooJJrrrrr/.JooJrrrrrrrr/oJJJrrnnnrrrnr/rrrnnkkkkrrrnk/rrrnkWWggkrrrrooo/rrrnkWggkkrrroJroo/rrrnkgggkkrrrJrrkrk/rrrnkkkkkrrrrrrrrrn/nrrrrrrrnnnnnrrnnn/.nrrrrrgyaaaayyyg/.nnrrrgggyyyyyyg/..nnrrggaaaaaj')
    if(bite>.25||coil>.55)A(u+7,v+12,'nkkwwkkkwkk/kkkWkkkkWk/krrrkkkkk/ggyyyyyyg/gaaaaaaj')
    if(hit>.5)A(u+4,v+8,'rrrrr/nnnnn/kkkkk/rrrrr')
    return
  }
  const tail=Q(3*sin(s.time*6)-4*bite-4*hit);
  p.line(x-15,y-12+tail,x-7,y-9,'n',4);
  A(-19,-17+tail,'..g/.ygJ/.gJo/Jooor/.rrrnr/..nnnrr/....n');
  for(const k of [-1,1]){
    const toe=Q(-4+k*(4+4*step+2*bite)),heel=Q(-6-4*max(0,k*rise)-y);
    p.line(x-5+k*3,y-9,x+toe,y+heel,'n',5);
    A(toe,heel,'rrrn/Jrrrn/rrrnn/rrnnn/wyywy/wy.y')
  }
  A(-11,-20,'.....JJrrrrrrr/...JooJJrrrrrra/..JooJJrrrrrrryy/.JoooJrrrrrrrgyyy/.oJJJrrrrrrrggwwy/rrrrrrrrrrrggyyyy/nrrrrrrrrrggyyyyg/nrrrrrrrrgggaaaa/nrrrrrrrggyyyyyg/.nrrrrrgggggyyg/.nnrrrggggaaaa/..nnrrgaayyyy/...nnnnaaaa/....nnnnnj');
  A(-16,-22+Q(flap*4-3*coil-3*hit+3*land),'.........w/......Jrow/....Jooorr/...Jooorrnr/..Jrrrroorrrr/.Jnrooorrrrrrr/JnrrJrrJJrnrrnr/rnrorrrrnnrrrnnr/nnrnrnnn..nrrn.n/n.nrn..n...nnn/...n........nn');
  const u=Q(-2+5*bite),v=Q(-30+(s.alt?2:6)*bite+land-3*hit);
  A(u,v,'W..........W/Wy........Wy/.Wy..oJJ.Wy/.yygoooJJyg/..JooJJrrrrr/.JooJrrrrrrrr/oJJJrrnnnrrrnr/rrrnnkkkkrrrnk/rrrnkWWggkrrrrooo/rrrnkWggkkrrroJroo/rrrnkgggkkrrrJrrkrk/rrrnkkkkkrrrrrrrrrn/nrrrrrrrnnnnnrrnnn/.nrrrrrgyaaaayyyg/.nnrrrgggyyyyyyg/..nnrrggaaaaaj');
  if(bite>.25||coil>.55)A(u+7,v+12,'nkkwwkkkwkk/kkkWkkkkWk/krrrkkkkk/ggyyyyyyg/gaaaaaaj');
  if(hit>.5)A(u+4,v+8,'rrrrr/nnnnn/kkkkk/rrrrr')
}
// A compact, pale-bellied hatchling with small unsteady wings.
function hatchling(p,id,s){
 const {sin,cos,round,max,abs}=Math,peak=(a,d)=>max(0,1-abs(s.swing-a)/d);
 const lift=sin(s.time*10),bite=peak(.45,.18),crouch=peak(.26,.19),land=peak(.66,.25);
 const step=sin(s.stride)*s.walk,heel=cos(s.stride)*s.walk,snap=(s.backhit?1:-1)*s.hit,settle=s.recoil||0;
 const x=round(bite*3+snap*3-2*crouch),y=round(-lift+2*crouch-2*abs(step)-2*bite+land+settle);
 p.stamp(x-14,y-10+2*step-2*bite+2*crouch,'r/rn......rr/.rr...rrrrr/..rrorrrrn/...rrnnnn');
 for(const d of [-1,1]){
   const fx=x-3.5+d*(2.5+2.4*step+2*bite),fy=y-4-3*max(0,d*heel);
   p.stamp(fx,fy,'rn/rrr/wyw')
 }
 p.stamp(x-8,y-13,'...rrrrrrrr/..roorrrrrrr/.rrrrrrrrrry/rrrrrrrrrrgy/rrrrrrrrggyy/nrrrrrgggyya/nnrrrgggyyaa/.nnrgggaaaa/..nnnnaaa');
 p.stamp(x-12-2*bite,y-16+lift*4-3*crouch-3*s.hit+3*land,'...w/..rrr/.roorr/rrooorrr/roroorrnr/nrnrrrnnnr/n..nn..nnn/...n.....n');
 const hx=x-1+4*bite+snap,hy=y-22+bite*(s.alt?2:5)+land-2*s.hit;
 p.stamp(hx,hy,'w.......w/ww.....ww/.yyrrryy/.rooorrr/rrorrrrrr/rrrkkkkrrrr/rrrkwgkrroorr/rrrkggkrrrkrk/nrrrkkrrrrrrr/.nrrrkkkkkk/.nnrgggggg/..nnaaaaa');
 if(bite>.25||crouch>.55)p.stamp(hx+5,hy+9,'kwwkkkw/kkkkkkk/yyggggr')
 if(s.hit>.5)p.stamp(hx+3,hy+6,'rrrr/kkkk')
}
})(window.FO);
