/* People and friends. Each costume is drawn in its own rig's local space.
   X, Y, Z and Q in a pattern are local dyes, from the principal colour to the trim.
   A pose is read-only with respect to the fight. No randomness or timers here. */
(function(){
'use strict'
if(!window.FO.fine)return
const {round:Q,min,max,abs,cos,sin,PI}=Math, F=window.FO.fine
const dyes=new Map()
function dyed(pattern,colors){
  let tones=dyes.get(pattern)
  if(!tones){ tones={}; dyes.set(pattern,tones) }
  return tones[colors] || (tones[colors]=pattern.replace(/[XYZQ]/g,ch=>colors['XYZQ'.indexOf(ch)]))
}
function ease(u){u=min(1,max(0,u));return u*u*(3-2*u)}
// Finer native brush for the companies. Pose and launch bearings still use
// the same limb lengths, so shields, casts and contacts stay registered.
// Legacy badges and props can use the old dyes beside new native stamps.
const craft=!!window.FO.flags.craft
// Only ?redraw=off reproduces the old repeated rows and columns.
const revised=!!window.FO.flags.redraw
const painted=revised&&!!window.FO.flags.painted
// A single light falls on the front of each fold. These are local pigment
// ramps (lit edge / body / turned plane / occlusion) for the moving limbs.
const clothLight={
  b:'iibd',i:'cibd',f:'wsfd',s:'wsfd',w:'Wwsf',j:'ajNM',h:'qhxN',
  d:'8fdk',m:'4NmG',r:'JrnH',n:'rnHG',t:'cted',e:'tBeA',B:'DCBA',
  C:'DCBA',p:'vpzd',z:'vpzk',o:'gorH',g:'wgjM',k:'fdkk'
}
// The far thigh sits inside the cast shadow. The near shin overlaps it
// during a pass. Both knees track the centre of mass, while the contact
// foot stays in world space through a wind-up, brace or recoil.
function strideLeg(p,side,x,y,toe,rise,bend,style){
  const near=side<0,plate=style==='plate'||style==='greave'
  const dye=plate?(near?'wsfd':'8fdd'):style==='hide'?(near?'4NMK':'NMKK'):(near?'8fdk':'fddk')
  const boot=style==='greave'?(near?'aNMK':'4NMK'):dye
  const floor=-Q(rise)-(near?0:1),ankle=toe-Q(1+rise*.35)
  const hip=x+side*3,legY=min(-12,y)
  const knee=Q(.52*hip+.48*toe+1+rise*.56+bend+(near?0:2))
  const ky=Q(min(floor-7,(legY+floor-5)*.5+rise*.15))
  p.line(hip-3,legY-3,knee-3,ky-3,dye[3],6)
  p.line(hip-3,legY-2,knee-3,ky-3,dye[2],5)
  if(near)p.line(hip-3,legY-2,knee-3,ky-2,dye[1],2)
  p.line(knee-2,ky-1,ankle-2,floor-5,boot[2],5)
  p.line(knee-2,ky-1,ankle-2,floor-5,boot[1],3)
  if(near)p.line(knee-2,ky,ankle-2,floor-5,boot[0])
  p.stamp(knee-3,ky-3,dyed(plate?'..YYY/.XXYYY/XYYYYZZ/YZZZZZZ/.ZZZQQ':'.YYYY/YZZZZZ/ZZZZZZ/.YZZZQ',dye))
  // On toe-off the heel comes around first, revealing the sole.
  p.stamp(ankle-2,floor-5,dyed(rise>1?
    'YYZZZ/ZYZZZZ/.QYYZZZ/..QYYYYZ/...QQQQQ':
    'YYYZZ/YZZZZZ/YYXXYYYZ/ZZYYYYZZZ/QQQQQQQQQ',boot))
}
const motifs=new Map()
function legacyMotif(pattern){
  let out=motifs.get(pattern)
  if(!out){
    const rows=[]
    for(const [i,row] of pattern.split('/').entries()){
      let line=''
      for(let j=0;j<row.length;j++)line+=(j%2?row[j]:row[j]+row[j])
      rows.push(line)
      if(!(i%2))rows.push(line)
    }
    out=rows.join('/')
    motifs.set(pattern,out)
  }
  return out
}
const pikeIds=new Set(['pikeman','pike_halberd','pike_impaler','pike_dread'])
// Leave six native pixels between the hem and the ankle. Seated and
// robed characters have their own ground contact and stay at the old bearing.
function standing(unit){
  return !/^(catapult|airwizard|waterwizard|firewizard|frostwizard|alch|priest|medic_prophet|medic_messiah)/.test(unit)
}
function company(ids,height,draw){
  if(!craft)return F.add(ids,height,draw)
  for(const unit of ids.split(' ')){
    if(pikeIds.has(unit)){
      F.add(unit,45,pikeman)
      continue
    }
    const upright=standing(unit)
    F.add(unit,Q(height*1.5)+(upright?6:0),(native,id,s)=>{
      const p={native,upright,revised,
        stamp:revised ? native.stamp : (x,y,tile)=>native.stamp(x*1.5,y*1.5,legacyMotif(tile)),
        line:(x,y,u,v,c,r=1)=>native.line(x*1.5,y*1.5,u*1.5,v*1.5,c,r*1.5),
        box:(x,y,w,h,c)=>native.box(x*1.5,y*1.5,w*1.5,h*1.5,c)}
      const point=draw(p,id,s)
      if(point){
        const bearing=point.shield||point
        bearing.x*=1.5;bearing.y*=1.5
      }
      return point
    })
  }
}
function pose(p,s,legRoom=0){
  const native=p.native
  const paint=painted&&native
  const {time:t,walk:w,stride:gait,swing:a,hit}=s
  const swing=w*cos(gait),lift=w*sin(gait)
  const beat=(l,h,r)=>ease((a-l)/(h-l))-ease((a-h)/(r-h))
  const wind=beat(0,.26,.44),strike=beat(.29,.45,.73),recover=beat(.47,.65,1)
  const id=s.def.id,handed=s.alt?-1:1,settle=s.recoil||0
  const flinch=(s.backhit?-1:1)*(hit-.6*settle)
  const runner=s.def.speed>82,engine=s.def.ai==='engine'
  const caster=s.def.attack.type==='heal'||id.endsWith('wizard')||id.includes('wizard_')
  const hold=beat(.06,.31,.45),whip=beat(.27,.395,.58),letGo=beat(.45,.53,.69),reload=beat(.54,.78,1)
  const blink=hit>.5||t>0&&t%4.3<.115
  const breath=sin(t*2.9)*(1-w)*(1-hit)*(1-strike)
  const idle=sin(t*3.7)*(1-w)*(1-hit)*(1-ease(a/.12))
  const guard=s.brace||0
  const turn=paint?Q((runner?1.7:1.1)*swing+2*strike-wind-flinch):0
  // Separate the planted foot, the hip and the carried weight. The
  // engines stay on their axles and the robes clear the ground on a cast.
  const stagger=flinch*(1-.62*strike)
  const x=engine?0:Q((runner?4:2)*strike-(caster?2:1)*wind-3*stagger+.7*swing-guard)
  const y=(p.upright?-4:-legRoom)+(engine?0:Q(-abs(lift)*(runner?2.7:1.65)+(caster?-1:runner?2:1)*wind+.6*recover-hit+settle-.7*max(0,breath)+2*guard+(p.upright?1.3*strike:0)))
  function A(u,v,pattern,ink){p.stamp(x+Q(u),y+Q(v),ink?dyed(pattern,ink):pattern)}
  function L(u,v,i,j,col,n=1){p.line(x+Q(u),y+Q(v),x+Q(i),y+Q(j),col,n)}
  function B(u,v,b,h,col){p.box(x+Q(u),y+Q(v),b,h,col)}
  // T, P, D are native tile, patch and stroke, relative to the hip.
  const cx=Q(x*1.5),cy=Q(y*1.5)
  function T(u,v,tile,ink){native.stamp(cx+Q(u),cy+Q(v),ink?dyed(tile,ink):tile)}
  function P(u,v,b,h,col){native.box(cx+Q(u),cy+Q(v),b,h,col)}
  function D(u,v,i,j,col,n=1){native.line(cx+Q(u),cy+Q(v),cx+Q(i),cy+Q(j),col,n)}
  function feet(side=3,pace=2.5,col='d',toe='kkk/dddk/kkkkk'){
    if(paint){
      const style=col==='f'?'plate':col==='m'||col==='j'?'hide':'cloth'
      const span=(side+3.25+2.5*guard+wind)*(1-w)+(pace+5+(runner?2:0))*swing
      for(const j of [1,-1]){
        const up=max(0,-lift*j)*(1-.7*guard)
        const reach=j>0?(runner?8:5)*strike+2*recover:-wind
        const catchStep=(s.backhit?j>0:j<0)?j*settle*4:0
        const toeX=Q(j*span+reach-3*up+catchStep)
        strideLeg(native,j,cx-turn,cy-10,toeX,up*(runner?7:5),2*wind+2*guard+strike,style)
      }
      return
    }
    if(native){
      const metal=col==='f'||toe.startsWith('ss')
      const dye=metal?'fswd':col==='m'?'MN4K':col==='j'?'mjay':'dffk'
      const boots=dyed('YYYYY/YZYYX/XXXXXXY/XXXXXXXX/QQQQQQQQQ',dye)
      for(const j of [-1,1]){
        const bent=max(0,-lift*j)*(1-.67*guard)
        const plant=j>0?(runner?7:4)*strike+recover:0
        const catchStep=(s.backhit?j>0:j<0)?j*settle*4:0
        const stance=((side+.9)*(1-.72*w)+(pace+(runner?4:2.65))*swing+wind)*1.5
        const u=Q(j*(stance*(1-.84*guard)+(side+3)*guard*1.5)-2*bent+plant+catchStep)
        const sole=Q(-5-(runner?7:4)*bent)
        const knee=Q((cx+u)*.5+j+2+4*bent+2*wind+2*guard+1.5*strike)
        const high=Q(sole-6+bent+1.5*guard+strike)
        native.line(cx+j*3-3,cy-11,knee-3,high-2,'k',7)
        native.line(cx+j*3-2,cy-11,knee-2,high-1,col,5)
        native.line(knee-2,high,u-2,sole,'k',5)
        native.line(knee-1,high,u-1,sole,dye[0],3)
        native.stamp(knee-3,high-1,dyed(j>0?'.YYYY/XXXXXY/XXXXXX':'.ZZYY/YYYXXY/YXXXXX/.XXXX',dye))
        native.stamp(u-3,sole,boots)
      }
      return
    }

    if(legRoom){
      if(painted){
        // Preserve the Friends' individual trousers, shoes and exposed
        // knees. A small turn at the ankle keeps the legs apart in stride.
        for(const j of [1,-1]){
          const near=j<0,up=max(0,-lift*j),span=(side+2)*(1-w)+(pace+3.5)*swing
          const foot=Q(j*span+(near?-wind-2*settle:4*strike+recover)-2*up)
          const v=-3-Q(4*up)-(near?0:1),ky=Q((y-8+v)*.5-1-up)
          const knee=Q((x+foot)*.5+(near?1:3)+up*3+wind+strike)
          const shade=col==='x'?'O':col==='5'?'5':'k'
          const light=col==='x'?'q':col==='5'?'K':col==='K'?'d':'f'
          p.line(x+2*j-2,y-9,knee-2,ky-2,shade,5)
          p.line(x+2*j-2,y-9,knee-2,ky-2,col,4)
          p.line(knee-2,ky-1,foot-2,v-1,shade,4)
          p.line(knee-2,ky-1,foot-2,v-1,col,3)
          if(near)p.line(knee-2,ky-1,foot-2,v-1,light)
          p.stamp(foot-2,v,toe)
        }
        return
      }
      for(const j of [-1,1]){
        const liftToe=max(0,-lift*j)
        const foot=Q(j*((side+1.5)*(1-.72*w)+(pace+1.8)*swing+wind)+
          (j>0?4*strike+recover:0)-3*liftToe)
        const knee=Q((x+foot)*.5+j+3*liftToe+1+strike),v=Q(-3-4*liftToe)
        const lower=col==='x'?'h':col==='5'?'5':'d'
        p.line(x+2*j-2,y-8,knee-2,v-4,col,5)
        p.line(knee-2,v-4,foot-2,v,col,4)
        p.line(knee-1,v-4,foot-1,v,lower,2)
        p.stamp(foot-2,v,toe)
      }
      return
    }
    for(const j of [-1,1]){
      const bent=max(0,-lift*j)*(1-.65*guard),plant=j>0?(runner?5:3)*strike+recover:0
      const catchFoot=(s.backhit?j>0:j<0)?3*j*settle:0
      const width=side*(1-.78*w)+(pace+(runner?4:2.6))*swing+wind
      const u=Q(j*(width*(1-.85*guard)+(side+3)*guard)-bent+plant+catchFoot)
      const v=-3-Q((runner?5:3)*bent),knee=Q((x+u)*.5+j+3*bent+2*wind+guard)
      p.line(x+j*2-1,y-7,knee,v-2,col,3)
      p.line(knee,v-2,u-1,v,col,3)
      p.stamp(u-1,v,toe)
    }
  }
  function tunic(ink){
    if(paint){
      // Shoulder roll and a counter-rotating waist. Keep the buckle
      // off-centre so the front panel wraps around the supporting leg.
      T(-9+turn,-19,'....ZZZXXXXX/...ZZZXXXXXXXYY/..ZZXXXXYYYYXXYY/.ZXXXXXYYYYYXXXYY/XXXXXXYYXXXXXXXXYY/XXXXXXYXXXXXZZXXYY/YXXXYYXXXXXZZXXYYY/.YYYYYXXXXXXXXYYY/..YYYYXXXXXXYYYYY/...YYYYXXXXYYYYY/....YYYYYYYYYYY',ink)
      T(-8-turn,-11,'..MMNNNNNNNNMMM/.MNNNNNNNQQQQMM/.MMMMMMMMQYYQMM/.YXXXXYYYQQQQXY/.XXZZXXXXXYYXXYY/XXZZXXXXXXYYYXXYY/XZXXXXXXYY.YYYXYY/YXXXXYYY....YYYXY/YYY...........YYY',ink)
      return
    }
    if(native){
      T(-9,-18,'....YYYYYYYYYYY/..ZZZXYYYYYYYXXY/.ZZXXXXkkkkXXXXXYY/ZZXXXXXXQXXXXXXXYY/ZXXXXXYYQXXXXXXXYY/YXXXXXYYXXXXXXXYYY/.YYYXXYYXXXXXXYYYY/..YYXXXXXXXXXXYYY/..kkkkkkQQQQkkkkk/..kYYYYYQyyQYYYk/..kkkXXXQQQQXXkk/..YXXXXXYYYYXYYY/.YXXXZZXYY.XXYYYY/.YYXXXXYY...YYYYY',ink)
      return
    }

    A(-6,-12,'..XXXXXXXX/.ZZXXXXXYYY/ZZXXXXXXXYYY/YYXXXXXXYYYY/.YYXXYYYYYY/..kkkkQQkkk/..XXXXQQXXY/.XXXXYYXXYYY/.YYYYY.YYYYY',ink)
  }
  function robe(ink){
    if(paint){
      // A trailing outer fold rolls over a dark underskirt. The shorter
      // front panel lifts independently, exposing the stepping boot.
      const drag=Q(4*w+5*strike+2*flinch-3*recover)
      const foot=Q(4+4*swing+3*strike),heel=Q(2*max(0,-lift)+wind)
      native.stamp(foot-2,-4-heel,'MMM/NNNNNN/MMNNNNMM/KKKKKKKK')
      for(let i=0;i<13;i++){
        const f=i/12,drop=f*f,y=i-13
        const start=Q(-6-(5+drag)*drop-turn*f),fold=Q(-2-3*drop-drag*f)
        const tip=Q(6+3*f+2*swing*drop-turn*f)
        P(start,y,tip-start,1,ink[1])
        P(start+1,y,fold-start-1,1,ink[0])
        if(i<9)P(start+1,y,2,1,ink[2])
        if(i<11){
          const edge=Q(4-3*drop-drag*drop)
          P(fold+2,y,edge-fold,1,i===10?ink[3]:ink[0])
          P(fold+2,y,2,1,i===10?ink[3]:ink[2])
          P(tip-2,y,2,1,ink[0])
        }
        if(i===11)P(start,y,fold-start+1,1,ink[3])
      }
      T(-8,-19,'...ZZZXXXXXXX/..ZZXXXXYYYYYY/.ZZXXXXYYYYXXYY/ZXXXXXYYYYQXXYY/XXXXXXYYYQXXXXYY/YXXXXYYYQXXXXXYY/.YXXYYYQXXXXXXYY/.YYYYYQXXXXXXYY/..YYYQXXXXYYYY/..YYYXXXXYYYYY/..XXXXXXXQQQYY/..YYYYYYYQQQYY',ink)
      return
    }
    if(native){
      // Swing the far hem before the leading sleeve finishes its follow-through.
      const lag=Q(3*w+4*strike+3*flinch-3*recover)
      for(let i=0;i<10;i++){
        const fall=i/9,u=Q(-8-lag*fall*fall-2*fall),v=i-10
        P(u,v,17+Q(fall*4),1,ink[1])
        for(let j=0;j<3;j++){
          const at=u+1+j*6+Q(fall*(j-1))
          P(at,v,4+Q(fall),1,i>7?ink[3]:ink[0])
          if(i<7)P(at,v,1,1,ink[2])
        }
      }
      T(-8,-19,'....XXXXXXXXXY/...ZZZXXXXXXXYY/..ZZZXXXXXXXXYYY/.ZZXXXXYYYYXXXYYY/.ZXXXYYYQQYYXXYYY/XXXXYYQYYYYQXXYYY/XXYYYQXXXXXXQXYYY/YXXXQXXXXXXXQXYY/.YYYYXXXXXXXXYY/.QQQQQQQZZQQQQQ/.YYYYYYQYYQYYYY/..YYXXXQQQQXXYY',ink)
      return
    }

    // A delayed hem swing gives robed figures a visible travelling foot.
    const drag=Q(4*w+4*strike+3*flinch-3*recover)
    if(drag){
      const j=drag>0?-1:1
      L(j*3,-8,j*6-drag,-3+lift,ink[1],3)
      L(j*4,-6,j*6-drag,-3+lift,ink[0],2)
      B(j*6-drag,-2+lift,3,1,ink[3])
    }
    A(-7,-12,'....XXXXXXX/...ZZZXXXYYY/..XXXXXXXXYYY/..XXXXXXXXYYY/..QQQQQQQQQQQ/..YYYYYYYYYYY/..XXZXXXXXXYY/.XXYZXXXXYXYYY/.XXYZXXXXYXYYY/XXYYXXXXYYXYYYY/QQQQQQQQQQQQQQQ/YYYXXXXYYYYYYYY',ink)
  }
  // Face the viewer three-quarters on. One lowered brow, one ear in shadow.
  function face(col='h',brow=true){
    if(paint){
      const tone=col==='h'?'hxqN':'OPRN'
      T(-6,-28,'....MMMMMMMM/...MNNNNNNNMM/..MNNNNNMMYYYY/.MNNNMYYYYYXXX/.MNNMYYXXXXXXXX/MMNMYYXXZZZXXXX/MMMMYYXXZZXXXXX/.YYMYYXXZZXXXYY/YXXMYXXXZZXXXXXZ/YZYMYXXXXXXXXXXY/.YYMYYXXXXXXYYY/..QYYYYXXYYYYY/...QQYYYYXXXXY/.....QQYYYYYY',tone)
      if(brow)T(1,-24,wind>.4||strike>.3?'MM/.MKKKK':'MMKKKK')
      T(3,-22,blink?'KKK':'wKK/.KK')
      if(hit>.35)T(5,-18,'MM/MnM')
      else T(4,-18,wind>.36?'MMM/.ww':'MMM')
      return
    }
    if(native){
      const dark=col!=='h'
      // Keep one open edge at the temple, a brow aimed down the line
      // and a projecting nose. At field scale two frontal eyes merge.
      T(-6,-28,'....MMMMMMMM/...MNNNNNMMMY/..MMNMYYYYYYYY/.MNNMYYXXXXXXY/.MNNMYYYYXXXXY/MMNMYYXXXXXXXY/MMMMYXXXXXXXXY/YXMMYXXXXXXXXXY/YZYMYXXXXXXXXYXY/.YYMYYXXXXXXXXYY/..YYMYYXXXXXYY/...YYYYYXXXXXZ/....MYYYYYXXXZ/.....MMYYYYYY',dark?'PNO':'qhx')
      if(brow)T(1,-24,wind>.45||strike>.25?'KKK...../..KKKK':'KKKKK')
      T(3,-22,blink?'.../KKK':'wKK/wKK')
      if(hit>.35)T(5,-18,'MM/MnM')
      else T(4,-18,wind>.36?'MMMM/.ww':'MMMM')
      return
    }

    A(-4,-18,'..XXXXXXXX/.XXXXXXYYXX/YXXkkXXXkkX/YXXXkXXXXkX/XXYXXXXXZZX/.YYXXXXXXXX/..YYXXXkkX/...YYYYYY',col==='h'?'haj':'jam')
    if(!brow)B(-1,-16,7,1,col)
    if(blink)B(-1,-15,7,1,col)
  }
  function arm(u,v,col='m',hand='h',near=false){
    if(paint){
      const ax=(near?-7:5)+(near?turn:-turn),ay=-15+Q((near?1:-1)*(swing-wind))
      const bx=Q(u*1.5),by=Q(v*1.5)
      const slack=max(0,1-Math.hypot(ax-bx,ay-by)/22)
      const ex=Q((ax+bx)*.5-(near?2.5:0)-slack*(3+2*wind)-2*flinch+turn)
      const ey=Q((ay+by)*.5+slack*(6+recover)+1-hit)
      const sleeve=clothLight[col]||col+col+'fd'
      D(ax-3,ay-3,ex-3,ey-3,sleeve[2],6)
      D(ax-2,ay-3,ex-2,ey-3,sleeve[1],4)
      T(ax-4,ay-3,dyed(near?'..XXXYY/.XXYYYYY/XYYYYYZZ/YYYZZZZZ/YZZZZZZQ/.ZZZQQQ':'..YYYY/.YYYYZZ/YYYZZZZ/YYZZZZZ/.ZZZZQ',sleeve))
      D(ex-2,ey-2,bx-2,by-2,sleeve[2],5)
      D(ex-2,ey-2,bx-2,by-2,sleeve[1],3)
      D(ex-1,ey-2,bx-1,by-2,sleeve[0])
      const grip=hand==='h'?'qhxN':hand==='s'?'wsfd':hand==='j'?'ajNM':hand+'sfd'
      T(bx-2,by-2,'.XXYY/XYYYZZ/YYZZZZ/.YZZQ/..QQ',grip)
      return
    }
    if(native){
      const ax=near?-8:6,ay=-14,bx=Q(u*1.5),by=Q(v*1.5)
      const slack=max(0,1-(abs(bx-ax)+abs(by-ay))/24)
      const elbow=Q((ax+bx)*.5-(near?3:-1)-slack*(2+3*wind)-3*flinch)
      const height=Q((by+ay)*.5+slack*(5+recover)+2-2*hit)
      const dark=col==='w'?'s':col==='h'?'x':col==='j'?'M':col==='t'?'e':'d'
      const edge=col==='w'?'W':col==='h'?'q':col==='j'?'a':col==='t'?'c':col==='r'?'o':col==='b'?'i':'s'
      D(ax-2,ay-2,elbow-2,height-2,dark,6)
      D(ax-2,ay-2,elbow-2,height-2,col,4)
      D(ax-1,ay-2,elbow-1,height-2,edge)
      D(elbow-2,height-2,bx-2,by-2,dark,5)
      D(elbow-2,height-2,bx-2,by-2,col,3)
      const grip=hand==='h'?'hqxm':hand==='s'?'swfd':hand==='j'?'jaNM':hand+'sdd'
      T(bx-2,by-2,'.QYYQ/QYXXXQ/QXXXZQ/.ZXZZ/.QZZQ',grip)
      return
    }

    const shoulder=near?-5:3
    const bend=max(0,1-(abs(u-shoulder)+abs(v+10))/13)
    const elbow=(shoulder+u)*.5-bend*(1+wind*2)-2*flinch,height=(v-10)*.5+bend*(3+recover)-2*hit
    L(shoulder,-10,elbow,height,col,3)
    L(elbow,height,u-1,v,col,3)
    A(u-1,v-1,'.XX/XXX/XXX/.YY',hand+(hand==='h'?'j':'d'))
  }
  function cape(hi,lo,len=10,level=-12){
    if(paint){
      const size=Q(len*1.5),shadow=(clothLight[lo]||'ffdd')[3]
      for(let i=0;i<size;i++){
        const u=i/size,ripple=sin(t*4.5-u*5)*u
        const drift=beat(.23+.21*u,.42+.24*u,.75+.24*u)
        const x=-5-i,y=Q(1.5*level+i*(.39-.44*w-.45*drift+flinch*.23)+ripple*(1+2*w+drift))
        const h=Q(11-7*u*u-1.5*ripple)
        P(x,y,1,h,shadow)
        P(x,y,1,h-2,lo)
        P(x,y,1,Q((1-u)*4-ripple),hi)
        if(i>size*.55)P(x+3,y+h-1,1,2,lo)
      }
      return
    }
    if(native){
      const n=Q(len*1.5)
      for(let i=0;i<n;i++){
        const phase=i/n,delay=beat(.27+.18*phase,.46+.17*phase,.73+.23*phase)
        const crest=sin(t*5-.31*i),start=Q(level*1.5+i*(.34-w*.47-delay*.53+flinch*.32)+crest*(1+w*.8))
        const tail=Q(11-6*phase+1.4*sin(.47*i+2*t)),u=-5-i
        P(u,start,1,tail,lo)
        P(u,start,1,2+Q((1+crest)*1.25),hi)
        if(phase>.23&&phase<.91)P(u,start+tail-2,1,1,hi)
      }
      return
    }

    for(let i=0;i<len;i++){
      const delay=i/len,drag=beat(.27+.18*delay,.46+.17*delay,.73+.23*delay)
      const u=-4-i,v=level+i*(.43-w*.43-drag*.49+flinch*.36)+sin(5*t-.44*i)*(1+w*.42+drag*.8)
      B(u,v,2,Q(6-i*3/len),lo);B(u,v,2,2,hi)
    }
  }
  function helm(ink){
    if(paint){
      // Convex brow with a single recessed eye. The metal turns away
      // below the cheek and leaves the face opening in deep shadow.
      T(-8,-32,'......XXXXXX/....ZZZZZXXXXY/...ZZZZXXXXXXYY/..ZZZXXXXXXXXYYY/.ZZZXXXXXXXYYYXY/.ZZXXXXXXYYYYYXX/XXXXXXYYXXXXXXXXX/XXXXXZZZZZZXXXXXXX/XXXYYYYYYYXXXXXXXX/YXXXYkkkkkkkkkkkY/YXXYYkkkkkkkkkkXY/.YXXYYkkkkkkkkkXY/.YYXXXYkkkkkkkkY/..YYXXXYYkkkkkXY/...YYXXXXXYYkXY/.....YYYXXXXYY/.......YYYYYY',ink)
      if(!blink)T(2,-23,'wQQQ/.QQ',ink)
      return
    }
    if(native){
      T(-9,-32,'.....XXXXXXXXXX/...ZZZXXXXXXXXXXY/..ZZZXXXXXXZXXXXYY/.ZZZXXXXXXXZXXXXYYY/.ZZXXXXXXXZZXXXXYYY/ZXXXXXXXXXZXXXXXYYY/ZZZZXXXXXXZZZXXXXYY/XXXXXXXYYYYYYYYYYXY/YYXXXXYkkkkkkkkkkkk/.YXXXYYkQQQkkkQQQk/.YXXYXYkkQQkkkQQkk/.YYYXXYkkkkkkkkkkk/..YYXXYYXXXYXXYXXY/..YYXXYYXXXYXXYXXY/...YXXXYYYYYYYYYY/...YYYYXXXXXXXXY/.....YYYYYYYYYY',ink)
      if(blink)P(-1,-23,9,1,'k')
      return
    }

    A(-5,-21,'...ZZZZXX/..ZZXXXXXX/.ZXXXXXXXXX/XXXXXXXXXXXX/XXYYYYYYYYYY/YYXXkkkkkkkk/.YXXkkQQkkQ/.YYXkXXkkXX/.YYXkXXkkXX/..YYkXXXkX/...YkYXXX',ink)
  }
  function hood(ink){
    if(paint){
      T(-9,-31,'.......XXXXXX/.....ZZXXXXXXY/...ZZZXXXXXXXXY/..ZZXXXXXYYYXXYY/.ZZXXXXYYYkkkYYY/.ZXXXYYYkkkkkkkk/XXXXYYYkkkkkkkkkk/XXXYYYkkkkkkkkkkk/XXYYYkkkkkkkkkkkk/XYYYkkkkkkkkkkkkk/YXXYYkkkkkkkkkkk/YXXXYYkkkkkkkkk/YZXXXXYYYkkkkkY/.YZZXXXXXYYYYYY/..YYYXXXXXXXXY/....YYYYYYYY',ink)
      if(!blink)T(0,-23,'QQQ...QQ/.QQ....Q',ink)
      return
    }
    if(native){
      T(-9,-31,'.......XXXXXX/.....ZXXXXXXXX/...ZZXXXXXXXXXY/..ZZZXXXXXXXXYYY/.ZZZXXXXXYYYYYYYY/.ZZXXXXYYYkkkkkkk/XXXXXXYYkkkkkkkkkk/XXYXXYYkkkkkkkkkkk/XYXXYYkkQQQkkkQQQk/YXXXYYkkkQQkkkQQkk/YXXXYYkkkkkkkkkkk/YXXXXYYkkkkkkkkk/.YXXXXYYYYYYYYYY/.YYXXXXXXXZZZZZY/..YYZZXXXXXXXXYY/....YYYYYYYYYY',ink)
      if(blink)P(-1,-23,9,1,'k')
      return
    }

    A(-6,-20,'....XXXXX/..ZZXXXXXX/.ZZXXXXXXYY/.XXXXYYYYYYX/XXXXYkkkkkkk/XXXYkkQQkkQQ/XXXYkkQQkkQQ/XXXYkkkkkkkk/.XXYkkkkkkk/.YXXYYYYYY/..YXXXXXYYY',ink)
  }
  function crown(u,v){
    if(native){
      T(u*1.5,v*1.5,'.......w/y.....ywy.....w/yg....ygg....yg/.ggy.yyggy..ygg/.gyggggggggygg/.ygggggggggggg/.ggorrwwrroogg/..yyggggggggy/..jjjjjjjjjjj')
      return
    }

    A(u,v,'g....w....g/gg..gyg..gg/yg..ggg..gy/ygggggggggg/.guggrggug/.yyyyyyyyy')
  }
  // Favour a readable arc at 1x. A held object passes above the head before release.
  function toss(){
    const up=beat(.03,.17,.27)+beat(.27,.36,.45)
    const sidearm=handed<0&&id!=='javelin'
    return [Q(9-20*wind+6*strike-swing-8*reload-3*flinch+(native?4*(1-wind-strike):0)),
      Q(-9-8*wind-(sidearm?1:5)*strike-(sidearm?9:12)*up+3*recover-3*hit)]
  }
  function flame(u,v,big=0){
    if(native){
      const flick=sin(t*11+u),lean=Q(1.6*flick-2*strike+2*wind)
      const fx=Q(1.5*u),fy=Q(1.5*v)
      D(fx-1+lean,fy-(big?15:10),fx-1,fy-6,'o',2)
      T(fx-(big?6:4),fy-(big?13:10),big?'.....o/.....oo...r/..r..oo..or/..ro.ogo.oo/..rogggooor/.orogyggoog/.roogyyggogr/roogyyyyggor/rogyywwyygor/rogywwwwygor/.oggywwyygor/.roggyyggor/..roggggor/....roor':'...o/...oo/.r.og..r/.ooggo.o/.rogygoo/roogyygor/rogywygor/rogywwgor/.rogygor/..roogor/...rrr')
      return
    }

    if(big)A(u-5,v-9,'.r...o/..roooo...r/.rooogo..r/rrrogggoor/rogggyggor/roggyygggo/rogywyggor/.rgyyggor/..roggor/....or')
    else A(u-3,v-6,'...o/.o.oo/.oogo/rogggo/rogwgo/.oygo/..oo')
    A(u-1+sin(t*10+u),v-(big?12:8),'.o/oo/og/og')
  }
  return {p,t,w,x,y,a,swing,lift,wind,strike,recover,hit,beat,blink,handed,idle,flinch,hold,whip,letGo,reload,T,P,D,A,L,B,feet,tunic,robe,face,arm,cape,helm,hood,crown,toss,flame}
}

// A broad straw brim and a blue shirt, then three wildly different trades.
company('peasant peasant_torch peasant_arson peasant_wicker peasant_mudlark peasant_bogman peasant_slinger builder builder_engineer builder_garrison',24,(p,id,s)=>{
  const {T,P,D,A,B,L,t,w,swing,wind,strike,feet,tunic,arm,face,toss,flame,a,x:ox,y:oy,handed,flinch,hit,recover,whip,letGo,hold,idle}=pose(p,s)
  const ash=id==='peasant_arson',torch=id==='peasant_torch',bog=id==='peasant_bogman',sling=id==='peasant_slinger'
  const u=Q(8+strike*(bog?8:5)-wind*3-3*flinch),v=Q(-9-5*wind+swing+handed*2*strike-2*hit+2*recover+.78*idle)
  feet(3,2.4,'m','mmm/mjjj/kkkk')
  if(id==='peasant_wicker'){
    for(const side of [-1,1]){
      const h=side*(11+5*strike-5*wind-3*hit),r=-13-8*wind+2*swing*side+side*handed*6*strike+4*recover
      L(0,-12,h,r,'m',3)
      if(craft){
        const grip=Q(h*1.5),ry=Q(r*1.5)
        D(4*side,-17,grip,ry,'j',2)
        T(grip-3,ry-7,'j..j..j...j/j..j..j..j/jj.j.jj.j/ajjjjjjj/jmjjjjj/ajajjaj/mmjjjm/.yyyj')
      }else A(h-2,r-4,'j.j.j/jjjjj/.ggg/.jjj/.ggg/.jjj')
    }
    A(-7,-21,'g..j...j...j..g/.j.j.j.j.j.j.j/..jjjjjjjjjjj/..yyggggggggy/...jjjjjjjjj/..jjkkkjkkkj/..jjkokjkokj/.ggggggggggggg/.jjjjjkkkjjjjj/..jgjgjgjgjgj/..mjmjmjmjmjm/..ggggggggggg/..jmjmjmjmjmj/..ggggggggggg/.jjjmjmjmjmjjj/.j.j.j.j.j.j.j')
    flame(0,-15,0);A(-2,-17,'jjjjjjjjj/jkkkjkkkj/jkgkjkgkj/jjjjjjjjj')
    if(craft)T(-8,-26,'jjjjjjjjjjjjjjjjj/NNNNNNNNNNNNNNNNN/ajkkkkkkjkkkkkkjm/ajkrggkkjkkrggkjm/ajkkoykkjkkoykkjm/NNNNNNNNNNNNNNNNN')
    return
  }
  if(id.startsWith('builder')){
    const engineer=id==='builder_engineer',fort=id==='builder_garrison'
    const liftTool=p.revised&&!fort
    const grip=Q(20+3*strike-6*wind-flinch),high=Q(v*1.5-11*wind-6*whip)
    const top=Q(grip+5+8*strike-19*wind+5*whip-2*flinch)
    const end=Q(high-14+19*strike+7*recover-2*wind)
    const col=engineer?'t':'b'
    const bx=Q(grip+(grip-top)*.29),by=Q(high+(high-end)*.29)
    const twoHands=liftTool&&hold+whip+strike>.2
    if(p.revised&&engineer){
      // Three iron-tipped stakes share the pack's heel. The outer one
      // springs away from the shoulder on the downstroke.
      for(let i=0;i<3;i++){
        const dx=Q(-21+i*5+(i===0?2*swing-3*strike+3*flinch:0)),dy=-32-i*3
        D(dx,dy,-15+2*i,-11,'M',4)
        D(dx,dy,-15+2*i,-11,'j',2)
        T(dx,dy-4,'.w/.ws/sssf/sfff/dddd/ajNM')
      }
    }
    tunic(engineer?'etlt':fort?'fdsg':'ibwg')
    if(twoHands&&by<-20)arm(bx/1.5,by/1.5,col,'h',true)
    face()
    if(craft){
      T(-10,-36,'........ggggg/.....ggywwyyyg/....gygygggyggj/...gyyggggggggjj/..gyyyggggggggjju/..ggggggggggggjuu/.ggygggggggggjjuu/.gggjuuugguguuujjjjj/gyyyggggggggggggggggg/ggggjjjjjjjjjjjjjjjj/.NNNNNNNNNNNNNNNN')
      T(-3,-18,'..NNN.....NNN/.NNjNNNNNNjjjN/NMM..NNNNNN.NM')
      if(engineer)T(-7,-40,'.....sss/....sgygs/....sgggs/.....fff')
      if(fort)T(-10,-37,'......sfffs/......sdffs/.....sffddfs')
    }else A(-6,-23,'...gggyggg/..gyygygggg/.ggygugggggg/.gggguggggggg/ggggggggggggggg/uuuuuuuuuuuuuuu')
    if(engineer){
      if(p.revised){
        T(-8,-26,'MMMffffffMMMfffffMM/NMswcccsfMMswcccsfM/.MswcctsfMMswcctsf/..sccttsf..sccttsf/..ffssff....ffssf')
        T(-21,-22,'..D..D...D/..DCDCD.DC/D.DCCCCCCCDC/.DDCCCBBDDCC/..BBBCBCBB/..NNNNNNNNNN/.jjjjjjjjjjN/.NMMMMMMMNMM/.NjNNN4NNNNM/.NNNNNNNNNNM/.NNNNNNMNMMM/.yyggggggggj/.jjjjjjjjjjM/.NNNNNNMNNMM/..NNNNMMMMM/..MMMMMMM')
      }else{
        A(-6,-18,'kkkkkkkkkkkkk/dddwwckkwwcck/..kccckkccckk/...kkk..kkk')
        A(-11,-18,'...l/.l.l.e/..lll/..llee/l..ttll/..CCCCC/.mmmmmm/.jmmmjm/.jmmmjm/.gggggg/.jmmmjm/.jmmmjm')
      }
    }
    if(fort){
      const [x,y]=toss()
      arm(x,y)
      if(p.revised){
        T(-9,-31,'rrrrroorrrrrrrrn/nnnrrrrrrrnnnnnnn')
        if(a<.45||a>.84){
          const bx=Q(1.5*x),by=Q(1.5*y)
          T(bx-5,by-9,'...wwsss/..wsssss8/.wsssss88f/ssssss888ff/sss88888fff/s88888ffffd/.8fffffffdd/..ffdddddd')
          T(bx-2,by-2,'qqhhh/xhhhx')
        }
        T(-17,-23,'....sss8/...sss8ff/.wss8ffffdd/wss8fddsssf/s8ffddss8fff/ffdddf88fffd/ddd..ffffffd')
      }else{
        if(a<.45||a>.84)A(x-3,y-5,'..sss/.ssssf/ssffff/sfffdd/.dddd')
      }
      if(craft){
        T(-16,-18,'yyyyy...yyyya....yyyya/ajjjj...ajjjj....ajjjj/ajjjj...ajjjj....ajjjj/ajjNj...ajjjj....ajjjN/ajjNjajjNjajjNajjNajjN/mmmNmNmmmNmmmNmmmNmmmm/sgsssssgssssgsssgsssgf/fffffffffffffffffffffd/ajjNjajjjNajjjNajjjNaN/ajjNjajjjNajjjNajjjNaN/ajjNjajNjNajjNNajjjNaN/jjjNjajjNNajjNNajNjNaN/jNjNjajjNNjjjNNjjNjNaN/NNNNNNNNNNNNNNNNNNNNNN')
        const hinge=Q(5*wind-3*strike)
        T(-11+hinge,-16,'..MM/..sss/ffsssff/sssgssf/.fffff')
      }else A(-11,-13,'jjjj..jjjj..jjjj/jjjj..jjjj..jjjj/jjjjjjjjjjjjjjjj/jmjmmmmjmmjmmjmj/jmjjjjmjjjjmjjjm/jmjmmmjmjmjmjmjm/jjjjjjjjjjjjjjjj/jmjmjmjmjmjmjmjm/jmjmjmjmjmjmjmjm/jmjmjmjmjmjmjmjm/jmjmjmjmjmjmjmjm')
      return {x:ox+x,y:oy+y-3}
    }else{
      if(liftTool){
        D(bx-1,by-1,top-1,end-1,'M',3)
        D(bx-1,by-1,top-1,end-1,'a')
        if(engineer){
          T(top-7,end-7,'..w.........s/.ws.........sf/wss.........ss/ws8.........8s/s88s.......s88/s88ssssssss88f/.s8ffffffff8f/.f888888888ff/..ffffffffff/...dffffffd/....ddsffd/.....8ssf')
        }else if(strike>.47||recover>.45){
          T(top-5,end-8,'...sssssss/..wwsssssff/..wsssff88f/...ssfdf88/....sfdf88/....sfdf88/..ffsfdf88f/.ffssfdf88f/ffssssss88f/f...ssssff/....sssfff/..wwsssssff/..wssssssff/..fffffffff')
        }else{
          T(top-10,end-4,'...wwwwssssssssss/.wwsssssfffffsssssf/wsssssff8ss8ffssssf/ssssssff8ss8ff8888f/fff8ssssfffffsssssf/.ff..ffffffffffffff/.f....ddffdd..fffff/........ssff')
        }
        arm(grip/1.5,high/1.5,col)
        if(twoHands&&by>=-20)arm(bx/1.5,by/1.5,col,'h',true)
        T(-11,-14,'.ajjjjjN/ajjjjNNNN/jjjjNNNNM/NjjggNNNM/MNNyyNNMM/MNNNNNNNM/MNNjNNNNM/.MNNNNMM/..MMMMM')
        return
      }
      const tx=u+Q(1+8*strike-10*wind+6*whip-7*flinch),ty=v-9+Q(12*strike-5*whip+6*recover)
      L(u,v+3,craft?min(29,tx):tx,ty,'m',2);arm(u,v,engineer?'t':'b')
      if(craft){
        T(Q(min(29,tx)*1.5)-7,Q(ty*1.5)-4,engineer?'...w.......w/..ws.......sw/.wss.......ssw/.sss.......sss/.sfswwwwwwwffs/.sfssssssssffs/..fffsfffffff/....dffffffd/.....fffff':'wwwwwssssssssss/sssssfffffssssss/sssssfffffssssss/fffffssssssssssf/fffffssssssssfff/ff...ffd....fff')
        // One hand braces the haft as the hammer drops.
        if(hold+whip+strike>.23)arm(u-2,v+2,engineer?'t':'b','h',true)
      }else A(tx-4,ty-2,engineer?'..ss..ss/.ss....ss/.ssw..ssf/..sfffff/...ffff/....ff':'wwssffsssss/ssssffsssss/ffsssssssff/ff..ff...ff')
      A(-7,-10,'jjjj/jmmm/jggj/jmmj/jmmj/jjjj')
    }
    return
  }
  if(bog||sling||id==='peasant_mudlark'){
    tunic(bog?'CBea':'tmjg')
    if(bog){
      if(p.revised){
        const lean=Q(swing+2*flinch-3*strike)
        for(const [px,py] of [[-13,-39],[-19,-34]]){
          D(px+lean,py,-11,-17,'T',2)
          D(px+lean,py,-11,-17,'D')
          T(px+lean-1,py-6,'.a/ajN/ajN/jON/jNN/.M')
        }
        T(-16,-28,'........DCCDD/.....DCCCCCCCCCDD/....CCCCTTTTTCCCCCDD/...CCTTTNNNNNNNNTCCCCD/..CTTNNNMMMMMMMMMNNTCC/..TTNMKKKKKKKKKKKKMNTC/.DDTNMKKKKKKKKKKKKKMNTC/.DCCNMKKKFFFKKKKKFFKMTC/.DCCNMKKKwwFKKKKKwwKMTC/DCCCTNNKKKKKKKKKKKKKMNTC/DCCTTNNMKKKKKKKKKKKMNNT/.TTNjjNNMMMMMMMMMMNNjjNNN/.NNjjjjNNNNMMMMNNNNNjjjNN/.NjNNjjjNNNMwwwwwwMNNNNNN/MjNNNNjjNNNNMMMMMMNNNNNM/MMNNNNMjNNNNNNNNNNNNNNMM/.MMNNMMMMNNNNNNMMNNMMMMM/.M.MMM.MMMMMMMMMMMMNMM./...MM..M.MM.MMMM.MMM/M..M.....MM..MM...M')
        T(-15,-36,'.........jj......j/........jaggga..jg/......agajgggjjjjjj/......gjgjjjjjjggjj/.....jNjjjjajjajNNN/.....NNNNNNNNNNNNNN/..DDDajagggagggjagggg/.DCCCjjgjjjjjjjjjjjjjjj/DDCCTNNNNNNNNNNNNjNNNNjjj/CT....M...MM........N..jj')
        T(-7,-16,'bi......i/ibi....ib/.ibi..ibb/..ibyggbb/..dbgggbd/.dbbbbbbd/.ddbbbddd')
      }else{
        A(-9,-23,'...l.....l/...l.D...D..l/.D.D.DC.CD.D/C.DDDDC.DDDD')
        A(-9,-20,'....l...l...D/...lDl..DDD/.DDCCDDDDCCC/CCCDDDCCCCCCC/CCCBCCBBBBBBBC/CCCBkkkkkkkkCB/BCBkggkkkggkBB/BBBkggkkkggkkB/.BBBBBBBBBBBBB/..jCCCjjjjCjj/..jjmmmjmmjj/..j.jmmj.jmj')
        A(-11,-12,'.DDD/DDDCC/CCCBB/CBjjC/CCCjj/BBmjj/BB.m')
      }
      if(craft){
        const knuckle=Q(u*1.5),rise=Q(v*1.5)
        arm(u,v,'B','j')
        T(knuckle-4,rise-6,'...D.D/..DDDDCCC/.DCCgCCjCC/CCjCjjCjC/.CBMCMCBM/.BBjNjBB/..BMMMB')
        T(-15,-20,'...CDD/.CCDCC/CDCNCC/CBCjCC/.BBmB/..Bm')
      }else{
        L(4,-9,u,v,'B',4);A(u-2,v-2,'..CCj/.CCjjj/CCmjmj/CCjjjj/.Bmmm')
      }
    }else{
      face()
      if(craft){
        T(-10,-32,sling?'..yygg/....gCCCCC/..llDCCCCCCCC/.lDCCCCTTTTTC/DCCCTTTTTTCTTTT/CCCTTTTTTTCCCCCCl/BBBBBBBBBBBBBBB':'..Cllll..DD/...llDDDDDDDD/..lDCCCCCCCCCC/.DCCCCCTTTTTTT/DCTTTTTTBBBBBBB/BBBBBBBBBBBBBBBTTTTT/.TT')
        T(-9,-17,sling?'...MN/..jMN/.jMMN/jMMN/.MN':'..sm/.ssmm/sssmm/ffmm')
      }else A(-6,-21,'..llllll/.lllDDDDDD/DDDCCCCCCCCC/CCCCCCCCCCCCCC/BBBBBB')
      if(sling){
        const [hx,hy]=toss()
        const turn=2*PI*ease(a/.445),end=hx+Q(4*cos(turn)+7*sin(turn)),tip=hy+Q(-6*cos(turn)+4*sin(turn))
        arm(hx,hy,'e');L(hx,hy,end,tip,'j')
        if(p.revised){
        const bx=Q(end*1.5),by=Q(tip*1.5)
        D(Q(1.5*hx)-1,Q(1.5*hy),bx-4,by,'a')
        if(a<.45||a>.83)T(bx-5,by-5,'...jjjN/..ajjjNN/.ajjjNNNM/jjjNNNNNM/NjjNNNMMM/MNNNMMMd/.MMNNNN/..aaaa')
        T(-15,-18,'....a..j/..ajjNjjj/.jjNNNNjjN/NNNMMMMNNN/aaaaajjjjjN/MNNNNNNNNNM/MNNjNNNNMNM/MNNNNNNMNMM/.MNNNMMNMM/..MMMMMMM')
        T(-6,-34,'..jjj/ajjjNN/.jjNNNMN/..N..M')
        }else{
          if(a<.45||a>.83)A(end-3,tip-3,'..jjj/.jjjmm/jjjmmm/jmmmmj/.mmmm')
          A(-10,-11,'..aag/..jjj/.mmmmmm/jmmjjmm/jmjmmmm/jjjmmm/.mmmm')
        }
        return {x:ox+end,y:oy+tip}
      }else{
        if(p.revised){
        const hx=Q(16+6*strike-4*wind),hy=Q(1.5*v-8*wind)
        const bx=hx+4+Q(10*strike-3*wind),by=hy-13+Q(13*strike+8*recover)
        D(hx-3,hy+5,bx-1,by,'M',3)
        D(hx-3,hy+5,bx-1,by,'a')
        T(bx-4,by-4,'..wwsss8888/.wsssssss88f/sssfdf88888f/fffNNfff888f/...NN..f88ff/...NN..f88f/.......f8ff/.......fff')
        const flap=Q(2*swing+3*strike-2*wind)
        D(-5,-15,-15,-18-flap,'C',4)
        T(-21,-21-flap,'.....lD/..lDDDCC/DDCCCCTTT/.TTTTT/..TT')
        T(0,-20,'Njjj/.NN')
        arm(hx/1.5,hy/1.5,'t')
        }else{
          L(u,v+4,u+1+strike*6,v-7+strike*6,'j',2)
          A(u-2+strike*6,v-11+strike*6,'...fff/.ffsssf/ffsssssf/ssssssff/.ffffff/..ffff')
          arm(u,v,'t')
        }
      }
    }
    return
  }
  if(ash||torch){
    if(p.revised&&torch){
      D(-16,-25,-11,-11,'M',3)
      D(-12,-29,-9,-12,'j',3)
      flame(-11,-17);flame(-8,-19)
      T(-17,-21,'ajjjjjjjjj/NNNNNNNNNM/MNNjNNNNNM/.NNNNNNNNM/.MNNNNNNNM/.aaaaaaaaM/.MNNNNNNNM/..MNNNNNNM/..MMNNNNMM/...MMMMMMM')
    }
    tunic(ash?'rnou':'mnrg')
    if(ash) {
      if(p.revised){
        flame(-8,-14,true)
        const bob=Q(1.5*sin(8*t)+swing)
        T(-9,-37+bob,'...........o/..r......oo/..or.....og...o/..ooo...oggoro/.roogorogyggoo/.roggoogywygogor/rogygggywwyggogor/roggyyyywwygggogr/.rooggggggggggor/.rooooorroooorr')
        T(-11,-29,'......orrnnnnrr/....oorrrnnnnnnrr/..rroonnnnHHHHHnnr/.rrnnHHHKKKKKKKKHH/.rnHHKKKKKKKKKKKKKH/.rnHKKKKwwKKKKKwwKKH/rnnHKKKKyyKKKKKyyKKH/rnnHKKKKKKKKKKKKKKKH/nrnHHKKKKKKKKKKKKKH/nrrnHHHHnnnnnHHHHHH/.nrrrnnnnrrroorrrn/.nnrrrrrrnnoorrrn/..HHnnnrrrrrrnn/....HHHnnnnn')
        T(-14,-16,'...gggg/...jjjj/..fssss/...ooor/..ggggor/.gyygggor/gywwyggoor/gyyyggooor/gggggoooor/.oooorrnr/..rrrrrn')
      }else{
        A(-6,-20,'...rrrrrr/..rrrrrrrn/.rrrnnnnnnn/rrnnkkkkkkkn/rrnkkggkkggk/rrnkkgkkkgkk/rrnkkkkkkkkk/rrnrnnnnnnn/.rnrrrnnnnn/..nnnrrrrr')
        if(craft){
          T(-10,-33,'........oo/....rrrrroorr/...nnrrrrnrrrn/.HnrrrnHnrrrrn/.nnnHHHHHHHHnnn')
          flame(-8,-13)
          T(-4,-23,'kkkkkkkkkkkk/kwwkkkkkkwwk/.kyykkkkyyk')
        }else flame(-6,-12,1)
      }
    }else{
      face()
      if(craft){
        T(-15,-34,'.....Hnrrrrrrr/....nroorrrrnnn/...nnrrrrrnnnnnn/..Hnrrnnnnnrrooorn/.Hnrrnnnnnnnnnnnnn/..HnHHHHHHHHHHHHH/rrnnn/nnr')
        T(-6,-18,'rnnrrrrrrrrrrr/nnnnrrrroorrn/..Hnnnnnnnn/....HHnnn')
      }else A(-6,-21,'...nnrrr/..rrrrrrr/.rrrroorrr/rnrrrnnnnnn/nnn')
    }
    if(p.revised){
      const hx=Q(u+2+2*wind+2*flinch),hy=Q(v-6*wind)
      const tx=hx+Q(3+5*strike-2*wind),ty=hy-7+Q(6*strike-3*hold+4*recover)
      D(1.5*hx-2,1.5*hy+4,1.5*tx-1,1.5*ty,'M',3)
      D(1.5*hx-2,1.5*hy+4,1.5*tx-1,1.5*ty,'a')
      T(1.5*tx-4,1.5*ty-1,'rrroooorr/MNNNNNNNM/.MfffffM/.M8sss8M/..MNNNM/..NjjN')
      flame(tx,ty,ash);arm(hx,hy)
      if(torch)T(0,-20,'nnM/.M.M')
    }else{
      const tx=u+3+5*strike-6*wind-5*flinch,ty=v-5+5*strike-3*hold+4*letGo
      L(u-1,v+2,tx,ty,'j',2);A(tx-2,ty,'kkkkkk/mmjjmm/.mmm')
      flame(tx,ty,ash);arm(u,v)
    }
    return
  }
  // Straw farmer
  tunic('ibwg');face()
  if(craft){
    // Frayed straw brim, rolled sleeves and one crossed leather brace.
    T(-16,-37,'............yyyyyy/.........yyggggggggy/........ygggwgggggggj/.......yggygggggjggggj/.......yggggggggjjgggj/.......nnnnnnrrrrrnnnn/.......HHHnnnnnnnnnnnn/....yyygggggggggggggggggg/...ygggggggjgggggggggggjggg/.yyygggggjgggggggggjgggjggggg/yygggjggggggggggggggggggggggg/jjjjjjNNNNNNNNNNNNNNNNNNNjjj/.j..j.....................j')
    T(-5,-16,'NN..iiii/NNN...ii/.jNN...i/..jNN/....g')
    T(-10,-25,'...MNN/.NNNM/NMNM/.MM')
  }else A(-10,-24,'.......yyyyyyy/......yyggggggg/.....yyggggjgggg/.....ggggggjgggg/.....mmmmmmmmmmm/..yyyyggggggggggggg/yyyygggggggggggggggggg/.jjjjjjjjjjjjjjjjjjj')
  const across=s.alt?strike:0
  arm(u-8*across,v-2*hold,'b')
  arm(-6-2*swing+20*across+4*wind+7*hit,-8+2*swing-4*across-4*hit,'b','h',true)
})

// Three distinct infantry drill silhouettes. A long horizontal read, a high crest,
// or the open lattice of the net. Subclasses inherit the footwork of their line.
// Two separate grips on a single shaft. Pose from the planted sole upward.
// The hands approach the hips in anticipation, then the chest follows the lead knee.

// The pike team rolls onto the rear heel before the lead boot lands.
// Chest x/y, rear glove x/y, rise between gloves, lead boot x/lift,
// far elbow x/y, near elbow x/y. Contact is the seventh cel.
const pikeStroke=[
  [ 0, 0,-10,-19,-6, 7,0, 8,-17,-11,-22],
  [-1, 1,-12,-18,-7, 7,0, 8,-17,-13,-21],
  [-3, 2,-14,-18,-6, 6,1, 7,-17,-14,-20],
  [-3, 2,-14,-19,-4, 7,3, 6,-17,-15,-20],
  [-1, 1,-10,-20,-2,11,3, 7,-17,-13,-19],
  [ 2, 2, -5,-21,-1,14,1,10,-18,-10,-19],
  [ 6, 4,  0,-22, 0,15,0,13,-22, -7,-20],
  [ 6, 4,  0,-22, 0,15,0,13,-22, -7,-20],
  [ 4, 3, -3,-20, 1,14,0,11,-19, -8,-19],
  [ 1, 1, -7,-18,-1,12,2, 8,-16,-10,-20],
  [-1, 0,-11,-18,-4, 8,2, 7,-16,-12,-21],
  [ 0, 1,-11,-19,-6, 7,0, 8,-17,-12,-22]
]
// A short push from the ball of the boot, knee through, heel down.
// Four frames later the other leg takes the same step.
const pikeFoot=[[8,0,1],[4,0,2],[0,0,2],[-4,0,0],[-8,0,0],[-6,3,0],[1,5,3],[7,3,2]]
function pikeman(p,id,s){
  const {stride:g,walk:w,hit,time:t,swing:a}=s
  const beat=(l,m,r)=>ease((a-l)/(m-l))-ease((a-m)/(r-m))
  const wind=beat(.01,.26,.43),drive=beat(.265,.45,.75),returning=beat(.46,.67,1)
  const thrust=beat(.29,.45,.715),flinch=(s.backhit?-1:1)*(hit-.5*(s.recoil||0))
  const brace=s.brace||0,step=w*cos(g),lift=w*sin(g),bob=sin(3*t)*.75*(1-w)
  const axe=id==='pike_halberd',gold=id==='pike_impaler',red=id==='pike_dread'
  const cloth=red?'HnrJ':gold?'Hnry':axe?'etcw':'dbis'
  const coat=red?'n':gold?'r':axe?'t':'b'
  const cel=painted&&window.FO.flags.frames&&(a||hit||s.recoil||w||brace)?pikeStroke[F.strokeFrame(s)]:null
  const stride=w*(cel?max(0,1-5*a,1-5*(1-a)):0)
  const phase=Q(g*4/PI)&7
  const X=cel?Q(cel[0]-4*flinch+stride*cos(g)):Q(6*drive-3*wind-4*flinch+step)
  const Y=cel?Q(cel[1]+stride*[1,0,-2,-1][phase&3]+2*brace-hit+2*(s.recoil||0)):Q(bob-2*abs(lift)+2*wind+4*drive+2*brace-hit)
  const A=(x,y,z,m)=>p.stamp(X+x,Y+y,m?dyed(z,m):z)
  const L=(x,y,u,v,c,r=1)=>p.line(X+x,Y+y,X+u,Y+v,c,r)
  // Wide staggered feet, high back heel, bent lead knee. Keep the
  // triangles under the elbows and between the legs open to the field.
  if(painted){
    const span=(7+brace*2+wind)*(1-w)+step*8
    for(const j of [1,-1]){
      if(cel){
        const [sx,sy,bend]=pikeFoot[(phase+(j<0?4:0))&7]
        const ready=j>0?cel[5]:-7-Q(wind)
        const catchStep=(j>0)===!!s.backhit?3*j*(s.recoil||0):0
        const foot=Q(ready+stride*(sx-ready)+j*brace*2+catchStep)
        const rise=Q(stride*sy+(j>0?cel[6]:0))
        strideLeg(p,j,X-2*drive,Y-17,foot,rise,bend*stride+2*brace+wind+drive*(j>0?3:-1),'greave')
        continue
      }
      const up=max(0,-lift*j)
      const foot=Q(j*span+(j>0?9*drive+2*returning:-wind)-3*up)
      strideLeg(p,j,X-2*drive,Y-17,foot,6*up,2*brace+wind+drive*(j>0?3:-1),'greave')
    }
  }else for(const j of [-1,1]){
    const up=max(0,-lift*j),far=j===1
    const foot=Q(j*((7+brace*2)*(1-w*.68)+step*7)+(far?8*drive+2*returning:-2*wind)-up*4)
    const sole=Q(-5-up*6)
    const knee=Q((foot+X)*.5+j*2+2+(far?4*drive:0)+up*5)
    const ky=Q(-11+Y*.52-up*3)
    p.line(X+j*3-3,Y-19,knee-3,ky-2,'k',7)
    p.line(X+j*3-2,Y-18,knee-2,ky-1,far?'d':'f',5)
    p.line(knee-2,ky,foot-2,sole,'K',5)
    p.line(knee-2,ky,foot-2,sole,far?'M':'N',3)
    p.stamp(knee-3,ky-2,far?'..ffff/.fssssf/dfffffd/ddddddd':'..ssss/.swwwsf/ffssssf/dfffffd/.ddddd')
    p.stamp(foot-3,sole,'NNNNM/N4NNNM/NNNNNNMM/MMMMMMMMM/kkkkkkkkk')
  }
  // Rear sleeve is behind the body. The forward glove is redrawn on
  // the shaft, leaving daylight under both arms throughout the lunge.
  // Rotate a fixed length between the gloves. The point follows a
  // higher arc on a halberd and dips on alternate thrusts.
  const rear=cel?Q(cel[2]-step):Q(-10-3*wind+11*thrust-2*step+2*flinch)
  const rise=cel?Q(cel[4]-(axe?7*wind:0)+3*flinch-step+2*brace+(s.alt?2*thrust:0)):0
  const front=cel?rear+Q(Math.sqrt(25*25-rise*rise)):Q(14-3*wind+9*thrust+step-2*flinch)
  const level=cel?Q(cel[3]+step-3*hit+2*(s.recoil||0)):Q(-19+step+wind-3*thrust-2*hit+returning)
  const slope=cel?rise/(front-rear):(-.26-.04*bob-.04*step-(axe?.42:.045)*wind)*(1-thrust)+.13*returning+.12*hit
  const at=u=>level+Q((u-rear)*slope)
  const lead=at(front)
  const elbow=cel?cel[7]:Q(8+5*thrust),low=cel?cel[8]+Q(2*flinch-axe*wind*3):Q(-20+3*(1-thrust))
  const recess=painted?'d':'k'
  L(1,-27,elbow-2,low-3,recess,6);L(2,-26,elbow-1,low-2,'d',4)
  L(elbow-2,low-3,front-2,lead-2,recess,6);L(elbow-1,low-2,front-1,lead-1,'f',4)
  // Fitted brigandine and a short split skirt, cinched above the hip.
  if(painted){
    A(-8+Q(step+2*drive-wind),-31,'....YYYYYYYY/...YYYYYYYYYXX/.ZZZYYYYXXXXYYX/ZZZYYYXXXXYYYYXX/ZYYYYYXYYYYYYYXX/YYYYYYXYYZZYYYXX/XXYYYYZZZZYYYXXX/XXXYYYYYYYYYYXX/..XXYYYYYYYYXXX/..XXXYYYYYXXXX/..XXXXXXXXXXX',cloth)
    A(-9-Q(step+2*drive-wind),-21,'...MMMMMNNNNNNMM/..MNNNNNNNNgggNM/..MMMMMMMMMgMgMM/.XXXXYYYYXXgggXX/.XZZYYYYYYYXYYYXX/XZZYYYYYXXXYXYYYX/ZZYYYYYXX..XXYYYXX/YYYYYXXX....XXYYYX/XXXXXX........XXXX',cloth)
  }else{
    A(-9,-31,'.....XXXXXXXXX/...XZZYYYYYYYYX/..XZZYYYYYZZYYYX/.XZZYYYYYYYYYYYX/.XYYYYYYYYYYYYYX/.XXYYYYYYYYYYYXX/..XXYYYYYYYYYYXX/..XXXYYYYYYYYYYX/..XXXYYYYYYYYYXX/..XXXXYYYYYYYXXX/..XXXXXXXXXXXXXX/.XXYYYYYYYYYYYXX/.XZZYYYXXXYYYYYYX/XZZYYYXX.XXYYYYYX/XYYYYXX...XXYYYYXX/XXXXXX.....XXXXXXX',cloth)
    A(-7,-21,'KKKKKKKKKKKKKKK/MMNNNNNNNgggNNM/MMMMMMMMMgMgMMM/KKKKKKKKKgggKKK')
  }
  const hx=Q(1+4*drive-2*wind-2*flinch),hy=Q(-45+drive+wind-hit)
  // Back of the coif, then the dark opening and the nose in profile.
  A(hx-7,hy+5,'..ddddddddddd/.dffffffffffdd/dffffdddddddddd/dfffddkkkkkkkkk/dffddkkkhhhkkk/ddfdkkkkqqhhhk/ddfdkddkqqqhhxx/dddkkffkhhqqqqh/.ddkdffkkxhhhk/.dkdffddkkxxxh/..kdfddkkkHHH/...dddkkk')
  if(gold||red){
    A(hx-8,hy,'......ZZZZZ/....ZZZYYYYYY/...ZZZYYYYYYYYX/..ZZYYYYYYYYYYXX/.ZZYYYZZYYYYYXXX/ZZYYYYYXXXXXXXXX/YYYYYYXXXXXXXXXX/XXXXXkkkkkkkkkkk/XXXXkkkkwwgkkkww/XXXYXXkkkkkkkkkk/XXXYXXYYYXXYXYYX/.XXYYXYYYXXYXYYX/..XXXYYYYXXXYXX/....XXXXXXX',red?'dnr':'jgy')
    if(red)A(hx-9,hy-7,'r.......o.......r/Jr......J......rr/rrr....rJr....rrr/.nrr..rJJr...rrn/.nrrrrrrrrrrrrrn/..nnrrrrrrrrrnn/..Hnnnnnnnnnnn')
    else A(hx-9,hy-3,'..........W/..........Wg/.........Wgg/........yggo/..ggggggggggggggg/ggyyyyyggggggggggj')
  }else{
    if(painted){
      A(hx-9,hy,'.........sss/.......swwwsss/.....sswwwssssf/....sswwssss88ff/...sssssss888fff/..sssss888fffffff/..sssffffffffff8ss/.sss88ssssswwwwssssss/swwwwwssssss88888888ff/88888fffffddddddddd/dddddddd')
      A(hx+5,hy+11,'hqh/hqqh/xxxN')
    }else A(hx-10,hy,'.........sssss/.......swwwsssf/......swwwssssff/.....swssssssfff/....sssssssffffff/...sssssfffffffff/..ssssfffffddddddf/sswwwwsssssssssssssss/ffffffffffffffffffffff/dddddddddddddddddddddd')
    A(hx+1,hy+10,hit>.5?'kkk':'kwwK/Kkkk')
    if(axe)A(hx-5,hy-3,'...gg/..gyyg/..gyyg/.ggjjg/ggj..g/j....g/.....g/.....j/.....j/.....j/.....j')
  }
  const trail=Q(2*sin(t*5)+2*step-4*drive+hit)
  L(-5,-31,-15,-29+trail,red?'d':'n',3);L(-5,-31,-15,-29+trail,red?'f':'r',1)
  A(-18,-30+trail,'..XYXX/..YYXX/.YYXX/YXX/XX',red?'df':'nr')
  A(-7,-31,'..XXXXXXXXXXXXXX/ZZYYYYYYYYYXXXXXX/.YYYYYYYYXXXXXX/...XXXXXXXXXX',red?'dfs':'Hnr')
  // A single clean diagonal or horizontal, with a visible ferrule and head.
  const end=front+(cel?Q((front-rear)*.64):16),start=rear-(cel?Q((front-rear)*.40):10)
  for(let u=start;u<=end;u++){
    const v=at(u)
    L(u,v-1,u,v+2,painted?'M':'k')
    L(u,v,u,v+1,red?'n':'N')
    L(u,v,u,v,red?'r':'a')
  }
  const v=at(end)
  A(end-4,v-1,'skfsw/fksss/dkfff/kkddd')
  A(end,v-(axe?7:3),axe?
    'ws........./www/sswwww/ffsssss/ddfffffss/..ffsgssssss/ssswggwwwwwwww/fffsggsssssssssf/dddfggffffffff/..ffffssss/.fffsssw/.fsssw/.sww/.w':
    red?'..J....r/.Jr..rJJrr/JrrrJJJJJJrrr/rrrrooooooorrrr/nrrrrrrrrrrnnn/.nnnnrrnnn/..n....n':
    gold?'g..g...g/yg.g.yyygg/yyggyyyyyygg/yyyyyyyyyyyyyy/ggggggggggggg/jggj.jjjjjj/j..j...j':
    '.....w/...wwwww/.wwwwwwwww/sssssssssssss/fffffffffff/..dddddd')
  // The near arm folds at the elbow rather than telescoping out of the chest.
  const ne=cel?cel[9]+Q(2*flinch):Q(-11-4*wind+5*thrust+step),ny=cel?cel[10]-Q(2*hit):Q(-22+3*drive-2*hit)
  L(-8,-28,ne-2,ny-2,recess,6);L(-7,-27,ne-1,ny-2,coat,4)
  A(-11,-30,'...sssss/..swwwssf/.swssssfff/sssssfffff/fffffffddd/ddddddddd')
  L(ne-2,ny-2,rear-2,level-2,recess,6);L(ne-1,ny-1,rear-1,level-1,'f',4)
  L(ne-1,ny-2,rear-1,level-2,'s')
  for(const u of [rear,front])A(u-3,at(u)-2,painted?'..wwws/.sssssf/ssffffd/ffdddd/.dddd':'.kkkkk/ksssssk/ksffffk/kfddddk/.kkkkk')
}
company('pikeman pike_halberd pike_impaler pike_dread hoplite hoplite_phalanx hoplite_testudo netter netter_retiarius netter_dragnet javelin javelin_knife',24,(p,id,s)=>{
  const {T,P,D,A,B,L,feet,face,arm,tunic,helm,toss,t,wind,strike,swing,a,handed,flinch,recover,hold,whip,idle,x:ox,y:oy}=pose(p,s)
  const crest=id.startsWith('hoplite'),sea=id.startsWith('netter'),thrower=id.startsWith('javelin')
  const x=Q(strike*(sea?7:9)-5*wind-3*flinch-2*recover),y=Q(-10-swing-2*wind+2*handed*strike-2*flinch)
  feet(4,2.5,crest?'j':'d')
  if(thrower){
    const [hx,hy]=toss()
    const jy=p.revised?hy-8*wind:hy
    if(p.revised&&id==='javelin'){
      // The spare pair fan out from a single hip loop.
      for(let i=0;i<2;i++){
        const bx=Q(-23+9*i+2*swing+2*flinch-2*strike),by=-33-i*6
        D(bx,by,-7,-8,'M',3)
        D(bx,by,-6,-8,'j')
        T(bx-2,by-5,i?'..w/..ws/.wws/.wss/.ws8f/.s88f/..fff/..ggg/..MMM':'w/ws/wss/wss8/.s88f/..fff/...ggg/...MMM')
      }
    }
    tunic('CBlg');face('j')
    if(craft){
      T(-11,-34,'.....MMMNNNNNM/..MMNNNOMMNNNOO/.MNNONMMMNOMMNNN/MNOOMMMMNMMNNMMNN/MNMMNNMNNNMNMNNMN/MNNMNMNMMMMNNMMNM/NNMNNMMMMNNMMNNMM/yyggggglDCCDDllggggg/lllgllDDCCCCDDDlllg/.gggggggggggjjjjjj/.NMN')
      if(id==='javelin_knife'){
        T(-18,-33,'..DDC/CCDCCCC./.BCCBBBBB/..BB...BB/...B/..BC/..BC/.B/.B')
        T(-5,-24,'..w........w/.ww.......ww/ww......../w......./..ww/..w')
      }
    }else A(-7,-22,'...ummmmuu/.mmmmmmmmmu/mmmmmkkmmmmm/mmkmmkkmmkkm/lgggllllgggll/lllm')
    if(id==='javelin'){
      if(p.revised){
        const bx=Q(1.5*hx),by=Q(1.5*jy)
        const tilt=Q(5*hold-6*whip+4*flinch+idle)
        const tx=bx+14,ty=by-3-tilt
        if(a<.45||a>.8){
          D(bx-20,by+4+tilt,tx,ty,'M',3)
          D(bx-20,by+4+tilt,tx,ty,'a')
          T(tx-2,ty-2,'......sss/..wwwwwwsss/ggsssssss88ff/gg88888fff/..fffff')
          T(bx-19,by+4+tilt,'g.g/g.g/M.M')
        }
        arm(hx,jy,'j')
        T(-15,-19,'..jjjjjj/ajjjjjjN/.NNMMMN/..NNNNN/...NMNN')
      }else{
        for(const u of [-11,-8]){
          L(u,-21,-4,-7,'m',2)
          A(u-1,-24,'s/ss/www/ss')
        }
        arm(hx,hy,'j')
        if(a<.45||a>.8){
          const tilt=Q(6*hold-4*whip+4*flinch)
          L(hx-12,hy-1+tilt,hx+6,hy-3-tilt,'j',2)
          A(hx+5,hy-4-tilt,'ssww/sswwww/ssff')
        }
      }
    }else{
      if(p.revised){
        const bx=Q(16+1.5*x+5*wind+4*flinch),by=Q(y*1.5)
        const tx=bx+Q(8+8*strike-8*wind),ty=by-Q(13-13*strike+4*wind-8*recover)
        D(bx-1,by-2,tx,ty,'f',4)
        D(bx,by-2,tx,ty,'s',3)
        D(bx,by-2,tx,ty,'w')
        T(tx,ty-2,strike>.45?'www/sssw/sff':'...w/..ws/.wsf/ssf')
        T(bx-4,by-5,'..yyggggg/yyggjjjjj')
        arm(bx/1.5,by/1.5,'j')
        T(-15,-15,'.s/.fs/.fss/..fsw/..Ngggg/..MNgggg/....NNM/.....gg')
      }else{
        arm(7+x,y,'j')
        const tilt=Q(6*strike-5*wind+4*recover)
        L(8+x,y,14+x,y-6+tilt,'s',2)
        L(8+x,y,15+x,y-7+tilt,'w')
      }
    }
    if(craft){
      T(-11,-17,'..gggggj/.gyyyyggj/gyygggggj/gggjjjjjj/ggjjjjMMM/.MMMNggg/..MMMgg')
      T(0,-17,'CyyyylCC/.BCCCDCC/..BCCD/.BCDD')
    }else A(-6,-11,'.ggg/gggyg/ggggg/.gjj')
    if(id==='javelin')return p.revised?{x:ox+hx+14,y:oy+jy-1-Q(5*hold-6*whip+4*flinch+idle)/1.5}:{x:ox+hx+7,y:oy+hy-3}
    return
  }
  if(crest){
    const wall=id==='hoplite_phalanx',roof=id==='hoplite_testudo'
    tunic('gjyr')
    const dip=Q(3*flinch-4*wind+3*recover+idle)
    if(p.revised){
      const reach=Q(x*1.5+(wall?9:1)),rise=Q(y*1.5+dip+4*wind+3*flinch+1)
      const tip=reach+26,hand=reach+7
      D(reach-24,rise-2*dip,tip,rise-1,'M',3)
      D(reach-24,rise-2*dip,tip,rise-1,'a')
      T(tip-3,rise-4,'.....www/...wwwwwsss/..wssssss88sss/gggsssssss8888ff/jjjffffffffff/...ddfffff/.....ddd')
      arm(hand/1.5,(rise-dip*.8)/1.5,'j')
    }else{
      L(x-8,y+2-dip*.5,x+16,y-3+dip,'m',2);arm(x+6,y,'j')
      A(x+15,y-4+dip,'www/ssssss/fff')
    }
    if(craft){
      // Bronze nose, deep cut eye sockets and a horsehair crest.
      const rake=Q(-3*strike+2*hold-2*flinch)
      D(-2,-30,-3,-36+rake,'j',4)
      D(-2,-30,-3,-36+rake,'g',2)
      if(p.revised&&wall){
        T(-16,-44+rake,'..........rrrooooooorrr/......rrroooooooooooooorrr/....rroooooorrrrroooooooorrr/..rroooorrrrrrrrrrrrrrooooorrr/.rooorrrrrrrrrrrrrrrrrrrroooorr/roorrrrrrrnnnnnnnnnrrrrrrrrooorr/rrrrrrrnnnHHHHHHHHHnnnrrrrrrrrrr/rrrnrrnnHHHjjjjjjjjHHHnnnnrrrnnn/nnnnnnHHggggggggggggggHHnnnnnnnn/.nnnHHjjjjjggggggjjjjjjjHHnnnnn/......jjj.............jjj')
      }else
        T(-18,-40+rake,'........nnrrrrrrr/......nnrrroooorrrr/....nrrrooooooorrrrn/...nrrroorrnnnnnrrrn/..nrroorrnnnnuuuuun/.nrrorrnnn...ggggg/.nrorrnn.....gugg/.nrrrnn/nnrrnn/.nrnn/.nnn')
      T(-10,-33,'.......ggggg/.....yyggggggg/....ywwyygggggj/...ywwyygggggggj/..yygggggggggggjj/.ygygggggjjjjjjug/gyyggggjjjjjjjuuuu/gggggggyyyyyyyyyyyy/ggjjjjgggggggggggggg/gjjjjjguuuuggguuuuuu/jjuggugkkkkkggkkkkk/.jugggkkwwkkgggkwkk/.jjugggkkkkkgggkkkk/.jjuggggkkkkgggkkgg/.jjugggggkkkgggkggg/..jujggggkkkkkkkgjg/..jujjgggkkkmkkkjgj/...uujjggkmMMmmjgj/.....ujjgMMmmM.jj')
      if(wall&&!p.revised){
        D(-16,-32+rake,-19,-27+rake,'n',2)
        T(-20,-28+rake,'.ww/www/sss/.f')
      }
      if(!roof)T(-6,-19,'...uuuuuuuuuu/.uurrrrrrrrrru/rrnnnoooorrrrnn/nnnrrrrrrrrn')
    }else{
      helm('gjys')
      A(-5,-18,'gggggggggggggg/jgggggggggggg/..ggkkkggkkkg/..ggkkkggkkkg/..ggg..gg.ggg/..ggj..gg.ggg/..jj...gg.jj')
      A(-10,-25,'.....rrrrrrrr/...rrrrrrrrrrr/..rrrnnnnnnnnrr/.rrrn....jj/.rrn/rrrn/rrn')
    }
    if(roof){
      if(craft){
        const canopy=Q(-21+3*swing-4*flinch)
        D(-7,-24,canopy+8,-38-3*hold+2*flinch,'N',3)
        D(-7,-24,canopy+8,-38-3*hold+2*flinch,'j')
        T(canopy,-43-3*hold+2*flinch,'.........yyyyyyyyyyyyyyyyyyyy/......yyygggggggggggggggggggyyy/....yyggggggguuuuuuuuugggggggggy/...yyggggguuurrrrrrrrruuuggggggggy/..ygggguuurrrrrrrooorrrrruuuggggggy/.ygggggggggggggggggggggggggggggggggg/jjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj/..MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM')
      }else A(-13+2*swing-3*flinch,-26-2*hold+flinch,'...yyyyyyyyyyyyyyyyy/..gggggggggggggggggggg/.gggggggggggggggggggggg/jjjjjjjjjjjjjjjjjjjjjjjj')
      A(-9+strike*3+6*hold-3*flinch,-16-3*hold,'yyyyyyyyyyyyy/ggggggggggggg/grnnnnnnnnnng/grrrrrrrrrnng/grrrrrrrrrnng/grggrrrrggnng/grgggyygggnng/grrggygggrnng/grrrggggrrnng/grrrrgggrrnng/grrrrgggrrnng/grrrrgggrrnng/grrrrrrrrrnng/grnnnnnnnnnng/ggggggggggggg')
    }else{
      if(p.revised){
        const brace=s.brace||0
        const sx=Q((wall?5:-5)+6*strike+2*wind-2*flinch+3*brace)
        const sy=min(Q((wall?-7:-9)-hold-flinch-brace),-(wall?12:9)-Q(1.5*oy))
        if(wall){
          // The rear bronze rim peeks around the nearer shield.
          T(sx-26,sy-10,'......ggggggg/....ggjjjjjjjgg/..ggjnnnnnnnnjjg/.ggjnrrrrrrrrnjj/ggjnnrrroorrrrnj/gjnrrrroorrrrrrn/gjnrrroorrrrrrrn/gjnrrorrrooorrnn/gjnrrrrroorrrrnn/gjnnrrroorrrrnnn/jjnrrroorrrrnnnn/jjnrroorrrnnnnnn/jjnrorrrrnnnnnnn/.jnnrrrrnnnnnHnn/.jjnnnnnnnnHHHH/...jjnnnnHHHHH/....jjjjjjjj/......MMMM')
          T(sx-13,sy-12,'........yyyyyyyy/......yygggggggggg/....yygggjuuuuujgggg/...ygjjjjeetteeeejjjgg/..yggjettttccctttteejgg/.yggjeettcccttttttteejgg/.ygjeettccttyytttttttejg/yggetttttttyyyyttttttejgg/ygjettttttyyyyyyttttteejg/ygjetttttyyyggyyytttteegg/ggjettttyyygttgyyyttteejg/ggjetttyyygttttgyyytttejg/ggjettyyygttttttgyyyttejg/ggjttyyygttttttttgyyytejg/gjjeyyygttttttttttgyyyejg/jjjeeggttttttttttttggeejj/jjjeeetttttttttttttteeejj/.jjeeeettttttttttteeeejj/.gjjeeeeetttttttteeeejj/..gjjjeeeeeeeeeeeeeejjj/...ggjjjjeeeeeeeejjjjg/.....ggjjjjjjjjjjjjj/.......jjjjjjjjjjj/.........MMMMMMM')
        }else{
          T(sx-10,sy-10,'.......yyyyyy/.....yygggggggg/...yygguuuuuujggg/..ygguroooorrrujgg/.ygguroorrrrrrrujg/.yguroorrrgrrrrrujg/yggurrrrrgygrrrrnjg/yguorrrrgyyygrrrrujg/ygurrrrgyygyygrrrujg/ggurrrgyygugyygrrujg/ggurrrrgyygyygrrnnjg/ggunrrrrgyyygrrrnnjg/jjunrrrrrgygrrrrnnjg/.jjnrrrrrrgrrrrnnjjg/.jjnnrrrrrrrrrnnujj/..jjnnuunrrrnnnujj/...jjjjjuuuuujjjj/.....gjjjjjjjjj/.......MMMMMM')
        }
        return {shield:{x:ox+sx/1.5,y:oy+sy/1.5}}
      }else{
        A(-11+4*strike+6*wind-2*flinch,-14-4*hold-4*flinch,'....yyyyyy/..yygggggggg/.yggXXXXXXggg/yggXXXZZXXXgg/ggXXXZXXZXXXgg/ggXXZXXXXZXXgg/ggXZZXYYXZZXgg/ggXXZXXXXZXXgg/ggXXXZXXZXXXgg/jggXXXZZXXXgg/.jggXXXXXXgg/..jgggggggg/...jjjjjj',wall?'ebw':'rug')
        if(wall&&!craft)A(-11,-20,'ww/ww/ww/w')
      }
    }
    return
  }
  if(sea){
    const trident=id!=='netter',drag=id==='netter_dragnet'
    if(p.revised&&drag){
      // Cork floats run up the windward edge of the trawl.
      const mast=Q(-28-4*strike+4*flinch+2*swing),peak=Q(-38+3*wind-2*strike+2*swing)
      D(mast,peak,-19,-10,'N',3)
      D(mast,peak,-19,-10,'a')
      D(mast,peak,-6,-31,'a',2)
      T(mast+5,peak+10,'...sss8/.wwsss88/wss8888ff/sss8fffff/ffffddddd/.sdKKKKf/.sdKKKKf/..ddddd')
      for(let j=0;j<=3;j++){
        const left=mast+2*j,high=peak+6*j
        D(left,high,-7,-27+6*j,'a')
        D(left,high,-8-j*3,-13,'j')
        T(left-1,high-1,'yyy/gggg/jjjj/.NN')
      }
    }
    tunic('tecg');face('j')
    if(craft){
      if(drag){
        helm('tfcs')
        if(p.revised)T(-11,-35,'..gggggggggggggggggg/..yygggggggggggggggy/..jjjjjjjjjjjjjjjjjj/...jjj.........jjjj')
        T(-15,-41,'g...........y..........g/gg.........yyg........gg/gyg...g....gyg....g..gyg/.ggg.gyg..gywyg..gyggyg/.gggggggggggggggggggggg/..ggggjjggggcggggjjggg/..jjjjjjjjjcccjjjjjjjj/...yyyyyyyyycyyyyyyyy')
      }else if(trident){
        if(p.revised){
          T(-12,-35,'........MM...M/.....MNNNNMMNNNM/....MNOONNNNNNNMMNN/..NMNNOONNNNNNNNMNM/.MMNNNMMNNNMMMNNNNMM/MMNNNNMMMMMMNMNNMNNMM/.MMNNMMMMMMMMMMNNMMM/..yyggggggggyyyygggg/..ggggjjjggggggggggg/..MMNNMMMM..NM..MM/..MMNNMM.....M/..MMM')
        }else{
          T(-15,-35,'.........cccccc/......cccctttttt/....cccttttttttte/...ctttttteetttee/..cttttteeeettttee/.ctttteeeeeeeeeeeee/.ttteeeeeeeyygggggggg/ttteeggggggggggggggggg/teeeeeeeeeeeeeeeeeeeee/tee')
        }
        T(-1,-19,'N.....N/NNNNNNNNN/NNNMMMNNN/.NNNNNN/..NMNN')
      }else{
        T(-12,-34,'.......MMNNM/....MMNOONNNMM/...MNNOONNMMMMN/..MNNOONNMMMMMMN/.MMMNNMMNNMMNMMN/.cccttttttttttttt/ccccttttttteeeeeee/ttteeeeeeeeeeeeeeee/.e/et/.tt/..t')
        T(-19,-28,'cc...ccc/.cccttctt/..tteeeee/......ee')
      }
    }else{
      if(drag) {
        helm('tfcs');A(-9,-25,'g....g....g....g/gg..ggg..ggg..gg/.gggggggggggggg/.ggggggggggggg')
      }else if(trident){
        A(-8,-22,'....cccttt/..cccttttttt/..ttttttteeeee/ctttteeeeeeee/ttteeeekkeekk/teee')
      }else A(-6,-21,'...mmmmmmm/.mmmmmmmmm/tttttttttttt/tttttttttttt/tt')
    }
    if(trident){
      if(p.revised){
        const tx=Q(27+1.5*x+3*wind+4*flinch),ty=Q(1.5*y-1+idle+4*wind+2*recover+3*flinch)
        D(tx-37,ty+1,tx,ty-1,'M',3)
        D(tx-37,ty+1,tx,ty-1,'a')
        T(tx-2,ty-7,'.............y/.....yyyyyyyyyg/...yyggggggggggg/..gggjjjjjj...gj/..gjj/..gjj.........yy/..gggyyyyyyyyyyyygg/ssgggggggggggggggggg/ffgjjjjjjjjjjjjjjgj/..ggg.........jj/..ggg/..gggggggg....yg/...jjggggggggggg/.....jjjjjjjjjg/.............j')
        arm((tx-17)/1.5,ty/1.5)
        if(!drag){
          T(-15,-20,'...wwwwss/..wsssss88/.wss88888ff/sss88ffffff/sg8ffffgfff/fffffdddddd/.ddddddddd')
          T(-4,-9,'gygggggyyg/jjjjjjjjjj')
        }
      }else{
        L(x-7,y,x+15,y-2,'j',2)
        A(x+13,y-6,'......g/..ggggggg/.gg/gg.......g/ggggggggggg/gg.......g/.gg/..ggggggg/......g')
        arm(x+5,y)
      }
    }
    // Gather the mesh at the hip, fan it into a broad cast, then
    // pull the weighted edge down before the next throw.
    if(craft){
      const width=Q((drag?23:17)+12*strike-6*hold-3*flinch)
      const left=Q((drag?-26:-22)+(trident?-1:31)*strike-5*hold+8*recover)
      const top=Q(-15+2*swing-5*hold+3*recover-4*strike),low=min(-8,top+Q(10+4*strike))
      const sag=Q(4+2*hold-3*strike)
      const sling=(side,f)=>Q(top+4*f*f+side*(low-top)+4*f*(1-f)*sag)
      const n=drag?5:4
      arm((left+width*.74)/1.5,(top+1)/1.5,'t','h',true)
      for(let j=0;j<n;j++){
        const a=j/n,b=(j+1)/n,ax=left+width*a,bx=left+width*b
        D(ax,sling(0,a),bx,sling(1,b),'a')
        D(ax,sling(1,a),bx,sling(0,b),'a')
        D(ax,sling(0,a),bx,sling(0,b),'g',2)
        D(ax,sling(1,a),bx,sling(1,b),'j',2)
        if(!(j%2))T(ax-1,sling(1,a),'gg/sss/ffd')
      }
      if(p.revised&&!trident){
        const dx=Q((7+x+4*wind+3*flinch)*1.5),dy=Q(1.5*y+4*wind+3*flinch)
        D(dx,dy,left+width,top+4,'j')
        D(dx,dy,left+width,low+3,'a')
      }
      T(left+width-1,sling(1,1),'gg/sss/ffd')
    }else{
      const spread=(drag?17:12)+Q(6*strike-5*hold-3*flinch)
      const u=(drag?-16:-13)+Q((trident?-2:19)*strike-3*hold+7*recover)
      const n=spread,v=(drag?-15:-13)+swing-5*hold+2*recover-4*strike
      if(a||flinch)L(-4,-10,u+n*.4,v+2,'t',3)
      for(let i=0;i<n;i+=6){
        L(u,v+i*.76,u+n-i,v+n*.76,'a');L(u+i,v,u+n,v+(n-i)*.76,'a')
        L(u,v+(n-i)*.76,u+n-i,v,'a');L(u+i,v+n*.76,u+n,v+i*.76,'a')
      }
      L(u,v,u+n,v,'g',2);L(u,v+n*.76,u+n,v+n*.76,'j',2)
    }
    if(!trident)arm(p.revised?7+x+4*wind+3*flinch:6+x,p.revised?y+(4*wind+3*flinch)/1.5:y,'t')
    return
  }
  const dread=id==='pike_dread',impale=id==='pike_impaler'
  const steel=dread?'dnfr':impale?'rbsg':id==='pikeman'?'bdis':'sfwg'
  tunic(steel);face()
  if(dread||impale){
    helm(steel)
    if(dread)A(-7,-24,'k......r.....k/kr....rrr...rk/krr..rnrrr.rrk/.rnrrnnnnnrrn/..nnnnnnnnnn')
    else A(-7,-23,'....gggggg/..gggggggggg/jjjjjjjjjjjjjjj')
  }else A(-7,-22,'....wwsss/..wwssssssf/.wsssssssssf/ssssssssssssff/fffffffffffffff')
  const chop=id==='pike_halberd'?7:2
  const tip=Q(-chop*hold+chop*.72*recover+4*flinch+2*swing+2*handed*strike+1.4*idle)
  L(x-11,y+2-tip*.55,x+15,y-2+tip,dread?'n':'j',2)
  A(x+14,y-4+tip,id==='pikeman'?'..ww/wwwwwww/.sssssss/..fff':id==='pike_halberd'?'f....w/ss.sww/sssswww/ssssswwwwww/sssfww/..ffww/...ffw':dread?'..nn...r/.nrrn.rrr/rrrrrrrrrrrr/.nrnn.rrr/..n....r':'g..g./gg.ggg/gggggggggggg/gg.ggg/g..g')
  if(dread)A(x+8,y-2+tip*.7,'..gg/.gggg/.wwww/wwwwww/wkkwkk/wkkwkk/.wwww/..ww')
  arm(x+5,y+.4*tip,'f');arm(x-6,y+1-.27*tip,'f','s',true)
})

// The charging riders lean forward. The guardians pull their mantles over the shoulder.
company('lancer lancer_picador lancer_champion knight_paladin knight_templar knight_warden',27,(p,id,s)=>{
  const {T,P,D,A,L,B,t,w,x,y,swing,strike,wind,feet,tunic,helm,arm,cape,crown,handed,flinch,letGo,recover}=pose(p,s)
  const charge=s.drive||0
  const u=Q(5+7*strike-3*wind+3*charge-3*flinch),v=Q(-10+swing*.7-2*charge)
  feet(4,3,'f','sss/ssssf/ddddd')
  if(id.startsWith('lancer')){
    const pic=id==='lancer_picador',win=id==='lancer_champion'
    const ink=win?'gjyw':pic?'rnsg':'bfws'
    cape(pic?'r':'b',pic?'n':'d',14)
    tunic(ink);helm(ink)
    const dip=Q(2*swing-5*wind+4*recover+3*flinch+handed*strike)
    if(p.revised){
      const bob=Q(2*sin(t*6)-w+recover-2*strike)
      if(pic){
        T(-14,-37,'....kkkkkk.....kkkkk/...kddddddkkkkkdddddk/...kddddddddddddddddk/...kddddkkkkkkkddddkk/...kkkkkkkkkkkkkkkkkk/...yyyygggggggggggggg/..gggggggggnnrrnnnggg/.kkkkkkkkkkkkkkkkkkkkkk/ddddddddddddddddddddddddd/kkkkkkkkkkkkkkkkkkkkkkkkk')
        T(-11,-21,'..rroorrrrgg/.rroorrrrgyg/.rrrnnrrrggg/rrrnnrrrrrnn/rrnnnnrrrn/.nnnrrrrn/.nnnrrn/..nnn')
      }else if(win){
        crown(-4,-27)
        T(-21,-35+bob,'W/WWw/.wWWWw/..wWwwwww/...sswwwwwssw/...wsswwwsswwww/....wwsswwwwwww/.....sswwssswww/......sswwwwsss/........sswwww/..........sss')
      }else T(-22,-38+bob,'...........cciiiiiii/.......ciiiiiibbbbbbi/....iiiiibbbbbbbdbbbb/.iiiibbbbbbbb.....dbbb/ibbbbbbb..........dbbb/.bbbb..............ddf/..dd')
      const gx=Q(u*1.5),gy=Q(v*1.5),ty=gy+Q(1.5*dip)
      D(gx-27,gy+4-2*dip,gx+30,ty,'M',3)
      D(gx-27,gy+4-2*dip,gx+30,ty,'a')
      T(gx+22,ty-3,'...WWwwww/wwwwwwwwwsss/wssssssssssssss/fffffffsssss/dddfffffff/...dddd')
      T(gx+13,ty+1,'oorr/rrrnn/.rrnn/.rrnn/..rrnn/..nn..n')
      arm(u,v,'f','s')
      T(gx-8,gy-6,'...yyy/.yygggg/gyZZXXgg/ggZXXXXg/gZXXXXYg/gXXXXXYg/gXXXXYYg/.gXXYYg/..gggg/...jj',ink)
    }else{
      if(pic){
        A(-10,-24,'...kkk....kkk/..kkkkkkkkkkkk/..kkkkkkkkkkkk/....gggggggg/kkkkkkkkkkkkkkkkkk')
        A(-7,-14,'rrrggg/rrrggg/rrrgnn/.nrgn/.nn')
      }else if(win){
        crown(-4,-27);A(-12,-23,'w/wwwww/.wswwwww/..wsswwww/...wsswww/....wwssw')
      }else A(-13,-25,'.......iiiiii/...iiiiiibbbbi/iiiiibbb...ibb/.bbb.......dbb')
      L(u-18,v+3-dip,u+12,v+dip,'j',2)
      A(u+5,v-2+dip*.65,'YYYYYXXXXXX/ZZZZZXXXXXXXXXXXXX/ZZZZZXXXXXXXXXXXXXXX/ZZZZZYYYYYYYY/YYYYY',ink)
      A(u+4,v-1+dip*.65,'rrr/rr/.r/r')
      arm(u,v,'f','s');A(u-5,v-4,'..ggg/.gXXgg/gZXXXg/gZXXXg/gZXXXg/.gXXgg/..ggg',ink)
    }
    return
  }
  const templar=id==='knight_templar',warden=id==='knight_warden'
  cape(warden?'i':'w',warden?'b':'s',11)
  const tone=warden?'sfwc':templar?'wswr':'gjwg'
  tunic(tone);helm(tone)
  if(craft){
    if(warden){
      P(-6,-34,15,4,'f')
      T(-13,-40,'......c...........c/c....cwc....c....cwc....c/cc...cwc...cwc...cwc...cc/cwc.ccwcc..cwc..ccwcc.cwc/cwcccwwwcccwwwcccwwwcccwc/cccccccccctttttcccccccccc/ssssssssstcwcwctsssssssss/fffffffffftccctffffffffff/.........fftctff')
      T(-15,-22,'.....wwwwwww/...wssssssccss/.wssssffsscccss/wwssfffffffsccs/sssffccccfffffff/sfffcccccffffddd/ffddddddddddddd')
    }else if(templar){
      P(-4,-35,5,5,'n')
      if(p.revised){
        // Socket stays fixed. The plume lags the dash and bends on impact.
        const drift=Q(sin(5*t)-3*w+4*flinch+3*wind-2*strike)
        T(-18,-41,'.....rrrooorrrrrrr/..rrrooorrrrrrrrrrr/.rrroorrrrnnnnnrrrn/rrrorrrn........rrn/rnrrnn..........nrn/n................nn')
        D(-16,-38,-19,-35+drift,'n',3)
        D(-16,-39,-18,-35+drift,'r',2)
        T(-24,-37+drift,'....orrro/..oorrrr/.orrrnn/rrrnn/rrn/rn/n')
      }else T(-21,-40,'......rrrooorrrrrrr/....rrroorrrrrrrrrrrr/..rrroorrrrrnnnnnrrrrn/.rrrorrrrnnn....nnrrrn/rrrrrrnnn.........nnrn/rrrrnn.............nn/rrnn................n/n')
      T(-10,-32,'............rr/............rr/............rr/...........rrrr/.......rrrrrrrrrrrr/.......rrrrrrrrrrrr/...........rrrr/............rr')
      T(-10,-18,'rrrrrrrrrrrrrrrrrrrrr/rrnnnnrrrrrrrrnnnnnrr/.nnnnnnnrrrrnnnnnnnn/........rrrr/........rrrr/........rrrr')
    }else{
      crown(-5,-26)
      T(-22-(p.revised?Q(2*strike):0),-29+(p.revised?Q(2*swing+3*wind-2*strike):0),'w/ww/wwww/.wwwww/.swwwww..ww/..sswwwwwwww/..wwsswwwwwww/..wwwwsswwwwwww/...wwwwwsswwwwww/...sswwwwwsswwww/.....sswwwwwwssww/.....wwwsswwwwww/.......wwwssswww/........sswwww/..........ss')
    }
  }else{
    if(warden){
      A(-8,-25,'..cc..cc..cc..cc/.ccc..cc..cc..cc/ccccccccccccccccc/sssssssssssssssss/fffffffffffffffff')
      for(const side of [-1,1])A(side*7-4,-16,'..swwww/.ssccsss/ssfffffff/sfffffffd/ddddddd')
    }else if(templar){
      A(-3,-24,'...rr/...rr/.rrrrrrr/...rr/...rr/...rr')
      A(-6,-16,'rrrrrrrrrrrrr/.rrnnnrrnnnrr/......rr/......rr/......rr/......rr')
    }else{
      crown(-5,-26);A(-12,-16,'w/wwww/.wswwww/..wswwww/...wssww/....wsww')
    }
  }
  const hx=u+4,hy=v-6*wind-3*flinch-3*recover
  const blade=2+strike*11-10*wind+7*recover
  const tip=hy-14+(14+3*handed)*strike+7*letGo
  const sx=Q(-11+strike*3+(s.brace||0)*12),sy=Q(-14-(s.brace||0)*5)
  if(p.revised){
    const guard=s.brace||0,bx=Q(1.5*hx+2*wind),by=Q(1.5*hy-recover)
    const reach=Q(1.5*blade+6*wind-2*strike),rise=Q(1.5*(tip-hy))
    const dx=bx+reach,dy=by+rise
    // Taper the profile as it turns edge-on. Rotate the gold crosspiece with it.
    D(bx-2,by-1,dx-2,dy-1,'d',4)
    D(bx-2,by-2,dx-2,dy-2,warden?'c':'s',3)
    D(bx-1,by-2,dx-1,dy-2,'w')
    D(dx,dy,dx+reach*.23,dy+rise*.23,'s',2)
    D(dx-1,dy-1,dx+reach*.23,dy+rise*.23,'w')
    const quillonX=Q(-rise*.23),quillonY=Q(reach*.23)
    D(bx-quillonX-1,by-quillonY-1,bx+quillonX-1,by+quillonY-1,'j',3)
    D(bx-quillonX,by-quillonY-1,bx+quillonX,by+quillonY-1,'y',2)
    arm(hx,hy,'f','s')
    const gx=Q(1.5*(sx+6)-1.5*wind+flinch-2*(1-guard)),gy=Q(1.5*(sy+6)+swing-guard)
    D(-6,-13,gx,gy,'d',5)
    if(warden){
      T(gx-10,gy-11,
        '.........ww/.....wwwwccwwww/...wwccccwwwcccww/.wwccssiicciiissccw/wccsibbbiwwibbbisscc/ccsibbbbiwwibbbbbicc/csibbbbbiwwibbbbbisc/sibbbbbiwwwwibbbbiss/siibbbicwwwwcibbbiss/sccccccwwwwwwcccccss/fwwwwwwwcwwcwwwwwwsf/'+
        'fccccccwwwwwwcccccf/.fibbbicwwwwcibbbff/.fsbbbbiwwwwibbbsf/..fsbbbbiwwibbbisf/...fsbbbiwwibbisf/....fsbbiwwibisf/.....fsbiwwibsf/......fsswwssf/........fssf/.........ff')
    }else if(templar){
      T(gx-9,gy-10,
        '....yyyyyyyyyy/..yygggggggggggy/.ygwwwwrrrwwwwwgy/ygwwwwwrrrwwwwwwgg/ygwwwwwrrrwwwwwwgj/ygwwwwwrrrwwwwssgj/ggwwwssrrrsssswwgj/grrrrrrrrrrrrrrrrj/grrrrrrrrrrrrrrrrj/grrrnnnrrrnnnnnrrj/'+
        'ggsssssrrrssssssgj/.gsssssrrrsssssgj/.ggssssrrrssssfgj/..ggsssrrrsssfgj/...ggssrrrssfgj/....ggsrrrsfgj/.....ggrrrfgj/......ggnngj/.......gggj/........gj')
    }else{
      T(gx-10,gy-11,
        '........yyyy/....yyyygwwgyyyy/..yygggggwwgggggyy/.ygjjjjgywwygjjjjgj/ygjjjjjgywwygjjjjggj/ygyjjjjgywwygjjjjygj/ygwyjjjgywwygjjjyygj/ygywwyygywwygyywwwgj/ygjywwwwwwwwwwwwwygj/ggjjywwwwwwwwwwwyjgj/'+
        'ggjjjyygwwwwggyjjjgj/.gjjjjjgywwygjjjjgj/.ggjjjjgywwygjjjggj/..ggjjjgywwygjjggj/...ggjjgywwygjjgj/....ggjgywwygjgj/.....gggywwyggj/......jggwwggj/........gggg/.........jj')
    }
    return {shield:{x:x+gx/1.5,y:y+gy/1.5}}
  }
  L(hx,hy+2,hx+blade,tip+1,'s',3)
  L(hx,hy,hx+blade,tip,'w')
  arm(hx,hy,'f','s');B(hx-3,hy-1,7,2,'g')
  A(sx,sy,'...ZZZZZZZ/.ZZXXXXXXXY/ZZXXXXXXXXXY/ZXYYYQQYYYXY/ZXYYYQQYYYXY/ZXQQQQQQQQXY/ZXQQQQQQQQXY/.XYYYQQYYYXY/.XYYYQQYYYXY/..XYYQQYYXY/...XXQQXXY/....XXXXY/.....XXY',warden?'sbcw':templar?'gswr':'gjwy')
  return {shield:{x:x+sx+6,y:y+sy+6}}
})

// Four shooting stances. Compact blue stock, tall forest bow, blazing shortbow,
// or a set line firing over a mariner's shoulder.
company('firearcher firearcher_flare firearcher_firerain archer_hook archer_skeet archer_harpoon crossbow crossbow_arbalest crossbow_ballista longbow archer_marksman archer_deadeye sniper',24,(p,id,s)=>{
  const {T,P,D,A,B,L,tunic,face,feet,arm,cape,t,a,wind,strike,swing,flame,x:ox,y:oy,flinch,hit,reload,idle}=pose(p,s)
  const pull=ease(a/.36)*(1-ease((a-.45)/.34)),kick=ease((a-.44)/.05)*(1-ease((a-.49)/.22))
  const stock=id.startsWith('crossbow')||id==='sniper'
  const x=Q(10+(stock?-2:1)*pull-(stock?5:2)*kick-3*flinch-2*reload+(craft&&stock?6:0))
  const y=Q(-12-.7*swing-2*kick-2*hit+(stock?5:3)*reload+.79*idle+(craft&&stock?3:0))
  feet(4,2.7)
  if(stock){
    const heavy=id==='crossbow_ballista',lime=id==='sniper',bar=id==='crossbow_arbalest'
    const ink=heavy?'fnsg':lime?'CfDl':bar?'dngg':'ibws'
    if(heavy){
      if(p.revised){
        // The pack sits on a short leather sling and shifts on the reload.
        const span=Q(2*swing-2*pull+3*reload)
        T(-19+span,-33,'.......yy/......gyyg/.......gg......gg/..wwsssjj......gj/.ssffffjj......gj/.ffddddjj.....ggj/..fdddfjj.....jjj/..yyyyygggggggggj/.ajjjjjnnnnnnjjjj/..ssfffffdddd.jjj/.wwssfdddfsss.jjj/.sffffdddkfffdjjj/.ggggggggggggggjj/.jjjNNNNNNNjjjjj/..NssssfffNNN/..NffffdddNN/..NNdddkkNN')
      }else A(-11,-23,'....gg..../....jj....jj/..fffss...jj/..fffss...jj/..jjjjjjjjjj/..ffssff..jj/..jjjjjjjjjj/..ffssff')
      cape('n','d')
    }
    if(lime)cape('C','B',8)
    tunic(ink);face()
    if(p.revised){
      const bob=Q(.9*hit-.9*pull+1.5*kick)
      if(lime){
        T(-15,-36+bob,
          '....C.........D/...CDC...CCCCDC/..CDEDDCCDDEDDDCC/..CDDEDDDDDDCCDDCC/.CCDDDDDCCCCCBBCCC/.CBBCCCCCBBCCCCCBBB/BBCBBBBBBBCCCBBBBBBB/BBBBCCCCCBBBBBBBBBBBB/BBBBBBBBDDDDDCCCCCBBBB/..BBBBCCCCCCCCCCBBBBBBBB/...BBBBBB...BBBBBBBBBBB/...UUBB.......BBB/...BUB/..BBB')
        T(-10,-25,'.....d/....ddddd/ddddddffssssssssf/dddffkccccbkkccck/.dddkkiiiibckibck/....dkiibbkkkbbkk/.....dkkkk...kkk')
      }else if(bar){
        T(-15,-36+bob,
          '...w......w/...ww.....ws/...wsw...wwss/....wssswwssssss/....wssssffggssssss/..sswwwwssgyygsssssf/.sffsssssogygggsssssff/.sfffsfffooggogggfffff/..fffddffffffffffffffff/...ddddddssssssfffffffdd/...ffdddddddddddddddddddd/....ffdd')
        T(-8,-26+bob,'..ssff/.ffsdd/fssggd/fffjjd/.fddd/..dd')
      }else if(heavy){
        T(-13,-34+bob,
          '.......sssfffs/.....swwsssssssff/...sswssfffffssfff/..ssssfffnnnnfffffd/.sfffddnnnrnnnnfffd/.sffddnnnnggnnnnnnnd/ssffffnnnnggnnnnnnfff/sffffffffffffffffffsssf/ffffffdddddddddddddddddd/..ddddddddddddddddddddd/..ffdjd/..ffdd/...dd')
      }else{
        T(-12,-34+bob,
          '........iiiiii/.....iiissssssii/....iisswwwwssiii/..iiisssssiiiiiibb/.iiisssiiiiiiiibbb/iiiiiibbbbbbbbbbbbf/ibbibbbffffffbbbbbbb/fffbbbbbiiiiiiiibbbbf/ffdddffbbbbbbbbbbbbfff/..fddddffffffffffffffff/...fdd/....d')
      }
    }else if(lime){
      A(-9,-23,'.....C...C/.C.CCCCCCCC/CtCCCDDDDDCD/.BBBCCCCCCCBB/BBBBBBBCCCCCBBB/..BttBB/..tBB/..BBB')
      A(-1,-16,'dddddddd/ddccddcc/.dssddss')
    }else if(bar){
      A(-9,-23,'..s....s../..sss.sss/..swwssgssss/...sssgggssss/..fssgggggsfff/.ffffffffffffff/....fddddddddd')
    }else A(-8,-21,'.....XXXZZZZ/..XXXXXXXXZZY/.XXXXXXXXXXXYY/XXYYYQQQQQYYYYY/YYYYYYYYYYYYYYYYY/..YYYYYY',ink)
    const b=heavy?7:bar?4:0
    if(craft){
      // Separate the cheeks, bow limbs and the stock at field scale.
      const m=Q(1.5*(x+b)),n=Q(1.5*y)+3
      T(-11,n-1,'aajjjjjjjjj/ajjjjjjjjjj/jjjNNNNjjjj/jjNNNNNMNNN/NNNMM...NN/MMM.....NN')
      P(-3,n-1,m+14,5,'M')
      P(-3,n,m+13,2,'j')
      P(-3,n-1,m+14,1,lime?'f':'s')
      if(lime){
        P(3,n-5,11,4,'k')
        T(12,n-7,'...ss/ffwwcc/ffwicc/fficcc/ffiiic/ffbbbb/..ddd')
        T(m+6,n-2,'......sf/ddddddsff/kkkdddsff/kkkkkkfff/kkkkkkfff/kkkkkkff')
        if(!p.revised)T(-8,-24,'....dddddddddddd/.dddkkkkkkkkkkkkd/dddkkwcckkkwcckkd/...dkiickkkiickd/....dddd...dddd')
      }else{
        const thread=a<.45?12:12+Q((m-14)*(1-ease((a-.59)/.27)))
        for(const d of [-1,1]){
          const bow=m-Q(3+3*pull-3*kick-4*reload),h=min(-4,n+d*(bar?10:heavy?13:8))
          D(bow,h,thread,n-1,'d')
          D(m+2,n-1,bow+3,h-3*d,heavy?'n':'d',4)
          D(m+1,n-1,bow+2,h-3*d,heavy?'r':'f',2)
          D(bow+3,h-3*d,bow,h,bar?'g':heavy?'o':'s',2)
          P(bow,h,2,1,'w')
        }
        if(!a||a<.45||a>.74)T(m+5,n-5,'ss/wsww/wwwwww/wsssssss/sssfff/ssff/ff')
        if(heavy)T(-17,-16,'....gyyygg/..ggssssssgg/.gssffffffssg/gssfddkkddfssg/gssfkkggkkfssg/gfsfkgwwgkfssg/gfsfkgwwgkfssg/gfffkkggkkfffg/ggffddkkddffgg/.gjjffffffjjg/..ggjjjjjjgg/....gggggg')
      }
    }else{
      B(-6,y,16+x+b,3,'m');B(-3,y,13+x+b,1,'j')
      B(x-5,y-2,12+b,2,lime?'d':'s')
      if(lime){
        B(1,y-5,9,2,'k');B(8,y-6,3,4,'c');B(x+5,y-1,5,4,'k');B(x+10,y,2,2,'s')
      }else{
        for(const d of [-1,1]){
          const v=y+d*(bar?7:heavy?8:5)
          const flex=Q(2*pull-2*kick-3*reload)
          const string=a<.45?0:Q((x+b-1)*(1-ease((a-.59)/.27)))
          L(x+2+b,y,x+b-2-flex,v,heavy?'r':'f',heavy?3:2);L(x+b-2-flex,v,string,y,'d')
        }
        if(!a||a<.45||a>.74)A(x+4+b,y-3,'s./ws./www/ssf/ff')
        if(heavy)A(-10,-11,'...gfgfg/..gsssss/gffsssfff/gssdkkkks/gsskkggks/gsskkggks/.ffskkksf/..fssssf/....fff')
      }
    }
    if(craft){
      const grip=Q(1.5*(x-4)),low=Q(1.5*y+5)
      D(4,-13,grip-3,low,'d',5)
      D(4,-13,grip-3,low,ink[0],3)
      T(grip-3,low-3,'.xhhx/qhhhhh/hhhxxx/.xxxm')
      D(-8,-16,-7,-10,ink[1],5)
      D(-6,-11,-1,low,ink[0],4)
      T(-3,low-2,'hhh/qhhx/hxx')
    }else arm(x-3,y+1,'m')
    // Reach over the stock to reset the string. The marksman works a
    // short lever while the siege variant needs the full draw.
    const lever=Q((lime?4:heavy?13:9)*(ease((a-.51)/.15)-ease((a-.67)/.21)))
    if(p.revised){
      const palm=Q(1.5*lever)-3,top=Q(1.5*y-6*reload)
      if(lever){
        D(-7,-11,palm,top,'d',5)
        D(-7,-12,palm,top,ink[0],3)
        D(palm,top+2,palm+2,top-4,'f',2)
        T(palm,top-4,'wws/ssf/ffd')
      }
      T(palm,top,'.qqhh/qqhhxh/hhhxxx/.xmmx')
    }else{
      if(lever)L(-4,y+3,lever-2,y-2,'f',3)
      B(lever-2,y+1-Q(5*reload),3,3,'h')
    }
    return {x:ox+x+b+(lime?11:7),y:oy+y+(craft?2:0)}
  }
  const burn=id.startsWith('firearcher'),marine=id==='archer_hook'||id==='archer_harpoon'||id==='archer_skeet'
  const dead=id==='archer_deadeye',mark=id==='archer_marksman',flare=id==='firearcher_flare',rain=id==='firearcher_firerain'
  const harpoon=id==='archer_harpoon',skeet=id==='archer_skeet'
  const ink=burn?(rain?(craft?'rnoy':'oJyg'):flare?'urwg':'rnoy'):marine?(harpoon?'tesg':skeet?'sfwc':'ibsg'):dead?'fzvr':mark?'tely':'CBlg'
  if(dead&&p.revised){
    // Long split tails track the body a beat after release.
    for(let j=0;j<26;j++){
      const x=-5-j,y=-22+Q((.34-.44*s.walk)*j+sin(t*5-.39*j)*j*.18-5*wind+4*strike)
      P(x,y,1,5,'z');P(x,y,1,2,'p')
      if(j<20)P(x,y+4+Q(j*.4),1,3,'z')
      if(j<4||j===20)P(x,y+1,1,3,'g')
    }
  }else cape(ink[0],ink[1],9)
  tunic(ink);face()
  if(craft){
    const dye=burn?rain?'nrgo':flare?'rnyo':'rnoy':ink
    if(burn){
      // Embers sit behind the hood, clear of the near eye and the string.
      if(rain){
        T(-23,-31,'gg.....gg/oo.....oo/rro....rro/.rr....rrr/.nr....nrn/.nHn...nHn/..NHn...NN/..NHn...NN/..NHn...NN/..jHH...NN/..jHH...NN/..jHH...NN/..jHH...NN/.jjjjjjjjjjj/.agggggggggg/.jjjjjjjjjjj/..NMMNNNMMNN/..NNMMNNNMNN/..NNNMMMNMMN/..NNNNMMNMMN/..NNNNNMMMMN')
        flame(-15,-20);flame(-10,-18+sin(t*7))
      }
      T(-14,-36,'............QQ/...........QZZX/.........QQZZXXX/.......QQZZXXXXXX/......QZZXXXXXYYY/.....QZZXXXXXYYYY/....QZXXXXYYYYYXXX/...QZXXXXYYYYXXXZZX/..QZXXYYYYXXXXXZZZZZ/.QZXXYYYXXZZZZZZZZZZZZ/.XXYYYYYYYXXZZZZZZZXXXY/XXXXYYYYYYYYYYYYYYYYYYY/XXXYYkkk/XXYYYkk/XYYYkk/YXXYkk/YXXXYk/.YXXY/..YYX',dye)
      if(flare)T(-13,-39,'....y.......y/....yg.....yyg/...gyyg...gyyg/.y.gyyyg.gyywg/.yggooyggooyg/.gygooogoogg/..gggooogg')
      if(p.revised){
        T(-6,-24,'Hkkkkkkkkkkkknn/kkkddddkkkyyyyk/kkkkkkkkkkyggkk/nnkkkkkkkkkkkkk/rrnnnnnrrroornn/nnrrrnnrrrrrnn/..nnnrrrrrnn/....nnnnnn')
        if(hit>.4)T(4,-23,'kkkkk/kkkkk')
      }else T(-6,-24,'Hkkkkkkkkkkkkkk/kkkyyykkkkkyyyk/kkkkggkkkkkggkk/nnkkkkkkkkkkkkk/rrnnnnnrrroornn/nnrrrnnrrrrrnn/..nnnrrrrrnn/....nnnnnn')
    }else if(marine){
      if(skeet){
        T(-16,-36,'w..ww/wwwwwww/wwwwsswwwwww/.wwwsssssssswss/..wwwssssswwwwss/..swwwwsssswwccsss/...sswwwwwwcccccsss/....ssssscccccffffff/.....fffcccccfffffffd/........ccccdddddddddd/........cccddddddddddd')
        T(-4,-24,'ccccckkkkkkkkkk/cckwwcckkkwwcck/.ckcccbkkkcccbk/..kkkkk...kkkk')
      }else if(harpoon){
        T(-16,-35,'.....dd..........dd/....dddd........dddf/....ddddd......ddddf/...ddddddddd..dddddf/.ggddffdddddddddgddfg/.ggggggjggggggggggggg/...dddddddddddddddddd/....dddddfffffdddddddd/.....dddddddddddddddddd/.....kkkkkkkkkkkkkkkkkk')
        T(-5,-25,'kkk/...kkk/....kkkkk/....kkkkk/.....kkk')
        T(-3,-20,'N......N/NNNNNNNNN/NNNNMNNNN/.MNNMMNN/..NMMMN')
      }else{
        T(-12,-33,'.....wwwwws/...wwwwwwssss/..wwwsssssffff/.wwssssffffffss/ssbbbbbwwwbbbbbb/sbbbbbbwwwbbbbbbb/wwwwwwwwwwwwwwwwww/wwwwsssssssssssssss/.ssbbbbbb')
        T(-4,-17,'ibbbbibbbbi/.ibbbbbbi/..issssi/....si')
      }
    }else{
      T(-17,-35,'.....Z/....ZZZ.......XXXX/...ZZZZZ....XXXXXXX/...ZZZZZZ.XXZZXXXXXX/..ZZZXXXZZZZZXXXXXXX/.ZZXXXXZZZZZXXXXXXXYY/.ZXXXXXXXZZXXXXXXXXYYY/XXXXXXXXXXXXYYYZZZZZZZX/XXYYYYYYYYYYYYYYYYYYXXXX/XYYXXXXYYYYYXXXXXXXXXXXXXX/YYYXXYYYXXXXXYYYYYYYYYYYYYY/.YYXYYYXX/..YYYXXY/...YYXXY/....YXYY/.....YY',ink)
      if(dead&&p.revised){
        T(-16,-37,'.......pppppp/.....ppvvvppppp/...ppvppppppppppp/..ppppppppzzzzzzpp/.ppppppzzzzzzzzzzpp/pppzzzzzzzzzzzzzzzzz/zzzzzzpppppppppppppppp/zzppppvvvvvvvvvvvvvvvpp/pppzzzzzzzzzzzzzzzzzzzz/zzzzzz/zzzz/zz')
        T(-12,-30,'.ggg/gyyyg/gywyg/.gyg')
      }else if(mark||dead)T(-21,-40,dead?'........v/vv.....vv/.vv...vpvv...v/.vvv.vpppv.vvv/.vvvvppppppvv/.vppppppppvv/..ppppppppp/..ppp..ppp/.vp':'ww/wwww/.wwww/...wwwww/..llwwwwwl/....lllwwll/.....llllll/......DDDD')
      if(dead){
        if(p.revised)T(-4,-25,'kkkkkkkkkkkkkkk/kkdddddkkkkrrrk/kkdfffkkkkkrwwk/kkkkkkkkkkkkkkk/.kkkkkkkkkkkkk/..kkkkkkkkkkk/....kkkkkkk')
        else T(-4,-25,'kkkkkkkkkkkkkkk/kkrrrkkkkkrrrkk/kkrrwkkkkkrrwkk/kkkkkkkkkkkkkkk/.kkkkkkkkkkkkk/..kkkkkkkkkkk/....kkkkkkk')
      }
    }
  }else{
    if(burn){
      A(-9,-22,'.......QXX/.....QZXXXX/...QZXXXXXYY/.QZXXXXXXXXYY/XXXXYYYYYYYYYYY/.YYYkkgkkkgk/..YYYXXXXX/..YYY..XXXXX/...YY...YYY',ink)
      if(flare) A(-10,-25,'....g.....g/..gyy...yygg/.gyygy.gyygg/.ygogyggoog/ggo.rrooorr')
      if(rain){
        for(const j of [-10,-6,-2]){
          L(j,-17,j+3,-9,'u',2);flame(j,-17+sin(t*6+j))
        }
      }
    }else if(marine){
      if(skeet)A(-10,-24,'w..w./wwwwwww/.wssssssssc/..wwsssssccc/...wsffffscccc/...ffccfffffff/..ffcckkkkkkkk/....cckkkkkkk')
      else if(harpoon){
        A(-9,-23,'....dd....dd/...dddd..dddf/.gdddgdddddgdd/.gggggggggggggg/..dddddddddd/....ddddddd')
        A(-3,-17,'kkkkkkk/..k.kkk/.k...kk')
      }else A(-7,-21,'..wwwss/wwwsssss/ssbbbwbbbb/wwwwwwwwwwwww/..bbbbb')
    }else{
      A(-10,-23,'...Z/..ZZZ..XXXXXX/.ZZZZXXXXXXXXXX/.ZZXXXXXXXXYYYXX/ZZYYYYYYYXXXXXYYY/XYYYYYYYYYYYYYYYYYY/..YYXX',ink)
      if(mark||dead)A(-11,-24,dead?'v...v/vv.vvv.v/.vvpppppp/..vppp/.vv....':'w/ww/zwZZZ/.ZZZZZ/..ZZZZZ',ink)
      if(dead)A(-2,-17,'kkkkkkkkk/kkkrrkkrr/kkkrwkkwr/kkkkkkkkk/.kkkkkkk')
    }
  }
  const bowH=marine||burn?8:dead&&p.revised?9:11,up=(skeet?4:0)+Q((rain?5:skeet?3:1)*pull+2*hit)
  const hand=3-(burn?9:11)*pull-2*kick-12*reload
  const set=ease((a-.78)/.13)
  const nock=y-6*reload-2*kick+(p.revised?1.5*pull:0)
  const string=a<.45?hand:x+(hand-x)*set+sin((a-.45)*55)*kick*2
  if(!p.revised)L(0,y,x+4,y-up,ink[1],3)
  for(const j of [-1,1]){
    const bowX=x-1-(marine?2:4)*pull+j*(up*.5+3*reload-4*flinch)
    if(craft){
      const x1=Q(bowX*1.5),x2=Q((x+4)*1.5)
      const y1=min(-4,Q((y-up+j*bowH)*1.5)),y2=Q((y-up)*1.5)
      const height=p.revised?(a<.45?nock:y+(nock-y)*set):y+(nock-y)*set
      D(x1,y1,Q(1.5*string),Q(1.5*height),'d')
      D(x1,y1,x2,y2+j*6,marine?'f':'j',3)
      D(x1,y1,x2,y2+j*6,marine?'s':'g',2)
      D(x2,y2+j*6,x2+2,y2,marine?'d':'N',3)
      D(x2,y2+j*6,x2+2,y2,marine?'f':'j')
      P(x1-1,y1-1,3,2,marine?'w':'y')
    }else{
      L(bowX,y-up+j*bowH,string,y+(nock-y)*set,'k')
      L(bowX,y-up+j*bowH,x+4,y-up+j*5,marine?'s':'g',2)
      L(x+4,y-up+j*5,x+5,y-up,marine?'f':'j',2)
    }
    if(rain){
      if(p.revised){
        const fx=Q(bowX*1.5),fy=min(-4,Q((y-up+j*bowH)*1.5))
        T(fx-3,fy-4,sin(t*12+j)>.2?'..g/.ogo.r/ogygoo/oywwyo/.ogygo/..rrr':'....o/.o.go/.ogygo/ogyyyo/.ooro/..rr')
      }else A(bowX-2,y-up+j*bowH-2,'.yo./ogygo/.orr')
    }
  }
  const elbow=Q(-4-pull*7-6*reload)
  if(p.revised){
    const px=Q(1.5*elbow)-2,py=Q(1.5*y+3-pull),hx=Q(1.5*hand),hy=Q(1.5*nock)
    D(-6,-13,px,py,ink[1],5)
    D(-7,-15,px,py,ink[0],3)
    D(px,py,hx,hy,ink[1],4)
    D(px,py,hx,hy,ink[0],2)
    T(px-2,py-2,'.ZZXX/ZZXXYY/XXXXYY/.YYXXY/..YYY',ink)
  }else{
    if(a)L(-4,-10,elbow,y+2,ink[0],3)
    L(elbow,y+2,hand,nock,ink[0],3)
  }
  if(reload>.32&&a<=.84){
    const turn=ease((a-.7)/.16)
    L(hand,nock,hand-3+turn*(x+12-hand),nock-10*reload*(1-turn),'a')
  }
  arm(x+4,y-up,ink[1])
  if(a<.45||a>.84){
    if(!craft)A(-1,-15,'QQkkQQ/QQkkQQ',ink)
    if(p.revised){
      const ux=Q(1.5*(x+9)),uy=Q(1.5*(y-up-1)),vx=Q(1.5*hand),vy=Q(1.5*nock)
      D(vx,vy,ux,uy,marine?'s':'a',2)
      D(vx,vy,ux,uy,'w')
      T(vx-4,vy-1,'XXY/.ZZX/XXY',ink)
      if(burn)flame(x+9,y-up,flare)
      else if(harpoon)T(ux-4,uy-5,'.....ww/....wwws/..wwsssss/wwwsssssssss/sssswwwwwwwwww/fffffffffffff/.f...ffffss/.f...s.ff/.....w')
      else if(skeet)T(ux-2,uy-4,'.ww/wwss/wcwss/scwwws/.scff/.cff/..f')
      else if(marine)T(ux-3,uy-4,'....ww/..wwwww/.wwsssssw/ssffffssss/....ssfff/....sff/...ssf/..wsf/.ws')
      else T(ux-1,uy-2,'ww/wwww/ssssww/fsss/ff')
    }else{
      L(hand-2,nock-1,x+9,y-up-1,'w')
      if(burn)flame(x+9,y-up,flare)
      else if(marine)A(x+7,y-up-3,harpoon?'...ss/.ssssss/ssssssssss/.s..fff/.s..ff/....s':'..ss/sssww/sswwww/...ww/..ww/.ww')
      else A(x+8,y-2,'ww/wwww/ss')
    }
  }
  if(craft){
    T(Q(1.5*hand)-1,Q(1.5*nock)-1,'.hhh/qhhxh/xhhxm/mxxm')
  }else B(hand,nock-1,3,3,'h')
  return {x:ox+x+9,y:oy+y-up-1}
})

// The raiders. One enormous swing versus the short double swing, a chant, or a cold wake.
company('axeman viking_berserker viking_jarl viking_skald viking_seawolf viking_frost',27,(p,id,s)=>{
  const {T,P,D,A,B,L,swing,wind,strike,recover,a,t,cape,crown,tunic,feet,face,arm,flinch,hold,whip,letGo,hit}=pose(p,s)
  const king=id==='viking_jarl',rage=id==='viking_berserker',ice=id==='viking_frost',wolf=id==='viking_seawolf',song=id==='viking_skald'
  const cold=ice||wolf
  const ink=ice?'bfcw':wolf?'dmsw':rage?'rnom':king?'rnjg':song?'beag':'mswg'
  feet(4,3,'m')
  if(king||cold)cape(ink[0],ink[1],11)
  function chop(j,k){
    const off=rage&&s.alt?k:!k
    const b=off?ease(a/.18)*(1-ease((a-.19)/.16)):wind
    const r=off?ease((a-.26)/.13)*(1-ease((a-.4)/.2)):strike
    const sweep=(s.alt&&!rage)||wolf
    const reach=off?4:7
    const hx=j*(10-3*b)+(j>0?reach:(off?9:21))*r-j*2*flinch+(craft&&j>0?3*(1-r):0)+(p.revised?j*4*b:0)
    const hy=-9-(sweep?4:12)*b-3*r+swing*j+2*letGo-4*hit-(p.revised?2*b:0)
    const angle=.31-(sweep?.52:1.36)*b+1.47*r+(sweep?-.5:.7)*recover-.56*flinch
    const dx=sin(angle),dy=-cos(angle)
    const tx=hx+(j<0?(r*2-1):1)*11*dx,ty=hy+11*dy
    if(p.revised){
      const ax=Q(hx*1.5),ay=Q(hy*1.5)
      const cx=Q(tx*1.5+4*j*b-(j<0?11*r:0)),cy=Q(ty*1.5+(j<0?4*r:0))
      const metal=ice?'icwW':wolf?'dfsc':king?'gjyw':rage?'nfsw':'dfsw'
      const shaft=ice?'c':king?'g':wolf?'s':'a'
      arm(hx,hy,cold?ink[1]:'j','h',j<0)
      D(ax-2,ay+4,cx-2,cy-1,ice?'b':'M',4)
      D(ax-1,ay+4,cx-1,cy-1,ice?'c':'j',2)
      D(ax-1,ay+4,cx-1,cy-1,shaft)
      T(ax-2,ay-2,'..qqhh/.qhhxhh/hhhxxh/.hxxhx/..mxxm')
      T(ax-2,ay+4,'.ggg/jyygj/.jjj')
      if(r>.62){
        // The full extension shows a foreshortened upper crescent
        // and the broad rim that has just come through the arc.
        T(cx-6,cy-10,
          'Q........Q/QZZZZZZZZQ/.ZZZZZZZZ/..YYZZYY/...YYYX/...YXXY/....XX/....XX/...XYYX/..XZZZYX/..XZZQYX/...XYYX/...YXXY/..ZZYYZZ/.ZZZZZZZZ/QZZZZZZZZQ/QQZZZZZZQQ/Q.QQQQQQ.Q',metal)
      }else if(r>.25||b>.57&&!sweep){
        T(cx-9,cy-9,b>.57?
          '.....QQQQ/....QZZZ/...QZZZ/..QZZZY/.QZZYYX/.QZYYXX/QZZYXX/QQYYX/QQXXYXX/..XYZZYX/....YZZYX.....QQ/.....YYXX...YZQ/......XXXYZZZZQ/.......XYZZZZQ/.......YZZZZQ/......ZZZZZQ/......ZZZQQ/.....QQQQ':
          '..........QQ/..........ZZQQ/..........YZZQQ/..........YYZZQQ/...........YYZZQ/...........XYZZQQ/.........XXYYZZZQ/........XYXXYYZZQ/.......XYZZXXXXQQ/QQQ...XXYZZYX..QQ/.QZZYYXXYYYX/.QZZZZYXX/..QZZZZY/..QQZZZY/...QQZZZ/....QQZZ/......QQ',metal)
      }else{
        T(cx-9,cy-7,
          'Q................Q/QZ......XX......ZQ/QZZ....XZZX....ZZQ/QZZZY..XYYX..YZZZQ/QZZZZYYXXXXYYZZZZQ/QZZZZZYYYYYYZZZZZQ/QZZZZYYXZZXYYZZZZQ/QZZZYXXXZZXXXYZZZQ/QZZYY..XYYX..YYZZQ/QZZY...XXXX...YZZQ/QZY....Y..Y....YZQ/QZ..............ZQ/Q................Q',metal)
        if(ice)T(cx-8,cy+3,'c.c..........c.c/c............c.c/...............c')
      }
    }else{
      if(craft)arm(hx,hy,'j');else L(j*5,-11,hx-1,hy,'j',3)
      L(hx-1,hy+3,tx,ty,ice?'c':'m',2)
      A(hx-2,hy-1,'hhh/hhhh/ahhh/.mm')
      if(r>.54)A(tx-5,ty-2,'...YY/...YY/..ZZZZ/..ZZZZ/ZZZZZZZZ/.QZZZZQ/..QQQQ',cold?'bfcw':'mfsw')
      else A(tx-6,ty-4,'Q..........Q/QZ........ZQ/QZZ..QQ..ZZQ/QZZZZQQZZZZQ/QZZZYXXYZZZQ/QZZZYXXYZZZQ/QZZ..YY..ZZQ/QZ...YY...ZQ/Q..........Q',cold?'bfcw':king?'rmgw':'mdsw')
    }
  }
  if(!song)chop(1,true)
  tunic(ink);face()
  if(craft){
    const beard=ice?'wcsb':wolf?'sfdd':rage?'rnou':song?'ajwg':'ojug'
    if(p.revised){
      const drag=Q(-2*strike+1.5*swing+2*flinch+2*recover)
      T(-10,-21,
        'ZYY...........XXXYY/ZXYY.........YXXXYY/XXXY........YYXXXZY/XXYYYXXXXXXYYZZYYYX/XXYXXXZZZZXXXYYYYXX/XYXXXXYYYYXXYYYXZYX/YYXXXYYkkkkkYYYXXYY/.XXYYkkkwwwkkYYXXY/.YXXYXXXkkkkYXXYYX/..YXXYXXXXXXXYXXY',beard)
      T(-9+drag,-14,
        'XXYXXXYYXXXYYXXXY/YYXXZZXYYXYXXYXXY/.YXZXYYXXXYYXYYXY/.YXXXYYXYYXYYXYYX/..QYYXXYYYYXXYQY/..QYXYYXXXYYXYQ/...YXXYYXXYYXY/....YYXYXXYXY/.....YYXXYYY/......YYXXY/.......YYY',beard)
      T(0,-25,hit>.4?'KKK....K/..KKKKKK/..KKKKK':'KKK....K/..KKKKKK/..wwKKK/..wwKK')
      if(hold>.29||strike>.3)T(1,-16,'Mwwwww/kkrrrk/krrrrr/.MMM')
    }else{
      T(-10,-21,'ZZYYY.........YYYZZ/ZXXXXYYY....YYYXXXZ/ZXXXYYYXXXXXXYYXXXZ/XXXYYXZZXXXXZZXYXXX/XYYXXZZXkkkkXZZXYXX/XYYXXZYkwwwwkYZXYXX/XXYXXYYYYYYYYYXXYXX/.XYXXXYXXZZXYXXXYX/.XYXZXXXYXXYXXXZYX/.YXXZXXXYXXYXXXZYY/..YYXXXYYXXYYXXXYY/...YYXYXYXXYXYXYY/....QYXXXYYXXXYQ/....QYXXYYXYYXYQ/.....YYXYYXYYXY/......YXYXXYYY/.......YYXXYY/........YYYY',beard)
      T(-2,-25,'KKKK.....KKK/..KK....KK/..KK....KK')
    }
  }else A(-6,-14,'XXXXXXXXXXXXX/XXYYYhhhhhYYY/XXYYXXXXXXYYX/XXXYYkkkkYYXX/XXXYYYYYYYYXX/.XXXYXXXYXXX/.XXXYXXXYXXX/..XXYYXYYXX/...XXYYYXX/....XXXXX/.....YXY',ice?'wc':wolf?'sf':rage?'ru':song?'jw':'oj')
  if(king){
    if(p.revised){
      T(-16,-37,'ww...........................ww/.ws.........................ws/.wws.......................ws/..wwss.......yyygg.......wws/..sswwss..yyggggggggy..ssws/...sswwssygggggygggggyswws/....ssffygyggggwgggygyffs/.....ffjggggjggggjjgggjf/.......jddggggggggggddj/.......jjffffffffffffjj')
      crown(-5,-28)
      T(-19-2*strike,-23+Q(2*swing+2*recover),
        '.....yyyyyy/...yywWWWwgy/..ywWWwwywgg/.gywwyyyyyggg/gyyyyyggggygg/gggggoggggggg/jjjgggggggggj/.jjjjjjjjjjj/...Njjgggjj/.....NNNNN')
    }else{
      A(-11,-23,'ss..............ss/.sss..........sss/..sssggggggggsss/....ffggggggff/....dkgffffgkd')
      crown(-5,-27)
      A(-11,-15,'..yyy/.ggwwgg/gggygggg/gggggggg/.mmgggm/..mmmmm')
    }
  }else if(rage){
    if(craft){
      T(-14,-38,'.............o/.........r...oo...r/....r....ro..oo..ro/...ro...rrooooorrro/...ro..rrororoorrro/.rrooorrooorrrroror/.rroorroorrrrroorrn/rrroooorrrnnnrronnn/rrroorrrnnnnnnnnnnn/rrrorrrnnnnnrrrrrrrn/rrrrrrnnnrrrrrrrrrrn/rrrrnnnnnnnnnnnnnnn')
    }else A(-8,-24,'...r..r..r..r/.r.rororororo/.rrroorororoo/rrrorororroor/rrroorrooror/rrrrrrroorrn/nnnnnnnnnnnn')
    B(-1,-17,2,5,'r')
  }else if(cold){
    if(craft){
      T(-16,-40,'Z...........Z/ZZ.........ZZ/ZZX.......XZZ/ZZX......XXZZ/ZZXX...ZZXXZZXXX/ZXQZZZZZXXXQZXXXX/XXQXXXXXZZZXXZXZZX/XYXXXZZZZZZZXXXZZXX/XYXXZZZZZZZZZYYYXXXX/XYXZZZQZZZZZZkkkYXXX/XXZZZZZZZZZZZZYYXXXXX/XYYXXZZZYYYYYYYZZZZZZZ/XYXXYYYZZZZZZZZZZZZZZZ/YXXXXYYYYYYYYYYYYYYYYY/YYXXXXXXX/YYXXXXXX',ink)
    }else A(-9,-26,'X........X/XX......XX/ZZX....XZZXXX/ZZXXZZZXXXZZXX/XXZQQYXXXQXYXXX/XYXXXZZZXXZZZZXX/XYXXZZZZZYYYkkkYY/YYXXYYYYYZZZZZZZZ/YYXXXXXXYYYYYYY/.YXXXXXX',ink)
    if(ice){
      if(p.revised)T(-20,-33,'W/Ww...w/wcw..ww/.ccw.cww/.wccc.www/.wwcccccww/..wwcccccw/...wcccccw/.....wcccw/.......ccw')
      else A(-12,-22,'w/cc..w/wcc.ccc/.wccccc/..wccccc/....wccc')
    }
  }else if(craft){
    T(-19,-40,'w...............................w/ww.............................ww/ww.............XXX.............ww/.ww..........XXXYXXX..........ww/.www.......ZZXXXQXXXZZ.......www/..sww.....ZZXXXXQXXXYZZ.....sww/..ssww...ZZXXXXXQXXXXYZZ...ssww/...ssww.ZZXXXXXXQXXXXXYZZ.wwss/....fsswZXXXXXXXQXXXXXXZZwssf/.....ffsXXXXXXXXQXXXXXXXXsff/.......YYYYYYYYYYYYYYYYYYY/.......YYYZZZZZZQZZZZZZYYY/........ZZXXXXXXQXXXXXYY/........YYYYYYYYYYYYYYYY',song?'dbsg':'sfgw')
  }else A(-11,-25,'w...................w/ww......ZZZ........ww/wws...ZZQZZZX.....sww/.sswZZZZQZZZZX..wwss/..sfZZZZQZZZZZZZfff/....YYYYYYYYYYYYY/....ZZZZQZZZZZZZZ',song?'dbsg':'sfgw')
  if(rage)chop(-1,false)
  else if(song){
    const u=8+(craft?3:5)*strike-3*hold-3*flinch,v=-11-7*strike-3*hold+3*recover
    if(craft){
      arm(u,v,'m')
      const x=Q(u*1.5),y=Q(v*1.5)
      T(x,y-8,'..............y/.............yg/............yyg/..........yyggg/.......yygggggg/....yyggggujjgg/..yygggguuuujgg/ggggggguuuuujgg/jjjjjggguuujjgg/.....jjggggjjgg/.......jggggggg/..........jjggg/............jjg/..............g')
    }else{
      L(4,-10,u,v,'j',3)
      A(u,v-4,'.........w/.......ggg/....gggggg/jjgggyyggg/..jggggggg/......jjjg/.........g')
    }
    if(p.revised){
      const x=Q(-17-2*swing+2*strike+2*flinch),y=Q(-19-3*hold+3*recover)
      T(x,y,
        'yyg..........gyy/gyg..........gyg/ggg..........ggg/jggggggyyyyggggg/.ggyggggggggggg/.gjyyjyjyjyyjjg/.gj.y.j.j.yy.jg/.gg.y.j.j.yy.gg/.gg.y.j.j.yy.gg/..ggy.j.j.y.gg/..ggy.j.j.yggg/...ggyjyjyggg/....gggggggg/.....jjjjjj')
      const strum=Q(3*sin(t*10)+3*whip-3*hold)
      D(-7,-14,x+5+strum,y+7,'b',4)
      T(x+3+strum,y+5,'..qqh/.qhqhh/hhhxxh/.xxmx')
    }else{
      A(-10,-12,'gg.....gg/gg.....gg/ggyyyyygg/ggjgggjgg/.gjjgjjg/.gjjgjjg/.gjjgjjg/..ggggg/...ggg')
      B(-8+3*sin(t*10)+2*whip,-8-3*hold+2*strike,3,2,'h')
    }
  }else if(!king){
    const u=-10-swing-4*strike+5*flinch+4*wind,v=-12+2*swing-4*hold+3*recover
    if(p.revised){
      const x=Q(1.5*u)-2,y=Q(1.5*v)+1
      D(-8,-17,x+1,y+6,ink[1],5)
      D(-8,-16,x+1,y+6,ink[0],3)
    }else if(craft)D(-6,-15,1.5*u+4,1.5*v+3,ink[1],5)
    if(p.revised){
      const x=Q(1.5*u-2),y=Q(1.5*v+1)
      T(x-2,y-2,'..ZZZZ/.ZZXXXZ/ZZXXXXXY/XXXXXXYY/YYYXXYYY/.YYYYYY/.xqqhhh/..hhhhhx/..xhhxhx/..mxxmm/...hhh',ink)
    }else A(u,v,'..ZZZ/.XXZZZX/XXXXXYY/YYYXXYY/.hhhhh/.hhhha/.mmmm/..hhh',ink)
  }
})

// The six ninja silhouettes each break the edge of the hood differently.
company('ninja_smoke assassin assassin_phantom ninja_poison ninja_plague ninja_miasma',23,(p,id,s)=>{
  const {T,P,D,A,L,B,t,feet,swing,tunic,wind,strike,w,cape,handed,flinch,recover,hold,hit}=pose(p,s)
  const veil=id==='assassin_phantom',mask=id==='ninja_plague',smoke=id==='ninja_smoke',gas=id==='ninja_miasma',sick=id==='ninja_poison'
  const ink=veil?'fswc':smoke?'dfsw':mask?'edlc':gas?'zevl':sick?'dztl':'kznr'
  feet(4,4,'d')
  cape(ink[2],ink[1],veil?16:10,-14)
  const x=3+2*w+3*strike-3*hold-2*flinch
  L(-1,-7,x,-13,ink[0],5)
  tunic(ink)
  if(craft){
    const hood=Q(x*1.5)
    T(hood-11,-33,'........XXXX/......ZZXXXXX/....ZZZXXXXXXX/..ZZZXXXXXXXXXX/.ZZXXXXXXXYXXXXY/.ZXXXXXXXXXYXXXXY/ZXXXXXXYYXXXXXXYYY/XXXXYYYXXXXXXXXXYYY/XXYYYYYYYYYYYYYYYYYY/XXYYkkkkkkkkkkkkkkk/YXYkkQQQkkkkkkQQQkk/YXYkkkQQQkkkkQQQkkk/YYYkkkkkkkkkkkkkkkk/.YYYYYYYYYYYXXXXXXX/..ZZZZZZZZZZZZYYYYY/..YYYXXXXXXZZZZZZZZ/...YYYYYXXXXXXYYYY/...XYYYYYYYYYY/.XYYZZZZZZZZZ',ink)
    if(mask||gas)T(hood-6,-24,'kkkkkkkkkkkkkk/kkQQQkkkkkQQQk/kkkQQkkkkkQQkk',ink)
    if(veil||id==='assassin'){
      const tie=Q(3*sin(t*8)+4*strike)
      D(hood-8,-26,hood-18,-31+tie,ink[2],3)
      T(hood-23,-34+tie,'ZZZ/..ZZZXX/...ZXXZZZZ/....XZZZZZZZ/..ZZZZZ/ZZZ',ink)
    }
  }else A(x-6,-22,'.....XXX/...ZZXXXX/..ZXXXXXYX/.ZXXXXXXYYY/XXXXXXXXYYYY/XXYYYYYYYYYYY/XXYkkkkkkkkkk/YXYkkQQQkkQQk/YYYkkkQQkkQk/..YYYkkkkkk/.ZZZZZZZZZZ/..YYYYYYYY',ink)
  if(p.revised){
    const cx=Q(1.5*x),slip=Q(1.5*swing-2*w+3*hold-4*strike)
    // The hood tips down toward the nearer cheek. Leave the rear
    // eye in shadow and save the accent colour for the leading eye.
    T(cx-8,-24,'kkkkkkkkkkkkkk/kkkYYkkkkkkQQQ/kkkYYYkkkkQQQk/kkkkkkkkkkkkkk',ink)
    if(hit>.38)T(cx+1,-23,'kkkkkk/kkkkkk')
    if(veil){
      T(cx-18,-38+Q(slip*.35),
        'W/WWw/.WWwww/..wwwWWww/...wswwwWwww/....sswwwwwwww/......scswWWwwww/.......sccsswwwwww/.........cccsssssww/..........cc')
      for(let i=0;i<3;i++){
        const dx=cx-i*5-13+Q(2*sin(t*6+i)),dy=-15+4*i+Q(sin(t*5+i)+slip*.36)
        T(dx,dy,'....cw/.cccww/cccsw/..ss/..c')
      }
    }else if(smoke){
      T(cx-14,-36,'......ss/....sswss/...swwssff/.sswssfffd/ssssfffffd/fffdddddd/dfddd/dd')
      const sx=-20+Q(2*swing+4*wind+3*flinch),sy=-20+slip
      D(-6,-14,sx+5,sy+7,'d',4)
      T(sx,sy,
        '....jg/...ajgg/...Njjj/...ssss/..fdddd/.dfssssfd/dfsswwwsfd/dffswssssfd/dffssssfffd/ddfffffffdd/.ddddddddd/..kkkkkkk')
      if(wind>.3||strike>.42)T(sx+4,sy-3,'g/.y/gg/.o')
    }else if(mask){
      T(cx-13,-35,'....UUUUUUUU/.UUCCCCCCCCCCC/UUCDDDDCCCCCBBB/CCCCCCCCCBBBBBBB/BBBBBBBBBBBBBBBBB/..eeeeeeeeeeeeeeeeee/...eeeeeeeeeeeeeeeeee')
      T(cx-4,-21,'yygggggggg/.yyyyyyyygggg/..yyyyaaaayyyg/...yyyaaaaaayyg/.....aaaaaaaaayaa/..........aaaaaa/...............aa')
      T(cx-4,-21,'..yjja/.yyjjjyy/....yyyaa')
    }else if(gas){
      T(cx-10,-20,'vvv...pppp........ppp/vvpzzpvllpppzzppppllpp/ppzzlllplpppzzllpppllp/zzpplplllpppllzzpplllp/.pzzzzpllppppzzzppppp')
      for(let j=0;j<3;j++){
        const plume=Q(sin(t*7+j)*2)-j+slip*.4
        T(cx-22+j*6,-31+plume,j===1?'...l/..DE/..DED./.DDCDE/DCCCDE/BCDDC/.BCC/...B':
          '....D/..DDC/.ECDCD/DDCDBB/.CCCBB/..BB')
      }
    }else if(sick){
      const sx=-17+Q(2*swing+2*flinch-3*strike),sy=-17+slip
      D(-4,-13,sx+4,sy+5,'z',4)
      T(sx,sy,'....jj/....jm/..sssss/...wss/..slDss/.sEEDDss/sEEDDDDDs/sEDDDDDCs/sDCCCCCCs/.CCCCCCB/..BBBBB')
    }else{
      T(cx-14,-35,'nnn...rr...r/.rrnnnrrr.rr/..rrrnnrrrrr/...rrnrrrnnn/....nnrrnn/.....nnnn')
    }
  }else if(veil){
    A(x-12,-25,'w/.wwww/..wwwwwwwww/....wsscwwwww/......sccsssss/.......cc')
    for(let i=0;i<3;i++)A(x-i*2-8,-10+i*3+sin(t*5+i),'ccccc/.ss/.c')
  }else if(smoke){
    A(x-9,-23,'..ff/.ssff/ssfff/fffdd/fdd')
    A(-12,-12,'..jg/.jjg/..ff/.dddd/ddfffd/dfwwwd/ddfffk/.kkkk')
  }else if(mask){
    if(craft){
      T(Q(x*1.5)-3,-21,'yygggggggg/.yyyyyyyygggg/..yyyyaaaayyyg/...yyyaaaaaayyg/.....aaaaaaaaayaa/..........aaaaaa/...............aa')
    }else A(x,-14,'yyyyyyyy/..yyyyaaa/....yyyaa/.......aa')
    A(x-8,-22,'..eeeeee/eeCCCCCCCC/CCCCCCBBBBB/BBBBBBBBBBBBBB')
  }else if(gas){
    if(craft){
      T(Q(x*1.5)-10,-20,'vvv...pppp........ppp/vvpzzpvllpppzzppppllpp/ppzzlllplpppzzllpppllp/zzpplplllpppllzzpplllp/.pzzzzpllppppzzzppppp')
    }else A(x-8,-15,'v..pppp...pp/zpzzzzlppzzzlpp/pplllppllzppplllp/zzzzzpzzzzzzppp')
    for(let j=0;j<3;j++)A(-10+j*3,-20+sin(t*6+j)*2,'..D/.llD/DCCCl/.BCDD/..CC')
  }else if(sick) A(-9,-11,'..m/m.g/.sss/.glg/lllll/DlDDC/CCCCC')
  else A(x-8,-23,'nnn..rr/.nnrrrrrr/..nnrrrrr/....rr')
  const tx=x+6+strike*5-4*hold-3*flinch,ty=-7-5*strike+swing-5*hold+3*recover-3*hit
  if(p.revised){
    const u=Q(1.5*tx),v=Q(1.5*ty),elbow=Q(x+tx-2-4*wind),height=Q(.75*(ty-11)+3+recover)
    D(Q(x)-3,-17,elbow-2,height-2,ink[1],5)
    D(Q(x)-2,-17,elbow-1,height-2,ink[0],3)
    D(elbow-2,height-2,u-2,v-1,ink[1],4)
    D(elbow-2,height-1,u-1,v-1,ink[0],2)
    T(elbow-2,height-1,'ZZXX/XXYY/.YYY',ink)
  }else L(x,-11,tx,ty,ink[0],3)
  const tilt=Q(-6+6*strike+handed*(4*strike-5*hold-5*recover))
  if(p.revised){
    const u=Q(tx*1.5),v=Q(ty*1.5),tip=v+Q(tilt*1.5)-2
    D(u,v-1,u+9,tip+1,ink[2],3)
    D(u,v-2,u+12,tip,ink[3],2)
    D(u+6,Q((tip+v)/2)-1,u+13,tip-2,veil?'W':ink[2])
  }else {L(tx,ty,tx+6,ty+tilt,ink[2],2);L(tx,ty,tx+8,ty+tilt-1,ink[3])}
  if(craft){
    const g=Q(tx*1.5),h=Q(ty*1.5)
    T(g-3,h-3,'..ZZZ/.ZYYYZ/XYYYYY/XYYYZZ/.XYYZ/..XX',ink)
    D(g+1,h-1,g+11,h+Q(1.5*tilt)-2,ink[3])
  }
  if(veil||mask||id==='assassin'){
    const off=s.alt?18:0
    L(-3,-8,-11+off*strike-2*swing,-4-strike*8-6*hold,ink[3],2)
  }
})

// Four schools of magic. Tall hat, stormhead, glacier and wheeling air currents.
company('firewizard firewizard_wildfire firewizard_phoenix waterwizard waterwizard_thunder waterwizard_maelstrom frostwizard frostwizard_glacier frostwizard_iceage airwizard airwizard_cyclone airwizard_tornado',27,(p,id,s)=>{
  const {T,P,D,A,L,B,x,y,t,swing,wind,strike,arm,hood,cape,robe,crown,flame,hold,flinch,hit,letGo,recover,handed}=pose(p,s)
  const fire=id.startsWith('fire'),air=id.startsWith('air'),water=id.startsWith('water')
  const tier=id.includes('_')?(/phoenix|maelstrom|iceage|tornado/.test(id)?2:1):0
  const ink=fire?['rnow','orwg','rnwg'][tier]:air?['stwc','cwte','tdwc'][tier]:water?['betc','bdsg','eitc'][tier]:['icww','ibwc','btwc'][tier]
  // Fire pitches forward, frost plants its staff into the ground, air
  // rolls over the palm and the sustained water jet uses both hands.
  const jet=s.breath||0
  const hand=8+(craft?3:0)+strike*(air?8:5)-wind*(air?6:3)+6*jet-4*flinch
  const level=-9-(fire?10:air?8:5)*wind-swing-3*hit+3*recover
    +(fire?-3:air?-5:2)*strike-(3+sin(t*14))*jet
  const gather=hold+jet,release=strike+letGo*.6
  if(craft){
    // Each school carries its element in the profile, from an ember in
    // the hat to a breaker rolling over the brim or a wind-swept crest.
    const u=Q(1.5*hand),v=Q(1.5*level),surge=sin(t*6)
    if(gather+release+hit+recover>.06){
      const far=water?5+7*jet:-6+4*gather-(air?11:6)*release
      const top=water?-8-3*jet:-10-(fire?6:4)*gather-4*handed*release+2*recover-4*hit
      arm(far,top,ink[1],water?'w':'h',true)
    }
    if(fire&&tier===2){
      const up=Q(-4*wind+6*strike-2*hit+surge)
      T(-26,-39+up,'y/yg/gygg/.gyygg/.oyyygg/.ooyyyggg/..rogyyygg/.g.roogyyggg/.gg.rooogyyggg/.oyyrrrooggyygg/..oyyggrooogyyggg/...ogyygggrooggggg/.gg.rrggggggoooogg/..ggggrrgggggoogoor/...oyggggrrrogggorr/....roooggggggooor/......rrroooggorr/....rrrooorrggor/...roorr...rroor/..or.....roogor/........roorr')
      D(-12,-22+up,0,-13,'r',5)
    }else if(water||air)cape(ink[2],ink[0],9+tier*2)
    if(air&&tier===2){
      for(let i=0;i<19;i++){
        const w=Q(2+i*.55),b=Q(-i/5+sin(6*t-.55*i)*(1+i*.19))
        P(b-w,-i-1,2*w+1,1,'e')
        P(b-w,-i-1,w+2,1,'t')
      }
    }else robe(ink)
    hood(ink)
    // Leave a band of shadow between the lit eyes and the moving brim.
    T(-3,-25,'kkkkkkkkkkkkk/kkkXXkkkkkkXk/kkkYYYkkkkYYk/kkkYYYkkkkYYk/kkkkkkkkkkkkk/.kkkkkkkkkk',fire?'gy':water&&tier===1?'yg':'cw')
    if(hit>.45)P(-3,-23,13,1,'k')
    if(fire){
      if(tier===2){
        T(-10,-40,'..........y/..y......yyg......y/..yg.....yyg.....yg/..yg....gygyg...gyg/..gyg..gygggyg..yg/..gyyg.ggowogy.gyg/..ggyyggowwwoggyyg/..oggyyggowogyyygo/...oogygggggggygo/....oogggyygggoo/.....ornoogoonr/......rnnnonnr/.......rnngnr/.........ny')
        T(-12,-30,'ggg/ogygg/.ogyygg/..ooggygg/....oogggo/.....nnoo/......nn')
      }else{
        T(-17,-40,'.....XXXXXX/...XXZZXXXXXXX/..XXYYZZZZXXXXXY/.XY...YYZXXXXXXXY/X.....YYZXXXXXXXXY/X....YXXZXXXXXXXXXY/....YXXZXXXXXXXXXXY/...YXXXXXXXXXXXXXYYY/...YYYYYYYYYYYQQQQQY/..XXXXXXXXXXXXXQQQXXX/..XXXZZZXXXXXXXXXXXXXX/XXXZZZXXXXXXXXXXXXXXXXXX/XXXXYYYYYYYYYYYYYYYYYYYYY/YYYYYYYYYYYYYYYYYYYYYYYYYY',ink)
        if(tier){
          T(-6,-36,'.....gy/.....gyg/....ogyooog/.o..oggoggy/..gggywyyg/..oggyyyg/....gggg')
          flame(-10,-12)
        }
      }
      const tip=max(7,hand+1+7*strike-2*wind-4*flinch)
      const ax=Q(1.5*tip),ay=v-7+Q(sin(t*7))
      D(u-3-Q(6*strike),-3-Q(6*wind+7*strike),ax-1,ay-3,'M',3)
      D(u-3-Q(6*strike),-3-Q(6*wind+7*strike),ax-1,ay-3,'u')
      arm(max(6,hand),level,'r')
      T(ax-4,ay-2,'g......g/gg.oo.gg/.gggggg/..uuuu/..gygg/..uuuu')
      flame(tip,level-5+sin(t*7),tier||hold>.65)
      return {x:x+tip,y:y+level-6}
    }
    if(water){
      T(-15,-39,'...........cccccc/.........ccwwwwccc/.......ccwwccccccci/......cwcciii..icci/.....cccii....ccwci/....ccccii...iccci/...ccciciii..iiibbb/..cwciiicciiiiibbbbb/.ccciiibccccciibbbee/cciiiiibbbbbbbbbeeeee/.iibbbeeeeeeeeebbbbbbb/..bbbbeeeebbbbccccccbbb/....bbbbbccccccccbbbbbbbb/.......bbbbbbbeeeeeeeeeeee')
      T(-4,-20,'ssss......www/swwwwwwwwwwwf/.sswwwsswwssf/..sswwsswwsf/..fswwssssf/..fswwwssf/.sswwwssf/.swwwssf/.swssff/..ssf')
      if(tier===1){
        T(-21,-42,'...........www/..........wwwwws/.....wws.swwwwwws/...swwwwsswwwwwwws/.sswwwwwwwwwwwsssss/swwwsswwwwwssssssssf/swwsssssssssffsssssf/.sssssffssssfffffff/..ffffffffff/......yg/.....yyg/....gyg/....ggggg/......gg/.....gg/....g')
      }else if(tier===2){
        const drift=Q(2*surge)
        T(-21+drift,-40,'...........ccwwwwwwwcc/......ccccwwwwwwwwwwwwcc/....ccwwwwwwcc......ccwwc/..ccwwcc...............cc/..cwwc..............cccc/.ccwwwwcc......ccccc/..ccccwwwwwwwwwwccccccccc/.....cccccwwwwwwwwwwwwwwwwccc/........ccccc..........ccwwwcc/..........................ccc')
        T(-17-drift,-33,'...........cccccc/.......ccccwwcccc/...ccccwwwwccc/.ccwwwwcc/.cwwcc......cccccccc/..cwwwwwwwwwwwwwwwwwwwwwwc/....cccccccccccccccccccc')
      }
      arm(max(6,hand),level,ink[0])
      if(jet>.12){
        arm(hand-3,level+3,ink[1],'w',true)
        for(let j=0;j<=tier;j++){
          const k=t*12+2*j
          P(u+Q(cos(k)*7),v+sin(k)*7,2,2,'c')
        }
      }
      T(max(10,u)-2,v-7+surge,'......w/.....wc/....wwcc/...wwccc/..wwcccc/.wcwwccci/.wcccccci/cccciiiib/ciiiiiibb/.iiibbbb/..ibbbb')
      return {x:x+hand+3,y:y+level}
    }
    if(air){
      T(-20,-38,'..................cc/................ccww/.....wwww.....ccwwcc/..ccwwwwwwwwwwwwwcc/....cccccwwwwwwwcci/.......cccwwwwccct/.ccwwwwwwwwwwcctttt/.wwwwwwwwwwwccctttt/..cctttttwwwwwcctett/..tttttttccwwwccteett/.....ccccccwwwwwcctttt/.....cwwwwwwwwwwwwwwwwww/........ccctttttteeeeeeee')
      if(tier){
        T(-17+3*surge+9*release,-41-2*hold+6*release,'..........wwwwwwwwwwcc/......wwwwwwwww......cc/....wwwww.............c/...ww...........cccccc/..wc')
        T(-21+3*surge,-28,'cc/wwc/.cwwc/..cwwwwc/....ccwwwc/.......ccwwc/.........ccww')
        if(tier===1)T(-16+surge,-13,'..............cccccc/.........ccwwwwwwccccc/....ccwwwwcccc/..cwwwccc/.cwwc/..cwwcccc/.....ccwwwwwwcccc')
      }
      if(tier===2){
        T(-15+2*surge,-16,'................ccwwwwcccc/.........ccwwwwwwwcccccc/.....ccwwwwwwwwccccc/...ccwwwwwccccc/..ccwwccc.......cccwwwwcc/..cc......cccwwwwwwwwwccc/......ccwwwwwwwccccc/....ccwwwwcccc/....cccc........ccwwwcc/..........ccwwwwwwccc/......ccwwwwwwccc/.....ccwwccc/.............ccwwc/.........ccwwwcc/.......cwwcc')
      }
      arm(max(6,hand),level,'w')
      T(max(11,u)-1,v-9+surge,'....ccc/...cwwwc/..cww..wc/.cw.....c/cw...ccwc/cw..cwwc/.cwwwwc/..ccc')
      return {x:x+hand+2,y:y+level-4}
    }
    const tip=max(7,hand+2-4*wind-3*flinch),ax=Q(tip*1.5)
    if(!tier){
      T(-11,-40,'...........w/..........wwc/.........wwwc/........wwwcc/.......wwcccc/......wwccccc/.....wwcccciii/....wwccccciiic/...wwccccciciiic/..wwccccciiiiiiic/.wwccciiiiiiiiiicc/.wcciiiiiiiiiiiccc/wwwwwwwwwwwwwwwwwww/wwwccccccccccccccccc')
    }else{
      T(-12,-42,'.............w/.....w.......w/.....ww.....wwc/.....ww....wwwc....w/.w...wwc...wwcc...ww/.ww..wwwc.wwccc..wwc/.wwc.wwwc.wwcci..wcc/.wwccwwccwwccci.wwci/.wwcwwcccwwcciicwcc/.wcccwcccwcciiicwc/.ccciwccicciiiiii/.cciicciiciiiibbb/..iiiiiibbbbbbbbbb/..ccccccccccccccccc/...wwwwwwwwwwwwwwwww',ink)
      if(tier===2){
        T(-22,-36,'w/ww/wwc/.wwcc/.wccc...w/..wccc..ww/..wccii.wwc/..wwciiiwwcc/..wwcciiiwcc/..cwwccciwcci/..ccwwccciicii/.iwccwwcciicii/..iwccwwciiiib/..biwccwwiiiibb/..bbiwccwciiibb/..bbbiwccciiibbb/..bbbiwwcciiiibb/..bbbiiwwcciiibbb/..ibbbiiwcciiibbb/.cibbbbiiwciibbb/.ciibbbbiiibbib/.cibbbbbbbiib/.ciibbbbbb/.cibbbi/.ibbb/.ibb/iib/ib')
        T(-13,-45,'.......w/.......ww/.......wwc/.......wwc/.......wwc/.......wwcc/.......wwcc/.......wwcc/.......wwcci/.......wwcci')
      }else T(-17,-25,'w......w/ww.....w/wwc...ww/wwcc..ww/.wccciwc/.wccciwc/..wcciwcc/..ccciicc/...cciiiii/....iibbb')
    }
    D(u-1,-3-Q(9*wind),ax-1,v-10,'b',3)
    D(u-1,-3-Q(9*wind),ax-1,v-10,'c')
    arm(max(6,hand),level,'b')
    if(hold>.25)for(const j of [-1,1]){
      const reach=ax+j*(4+4*hold)
      D(ax,v-9,reach,v-12-7*hold,'w',2)
    }
    if(tier===2)T(ax-6,v-19,'c...........c/wc.........wc/wwc........wc/.wwc......wc/.wwc.....wwc/.wcc.....wcc/.wccc...ccc/..cci..ccc/..ciiiiic/...iiiiii/....bbbb')
    T(ax-4,v-19,'....w/...wwc/..wwwcc/.wwwcccc/wwwwcccci/.wwcccci/..wccii/...cci/....i/..cccc/..iibi')
    return {x:x+tip,y:y+level-8}
  }

  if(gather+release+hit+recover>.06){
    const far=water?4+6*jet:-5+6*gather-(air?11:6)*release
    const top=water?-8-3*jet:-10-(fire?6:4)*gather-5*handed*release+2*recover-4*hit
    L(-3,-10,far,top,ink[1],3)
    A(far-2,top-1,'.QQ/QQQ/XXX',ink)
  }
  if(fire&&tier===2){
    A(-15,-24,'y/gg/.ygg/.oygg/.ooggg/.rroggg/ogrooyggg/.ogggggggg/.roogggggo/.rrrooooorr/..rrrrrrrr/.rooorrrr/rrroorr/..rrr')
  }else if(water||air)cape(ink[2],ink[0],9+tier*2)
  robe(ink);hood(ink)
  if(fire){
    if(tier===2){
      crown(-5,-26)
      A(-6,-22,'g....g....g/ggy..g..ygg/gggygggyggg/.oggogoggo/..orrrrro/...rrgrr/.....g')
    }else{
      A(-11,-25,'..ZZXXXXXXX/.ZXXYXXXXXXXY/XX....YYYYXXXX/.....XXXXXXYYY/....XXXXXQQQXX/...XXQQQQXXXXXYY/..XXXXXXXXXXXXYYYY/.XXYYYYYYYYYYYYYYYYY',ink)
      if(tier)flame(-8,-12,1)
    }
    A(-1,-15,'QQkkQQ/QQkkQQ',ink)
    const tip=hand+1+7*strike-2*wind-4*flinch
    L(hand-2-5*strike,-2-5*wind-5*strike,tip,level-7,'u',2);arm(hand,level,'r')
    flame(tip,level-4+sin(t*7),tier||hold>.65)
    return {x:x+tip,y:y+level-6}
  }else if(water){
    A(-8,-24,'........ZQQQQ/......ZQQXXXXQQ/....ZQQQQQXXXXY/..ZQQQYYYXXQXXY/QQQQYYYYYYXXXYY/.XYYYYXXXXXXXYY/...XXQQQQXXXXXXXY/..XXXXYYYQQQQQXXYY',ink)
    A(-3,-13,'wwswwwsss/.wswssww/..wwssw/..swss/...ww/...w')
    A(0,-15,'QQkkQQ/QQkkQQ',ink)
    if(tier===1)A(-11,-25,'........ss/..sss..swwwss/sswwwsswwwwsss/swwwwwwsssssfff/.ssssssfffffff/..fffffff/...g/..gg/..ggg/.g')
    if(tier===2){
      for(let j=0;j<3;j++){
        const u=sin(t*6+j*2)*3
        A(-7+u,-27+j*3,'..cccwwwwcccc/.ccc....ccwwcc/cc....cc..c/.cccccc')
      }
    }
    arm(hand,level,ink[2])
    if(jet>.12){
      L(-4,-9,hand-3,level+2,ink[0],3)
      B(hand-4,level+1,4,3,'w')
      for(let j=0;j<=tier;j++){
        const k=t*12+2*j
        B(hand+Q(cos(k)*5),level+sin(k)*5,2,2,'c')
      }
    }
    A(hand-1,level-3,'..cww/..ccwc/ccciicc/cbbbbic/.ciiii/.wwcc')
    return {x:x+hand+3,y:y+level}
  }else if(air){
    A(-10,-22,'........ZZZ.....w/......ZZZZZZZZZZZ/.wwZZZZZZwwwwww/..wwwQQQwQQQwQ/..XXQQQQQQQQXXX/...XXYYYYYYXXYY',ink)
    for(let j=0;j<tier+1;j++){
      const h=-25+j*5+sin(4*t+j)+8*release-4*hold,u=-12+2*sin(7*t+j)+10*release-4*hold
      A(u,h,j===0?'......wwwccccc/...www........cc/ccc...wwccccc':'.....ccwwwwccc/..cccww.......c/ww')
    }
    if(tier===2){
      B(-7,-6,16,5,'e')
      A(-10+sin(t*5),-7,'...ccccwwwwwwcc/wwwwccccccccc/......ssssssssss/....ccwwwwww/.cccccww/.....ww')
    }
    arm(hand,level,'w')
    A(hand-1,level-6+sin(t*6),'...ccc/.cwwwc/ww...w/w..www/...cc')
  }else{
    A(-9,-27,tier===2?'.........w/.w......wwc/.wc...w.wcc.....w/..wc.wwcccc.w..wc/c.wccwwccccww.wcc/ccwccccccibwwccc/.wciicciiibcccc/..wiiiibbbibbi/..cccccccccccc':tier?'...w..w....w/...ww.wc..wc../...wwccc.ccw../.wcwcccicccwww/.wcciccibicwc/..iiibibicic/..ccwcccccc':'......wcc/.....wwcc/....wcccc/...wwcciic/..wwwccciic/.wwccciiiii/wcccibbiibbb/wwwwwwwwwwwww')
    if(tier)A(-10,-15,'w...w./ww.ww/wccwc/cccccw/cccic/ciii')
    const tip=hand+2-4*wind-3*flinch
    L(hand,-2-6*wind,tip,level-7,'c',2);arm(hand,level,'b')
    if(hold>.25)for(const j of [-1,1]){
      const u=tip+j*(3+3*hold)
      L(tip,level-6,u,level-8-5*hold,'w',2)
    }
    A(tip-3,level-12,'...w/..wwc/.wwccc/wwcccc/.wccic/..cii/...i')
    return {x:x+tip,y:y+level-8}
  }
  return {x:x+hand+2,y:y+level-4}
})

// Shield units carry their full contour on the leading arm.
company('shield_pavise shield_mirror shield_aegis shield_basher shield_spiked shield_ram',26,(p,id,s)=>{
  const {T,P,D,A,L,x,y,arm,feet,helm,cape,tunic,crown,swing,t,wind,strike}=pose(p,s)
  const mirror=id==='shield_mirror',gorgon=id==='shield_aegis',ram=id==='shield_ram',spike=id==='shield_spiked'
  const guard=s.brace||0
  const u=Q(1+5*strike-2*wind+3*guard),v=Q(-19+swing+wind-5*guard)
  const ink=gorgon?'jegl':mirror?'sfwc':spike?'dfsn':ram?'nmsr':id==='shield_basher'?'nfsg':'bfig'
  feet(4,2,'f','ssf/ssff/fffff')
  if(p.revised)cape(spike?'f':ram?'J':'r',ram?'H':ink[0],11)
  else cape(ink[2],ink[1],9)
  tunic(ink);helm(ink)
  if(craft){
    if(gorgon){
      T(-20,-35,'..llllll/.lCDDDDll/.lBC....ll/.lBCl...lC/..lDDlllCC/...lDDDDC/....lCCC/.....lDDll/......lDDl')
      crown(-6,-26)
    }else if(ram){
      T(-19,-38,'.........aaaaa......sss/......aaagggggaa...sssss/....aaggggggggggaassssssf/...agggjjNNNNjjjjaafffssf/..aggjjNNNNNNNjjjjaafffff/.aggjjNN......NNjjjaf/aggjjN..aggga..NNjja/agjjN..agjjjga..Njja/agjjN..aggNNjja.Njja/ajjNN..gggNNjjaNNjja/ajjNN...jjNNjjaNNja/.ajjjNN....NjjaNNja/.ajjjjNNNNNjjjNNja/..ajjjjjjjjjjjjja/...aajjjjjjjjjaa/.....aaaaaaaaa')
    }else if(mirror){
      T(-18,-40,'ww......ww/wwwww...wwww/.wwwwww..wwwww/..wcccwwwwwwwwc/..cwwcccwwcccwwc/..cwwwccwwccwwwwc/...ccwwwcccccwwwcc/....cccwwccccccccc/.....cccwwcccccc/......ccccccccc')
    }else if(spike){
      T(-15,-38,'s........s......s/ss......ws.....ss/ss.....wss....wss/ssf...wwssf..wssf/fff..swsssffssssf/ffffsssssffffffsf/fffffffffffffffdf/.fdddddddddddddd/.dfsfsfsfsfsfsfsf')
    }else{
      const tail=Q(2*sin(t*8)-3*strike)
      D(-4,-30,-4,-36,ink[0],3)
      T(-18,-39+tail,'......XXXXXXXXXX/....ZZXXXXXXXXXXY/...ZZXXXXXXXXXXXYY/..ZZXXXXXYYYYYXXYY/.ZXXXXYYY.....YYYX/.XXXXYY........YYX/XXXXYY/XXYYY/YXY/YY',ink)
    }
  }else{
    if(gorgon)crown(-6,-26)
    else if(ram)A(-11,-25,'...hhhhh..ssss/..hjjjjjhhssssf/.hjjjjjjjhhssssf/hjj....jjjhfffff/hj.jjjj.jjh/hj.jh..jjjh/.hjjjjjjjh/..hhhhhhh')
    else if(mirror)A(-11,-26,'wwcc..wwcc/..wwccwwccw/...wwccwwccc/...ccwccccccc/....ccscccs')
    else A(-10,-25,spike?'s....s...s/ss..ss..ss/ffssssssss/fffssfsfff/.fffffff':'...XXXXXXX/..XXXXXXYYY/.XXX.....YY/XXY......YY/XY',ink)
  }
  if(p.revised){
    if((ram||spike)&&s.hit<.45)T(-1,-23,'JJg...JJg/rr....rr')
    const recoil=(s.hit||0)-.65*(s.recoil||0)
    const catchArm=guard-1.1*recoil
    const sx=Q(17+1.5*u+3*strike-1.5*wind+catchArm)
    const sy=Q(1.5*(v+8)+2+1.8*swing+1.4*recoil)
    const shield=(cx,cy)=>({shield:{x:x+cx/1.5,y:y+cy/1.5}})
    if(ram){
      // Both grips ride the beam. Twist the rear cap down while the
      // iron ram rises, then drive it level against the line.
      const charge=s.drive||0
      const front=Q(sx+5+charge*3),top=Q(sy+1-3*charge)
      const back=front-31,fall=Q(top+3*wind-3*strike+2*recoil)
      arm((front-8)/1.5,(top+3)/1.5,'f','s')
      D(back-3,fall-4,front-5,top-4,'M',9)
      D(back-3,fall-3,front-4,top-3,'j',6)
      D(back-2,fall-3,front-3,top-3,'a',2)
      D(back,fall,front-2,top,'N')
      T(back-5,fall-5,'..fff/.swwwf/ssffss/ffssff/fswwff/ssfssf/ffffdf/ffssdf/dfssdd/.dffd/..dd')
      for(const n of [6,18]){
        const z=Q(fall+(top-fall)*n/31)
        T(back+n,z-5,'agg/gyyg/ggaa/gjjg/gyyg/gjjg/jggj/jggu/jjju/ujju/.uu')
      }
      arm((back+11)/1.5,(fall+2)/1.5,'n','s',true)
      T(front-8,top-9,'..sssss.....ff/..swfffs...swf/.ssffdff..swwdf/.sffdsff.fsfff/ffsfdssf.sfffd/ssffsswwwssfd/swwssffssssf/ffssffddffssfff/dfssfkkkdfsswwsf/dfssfrrgkdfsssff/dfsfddkkkffdfssf/dfssfdfsffdddddf/.dfsfddddfsfffd/..ddffssffsswws/...dfffdfddfff/....ddd...ddd')
      T(front-9,top-9,'...ayyyga/..ayggjjaa/.aygjNNjga/gagj.aygja/gjjN.agjga/gjN...gjja/gjjjjjggaa/.ajgggja/..aajj')
      return shield(front+4,top)
    }
    arm((sx-5)/1.5,sy/1.5,'f','s')
    T(sx-12,sy-4,'...ffdd/..fssdf/.swwsff/ssfsffd/ssffffd/dddffdd/.dddddd')
    if(spike){
      // The central spike projects farthest. The upper and lower pairs
      // remain visible when the rim folds in to cover the face.
      T(sx-8,sy-12,'.......ss/.....sswssf/..sswwssfffss/sswssffdddffsssf/sffddffssffdddffs/sfddffddddffdddfs/sfdfdnrrrrndfddfs/sfdfnrrJJrrnffdfs/sfffnrdddfrnffdfs/sfdfnfsswwfddddfs/ffdfnfswwssffddfs/ffdfnfffffffdddfs/.fddfnrnnrnddffs/.ffddffnnffddffd/.dfdddfddfdddfd/..dfddfddfddff/...fddfddfddfd/...dfdfddfdff/....dfffffff/.....dfssffd/......dfffd/.......dfd/........d')
      T(sx+2,sy-12,'..ss/.swwwww/sswwssss/ssffff/fffd')
      T(sx+4,sy-6,'s/sswww/sswwwwwww/sswwwssssssss/sssffffffffffff/fffddddddd/ffdddd/d')
      T(sx+2,sy+4,'ssss/sffffsss/ffsssssss/dddfffffff/.....ddd')
      T(sx-6,sy-10,'s..w/../..f/....../..f/..s/..f/..s/..f')
      return shield(sx+7,sy)
    }
    T(sx-9,sy-10,'......sssssss/....sswwwsssfff/...swwssfffffsff/..swssfdnnnnndssf/.swffdnrrrrrrndfsf/.ssfdrrogggorrrdssf/swfdrrogjjjgorrrdff/ssfdnrgjyyyjgrrndff/ssfdrgjywwwygjrrndf/sffdrgjywwyyggjrndf/fffdrgjgyyyggjaandf/fffdrnjgggggjjrnndf/fffddnujjjjjurrndff/.fdfddnrrrrrnnnddf/.dfdfddnnnnnnndff/..dfsfdddddddfffd/...dffsssssfffdd/....ddffffffdd/......dddddd')
    T(sx-6,sy-8,'..sw........s/.ff........ff/............./w............s/f............/............../............../............./s............f/f............d/.........../..s.......f/..d.......d')
    return shield(sx+4,sy)
  }
  arm(u+3,v+6)
  if(ram){
    A(u-9,v+4,'..ggg.......ggg/.sggggf....sggggf/sssssssfsssfssssfs/ggmmmmmmmgmgmssfffg/ggjjmjjjjgjgmssgggg/ggmmmmmmmgmgmssfffg/fffffffssssssfffff/.dfsfdd....dgggfd/..ddd.......ddd')
    A(u+6,v+3,'.ss....ss/ffsf..ssf/.fsfssff/.fsskkssf/.ssgrrfgf/..sfkkff/..sfggrg/..ssffff')
  }else if(mirror){
    A(u-2,v,'......ggg/....ggwwwgg/..ggwwcccccgg/.ggwwcccccccbg/.gwwccccccssig/gwwcccccwcssiig/gwccccwwwcssiig/gccccwwwcsssiig/gcccwwwccccciig/gccwwwccccccbbg/gcwcccccccciibg/.gcccccccciibg/.gbbccccciibbg/..ggbiiiibggg/....ggggggg/......ggg')
    A(u+2+sin(t*3)*2,v+6,'..w/..w/wwwww/..w/..w')
  }else if(gorgon){
    A(u-4,v,'.......gggg/....gggyyyggg/...gggCCggCCggg/..ggCCCCCCCCCCgg/.ggyCgElglEgCCyg/.ggCClllllllCCgg/ggCClllDDDlllCCgg/gyCClkklllkkllCyg/gyCClrgkllkgrlCyg/ggCClDDlllDDllCgg/.ggClllkEkkllCCgg/.ggCCllkkkllCCgg/..ggCClllllCCgg/...ggCCCCCCCgg/....ggyggyggg/......ggggg')
  }else if(id==='shield_pavise'){
    A(u-2,v-2,'.....ggggg/...ggywwwygg/.ggywwgggwwygg/ggggggggggggggg/giiibbbgbbbbffg/giiibbgggbbbffg/giibbgggggbbffg/giibgggwgggbffg/gibgggwwwgggbbg/gbbbgggwgggbbbg/gbbbbgggggbbbbg/gbbbbbgggbbbbbg/gbbbbbbgbbbbbbg/gbbbbbbgbbbbbbg/gbbbbbbgbbbbbbg/gffffffgffffffg/ggggggggggggggg/fffffffffffffff/fff.........fff')
  }else{
    A(u-2,v+2,'....ZZZZZZZ/..ZZZXXXXXZZZ/.ZZXXYYYYYXZZZ/ZXXYYYYQYYYYXXZ/ZXYXXXQQQXXXYXZ/ZZYXXQZZZQXXYYZ/ZXYXQZZZZZQXYXZ/ZXYXXQZZZQXXYXZ/ZXYXXXQQQXXXYXZ/.ZXXYYYQYYYXXZ/..ZZXXXXXXXZZ/....ZZZZZZZ',ink)
    if(spike)for(const [dx,dy] of [[-1,0],[4,4],[0,9]])A(u+9+dx,v+2+dy,'w/www/ssssss/fff/f')
  }
  return {shield:{x:x+u+(ram?8:5),y:y+v+8}}
})

// White orders of healing. Different gestures for benediction, gathering,
// treating one patient, or treating a group.
company('priest medic_prophet medic_messiah medic_herbal medic_surgeon medic_hospital',25,(p,id,s)=>{
  const {T,P,D,A,B,L,arm,robe,face,t,swing,feet,tunic,beat,wind,strike,x,y,hold,flinch,handed,recover}=pose(p,s)
  const holy=id==='medic_messiah',seer=id==='medic_prophet',lift=beat(.01,.43,.93)
  if(id==='medic_herbal'){
    feet();tunic('CDlg');face()
    if(craft){
      T(-13,-37,'...l......l/..ll.D...ll....ll/.lDD.DD.lDD..lDD/.DDCllDlDDDlDDC/.DCDllDDDCCDCCC..D/.CDCDDCCCgCCCggCDC/..CDCCCCglgCCCCCDDD/..DDDDDDCgCDDDDDDDDD/.DDDDCCCCCCCCCCCDDDD/CCCCCCCCCCCCCCCCCCCCl/..CCC')
    }else A(-9,-24,'...l..l/..DlDD..l.l/.lClllllDCl./.CCCCglCCCCD/.DDDDDDDDDDDD/CDDDCCCCCCCCCCD/..CCCD')
    if(craft){
      T(-17,-23,'......l....l/.l...lD...lDl/.lD.lDDDDlDDC/lDDCDDDCCCDCC/.CCCgCDlCCCC/.jjajjajjajjaj/ajajjajjajjajj/NNjjjjjjjjjjjN/ajjjajjjajjjaj/jjajjjajjjajjN/NNjjjjjjjjjjjN/ajjjajjjajjjaj/jjajjjajjjajjN/.NNjjjjjjjjjN/..MMMMMMMMMM')
    }else A(-11,-14,'..l.l..D/.ClDlCll/DlDDCCl/.jajajaj/.mjjjjjmm/.jajajaaj/.mjjjjjmm/.mjjjjjmm/.mmmmmmm')
    const u=7+6*lift-(p.revised?7:12)*hold-4*flinch,h=-8-7*lift+6*hold
    arm(u,h,'C')
    if(p.revised){
      const stem=Q(u*1.5),bud=Q(h*1.5-10),sway=Q(2*sin(4*t)-2*flinch+3*lift)
      D(stem,bud+10,stem+sway,bud+2,'B',2)
      D(stem,bud+9,stem+sway,bud+2,'D')
      T(stem-3+sway,bud-3,'....D/....lD/.l..FlC/.lD.DlC/.DlDDC..l/..CDDC.lD/...BC.lDC/....BDDC/....CCC')
      T(stem-5,bud+2,'lD/.lDC/.DCDC/..BCCB/....BB')
      if(lift>.23)T(stem-1+sway,bud-4,'..w/.gwy/gwygg/.gyg/..g')
      return {x:x+(stem+sway)/1.5,y:y+bud/1.5}
    }
    A(u,h-7,'...l/l..D/.lD.D/.CCDC/.CCD/..C')
    return {x:x+u+2,y:y+h-5}
  }else if(id==='medic_surgeon'||id==='medic_hospital'){
    const ward=id==='medic_hospital'
    feet();tunic('wstt');face()
    if(craft){
      T(-10,-34,'.....ccccccccc/..ccttcccttttttt/.cctttttttttteeet/.ctttttttttteeeet/tttttttttteeeeeeee/tttteeeeeeeeeeeeee/eeeeeeeeeeeeeeeeee/.wwwwwwwwwwwwwwwww')
      T(-4,-20,'wwttttttttttttt/.wwctcccccccccc/..wctttttttttt/...wcctttttttt/....eeeeeeeee')
      if(ward)T(-8,-33,'.....wwwwwwwww/.....wwwrrrwww/.....wrrrrrrrw/.....wwwrrrwww/.....wwwwwwwww')
    }else{
      A(-6,-22,'..tttttttt/.tcccccccct/ttttttttttttt/eeeeeeeeeeeee/.twwwwwwwwww')
      A(-1,-14,'tttttttt/tccccccc/ttttttt/.eeeee')
    }
    if(ward){
      if(craft){
        T(-29,-31-Q(y*1.5),'.........w/........www/.......wwwww/......wwrrrww/.....wwwrrrwww/....wwwwrrrwwww/...wwrrrrrrrrrww/..wwwrrrrrrrrrwww/.wwwwwwwrrrwwwwwww/wwwwwwwwrrrwwwwwwww/wwwwwwwwrrrwwwwwwwww/rrrrrwwwrrrrrwwwrrrr/rrrrrwwwrrrrrwwwrrrr/nnnnnsssnnnnnsssnnnn/..Nj............jN/..Nj............jN/..Nj....hhhhh...jN/..Nj...hkhkhh...jN/..Nj..ssssssss..jN/..Nj..swwwwwws..jN/..jjjjjjjjjjjjjjjj/..jjssswwwwsssssjj/..jjssswwwwsssssjj/..jjssswwwwsssssjj/..sjjjjjjjjjjjjjjs/..ssssssssssssssss/..ff............ff/.ffff..........ffff/ffsfff........ffsfff/ffssff........ffssff/.ffff..........ffff')
      }else A(-14,-24,'.......w/......www/.....wrrrw/....wwrrrww/...wrrrrrrrw/..wwwwrrrwww/.wwwwwrrrwwww/wwwwwwwwwwwwww/rrrwwwrrrwwrrr/rrrwwwrrrwwrrr/..j........j/..j..swws..j/..j..swws..j/..j..swws..j/..jjjjjjjjjj/..jssswwsssj/..jwwwsswwwj/..ssssssssss/..ff......ff/.ffff....ffff/.fssff..ffssf/.ffff....ffff')
      arm(9+4*strike-3*flinch,-8-8*lift,'t')
      if(lift>.1)for(const j of [-1,1]){
        const tip=-7+8*j*lift
        if(p.revised){
          const sx=Q(tip*1.5),sy=Q(-35-9*lift+sin(t*7+j))
          D(-10,-28,sx,sy,'M',2)
          D(-10,-28,sx,sy,'a')
          T(sx-3,sy-4,'..wnn/..wrr/wwrrrnn/wrrrrrr/wrrrrrn/..rrn/..rnn')
          T(sx-2,sy-3,'..V/.VV/..r')
        }else{
          L(-7,-19,tip,-22-5*lift,'j')
          A(tip-2,-26-5*lift,'..r/.wrw/rrrrr/.wrw/..r')
        }
      }
      return {x:x+9+4*strike-3*flinch,y:y-8-8*lift}
    }else{
      if(p.revised){
        // The satchel trails the coat. The other hand rolls the polished
        // instrument over the wrist as the arm dips toward a patient.
        T(-11,-28,'....ssss/..sswwwss/.swwffwwss/.swffffwsf/.swfscfwsf/.swffffwsf/..swwwssf/...ssfff')
        const bag=Q(-15+2*swing-2*strike),drop=Q(-14-lift)
        D(-5,-17,bag+5,drop+4,'M',2)
        D(-5,-17,bag+5,drop+4,'j')
        T(bag,drop,'....dddddd/...dffffffd/...d......d/.ssssssssssss/swwwwwwwwwwwws/wwwwwwrrwwwwss/wwssssrrssssss/sswrrrrrrrrwsf/swwrrrrrrrrssf/swwwwwrrwwssff/swwwwwrrwsssff/.ssssssssffff/..ffffffffff')
        const hand=9+6*strike-4*wind-3*flinch,tip=-8-6*lift+5*strike+handed*2*recover
        const sx=Q(hand*1.5),sy=Q(tip*1.5)
        const blade=Q(sx+5+4*strike-5*wind),point=Q(sy-9+6*strike-2*wind)
        D(sx-2,sy+1,blade,point,'f',3)
        D(sx-2,sy+1,blade,point,'s',2)
        D(sx,sy-1,blade,point,'w')
        T(blade-1,point-2,'..w/.ww/.ws/ssf')
        arm(hand,tip,'w')
        return {x:x+blade/1.5,y:y+point/1.5}
      }
      A(-8,-18,'...www/..wsfsw/..wffsw/..wsfsw/...www')
      A(-10,-10,'...ddddd/..d.....d/..wwwwwww/.wwwwrwww/wwwrrrwww/wwwwrwww/ssssssss')
      const hand=8+6*strike-5*wind-3*flinch,tip=-8-6*lift+5*strike
      arm(hand,tip,'w')
      A(hand,tip-5,'...w/..ws/.ws/.ss/ss')
      return {x:x+hand+1,y:y+tip-3}
    }
  }else{
    if(craft&&holy){
      // Fold each feather independently and tuck the roots behind the robe.
      const arch=-19-7*lift+6*hold+4*recover
      for(const side of [-1,1]){
        for(let feather=3;feather>=0;feather--){
          const hx=side*(19+7*strike-4*hold-3*flinch+feather)
          const hy=Q(arch*1.5-10+6*feather)
          const root=side*6,base=-21+3*feather
          D(root-2,base,hx-2,hy+3,'s',5)
          D(root-2,base-1,hx-2,hy+1,'w',5)
          D(root-2,base-2,hx-1,hy,'y',2)
          D(hx,hy,hx+3*side,hy-1,'w',2)
        }
      }
    }
    robe(holy?'wsyg':seer?'vfwy':'wsfg')
    if(holy){
      if(craft){
        for(const j of [-1,1]){
          arm(j*(10+5*strike-5*hold-3*flinch),-10-8*lift,'w','h',j<0)
        }
        T(-10,-32,'.......wwwww/.....wwyyyyyww/....wwyyyyyyyww/...wwyyywwyyywww/..wwyywwwwwwyywww/.wwyywwwggwwwyyww/.wyywwggggggwwyyww/.wywwggkkkkkggwwyw/.wywgkkkkkkkkkgwyw/wywgkkkyykkkyykkgyw/wywgkkkwwkkkwwkkgyw/wywgkkkkkkkkkkkkgyw/wywwgkkkkkkkkkkgwyw/wsywwggkkkkkkggwwyw/.syywwgggkkgggwwyyw/.ssyywwwwggwwwwyyss/..ssyyywwwwwwyyss/...ssyyggwwggyyss/.....yyggggggyy')
        T(-12,-40+2*sin(t*4),'........ggyyyyyyyygg/.....ggyyyywwwwwwyyyygg/..ggyyyy............yyyygg/.gyyy..................yyyg/gyy......................yyg/.ggyyyy................yygg/...ggyyyyyyyyyyyyyyyyyygg/......gggggggggggggggg')
        T(-1,-14,'..y/.ygy/ygwgy/.ygy/..y')
      }else{
        for(const j of [-1,1]){
          const u=j*(10+5*strike-5*hold-3*flinch)
          for(let i=0;i<3;i++)L(j*10-j*i*2,-10-i*2,u+6*j,-19-i*3-7*lift+6*hold+4*recover,'w',2)
          arm(u,-10-8*lift,'w')
        }
        A(-6,-21,'.....ywyy/...wyyyyyww/..wwwwwwwwww/.wwggggggggww/.wgdkwwdwwkwg/.wgdwwwwwwwgg/..wdkkkkkkkww/..wddwwwddww/...gggwwggg/.....gwwg')
        A(-9,-25+sin(t*4),'....ggggyygggg/..ggywwwwwwwwygg/gyy............yyg/..ggyyyyyyyyyygg/....gggggggggg')
        A(0,-9,'.y/ywy/.y')
      }
      return {x:x+10+5*strike-5*hold-3*flinch,y:y-10-8*lift}
    }
    face()
    if(craft){
      T(-9,-21,'fsss..........s/.fssw........ww/.sswws...sswwws/..sswwsssswwwww/..swswwwwwwwwss/..ssswwwwwwwws/...fsswwwwwss/...fssswwwss/....ssswwss/.....sswws/......sws')
    }else A(-6,-14,'ssw.......w/ssww..wwwww/.sswwwwwww/.ssswwwww/..sswwww/...ssww/....ww')
    if(seer){
      if(craft){
        T(-13,-38,'.........wwwwwww/......wwwwwwwwwww/....wwwwwwssssswww/..swwwwsssswwwwwwww/.swwwssswwwwwwwwwww/sswsswwwwwwwwwwssww/sswwwwwwwwwwssssswww/swwwwwwwsssswwwwwwww/wwwwsssswwwwwwwwwwww/.ssswwwwwwwgggggggggg/..gggggggggggyyyyyggg/...sswwwwwwwwss')
        T(-16,-18,'wwww...........wwww/wwssw.........wswww/swwssww.....wswwwss/sswwssww...wwwwwsss/sswwwssww.wwwwsssss/sswwwwsswwwwsssssss/.ggggggggggggggggg')
        T(-1,-11,'gggg/gyyg/gyyg/gggg/..g/..g/..g/..g/..g/..g/..g')
      }else{
        A(-8,-23,'....wwwwwww/..wsswwwwwww/.wswwwwwsswww/wwwwwwwwssssw/.gggyyygggggg/..wwwss')
        A(-10,-11,'...yy.......yy/wwwwwwyywwwwww/sswwwsswwwssss/sswwwsswwwwsss/gggggggggggggg')
      }
    }else if(p.revised){
      T(-9,-41,'.........gy/........gyyg/.......syyygs/......swsyygws/.....swwsyygwws/....swwwsyygwwws/...swwwggyygggwws/..swwwgggyyggggwws/.swwwwssssygsssswws/swwwwwwwsyygwwwwwwss/swwwwwwssyygswwwwsss/.sssssssyyygssssssf/gggggggggyyggggggggg/jjgggggggggggggggggj')
      T(-5,-15,'gyy.......yyg/.gyy.....yyg/..gyyg.gyyg/...ggyygg/....gyyg/....jgg/.....j')
    }else A(-6,-25,'......g/.....ggg/....wwgww/...wwwgwww/..wwgggggww/.wwwwwgwwwww/wwwwwwgwwwwww/ggggggggggggg')
    const u=9+5*strike-3*hold-4*flinch,v=-18-6*lift-3*hold
    if(p.revised){
      const top=Q(v*1.5),post=Q(u*1.5),end=Q((u-4*strike)*1.5),foot=Q(-4-6*hold)
      D(end-1,foot,post-1,top,'M',3)
      D(end,foot,post,top,'j',2)
      D(end,foot,post,top,'a')
      T(end-1,foot,'.gg/gga/jjj')
      T(post-2,top,'yyyyy/.gjg/.ggg/..g')
      if(seer){
        T(post-5,top-10,'....gggg/..ggyyyygg/.gywwggygyg/gywg....ggg/gyg..gg..gj/ggg.gyygggj/gjg..ggggj/.gjg..jjj/..ggggg/...jggg/....jj')
        if(hold+lift>.28)T(post-1,top-7,'.v/.wv/vwv/.v')
      }else{
        T(post-4,top-9,'...gyg/...gyg/...gyg/gggyyyggg/gyyywyyyg/jjjyyyjjj/...gyg/...gyg/...gjg/...gjg')
      }
    }else{
      L(u-4*strike,-2-4*hold,u,v,'j',2);A(u-2,v-4,seer?'..gg./.gggg/g...gg/g..gg/.ggg/.g':'..gg/..gg/gggggg/..gg/..gg')
    }
    arm(u,-10-4*lift,'w')
    if(lift>.08){
      arm(-5-(seer?7:4)*lift,-9-7*lift+handed*3*recover,'w','h',true)
      if(seer&&p.revised){
        const tx=Q(-7-11*lift),ty=Q(-24-9*lift+3*handed*recover)
        T(tx-4,ty-4,'....g/....y/...gyg/..gywyg/gyywwwyyg/..gywyg/...gyg/....y/....g')
      }else if(seer)A(-8-5*lift,-14-7*lift,'..y/.yyy/yywyy/.yyy/..y')
    }
    return {x:x+u,y:y+v-2}
  }
})

// Heralds. A wave travels from the staff to the free edge of each banner.
company('bearer bearer_drummer bearer_oath bearer_eagle bearer_black bearer_skulls bearer_doom',30,(p,id,s)=>{
  const {T,P,D,A,L,B,t,x,y,w,wind,strike,face,tunic,feet,arm,crown,helm,cape,flinch,hold,swing,recover,handed,beat}=pose(p,s)
  const oath=id==='bearer_oath',eagle=id==='bearer_eagle',black=id==='bearer_black',doom=id==='bearer_doom',skulls=id==='bearer_skulls',dark=black||doom||skulls
  const ink=dark?doom?'znrv':'kdfs':eagle?'jgwy':'bifg'
  feet(3,2.6,'d')
  if(eagle||oath||doom)cape(ink[0],ink[1],11)
  tunic(ink)
  if(oath||skulls||eagle||doom){
    helm(ink)
    if(eagle)crown(-6,-23)
    if(doom&&p.revised){
      T(-14,-40,'r.......................r/Ir.....................rr/IJJ...................JIr/.IJJ.................JIH/.nIJr.......o.......rIHH/..HIJr.....JJJ.....rJHH/...HIIJr..JrrrJ..rJIHH/....nHIIJJrrrrrJJIIH/.....HnrrrrnnnrrrrH/......HnnnnrrrnnnH/.......HHHnrrnHHH/...........nHn')
      T(-1,-24,'rrr...rrr/Joy...yoJ')
    }else if(doom)A(-8,-23,'r...........r/rr.........rr/nnrr.....rrnn/.nrrrrrrrrrn/..nnnnnnnnn')
  }else{
    face()
    if(craft){
      T(-14,-35,'.........XXXXX/.......ZZXXXXXXX/.....ZZXXXXXXXXXXY/...ZZZXXXXXXXXXXXY/...ZZXXXXXXXXXYXXYY/..ZZXXXZZZZXXXXYYYY/.ZXXXZZXXXXXXXXXXXXX/.XXXXYYYYYYYYYYYYYYX/XXXXXXXXXXXXXXXZZZZXXX/YYYYYYYYYYYYYYYYYYYYYYY/..YYYYYYYYYY',ink)
      if(black)T(-14,-24,'...........kkk/.........kk/........kkk/....k..kkk/.....kkk/.....kk')
      T(-10,-18,'..QXXXXXXX/.QQQYYYYYYQ/..QYXXXYYYQ/....YXXXYQ',ink)
    }else A(-8,-22,'....XXXXXX/...XXXXZXXY/..XZZZXZXXXYY/XXZZZZZZZZZYYY/..YYYYYYYYYYYYYY',ink)
  }
  if(id==='bearer_drummer'){
    if(craft){
      T(-17,-44,'.....y/....yy/...yyy/..yyyyg/.yywygg/.ywyygg/yywygg/yywggg/yygggg/.ygggg/..gggg/....ggg/.....gg')
      T(-10,-17,'....wwwwwwwwwwwwww/..wwwwyyyyyyyyyywww/.wwwwyyyyyyyyyyyywww/yyyyyyyyyyyyyyyyyyyyyy/gggggggggggggggggggggg/gnrrrrrrrngnrrrrrrrffg/gngrrrrrgrgnrgrrrrgnng/gnrgrrrgrngnrrgrrgrnng/gnrrgrgrrngnrrrggrrnng/gnrrrgrrrngnrrrggrrnng/gnrrgrgrrngnrrgrrgrnng/gnrgrrrgrngnrgrrrrgnng/gnnngnnngngngnnnngnnng/gggggggggggggggggggggg/.jjjjjjjjjjjjjjjjjjjj/..nnnnnnnnnnnnnnnnnn')
      for(const side of [-1,1]){
        const rhythm=sin(t*11)*side,raise=.5+.5*rhythm
        const grip=side*(10+1.5*raise-flinch)
        const t1=-10-3*raise-2*hold
        const tx=side*(4+9*raise-flinch)
        const ty=-11-12*raise-5*hold+side*handed*strike-2*flinch
        arm(grip,t1,'i','h',side<0)
        D(1.5*grip,1.5*t1,1.5*tx,1.5*ty,'M',2)
        D(1.5*grip,1.5*t1,1.5*tx,1.5*ty,'a')
        T(1.5*tx-2,1.5*ty-3,'.ggg/gwyyg/gyyyg/.ggg')
      }
    }else{
      A(-8,-28,'..g/.yyy/.yyyg/..yyg/.ggg/.gg')
      A(-6,-11,'..wwwwwwwwww/.wwyyyyyyyyww/gggggggggggggg/gnrrrrnrrrrrng/gngrrgngrrrgrg/gngrrgngrrrgrg/gnrggnrngggrng/gnrggnrngggrng/gggggggggggggg/.nnnnnnnnnnnn')
      for(const side of [-1,1]){
        const rhythm=sin(t*11)*side,tx=side*(6+2*rhythm-2*flinch)
        const ty=-13+rhythm*3-5*max(0,-rhythm)-6*hold+2*side*handed*strike-3*flinch
        arm(side*9,-10+rhythm*2,'i','h',side<0)
        L(side*9,-10+rhythm*2,tx,ty,'m',2)
        A(tx-1,ty-2,'yy/www/ww')
      }
    }
    return
  }
  const high=Q(9+strike*9-5*wind+3*swing-6*flinch),top=Q((craft?-32:-28)-5*wind+strike*2+2*recover-(p.revised?(doom?7:dark?4:2):0))
  if(p.revised){
    const px=Q(1.5*high),py=Q(1.5*top)
    D(11,-2,px-1,py,dark?'d':'M',3)
    D(12,-2,px,py,dark?'f':'j',2)
    D(12,-2,px,py,dark?'s':'a')
    T(10,-5,'.ggg/jjjjj/jjjjj/.MMm')
  }else L(8,-2,high,top,dark?'f':'j',2)
  arm(8+(high-9)*.37,-10,'f')
  if(skulls){
    if(p.revised){
      const px=Q(high*1.5),py=Q(top*1.5)
      for(const j of [-1,1]){
        // Each chain is separately suspended. The skulls continue swinging
        // when the pole stops on the planting beat.
        const ax=px+j*10,ay=py+1
        const dx=Q(3*sin(6*t+j)-6*strike+5*recover+3*flinch-2*w)
        const dy=Q(7+j+sin(4*t-j)-abs(dx)*.4)
        D(px,py+4,ax,ay,'M',2)
        D(px,py+4,ax,ay,'a')
        D(ax,ay,ax+dx,ay+dy,'d',2)
        D(ax,ay,ax+dx,ay+dy,'s')
        T(ax-1,ay-1,'ggy/gyg/jjj')
        T(ax+dx-4,ay+dy,'...sss/.sswwwss/.swwwwwss/swwwwwwss/swkkwwkks/swkkwwkks/.swsswws/..wwsww/..wkwkw/..s.s.s')
      }
      T(px-5,py-7,'....sss/..swwwwws/.swwwwwwws/swwwwwwwwws/swwwwwwwwws/wwwsswwwssw/wwwkkwwkkww/swwkkwwkkws/.swwwsswws/..sswwwww/..wkwkwkw')
      return
    }
    if(craft){
      T(1.5*high-5,1.5*top-5,'....sss/..swwwwws/.swwwwwwws/swwwwwwwwws/swwwwwwwwws/wwwsswwwssw/wwwkkwwkkww/swwkkwwkkws/.swwwsswws/..sswwwww/..wkwkwkw')
    }else A(high-3,top-3,'...s/.wwww/.wwww/wwwwww/swwwws/wkkwkk/wkkwkk/.wwww/.wkwk')
    for(let j=0;j<2;j++){
      const u=high+sin(t*5+j)*2-8+j*12,v=top+4+j
      L(high,top+3,u+3,v,'j')
      A(u,v,'.sss/wwwww/wkkwk/wkkwk/swwws/.www')
    }
    return
  }
  const shade=eagle?'bbiy':oath?(p.revised?'teyg':'twgg'):dark?doom?'nzrg':'kdfw':'rnwg'
  if(craft){
    const px=Q(1.5*high),py=Q(1.5*top)
    // Stitch the emblem into the same moving columns as the fabric. Its
    // tips follow the travelling crease, including the torn lower hem.
    const badge=p.revised?(
      doom?'.....rrr/...rrgggrr/.rrgyyyygggrr/rgwgykkkygggr/ryygykkkyggyr/rgwgykkkygggr/.rrggyygggrr/...rrgggrr/.....rrr':
      black?'....sssss/..swwwwwwws/.swwwwwwwwws/.wwwsswsswww/.wwkkwwwkkww/.wwkkwwwkkww/..wwwwkwwww/...swwwwws/....wkwkw':
      eagle?'w....gyy....w/ww...yyygg.ww/wyww..y...wyw/.wwwwygywwww/..ggyyyyygg/...gwygywg/....ygggy/...gg.g.gg/..y...g...y':
      oath?'.....yy/....ywwy/..ggywbyggg/.ggggygygggg/ggggwwwwygggg/.ggggyyygggg/..gggyyyggg/....ggyg/.....yy':
      '......w/....wwwww/..wwwgggwww/.wwwgwwwgwww/wwwggwywggwww/.wwwgwwwgwww/..wwwgggwww/....wwwww/......w'
    ).split('/'):null
    for(let j=0;j<29;j++){
      const lag=j/29
      const fold=beat(.28+.13*lag,.45+.21*lag,.72+.26*lag)
      const fall=Q(sin(t*5-j*.25)*j*.073-j*w*.12+lag*(3*flinch-9*fold))
      const bottom=doom||black?14+Q(2.3*sin(j*1.1)):j>23?13-(j-23)*.5:14
      const x=px-j-1,y=py+fall
      P(x,y,1,bottom,j%12>=8?shade[1]:shade[0])
      P(x,y,1,1,shade[2])
      P(x,y+bottom-1,1,1,shade[2])
      if(j===1||j===23)P(x,y,1,bottom,shade[2])
      if(j>=26&&!(j%2))P(x,y+bottom,1,2,shade[3])
      if(badge&&j>=6&&j<=18){
        const top=2
        for(let k=0;k<badge.length;k++){
          const ink=badge[k][18-j]
          if(ink&&ink!=='.')P(x,y+top+k,1,1,ink)
        }
      }
    }
    for(let j=0;j<4;j++)P(px-2,py+3*j,5,1,shade[3])
    if(p.revised){
      if(eagle){
        T(px-12,py-10,'w.........yyyy.........w/wg.......gywwyg.......gw/wygg.....ggywyygg...ggyw/.wwygg.....gygg...ggyyw/..wyyygggggyygggggyyyw/...ggyyyyyyyyyyyyyygg/.....ggggyyyyyygggg/........gggyyggg/.........ggyygg/..........gggg/...........gg')
        T(px-3,py-1,'.yyyyy/ggggggg/.jjjjj')
      }else if(dark){
        T(px-3,py-8,'...s/...w/..sws/..wwf/.swsff/.wssff/.ssfff/..sff/ddfffdd/..ddd')
      }else{
        T(px-3,py-7,'...y/..gyg/.gyyyg/gywwygg/.gyygg/..ggg/...j/.ggggg/.jjjjj')
      }
      return
    }
  }else{
    for(let j=0;j<19;j++){
      const lag=j/19
      const fold=beat(.28+.13*lag,.45+.21*lag,.72+.26*lag)
      const fall=Q(sin(t*5-j*.4)*j*.073-j*w*.12+lag*(2*flinch-6*fold))
      const bottom=doom||black?9+Q(1.8*sin(j*1.9)):j>15?7+(18-j)%3:9
      B(high-j-1,top+fall,1,bottom,j%8>=5?shade[1]:shade[0])
      B(high-j-1,top+fall,1,1,shade[2])
      B(high-j-1,top+fall+bottom-1,1,1,shade[2])
    }
  }
  const u=high-13,v=top+1+sin(t*5-3.9)-w+flinch-3*beat(.35,.56,.85)
  if(dark)A(u,v,doom?'...rrr/.ryyyyr/rggkgggr/rgkkkggr/.rggggr/...rrr':'.sssss/wwwwwww/wkkwkkw/wkkwkkw/swwwwws/..wkw')
  else A(u,v,eagle?'w..g..w/wwgggww/.wwgww/.gyyyg/..ggg/.gg.gg':oath?'...y/..yyy/gggyggg/.ggggg/..ggg/...g':'...w/.wwwww/wwgggww/.wwwww/...w')
  A(high-1,top-3,'.g/ygg/.g')
  if(eagle)A(high-6,top-5,'g.....yy.....g/gyg...gyg..gyg/.gyggggggggyg/..gggggggggg/....gggggg/.....gggg')
})

// Seven distinct silhouettes on clockwork wheels. The field already supplies the
// flying projectiles. The rock leaves the cup precisely on the release beat.
company('catapult catapult_trebuchet catapult_shaker catapult_warwolf catapult_flinger catapult_circus catapult_finale',30,(p,id,s)=>{
  const {T,P,D,A,L,B,a,t,w,wind,strike,recover,flame,beat,flinch,letGo,hold,reload,idle}=pose(p,s)
  const show=id==='catapult_circus'||id==='catapult_finale',star=id==='catapult_finale',toss=id==='catapult_flinger'
  const mason=id==='catapult_shaker',wolf=id==='catapult_warwolf',tall=id==='catapult_trebuchet'
  const wood=mason?'jmaw':wolf?'dfsr':'jmga',bx=-17
  function wheel(x,y,big){
    if(craft){
      const px=Q(1.5*x),py=Q(1.5*y)
      const dye=big?'gjyw':wolf?'fsdr':'jmaw'
      T(px-10,py-10,'........XXXXXX/......ZZZZZZXXXX/....ZZZZXXXXXXYYY/...ZZZXXYYYYYXXYYY/..ZZXXYYdddddYYXXYY/.ZZXXYdddddddddYXYY/.ZXXYdddddddddddXXYY/ZXYYdddddddddddddXYY/ZXXYdddddddddddddXXY/ZXXYdddddddddddddXXY/ZXXYdddddddddddddXXY/ZXXYdddddddddddddXXY/XXXYdddddddddddddXXY/XXYYdddddddddddddXXY/.XXYYdddddddddddXXY/.XXYYYdddddddddXXYY/..XXYYYYdddddYYYXY/...XXXYYYYYYYYXXYY/....XXXXXXXXXXYY/......YYYYYYYY/........YYYY',dye)
      for(let i=0;i<6;i++){
        const turn=s.stride+i*PI/3-.6*letGo+.28*flinch
        D(px,py,px+6*cos(turn),py+6*sin(turn),dye[0],2)
        P(px+Q(8*cos(turn)),py+Q(8*sin(turn)),1,1,dye[2])
      }
      T(px-4,py-4,'...sss/..fffff/.ffdddff/sfdQQQdff/sfdQQQdff/sfdQQQdff/.ffdddff/..fffff/...fff',dye)
      if(painted){
        T(px-8,py-10,'.....wwwwss/...ssssff/.ssff/sf')
        T(px-3,py-4,'..wws/.ssssf/ssQQQdf/sfQQYdf/ffYYYdd/.fdddf',dye)
        T(px+4,py+2,'.....M/.....M/....MM/...MN/..MM/.MM/M')
      }
    }else A(x-6,y-6,'....YYYYY/..YYXXXXXYY/.YXYYXXXYYXY/.XYXXXXXXXYX/YXXYkkkkkYXXY/YXXXkZZZkXXXY/YXXXkZQZkXXXY/YXXXkZZZkXXXY/YXXYkkkkkYXXY/.XYXXXXXXXYX/.YXYYXXXYYXY/..YYXXXXXYY/....YYYYY',big?'jgsy':wolf?'dfsr':'jmsg')
    if(!craft&&(w||letGo||flinch))for(let i=0;i<4;i++){
      const r=s.stride+PI*i/2-.6*letGo+.28*flinch
      B(x+Q(4*cos(r)),y+Q(4*sin(r)),2,2,'f')
    }
  }
  if(p.revised){
    // The rocker moves independently of the axle, rolling wheels and pennant.
    const recoil=Q(4*flinch+2*letGo+(painted?2*letGo-1.5*recover:0))
    const end=Q(2*sin(t*4)-3*wind-2*flinch)
    if(show){
      const u=-17-recoil-Q(9*letGo+3*strike)
      const v=-28+Q(4*wind-3*recover+6*letGo+3*flinch+idle)
      const ink=star?'bzgy':'rngw'
      T(-20,-17,'..ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ/..ZYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYZ/ZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZ/YYZZZZZZZZZZYYYYYYYYYYYYYYYZZZZZZZZZZZYY/.YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY',ink)
      // Flared sunburst, a scalloped canopy over the wheel hubs.
      T(u-5,v,'.........ZZZZZZ/......ZZZWWWWZZZZ/....ZZYYZZZZZZYYZZ/...ZYYXXXXXXXYYYXXZ/..ZYXXXXXXXXXXXXXXXZ/.ZYXXXXZZXXXXXXYYYXX/.ZYXXXZWWZXXXXXXYYYY/ZYYXXXZWWZXXXXXXYYYY/ZYYXXXXZZXXXXXXXYYYY/.ZYYXXXXXXXXXXXXYYYY/.ZYYYXXXXXXXXXXYYYYY/..ZYYYYYYYYYYYYYYYY/...ZZYYYYYYYYYYYZZ/.....ZZZZZZZZZZZ',ink)
      for(let i=0;i<28;i++){
        const x=u+12+i,y=v-Q(.52*i),trim=i<2||i>20&&i<23||i>25
        P(x,y,1,16,trim?'j':ink[1])
        P(x,y+1,1,11,trim?'g':ink[0])
        P(x,y+1,1,2,trim?'y':star?'i':'o')
        if(i%7<3)P(x,y+13,1,1,ink[2])
      }
      T(u+21,v-7,'.....w/....yy/....yy/y..yyyy..y/gyyyyyyyyg/.ggyyyygg/..gyyyyg/..ggyygg/.ggg..ggg/.g......g')
      T(u+34,v-17,'...yyyyg/..ywggggj/.ywgggjuuj/yggggyjjju/.gggggjjju/..jggggjuu/..jggggjuu/...jggggju/...jggggju/....jggggju/....jggggju/.....jggggju/.....jggggju/......jggggju/......jgggju/.......jggju/........jju')
      if(star){
        flame(u/1.5,(v+5)/1.5)
        T(u-2,v-10,'y.......y.......y/yg.....ywy.....gy/ggg...ggwgg...ggg/.gygggggygggggyg/.gggogggggggoggg/.jggggggoggggggj/..yyyyyyyyyyyyy/..jjjjjjjjjjjjj')
      }else T(u+2,v-5,'..yyy/.ywgyg/ywggggg/gggjjjj/.jjjjj')
      if(a>=.45&&letGo>.18)for(const j of [-1,0,1]){
        const d=Q(letGo*(18+2*j))
        T(u+43+d,v-13+8*j-d*.45,j?'.y/ywy/.y':'..w/.ywy/wwwww/.ywy/..w')
      }
      wheel(-8,-7,true);wheel(9,-7,true)
      return {x:(u+41)/1.5,y:(v-9)/1.5}
    }
    const pulse=beat(.27,.45,.91)
    const turn=.32+1.49*pulse-.48*wind+.22*letGo-.16*recover+.27*flinch+.045*idle
    const ax=-recoil,ay=(mason?-31:toss?-29:-26)+Q(2*letGo)
    const x=ax-Q(cos(turn)*23),y=ay-Q(sin(turn)*23)
    T(-26,-19,'..aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/ajjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj/ajNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNjjj/MjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjM/MNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNM/.MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM')
    for(const side of [-1,1]){
      D(side*15-3,-15,ax-2,ay,'M',6)
      D(side*15-2,-15,ax-1,ay,'N',4)
      D(side*15-2,-16,ax-1,ay,'j',2)
    }
    if(mason){
      T(6,-32,'....w.......w/...ws......ws/...wss.....wss/..wsff....wsff/..wsff....wsff/.wsfff...wsfff/.wsfffd..wsfffd/.wsfffd..wsfffd/.wsfffd..wsfffd/.ssfffd..ssfffd/.ssfffd..ssfffd/ffddddd.ffddddd/ffddddd.ffddddd')
      T(-8,-23,'.ssssss....ssssss/sffffffssssffffffs/sffddffffffffffdfs/ffdsdfffgfffgffsdf/dfddddffffffffffdd/.ddddddffffdddddd/....dddffffddd/.....ddffffdd/......dffffd')
    }
    if(toss){
      D(15,-33,15,-16,'j',2)
      T(14,-36+Q(end/2),'g/gggrrrr/.rrronnnrr/.roorrrrnnnr/.rrrnnnn...rr/.rnnn/.n')
    }
    if(reload>.12)D(x,y,-9,-15,'a')
    D(ax-3,ay-2,x-3,y-2,'M',7);D(ax-2,ay-2,x-2,y-2,'j',4)
    D(ax-2,ay-2,x-2,y-2,'a')
    if(a<.45||a>.91){
      if(toss){
        for(const side of [-1,1]){
          D(x+4*side,y-7,x+side*8,y-8-hold*9,'N',3)
          D(x+4*side,y-7,x+side*8,y-8-hold*9,'h',2)
        }
        T(x-6,y-20,'.....yyy/...yygygg/..ywgggggj/.yggggggggg/yygggggggggj/ggggjjjjjjjj/.MNhRRRRRRM/.MNhRKRRKRh/..NhhRRRRRh/...hRRKRRh/..iibbbbbbi/..bbbigibbb/..bibgggbbb/..bbbgigbbd/...ddddddd/..MM...MMM')
      }else T(x-9,y-16,'.......sssss/.....swwwwsss/...swwwsssssss/..swwssssssssff/.swssssssffsffff/.sssssssfffffffff/ssssssfffffffffffd/sssffffffffffddddd/sffffffffffddddddd/ffffffddffdddddddd/.fffddddddddddddd/..dddddddddddddd/....dddddddddd')
    }
    T(x-11,y-5,'Za..................aZ/ZXZ................ZXZ/YXXZZ............ZZXXY/YXXXZZZZZZZZZZZZZZXXXY/.YXXXXXXXXXXXXXXXXXXY/..YYYYYXXXXXXXXYYYYY/.....YYYYYYYYYYYY',wood)
    T(ax-5,ay-5,'...sssss/..swwsssf/.swffffffd/sfffddffffd/sffdygddffd/sffdggjdffd/sffddjjdffd/.ffffffffd/..fdddddd/...ddddd')
    if(reload>.24)T(-13+5*reload,-19,'.sssf/sfffd/sfksd/sfffd/.fdd')
    wheel(-11,-7);wheel(11,-7)
    return {x:x/1.5,y:(y-7)/1.5}
  }
  if(show){
    const lift=Q(3*wind-2*recover+3*letGo+2*flinch+.69*idle),back=Q(6*letGo+2*strike+3*flinch)
    const ink=star?'bzgy':'rngw'
    const u=-12-back,v=-18+lift
    A(u-3,v,'.......YYYYYY/....ZZZXXXXXXZZ/...ZYZZXXXXXXXZZZ/..ZYYXZZXXXXXXZZZ/.ZYYYXXZZXXXZZZY/.ZYYYYXXZZZZZY/.ZYYYYYXXZZZY/ZZYYYYYYYZZY/ZXXYYYYYYY/.ZXXXXYYYY/..ZZZZZY',ink)
    for(let j=0;j<18;j++){
      const band=j===0||j===14||j>15?ink[2]:ink[0]
      const off=v-j*.54
      B(u+10+j,off,1,11,band)
      B(u+10+j,off,1,2,band===ink[2]?'y':star?'i':'o')
      B(u+10+j,off+8,1,3,band===ink[2]?'j':ink[1])
    }
    A(u+23,v-12,'.gggg/ggyygg/ggoogg/.gjjjg/.ggjjj/.gjjjg/..gjjg/..ggjg/...ggg')
    A(u+15,v-4,'...w/..yy/wywyww/.yyy/yy.yy')
    if(craft){
      T(1.5*u+20,1.5*v-7,'....w/....yy/...gyy/...gyyg/wwyyyyyyyyw/.yyyyyyyyg/..ggyyggg/...gyyyg/..gyyyygg/..yy...yg')
      T(1.5*u+34,1.5*v-18,'...yygg/.yyyyygg/gywwyjgg/gyyyyjgg/ggggjggg/.gjjjggg/.gjjjggg/..gjjjgg/..gjjjgg/..gjjjgg/..gjjjgg/...gjggg/....ggg')
    }
    if(star){
      flame(u-1,v+3,0)
      A(u+3,v-7,'y...y...y...y/gg.ggg.ggg.gg/gyggygggyggyg/.ggggggggggg/..goggyggog/..yyyyyyyyy')
    }else{
      A(u+3,v-5,'...gg/..wywg/..gygg/..jjj')
    }
    A(-13,-11,'...XXXXXXXXXXXXXXXXXXXXX/.gggggggggggggggggggggggg/ZZXXXXXXXZZQQQZZXXXXXXXZZ/.YYXXXXXYYYYYYYYYXXXXXYY/..YYYYYYYQYYYYYQYYYYYYY',ink)
    if(a>=.45&&letGo>.2)for(const j of [-1,0,1]){
      const d=Q(6+letGo*9)
      A(u+25+d,v-11+4*j-d*.5,'.w/wyw/.y')
    }
    wheel(-7,-7,true);wheel(8,-7,true)
    return {x:u+26,y:v-9}
  }
  A(bx,-13,'...XXXXXXXXXXXXXXXXXXXXXXXXXXXXX/..ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ/.YYYYYYYXXXXXXXXXXXYYYYYYYXXXXXXX/XXYYXYYXXYYYYYYYXYYXXYYYXXYYYYYXY/XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX/..YYYYYYYYYYYYYYYYYYYYYYYYYYYYY',wood)
  // Draw back to the catch, accelerate into the stop, then rebound
  // independently of the wheels. The long beam carries a counterweight.
  const throwArm=beat(.29,.45,.94)
  const angle=.27+throwArm*(tall?1.75:1.56)-.48*wind+.27*letGo-.21*recover+.26*flinch+.045*idle
  const len=tall?15:16,px=1-Q(2*flinch+letGo),py=(tall?-21:mason?-19:-17)+Q(2*letGo)
  const rx=px-cos(angle)*len,ry=py-sin(angle)*len
  if(tall){
    if(craft){
      T(-14,-46,'..aaaaaajjjjjjjjjjjjjjjjjjjj/ggggggggggggggggggggggggggggg/jjjjjjjjjjjjjjjjjjjjjjjjjjjjj/..MMMMMMMMMMMMMMMMMMMMMMMMM/..jjj..................jjj/..jNj..................jNj/..jNj..................jNj/..jNj..................jNj/..jNj..................jNj/..jNj..................jNj/..jNj..................jNj/..jNj..................jNj')
      D(-11,-39,-2,-25,'N',2)
      D(10,-39,2,-25,'N',2)
    }else A(-9,-30,'ggggggggggggggggggg/..jj..........jj/..jj..........jj/..jj..........jj/..jj..........jj/..jj..........jj/..jj..........jj/..jj..........jj')
    const weight=Q(8-10*throwArm),base=Q(-23+9*throwArm-3*hold)
    if(a||flinch)L(px,py,weight+3,base+1,'j',3)
    A(weight,base,'sssssss/fffffff/dddfddd/dssffsd/dsfdsfd/dfffsfd/dddddd')
  }
  L(px,py,rx,ry,wood[1],4);L(px,py,rx,ry,wood[0],2)
  if(a<.45||a>.91){
    if(toss){
      if(hold>.2)for(let i of [-1,1])L(rx+3*i,ry-6,rx+i*6,ry-7-6*hold,'h',2)
      A(rx-5,ry-12,'...yy/..ggygg/.ggggggg/ggggggggg/.hhkhkhh/.hhhhhhh/..iiiii/..ibbib/..ibgib/...bbb/.mm.mm')
    }else{
      A(rx-6,ry-10,'....sssss/..sswwssss/.swwssssssf/.swssssssff/ssssssfffffd/ssssfffffffd/ssffffffdddf/.ffffffdddf/..ffdddddd/...dddddd')
      if(wolf)for(const dx of [-10,2])A(rx+dx,ry-7,'..sssf/.ssfffd/sssffffd/ssffffdd/.ffffdd/..dddd')
    }
  }
  if(reload>.24){
    const pulley=Q(-7+3*reload)
    L(rx,ry,pulley,-10,'a')
    A(pulley-2,-13,'.fff/fsssf/fsdsf/fsssf/.fff')
  }
  A(rx-7,ry-3,'XX............XX/XXX..........XXX/YXXZZZZZZZZZZXXY/YXXXXXXXXXXXXXXY/.YYXXYYYYYYXXYY/....YYYYYYYY',wood)
  L(-8,-11,px,py,'m',4);L(px,py,10,-11,'m',4)
  L(-8,-12,px,py,wood[0],2);L(px,py,10,-12,wood[0],2)
  A(px-2,py-2,'.fff/fsssf/fsgsf/fsssf/.fff')
  if(mason){
    A(-3,-15,'yy.....yy/ggggggggg/jjgggggjj/jjjjsjjjj/.jjsfsjj/.jjsfsjj/..jsfsj')
    for(const j of [6,12])A(j,-20,'..s/.sss/ffsss/ffffs/ffffs/ffffs/ffffs')
  }else if(wolf){
    A(5,-23,'s.....s/sf...sf/sssfsss/ffssffss/frrsfrrs/fgrsfgrs/.fffssff/..ssffsss/..sskkkss/..sswwsww/...fffff')
  }else if(toss)A(8,-22,'....r/..rrr/.rrrr/g..rr/g/g/g/g/g/g')
  wheel(-10,-7);wheel(10,-7)
  return {x:rx,y:ry-5}
})

// Alchemists use the leading colour of the liquid on their clothes. The arm
// passes clear of the brim while the flask rotates out of the hand.
company('alchemist alch_firebrand alch_napalm alch_firestorm alch_acid alch_gas alch_doctor',25,(p,id,s)=>{
  const {T,P,D,A,B,L,t,wind,strike,a,arm,toss,robe,face,hood,feet,flame,x:ox,y:oy,whip,flinch,hit,reload}=pose(p,s)
  const spark=id==='alch_firebrand',tar=id==='alch_napalm',storm=id==='alch_firestorm',gas=id==='alch_gas',doc=id==='alch_doctor'
  const hot=spark||storm||tar
  const ink=hot?storm?'nyro':tar?'fnog':'rnoy':id==='alchemist'?'pfvc':doc?'dekD':gas?'Cdel':'teDl'
  const [hx,hy]=toss()
  robe(ink);hood(ink)
  if(doc){
    if(p.revised){
      T(-15,-39+Q(sin(t*3)-2*wind),'........gggggggg/......ssssssssffff/.....sfffffffffffd/....sffffffddddddd/...sfffddddddddddddd/...sfdddddkkkkkkkkkk/...fggggggggggggggggg/.ssffffffffffdddddddddd/sssfddddddddddddddddddddd/kkkkkkkkkkkkkkkkkkkkkkkk')
    }
    else A(-10,-25,'.......gggggg/.....ddddddddd/....dddddddffdd/....dddddffddddd/....kkkkkkkkkkkk/..ssssssggssssssss/kkkkkkkkkkkkkkkkkkkk')
    if(craft){
      T(-11,-26,'...gggggg....ggggg/..gyyyyyyg..gyyyyyg/.gyywwwyygggyywwwyyg/.gywwcccygggywccciyg/.gywccciygwgyccciiyg/..gyyyyygwyygyyyyyg/...gggggwyywwggggg/.....ywyyyyyywwwww/.......ywyyyyyyyyyyy/........ayyyyyyyyyyyy/..........aaaaaaayyyyy/................aaaaayy/....................aaa')
    }else A(-6,-17,'...gggg..gggg/..gywwyggywwyg/..gyycyggycyyg/...ggggygyggy/.....ywwwwyyyy/......yyyyyyyyyy/.........aayyyyya/............aayy')
    if(p.revised)T(-19,-22,'.jjjjjjj/.aajjjjj/.swwwwss/wwsccccts/wscDDDCct/wcDDCCDct/wcDCCCCct/scCCCCUct/scUUUUUct/scUUUUUct/scTTTTTct/tttttttte/.eeeeeee')
    else A(-11,-15,'.lll/.CCC/ttttt/ttett/eeeee/teCet/telll/CCCCC/CCCCC/eeeee')
  }else if(gas||tar){
    if(craft){
      T(-13,-35,'......ZZZZZZZZZZ/....ZXXZZXXXXXXXXXZ/...ZXXXXXXXXXXYYYYYZ/..ZXXXYYYYYYXXXXXXYY/.ZXXXXYYYYYYYYYYYYYYY/ZZZZZZZZZZZZZZZZZZZZZZ/YYYkkkkkkkkkkkkkkkkkkk/XXXkkksssskkkksssskkk/XXXYksQQQQskksQQQQskk/XXXYkkQQQQkkkkQQQQkkk/.XYYYkkkkkkkkkkkkkkk/..XYYYYYYXXXXXXXYYYY/..XYYYksfsfsfsfsfkYY/...YYYkkfkfkfkfkfkkY/....YYYsfsfsfsfsfkY/.....YYYYYYYYYYYYY',ink)
    }else A(-8,-22,'.ZZZZZZZZZZZZZ/ZXXXXXXXXXXYYZZ/ZZZYYYYYYYYYZZ/..kkQQQkkQQQk/..kkQQQkkQQQk/...YYYYYYYYY/....YskskskY/....YksksksY/.....YYYYYY',ink)
    if(p.revised)T(-21,-28,'...ssss/..fZZZZff/.fZZggggfd/dsfQQQQQffd/dsfQwQQQffd/dsfQQQQQffd/dsfQQQQQffd/ddfffffffdd/ggygggggggj/jjjjjjjjjju/ddsXXXXXffd/ddsXQQXXffd/ddsXXXXXffd/ggygggggggj/jjjjjjjjjju/ffddddddddd/.fffdddddd',ink)
    else A(-13,-19,'...ddd/..ggggg/.dQQQQdd/ddQsQQdd/ddQsQQdd/ddQQQQdd/gggggggg/ddXXXXdd/ddXXXXdd/gggggggg/ddXXXXdd/ddXXXXdd/.dddddd',ink)
    if(tar)flame(-10,-19)
    else if(p.revised){
      for(let i=0;i<3;i++){
        const phase=(t*1.6+i/3)%1
        T(-17-7*phase+2*sin(t*4+i),-31-11*phase,phase>.65?'DE/CC':'.DE./DwED/DCDC/.CC')
      }
    }else for(let i=0;i<3;i++)A(-11-2*i,-21-i*2+sin(t*4+i),'.D./DED/.CD')
  }else if(storm){
    if(craft){
      flame(-10,-12,1);flame(-4,-19,1)
      T(-11,-33,'g.........y.........g/gg...o...yyg...o...gg/ggy..gg..ywg..gg..ygg/.gyggygyggwggygyggyg/.googygggyyygggygoog/..gggooogggggoooggg/..nnngggggggggggnnn/..nnnHnnnnnnnnnHnnn/..nnnHkkkkkkkkkkkHn/..nnrHkkyyykkkyyykn/..nrrHkkkggkkkggkkn/...nrHkkkkkkkkkkkH/....nrHnooooooonH/.....nrHrooooorH/......nnnrrrrnn/.......nnnnnnn')
      T(-10,-16,'....g......g/....ggg..ggg/.....oggggo/......oyyo/.......yy')
    }else{
      flame(-6,-13,1);flame(0,-19,1)
      A(-7,-18,'g...........g/gg.y..wy..y.gg/gggoggyyggoggg/.ggooyooyoogg/..gooyggyoog/..nnnnggnnn')
    }
  }else{
    face()
    if(craft){
      T(-12,-37,'......ZZZZZZZZ/.....ZQQZZXXXXX/...ZZZQQXXXXXXYY/..ZZXXXXXXXXXXXYY/.ZZXXXXXXXXXXXXYY/.ZXXXXXXXXXXXXYYYY/XXXXXXXXXYYYYYYYYYY/XXXXYYYYYYYYYXXXXXYY/..YYYYYYYYXXXXXXXXYY/..ZZZZZZZQQZZZZZZZZZ/..Ykkkkkkkkkkkkkkkkkk/..Ykccccckkkkccccckk/..Ykwyycckddkwyycckk/..Ykwwycckddkwwycckk/..YYkkkkk....kkkkkk',ink)
      if(!hot&&id!=='alchemist')T(-17,-34,'..ll/...lDD/l..llDC/llCCCDDD/.CCCDDDCC/..CCCBB')
    }else A(-7,-24,'....ZZZZZ/..ZZZXXXXYY/.ZZZXXXXXXYY/XXXXXXXXXYYYY/.YYYYYYYYYYY/.ZZZZZQQZZZZZ/.Xkkkkkkkkkkk/.Xkccckkkccck/.Xkywckdkcywk/.XXkkk...kkk',ink)
    if(p.revised)T(-14,-21,'yg...yg/.gg.gj/.aaaaaa/.sggggs/.sswwss/.swwwwss/..sswwws/...ssws/....ss')
    else A(-8,-14,'g..g../.g..g/.aaaaa/.sssss/..swss/..swww/..sww/...w')
    if(spark)flame(-9,-13)
  }
  if(wind+strike+hit+reload>.1){
    const u=-6+13*wind-6*strike+4*flinch,v=-9-5*wind-4*hit
    arm(u,v,ink[1],'h',true)
    if(reload>.72){
      if(p.revised)T(u*1.5-2,v*1.5-6,'.ggg/.wcs/wwQws/wQQQc/ccQQc/.ccc',ink)
      else A(u-1,v-4,'ww/wQw/wQw/.cc',ink)
    }
  }
  arm(hx,hy,ink[0])
  if(a<.45||a>.86){
    if(craft){
      const wave=Q(sin(t*6)+2*wind-2*whip)
      const fx=Q(hx*1.5),fy=Q(hy*1.5)
      T(fx-7,fy-15,'.....aaaaa/.....jjjjj/....wwwwwww/.....wiiic/.....wiiic/.....wiiic/....wwiiiic/...wwiiiiiii/...wccccccci/..wccccccccci/.wccccccccccci/wQQQQQQQQQQQQci/wQQwQQQQQQQQQci/.wZZZZZZZZZZci/..wZZZZZZZZci/...wwccccccc',ink)
      T(fx-5,fy-5+wave,'...QQQQQQQQ/QQQQQQQQQQQ/.QwwQQQQQQQ',ink)
      T(fx,fy-6-wave,'ww/.w')
      T(fx-5,fy,'.hxxhhhh/..mmxxm')
    }else A(hx-4,hy-9,'...jjj/...sss/...wcw/..w...c/.w.....c/wQQQQQQQc/wQQwQQQQc/wZZZZZZZc/.ccccccc',ink)
    if(hot)flame(hx,hy-8)
    if(whip+wind+hit>.1){
      const lip=hx+Q(4*whip-4*wind-2*flinch)
      L(hx,hy-5,lip,hy-10,'w',2)
      if(p.revised)T(lip*1.5-2,hy*1.5-17,'aaaaj/jjjjj/swwws')
      else A(lip-1,hy-11,'jjj/sss')
      if(p.revised)T(hx*1.5-5,hy*1.5-9,wind>.5?'QQQ/.QQQQQ/..QQQQQQ':'......QQQ/...QQQQQ/.QQQQQ',ink)
      else A(hx-3,hy-6,wind>.5?'QQQ/.QQQQ':'....QQ/..QQQQ',ink)
    }
  }
  return {x:ox+hx,y:oy+hy-4}
})

// A bright ticking orb, then three lines with their own load, gait and stance.
company('bomber bomber_potato bomber_chain bomber_cracker bomber_tunnel bomber_mines grenadier grenadier_shrapnel grenadier_mortar sapper',25,(p,id,s)=>{
  const {T,P,D,A,B,L,t,w,swing,wind,strike,arm,feet,toss,face,tunic,helm,a,flame,hold,letGo,flinch,hit,x:ox,y:oy}=pose(p,s)
  const lob=id.startsWith('grenadier'),dig=id==='bomber_tunnel'||id==='bomber_mines'||id==='sapper'
  const mines=id==='bomber_mines',chain=id==='bomber_chain',crack=id==='bomber_cracker',mortar=id==='grenadier_mortar'
  const ink=dig?'mfgy':lob?'bfsr':crack?'rogy':'dnrg'
  feet(4,3.3);tunic(ink)
  function orb(x,y,seeds=false){
    L(x+1,y-4,x+4,y-8,'j',1)
    if(craft){
      const u=Q(x*1.5),v=Q(y*1.5)
      T(u-8,v-10,'.......sssf/.......fffd/.......dgdd/.....ffsfddff/...fssfffffddf/..fsswwffdddddf/.sswwffddddddddf/.swwffdddddfffff/ssffdddddddfdddd/fsffdddddddddddk/fffdddddddddddkk/ffdddddddddddkkk/.fddddddddddkkk/.fddddddddkkkdk/..ddddddkkkkdk/...dddkkkkdkk/....kkkkkkkk')
      if(seeds)T(u-7,v-8,'....ss/...ssff/..ssff..ssf/..ff....fff/........ff/ss......s/ff......ff...ss/.........ff..ff/...ss/..sff.....ss/...ff....ssf/........ff')
    }else A(x-5,y-6,'....fff/....ddd/..sfffddd/.swffddddk/ssfdddddddk/sfddddddkkk/ffdddddkkkk/.dddddkkkk/.ddddkkkk/...kkkkk')
    if(p.revised&&seeds)T(x*1.5-11,y*1.5-12,'......w....s/..s...ss..ss...w/..ss...ss.s..ss/...ss......ss.....s/.................ss/w...............ss/sw.................s/.ss...............ss/.................ss')
    else if(seeds)A(x-6,y-7,'s.....s/ss...ss....s/.sf..f....ss/........sss/......../ss.......sss/........../.ss.....ss/ss.......ss/...ff......s/..ss/..s')
    if(p.revised)T(x*1.5+4+sin(13*t),y*1.5-16,sin(t*12)>0?'..g/.gyg/oywyo/.gyg/..g':'.o/gyg/.o')
    else A(x+3+sin(13*t),y-10,'.g/oyo/.g')
  }
  if(dig){
    face()
    if(craft){
      T(-12,-36,'........yyyyyyy/.....yyggwwggggy/....gygggwwgggggg/..yygggggwwggggggg/.yygggggggggggggggg/.ygggggggggggggggggj/yggggggjuuuuuuuuuugj/gggggjjjjjjjjjjjjjjjj/jjjjjjjjjjjjjjjjjjjjj/ggggggggggggggggggggggg/jjjjjjjjjjjjjjjjjjjjjjj')
      if(id==='sapper')T(-18,-34,'..nnnn/..rrnnn/.rronnnn/rron/.r/rr')
      else{
        T(1,-33,'..ssss/.sffffs/swyyywfs/swywwyfs/swwwwyfs/.syyyfs/..sffs')
        T(-11,-31,'jjjjjjjjjjjj/MMMMMMMMMMMM')
      }
      if(!mines&&id!=='sapper')T(-5,-19,'NNNN......N/NNNNNNNNNNN/NNNMMMMMMNN/.NNNNNNNNN/..NNNNNN/..MNNNNM/..MNNNM/..MMNM/...MM')
    }else A(-7,-24,'....ggyyyyg/...gggwwgggg/.gggggggggggg/ggggguuuwyywug/gggguuuywyywug/.jjjjjjuwyywu/jjjjjjjjjjjjjjj')
    if(mines){
      if(p.revised){
        for(let i=0;i<3;i++)T(-23+i,-29+i*6,'....s....s/....fs..fs/...sssssssf/..ssfddddfff/.sffdrggndffd/ffddddrrdddddd/.ddddkkkkdddd')
      }
      else for(let i=0;i<3;i++)A(-13,-19+i*4,'...s..s/..sffffs/.fddrrddf/ffddddddff')
      if(p.revised)T(-7,-27,'fffffffffffffff/dswwssfffswwssf/dwccttdddwccttf/.sccttd..sccttd/..ddfd....ddfd')
      else A(-5,-18,'dddddddddddd/ddcccdddcccd/.dswwdddwswd/..ddd...ddd')
    }else{
      if(p.revised)T(-18,-26,'....jjaaaa/..jjjjjgggg/..j......jj/..j......jj/.ajjjjjjjjjj/ajjjNNjjjjNNj/NNNNNNNNNNNNM/MMMrrMMMMrrMM/mnrrrnnrrrrnm/mnrrrnnrrrrnm/NNNNNNNNNNNNM/MNNNNNNNNNNNM/.MMMMMMMMMMM')
      else A(-11,-17,'....ggggg/....g...g/.mmjjjjjj/mmjjjjjjjj/muuummurrr/muuummurrr/jjjjjjjjjj/mmuummuurr/mmuummuurr/mjjjjjjjjj')
      if(id==='sapper'){
        if(p.revised)T(-2,-21,'nnnrrrrrrnnn/.nrrrrrnnnn/..nnnnnnn/....nnn')
        else A(0,-14,'nnrrrrrr/nnrrrrn/.nnnnn')
      }
    }
    const v=Q(-10-5*wind+2*strike),u=Q(8+4*strike)
    const grip=u+Q(strike*9-8*wind+2*swing-3*flinch),tool=v+Q(-9+12*strike+2*swing-3*hit)
    L(u-2,v+3,grip,tool,'m',2)
    if(p.revised)T(1.5*grip-6,1.5*tool-4,id==='sapper'?'swwwwwwwwwwws/swwwssssswwws/sffffffffffff/dff...ff...fd/dd.........dd':'......wwss/..wwwwsssssss/.wsssssffffffs/sff...ff...ffd/dd...........d')
    else if(id==='sapper')A(grip-4,tool-3,'wwwwwwwww/sssssssss/fffffffff/fff...fff')
    else A(grip-4,tool-2,'....ww/..wwsssss/sssssffffs/f...ff...ff')
    arm(u,v)
  }else if(lob){
    if(!craft||!mortar)helm(ink)
    if(mortar){
      const back=Q(letGo*6-3*wind+4*flinch)
      if(craft){
        const ex=Q(1.5*(10-back)),ey=Q(1.5*(-22+back))
        // Keep the helmet and the front cart on different planes.
        T(-21,-35,'.......ssssssss/.....swwwwssssssf/...sswwwssssffffff/..sswwwsssffffffff/.sfssssffffssssfff/ffffffffffffffffff/..fgggggggggggggggg/..ffdddddddddddddd/..ffdkkkrrrkkkrrkk/..ffdkkkkyykkkyykk/..ffffkkkkkkkkkkkk/..ffffffffffffffff/..fffddddffffdddd')
        T(-16,-23,'..fffffsffff/..fssffssfffd/.fsfffssffffd/fffssffffddddd/fddffffddd/dddffffdd')
        D(2,-13,ex-1,ey,'d',8)
        D(2,-13,ex-1,ey,'f',5)
        D(2,-13,ex-1,ey,'s',2)
        T(ex-4,ey-3,'..ssff/.swwddf/.swffddf/swwffdfff/.ssfffddff/..fsfffddf/...fsfffdff/....fsffffff/.....fsffff/......ffff')
        T(-12,-21,'..gyyyyyyyyyyggggg/.gggggggggggggggggg/ggggjjgggjjgggggggg/gjjgjjjgggjjjgjjjgg/gjjjjjjfgfjjjgjjjgg/gjjggjjgfgjggggjjgg/gggggggggggggggggggg/NNNNNjjjjjjjjjjjjjNN/MMMMNNNNNNNNNNNNNMMM/..ffff.........ffff/.ffssff.......ffssff/ffsggsff.....ffsggsff/ffsggsff.....ffsggsff/.ffffff.......ffffff/..ffff.........ffff')
      }else{
        A(-8,-23,'.....ssssss/...ssffffff/.ffffffssssff/fffffsssssfff/..ffgggggggggg')
        L(-5,-9,8-back,-22+back,'f',7)
        L(-4,-10,8-back,-22+back,'d',4)
        A(7-back,-24+back,'ss/.ssf/.ffff./..ffsf/...ffsf/....ffs/.....f')
        A(-12,-14,'.gggggggg/ggjjgjjggj/gjjgjgjjgj/gggggggggg/mmmmmjjjjj/.ffss..fff/ffsggf.ffg/ffsggf.ffg/.fffff..ff')
      }
      return {x:ox+10-back,y:oy-22+back}
    }else{
      const [x,y]=toss()
      if(craft){
        if(id==='grenadier'){
          T(-10,-41,'.......rrrrrrr/.....rrooorrrrr/....rrorororrrrn/...rrororororrrrn/...rorororororrrn/...rrrrrrrrrrrrrn/...rnrnrnrnrnrnrn/..nnnnnnnnnnnnnnnn/..nooooooggooooonn/.sffffgggyyygggffs/ssfffsggggyggggsff')
        }else{
          T(-16,-40,'w..........s/ww.......sss.....ss/.wss....wwss....sss/.wwss...wssss..sssf/..wssf..sssssfssssf/...ssf..ssffffssfff/...fsfffsfffssfffff/....fffffffffffffff/....nrrrrrrrrrrrn/....nrrroooooorrrn/.....nnnnnnnnnnnnnn/....sffffsfsfsfsffff')
          T(-11,-18,'.fssfsffs/sssfsfsffs/fffssffsff/dddffffddd/.ddfssffdd')
        }
      }else A(-6,-25,'...rrrrr/..rrrrrrr/.rrrrrrrrr/.rrnrnrnrr/.nnnnnnnnn/sssgggggss')
      arm(x,y,'b')
      if(a<.45||a>.85)orb(x,y-4,id!=='grenadier')
      return {x:ox+x,y:oy+y-4}
    }
  }else{
    face()
    if(id==='bomber_potato'){
      if(p.revised)T(-14,-36,'........ggggg/......gyyyyyyg/....gyyygygyyygg/...gggyyygygygggg/...ggggygggggggggg/..gjjjjjjjjjjjjjjjj/..gmmmmmmmmmmmmmmmm/.gyyyyyyyyyyyyyyyyyyy/yyggggggggggggggggggggg/jjjjjjjjjjjjjjjjjjjjjjj')
      else A(-8,-23,'.....gggg/...gyyyyygg/..gggggggggg/..gugggggggug/.guuuuuuuuuug/ggggggggggggggg')
      if(p.revised)T(-17,-18+Q(swing),'rr..rr..rr..rr/rrr.rrr.rrr.rrr/rrrrrrrrrrrrrrr/wwwWWwwwWWwwwWW/wwwwwwwwwwwwwww/.rrrwwrrrwwrrr/.rrrwwrrrwwrrr/..rrwwrrrwwrr/..nnwwnnnwwnn')
      else A(-10,-12,'r.r.r.r.r./rrrrrrrrrr/wwwwwwwwww/rrrwwrrrww/rrrwwrrrww/.rrwwrrrw')
      const x=(craft?12:8)+7*strike-3*hold-4*flinch,y=-9-7*wind+swing*2-3*hit
      arm(x,y,'r')
      if(p.revised)T(x*1.5-7,y*1.5-11,'.......m..m/.....jjggmu/...gyyygggggj/..gyywygggyggu/.gyyygggjgggggj/gygggjggggggggu/gggjgggggggjggu/.gggggjggggggju/..jjgggggggjju/...jjjjjjjjju')
      else A(x-4,y-7,'...mm..m/..mmggu/.jyyyyggu/yygygggggu/gggggjgggj/gggggggggj/.jjgggjjj/..jjjjjj')
      flame(x+1,y-7)
    }else{
      if(craft){
        T(-13,-33,'........ZZZZZZ/.....ZZZZZZZZZZ/....ZZZZXXXXZZZZX/...ZZZZXXXXXXZZZYY/..ZZZZXXXXXXXXXXXYY/.ZZZXXXXXXXXXXYYYYYY/ZZZXXXXXXYYYYYYYYYYY/XXYYYYYYYYYYYYYYYYYY/.YYYYYYYYXXXXXXXXX/...XXYY',ink)
        T(-6,-17,'..nnn.....nnn/..nrrrrrrrrrn/.nrrrrrrrrnn/nnnnnnnnnnn/.HHnnnnnn')
        if(crack)T(-7,-24,'...ww....ww/..w.....w/..w.....w')
      }else A(-8,-21,'...ZZZZZZ/..ZZZZZZZYY/.ZZZYYZZZZYY/ZZXXXXXXXXXY/XXYYYYYYYYYY/..XXX',ink)
      if(chain) {
        if(p.revised)T(-17,-27,'.ss..sss..sss..ss/sffsfsffsfsffsfsff/s..sfs..sfs..sfs..s/ffssf.sssf.sssf.ssf/.ff...fff..fff..ff')
        else A(-10,-18,'ss.sss.sss.ss/sfss.ss.ssssf/ss.sss.sss.ss')
        orb(-9,-9)
      }else if(crack){
        if(p.revised){
          for(const dx of [-18,-12,-6])T(dx,-32+dx*.28+2*swing,'..y/.ggg/gyyyg/jgggj/orrrn/orrrn/orrrn/ggggj/orrrn/orrrn/orrrn/orrrn/ggggj/jjjjj')
        }
        else for(const dx of [-11,-7,-3])A(dx,-22+dx*.22,'..g/.ggg/rrnr/rrnr/gggg/rrnr/rrnr/rrnr/gggg')
        flame(-10,-21)
      }
      const hand=(craft?13:7)+5*strike-(craft?1:4)*hold-3*flinch+2*swing,up=(craft?-8:-11)+2*swing-(craft?2:6)*hold+3*letGo-3*hit
      arm(hand,up+2,'n');orb(hand,up)
      arm(hand-4,up+3,'n','h',true)
    }
  }
})

// Visitors in everyday clothes. Each prop lives on its own hand or shoulder.
F.add('baldy baldy2 karen manager influencer bryan lagger founder investor floridaman',23,(p,id,s)=>{
  const {A,L,B,t,w,wind,strike,swing,feet,tunic,face,arm,a,toss,blink,handed,hold,flinch,recover,hit,letGo,x:ox,y:oy}=pose(p,s)
  const hx=Q(7+7*strike-3*wind-4*flinch),hy=Q(-8-7*hold+2*swing-3*hit+handed*3*strike+2*recover)
  feet(id==='floridaman'?4:3,2.5,'d')
  if(id==='baldy'||id==='baldy2'){
    const bold=id==='baldy2'
    tunic(bold?'ndrg':'biww')
    arm(hx,hy,'h')
    if(w||a||flinch)arm(-5-4*swing+6*wind-5*strike+5*hit,-8-4*hold-3*hit,'h','h',true)
    A(-6,-22,'....hhhhhh/..hhhhhhhha/.hhhhhhhhhha/.hhhhhhhhhhha/hhhhhhhhhhhha/ahhhhhhhhhhha/ahhhhhhhhhhhha/ahhhhhhhhhhhha/hahhhhhhhhhhha/haahahhhhhhhha/.aaaahhhhhhaa/..aaaahhkkah/.aaaaaaahhh')
    if(bold){
      A(-7,-17,'kkkkkkkkkkkkkkkk/..kffkkkkkffkkk/..kfkkkkkkfkkkk/...kkkk...kkkk')
      A(-8,-12,'...g...g/..gyg.gyg/.gggggggg/gggggggggg/.gugugugu')
    }else{
      A(-7,-18,'..m/.mm/.mm/mmm/mmm/m..m/.mm')
      A(-3,-16,blink?'...hhh...hh/..kkk...kkk':'..mm....mm/..khh...hk/..khh...hk')
    }
    if(bold||cos(t*6)>.36)A(-6+7*strike-2*flinch,-23-2*hold,'..w/..w/wwyww/..w/..w')
    else A(-4,-21,'..w/.ww/ww')
    return
  }
  if(id==='karen'){
    tunic('rvnw')
    A(-8,-23,'....ggggggy/..ggyyyyyggy/.ggyyyyyyggg/ggyyygggggggg/gyyygggghhhhg/gyyggghhhhhh/gyggggghhhhh/ggggggghhhhh/gggggghhhhhh/gggggghhhhhh/gggggghhhhhh/.ggggahhhhhh/..ggg.hhhaa/..gg/..g')
    A(-1,-17,'kkk..kkk/..k...k/........h/.hhhahah')
    if(strike>.25)A(1,-14,'..nnn/.nkkkn/.nkkkn/..nnn')
    else B(2,-13,4,1,'r')
    arm(8+7*strike-5*wind-4*flinch,-11-3*strike-6*hold,'r')
    B(9+7*strike-5*wind-4*flinch,-13-3*strike-6*hold,4,1,'h')
    A(-9-4*strike+5*wind-3*swing,-8-6*hit+2*swing,'..mm/..m.m/.rrrrr/rrrnnnr/rrrggnr/rrnnnnn/.nnnnn')
    return
  }
  if(id==='influencer'){
    tunic('pvvw');face('j')
    const tip=-15+sin(t*6)+3*swing
    L(-3,-20,-9,tip,'d',4)
    A(-12,tip-1,'..dd/.fdd/dfdd/ddkd/.dd/..k')
    A(-6,-23,'.....dddd/...dfddddd/.ddffddddddd/cddfdddddddk/cccdddddhhhh/kccckkdddddd/.kkk')
    A(-4,-17,'kkkkkkkkkkkk/.pcwcpkpwcpg/.pcwcpkpwcpg/..ppp...ppp')
    B(2,-12,3,1,'w')
    const ux=8+strike*6-4*flinch,uy=-12-wind*6-3*strike+4*recover
    L(3,-10,ux,uy,'p',2)
    A(ux-1,uy-8,'vvvvv/vkppv/vpppv/vpppv/vpcpv/vpppv/vpppv/vvvvv/.jjj/.jjj')
    if(a>=.45&&strike>.7)A(ux+2,uy-9,'..w/.www/wwwww/.www/..w')
    return {x:ox+ux+3,y:oy+uy-7}
  }
  if(id==='bryan'){
    tunic('glgw')
    for(const j of [-1,1])arm(j*8-swing*3+7*strike-j*4*hit,-9+j*4*swing-11*wind+j*handed*5*strike-3*recover,'g','h',j<0)
    A(-6,-21,'..ummmm..mu/ummmmmmmmu/.ummmummmmmu/mmumhhhhhhhhu/mhhhhhhhahhh/mhhhhhwwwahh/mhhwwhwkkhhh/aahwkhwkkhah/haawkhhhhhaa/.haahhhhhkkh/.ahkwwwwwkh/..ahkkkkkha/...aaarrra/......rr')
    return
  }
  if(id==='lagger'){
    tunic('dpvc');face()
    const shift=(sin(t*8)>.6?2:0)+Q(3*strike-3*flinch)
    B(-8-shift,-18,12,1,'c')
    A(-7,-23,'....ddddddd/..dpcpcpcpdp/.dpddpppppddp/.bdddddpppddp/.vpdkkkkkkkdp/cppp......cppp/pvpp......pvvpp/pvpp......pppp/pppp......ppdp/.ppd.......dd')
    A(-2+shift,-18,'dddddddddd/bcccbbcccb/ccffccffcc')
    L(-5,-9,1+7*strike,-8-wind*4,'p',3)
    A(-2+7*strike-3*flinch,-9+strike-4*wind,'.dddddkkddd/.dddkdddcdd/ddkkkddbbbdd/dddkkddcbddd/dddd....dddd')
    return
  }
  if(id==='floridaman'){
    tunic('tCyg');face()
    A(-11,-23,'.......mmm..mmm/......mjjjmmjjj/......jjjjjjjjjj/....jjjjjjjjjjjjj/..jjmmmmmmmmmmmmmjj/jjjjjjjjjjjjjjjjjjjjjj/mmjjjjjjjjjjjjjjjjmm')
    A(-4,-17,'kkkkkkkkkkkk/.dkffkkkffkk/.dkkfkk.kkfk/..kkkk..kkk')
    B(-2,-12,8,2,'j')
    A(-7,-10,'..g...w/.ggg.wwg/.ggg.ggg/..g...g')
    const [x,y]=toss();arm(x,y,'h')
    if(a<.45||a>.84)A(x-3,y-8,'...r/..r/sssss/wwwrr/wwrrr/wrrrw/rrrrw/sssww')
    return {x:ox+x,y:oy+y-4}
  }
  const founder=id==='founder',money=id==='investor'
  tunic(founder?'dbiw':money?'dewg':'dfwr')
  face()
  A(-6,-22,founder?'...mmmmmm/..mjjmmjjmm/.mjmmmmmmjmm/mmmjmmmmmmm/mmmhh..mm/mma':money?'...wwwwww/.wwwwsssssss/wwsssssssss/wssffffsssss/ssf....sss/sf':'..m..mm/.mmmmmmmmmmm/mmmjjmmmmmm/mmmjmmmmmmm/mmmh.....m/mm')
  B(0,-10,3,6,'w')
  B(1,-10,1,6,money?'g':founder?'c':'r')
  if(founder){
    A(-4,-18,'kkkkkkkkkkkk/.kwcckkwcck/.kccckkccck/..kkk..kkk')
    arm(7+5*strike,-10-4*strike,'d')
    A(-1+5*strike-3*flinch,-12-5*strike+3*wind,'....ssssssssss/....sffsfffffs/....sfffswwsfs/....sfffswwsfs/....sffsfffffs/....sffffffffs/wwwsssssssssss')
    if(wind>.25)arm(-4+3*wind,-9-4*hold,'d','h',true)
    return {x:ox+11+5*strike-3*flinch,y:oy-10-5*strike+3*wind}
  }else if(money){
    A(2,-17,'.gyg/ggwgg/gycyg/.gggg/....g/....g/.....g')
    arm(hx,hy,'d')
    A(-12-3*swing+8*hold-4*strike,-11+2*swing-5*hit,'..jjjj/.jj..jj/jjjjjjjj/jmmjjmmj/jmjggjmmj/jmjggjmmj/jmmmmmmm/.mmmmmm')
  }else{
    A(-5,-16,'.mm/mmm/mm')
    A(0,-13,'.m..m/mmmmm')
    arm(hx,hy,'d')
    A(hx-1,hy-6,'..sss/mmwwwmm/mwwwwwm/mwfffwm/mwwwwwm/mwfffwm/mwwwwwm/mmmmm')
  }
})

// The reference-based portraits in friends.js share the same planted feet,
// armour-free body motion and timing. Keep the first Fine set for comparison.
if(window.FO.flags.likeness){F.personPose=pose;return}
F.add('matt justin justinx zach ryan sierra sierradoc brandon tessa christian',24,(p,id,s)=>{
  const {A,L,B,x,y,t,w,swing,wind,strike,recover,face,feet,tunic,arm,a,toss,blink,flinch,handed,hold,hit,whip}=pose(p,s)
  const wrist=8+7*strike-4*wind-4*flinch,reach=-10-6*wind+2*swing+handed*3*strike-4*hit+2*recover
  if(id==='brandon'){
    // The body itself rolls in the field renderer. Keep the emblem centred.
    A(-11,-22,'.......tttttttt/.....ttcccccccctt/...ttcccttttttccctt/..ttccctkk..kttccctt/.tccctkkkkkkkkkkttcct/.tccktkkkttkkkkkkkcct/tcckkkkttttttkkkkkkkct/tcckkttCCCCCCttkkkkkct/tcckttCyyyyyyCttkkkkct/tccktCyyyyyyyyCtkkkkct/tccktCyykyyykyCtkkkkct/tccktCyyyyyyyyCtkkkkct/tcckttCywwwwyCttkkkkct/tcckkttCCCCCCttkkkkkct/tcckkkkttttttkkkkkkkct/.tcckkkkkkkkkkkkkkcct/.tccckkkkkkkkkkkttcct/..ttccctkkkkkkccctt/...ttcccttttttccctt/.....ttcccccccctt/.......tttttttt')
    if(strike>.2)B(0,-12,4,1,'r')
    if(strike+hold+hit>.1)for(const j of [-1,1]){
      const d=Q(10+4*strike-3*wind+2*hit)
      L(j*7,-11,j*d,-11+4*flinch,'t',3)
      A(j*d-1,-12+4*flinch,'cc/ww/cc')
    }
    return
  }
  if(id==='justin'||id==='justinx'){
    const iron=id==='justinx',u=2+3*w+2*strike
    feet(4,4.2,iron?'f':'b',iron?'dfd/gggg/fffff':'bbb/gggg/wwwww')
    L(-4,-6,u+1,-13,iron?'d':'b',6)
    A(u-7,-10,iron?'...fffs/..ddccc/.ddffff/ddfddd':'...bbbi/..iibbb/.igggib/ibbbi')
    A(u-8,-22,'...ok..oo/.ooooooo/.ouuuuooooo/uuuufuffuuf/uuudyhhhhhhuu/uuuhhkkkkhkk/uhhhhhkhhhkh/..hhahhhhhhh/...ahhhhhhaa/....aaahhkk/......aaa')
    A(u-1,-14,blink?'hhhhh/..aaa':'..jj..')
    A(u+4,-13,iron?'wwwr/..wwo':'wwwr')
    if(iron){
      A(u-7,-24,'s.......r/.s..s...s/.fffsffsf/..sssffff/..ssffddk/.ssdddrrrk/.sfdfrrrrk/.sffddkkk/.sfsssss/..fffff')
      L(u,-12,-9+9*hold-4*swing,-14-3*hit,'d',3)
      A(-12+9*hold-4*swing,-17-3*hit,'..ffss/ffsssff/fffsfg/ggsff/fffsff/sssff')
      L(u-2,-11,wrist+3,reach,'f',4)
      A(wrist,reach-2,'..sss/.ssffff/ffggsss/ffggsss/.ffssff/..ffdd')
    }else{
      arm(wrist,reach,'g')
      L(u-3,-11,-9-4*swing-5*strike+6*hold,-6-6*wind-4*hit,'h',3)
      B(-9-4*swing-5*strike+6*hold,-7-6*wind-4*hit,4,2,'b')
    }
    return
  }
  if(id==='sierra'||id==='sierradoc'){
    const clinic=id==='sierradoc'
    feet(3,2.5);tunic(clinic?'wswt':'pywg')
    for(const j of [-1,1])A(j*5-3-2*swing-2*strike+2*flinch,-19+j*swing,'..uu/.umm/ummmm/ummmm/mmumm/.mmm/.ummm/.ummm/..mmu/.umm/.mu')
    face('h',false)
    A(-6,-20,'...uuuuuu/.ummmmmmmmm/ummmmmmmmmmm/ummmhhmm..um')
    if(clinic){
      A(-6,-24,'..wwwwwww/.wwwwrwwww/wwwwrrrwwww/wwwwwrwwwww/.sssssssss')
      A(-6,-13,'..d.....d/..d.....d/..d.....d/..d.....d/..d..ddd/.ttt/tttt/tttt/.tt')
      arm(wrist-1,reach+1-5*strike,'w')
      A(wrist-3,reach-4-5*strike,'..t/ttttt/..t')
      return {x:x+wrist-1,y:y+reach-3-5*strike}
    }else{
      A(-9,-25,'...www....www/.wwwwwwwwwwwww/wwwwwwwwwwwwwww/wwwwwwwwwwwwwww/.sswwwwwwwwsss/..wwwwwwwwww')
      A(-6,-10,'..yyyyyy/..wywwwwy/.wwwwwwwwy/.wywwwwwwy/.wwwwwwwww')
      const [u,v]=toss();arm(u,v,'v')
      if(a<.45||a>.89)A(u-4,v-8,'...r/..www/.wwwww/wwvwwvw/vvvvvvv/gjgjgjg/.gjgjg/.jjjjj')
      return {x:x+u,y:y+v-4}
    }
  }
  if(id==='tessa'){
    feet();tunic('pvzg')
    A(-9,-19,'..uuuuu/.uummmm/ummmmm/ummm/ummm/umum/uumum/.uuum/uuumm/ummmm/.uum/.uu')
    face('j',false)
    A(-6,-22,'...uummmmm/.uummmmmmmm/ummummmmmmmm/umum...m..mm')
    A(-6,-25,'...w....w/.gyygggyyg/..ggggygggg')
    A(-6,-15,'.g/gwg/.g')
    A(-4,-11,'.g.....g/..g...g/...g.g/....w/...wcw/....c')
    const u=wrist+3*whip,v=reach-4*strike
    arm(u,v,'p','j')
    if(a<.45||a>.8)A(u-3,v-9,'..wwcw/.cwwwcc/..cwcc/..gggg/.g....g/g......g/g......g/.g....g/..gggg')
    return {x:x+u,y:y+v-6}
  }
  const tea=id==='christian',party=id==='matt',glasses=id==='zach'
  feet(3.5,3)
  tunic(tea?'tDey':party?'dkww':glasses?'wsbc':'bife')
  if(party){
    A(-8-2*strike+2*flinch-swing,-19+2*swing,'..mmm/..mjm/.mjjm/.mmjm/mjmjm/mmmmm/mmmm/.mmm/mmmm/mmm/mm')
    A(-3,-12,'wkkkw/wwkww/dwkww/dwwwd/ddwwd')
  }
  face('h',false)
  if(tea){
    A(-6,-24,'.j....m.....m/mjmmmmm...mmm/.mjjmmmmmmmm/..mmmjmjmmm/m..mmmmmmm/mmmummmmmmm/ummmmm..ummm/.mm')
    A(-3,-13,'..wwwwww/.aaawww')
    arm(wrist,reach+1,'h')
    const u=wrist-4,v=reach-6
    A(u,v,'....oo/..muuu/...jjjjj....u/.uujjjuu...uu/ummuujjuuuuu/umuujjuuuuu/ummuuuuuuu/.mummmmm')
    B(-7+5*hold-5*strike-3*swing,-10-4*wind-3*hit,4,5,'h')
    if(strike>.4)for(let i=0;i<3;i++)B(u+13+i*2,v+3+i*i,2,2,'a')
    return
  }
  if(glasses){
    A(-6,-23,'.....jm/...jjmmmmm/.jjjjmmmjmmm/.jjmmm.hhmmjm/jjmmm...hhmmm/mmmh.......m')
    A(-6,-18,'...kkkk..kkkk/kkkwwcckkwwcck/..kwccckkcccck/..kccfckkccfck/...kkkk..kkkk')
    arm(wrist,reach,'w')
    A(wrist-2,reach-6,'.....s/....s/...s/..cc/.cctt/cctttt/cttte/.tte')
    return {x:x+wrist+3,y:y+reach-6}
  }
  if(party){
    A(-6,-22,'..jjmmmmmm/.jjmmmmmmmm/mmmjm..mmmm/mmjm.....mm/mmm')
    A(1,-13,'w..w/.ww')
    arm(wrist,reach-5*strike,'d')
    A(wrist-2,reach-10-5*strike,'wwwww/wcccw/wgggw/wgggw/.wgw/..w/..w/..w/.www')
  }else{
    A(-6,-23,'.....ooo/...uooooooo/.uuoouuuuoooo/uooooooouuuuu/oooooooouuuuuu/uuuuuooooouuuu')
    A(-5,-17,'..kkk..kkk/kkwwskkwssk/.kssckkssck/..kkk..kkk')
    A(-5,-11,'jj....jj/.jjjjjj/.jwwwwj/jjwwwwjj/jjwjwwjj/jjjjjjjj')
    arm(wrist,reach,'b')
    A(wrist-3,reach-6,'...jjj/..jjjjj...ff/..ddddd...f/.ssssssf.f/.dsfffffff/dddffffff/ddddfffff/.dddddff')
    A(wrist+5+sin(t*5)-5*strike+3*flinch,reach-11-2*strike,'.s/s/.s')
  }
})

// The tuxedo and tie survive the first two transformations. On the rarest
// form a slow ring of violet eclipse fragments sails behind the silhouette.
F.add('grungus darkgrungus darkestgrungus',31,(p,id,s)=>{
  const {A,B,L,t,feet,swing,wind,strike,recover,hit,hold,whip,flinch,handed}=pose(p,s)
  const eclipse=id==='darkestgrungus',night=id==='darkgrungus'
  const ink=eclipse?'kdzv':night?'zdpv':'CBDE'
  feet(5,3,'d','ddddd/dddddd/kkkkkk')
  if(eclipse){
    for(let j=0;j<16;j++){
      const angle=t*1.8+j*PI/8+handed*(1.3*hold-1.9*recover)
      B((17-7*hold+6*strike)*cos(angle)-1,-20+(13+6*hold-5*flinch)*sin(angle),2,2,j%4===0?'v':'z')
    }
  }
  const farX=Q(10+4*strike-2*swing-5*flinch),farY=Q(-12+2*swing-7*wind+6*recover-4*hit)
  L(5,-14,farX,farY+1,ink[1],5)
  A(farX,farY-4,'..XXX/.ZZXXX/.XXXXXY/XXXYYYY/XXYXXYY/.YYYYY',ink)
  A(-10,-24,'.......XXXXXXXXX/.....XXXXXXXXXXXXX/....XXXXXXXXXXXXXX/...XXXXXXXXXXXXXXXX/..ZZZZZXXXXXXXXXXXXX/.ZZXXXXXXXXXXXXXXXXXX/.ZZXXXXXXXXXXXXXXXXXX/ZZZXXXXXXXXXXXXXXXXXXY/ZZXXXXXXXXXXXXXXXXXXXY/ZZXXXXXXXXXXXXXXXYYYYY/ZXXXXXXXXXXXYYYYYYYYYY/XXYYYYYYYYYYYYYYYYYYY/XXXXXXXXYYYYYYYYYYYYY/XXXXXXXXXYXXXXXXXXXXY/XXXXXXXXXYXXXXXXXXXXY/.YXXXXXXXkkXXXXXXXXY/.YYYXXXXXkkXXXXXXXYY/..YYYYXXkYYkXXXYYYYY/...YYYYXXYYXXXYYYYY/....YYYYYYYYYYYYYY',ink)
  if(!eclipse)A(-10,-13,'ddkkk..wkkw..kkkddd/kddkk..XwwX..kkdddk/kddkk...kk...kkdddk/kddkkk..kk..kkkddkk/kkdkk..XkkX..kkddkk/.kdk....kk....kkdk./.dk............kd',ink)
  const u=Q(3+2*strike-2*hit),v=Q(-27+wind*2-strike+sin(t*3)*.65)
  const hair=eclipse?'kdz':night?'dkz':'mkj'
  A(u-14,v,'......XXZZXXXXX/.XX.XXXZZXXXXXXXXXXX/..XXXXXZXXXXXXXXXXXXX/.XXXXXXXYYXXXXXXXXXXXY/XXXXXYYYXYYXXXXYYXXXXY/XXXXYYYXX.YYYXX..YYYXXY/XXXYYYY....YY.....YYYXY/XXYYXX............YYYXY/XYYYY..............YYXY/XYYY...............YYYY/XYY.................YYX/YYY..................YY/YY...................YY/YYY...................Y/YY/XY/YY/Y',hair)
  A(u-5,v+6,eclipse?'..ww....ww/.wwww..wwww/.wkkw..wkkw/.wwww..wwww/..ww....ww':night?'r..........r/rrr......rrr/.rwrr..rrwr/.rr......rr':'kk........kk/.kkk....kkk/.ggkk..kkgg/ggkgg..ggkgg/.ggg....ggg')
  if(eclipse){
    B(u-4,v+12,10,4,'z')
    B(u-3,v+13,8,2,'k')
    for(let j=0;j<3;j++){
      const mid=u+(j-1)*8
      L(mid-1,v+3,mid-1+2*(j-1),v-5+(j%2)*2,'k',3)
      B(mid-3+2*j,v-3,1,3,'z')
    }
  }else{
    A(u-4,v+11,night?'rkkrrrrkkkr/kkwkkwkkwkk/..w..w..w':'.kkkkkkkk/kkwwkkwwkk/.kwkkkkwk')
    if(night)A(u-12,v-4,'v...................v/pv.................vp/ppp...............ppp/.ppp.............ppp/.zzzz...........zzzz/..dzzz.........zzzd')
  }
  const arm=-10-3*swing+27*strike-6*wind+4*flinch
  const hand=-9+2*swing-4*strike-9*wind-6*hit+handed*(6*recover-7*whip-3*strike)
  L(-7,-14,arm-1,hand,ink[1],5)
  A(-13,-17,'..ZZZ/.ZZZZXX/.ZXXXXXYY/XXXXYYYYY/XXYYYYY/YYY',ink)
  A(arm-3,hand-2,'..ZZZZ/.ZZXXXX/XXXZZXXY/XXXXXXXY/XYXYXXXY/.YYYYYY',ink)
})

F.add('nemo',21,(p,id,s)=>{
  const {A,L,w,swing,strike,t,lift,wind,hold,flinch,hit,recover}=pose(p,s)
  for(const side of [-1,1])for(const depth of [1,0]){
    const fold=max(0,side*(depth?lift:-lift))
    const paw=side*6+depth*3+side*(swing+depth*w)*3+3*strike-2*fold
    const base=-3-w*depth-3*fold-(side>0?4*hold:3*strike)
    L(side*6,-8,paw,base,'u',3);A(paw-1,base,'uuuu/ojjoj/uuuuu')
  }
  const tail=-12-sin(t*8)*2-6*strike+5*hit-3*wind
  L(-8,-8,-13,tail,'u',2)
  A(-16,tail-4,'.jjj/jjojj/uojju/juuju/.uuu')
  A(-11,-13,'...jjjjjjjjjjjjj/..jjojjjjojjojjjj/.oojjjojjojjjojjjj/jjjjojjjjjojjjjjjjj/ujjjojjjojjjjjujjju/ujjjjjjjjjjuujujjju/uujuuujuuuuuujuuuu/.uuuuuuuuuuuuuuuu')
  const u=1+5*strike-3*hold-2*flinch,v=-20+w*swing+3*hold-3*recover
  A(u,v,'....jjjjj/..ojjojjjoj/.jjjjjjjjjjj/ujjjojjjjjjjj/ujjjjjjjjjjjju/ujjjjkkjjjjkkj/ujjjjkkjjjjkkj/ujjjjjjaaakkkk/.ujjjjaaaakkka/..ujjjaakkaak/..ujjjjjarra/....uuuuuu')
  if(wind>.3||strike>.25)A(u+7,v+9,'kkkkkk/kwwkkk/urraau/.uuuu')
  A(u-2-3*strike,v+3-swing*2-4*recover+3*hit,'..uuu/.ujjuu/ujjuuu/juuuuu/uuuumm/.uumm/.uum')
  A(u,v+11,'ttttttttttt/..tggt/..tttt')
})
F.add('nemorex',31,(p,id,s)=>{
  const {A,B,L,swing,w,t,feet,wind,strike,recover,whip,flinch,hit}=pose(p,s)
  const y=-13+3*sin(t*5)-4*strike+4*wind-4*hit
  L(-8,-11,-16,y,'u',4)
  L(-15,y,-20,y-4,'j',2)
  feet(6,3,'u','jjjjj/uuuujj/uuwwww')
  A(-11,-21,'............ooooo/...........ojjojjj/.........ojjjjjjjj/.......jjjjojjjjjj/.....jjjjojjjaaaa/..jjjjojjjjjaaaaa/.jjjjjjjjjjaaaaa/ujjjjjjjjjjaaaaa/ujjjjjjjjjjaaaaa/uujuuuuujjuajaaa/uuuuuuuuuujjjaaa/.uuuuuuuuuuujjj/..uuuuuuuuuuu')
  A(0,-17,'ttttttttt/ttggttttt/.tttt')
  L(5,-14,9,-11,'u',2);A(8,-12,'uuuu/.u.w')
  const x=3+6*strike-3*wind-3*flinch,h=-30+4*strike-5*wind+2*swing
  if(strike+wind+hit>.05)L(3,-17,x+1,h+8,'j',6)
  A(x-5,h,'.....ooojjjooo/...ojjjjjjjjjjoj/.ujjjjjjjjjjjjjjj/ujjuujjkkjjjjjjjjuu/jjuuujjjkkjjjjkkjuujj/ujjjujjjwkJJJkkJJkkkuu/uuuujjjjwwjjjjjjjkkkju/uuujjjjjjjjjaaaaaaaaj/.uujjjjaaaaaaakaakaa/..ujjjjuwwkkwwkkwwkk/...ujjjukwkkkwkkkwkk')
  const jaw=Q(4*wind+3*whip-2*strike+2*recover+3*hit)
  if(jaw>1){
    L(x+2,h+9,x+3,h+9+jaw,'u',4)
    L(x+5,h+9,x+6,h+9+jaw,'k',3)
  }
  A(x+1,h+9+jaw,'ujjjkkwwkkwwkk/ujjjjjaaaaaaaj/..uuuuuuuuuu')
})
})()
