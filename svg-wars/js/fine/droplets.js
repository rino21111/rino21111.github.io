// Liquid bodies. The footprint spreads before the crest moves, and the eyes
// follow the pressure wave. Splits have their own expressions and air time.
;(function(F){
'use strict'
if(!F?.redraw)return
const {sin,cos,abs,min,max,round:q}=Math
const painted=window.FO.flags.painted
const reaction=s=>(s.backhit?-1:1)*((s.hit||0)-.62*(s.recoil||0))
function gleam(p,x,y){
  p.stamp(x,y,'...ww/.www/www/ww')
}
function eye(p,x,y,width,height,blink,glint='w'){
  if(blink){p.line(x-width,y+1,x+width,y,'k',2);return}
  p.oval(x,y,width,height,'k')
  p.stamp(x-width+1,y-height+1,'.XX/XXX/XX'.replaceAll('X',glint))
  p.put(x+1,y+height-1,'s')
}
function bubble(p,x,y,r,edge,inside){
  p.oval(x,y,r,r,edge);p.oval(x,y-1,r-1,r-1,inside)
  if(painted&&r>3){
    p.line(x-2,y-r+1,x-4,y-1,inside==='f'?'s':'w')
    p.line(x+1,y+r-2,x+3,y+r-3,edge)
    p.put(x+2,y-2,'w')
  }
  p.stamp(x-1,y-r,'.w/ww')
}
F.redraw('slime_s',(p,s,m)=>{
  const {wind:w,strike:a,hurt:h,step,returning:r}=m
  const x=q(7*a-4*w+3*step-4*(painted?reaction(s):h)),y=q(-8-7*max(step,0)+2*(w+h)-r)
  const lip=q(3*a+2*w+4*h-2*step),tip=q(3*step-2*w-3*h+3*r-2*a)
  const trail=q(2*step-3*a-2*r+2*w)
  if(painted){
    const floor=-q(7*max(step,0))
    p.oval(trail,floor-3,8+lip,2,'B')
    p.oval(trail+1,floor-4,7+lip,2,'C')
  }else p.oval(trail,y+1,9+lip,5-2*w-h,'B')
  p.oval(x-2*a,y,9+lip,5-w-h,'D')
  p.oval(x-1,y-3,7,5+tip*.35,'l')
  p.stamp(x-5+trail,y-9-tip,'...E/...EE/..EEEl/.wEEl/llElll')
  p.stamp(x-7,y-5,'..ww/.ww')
  p.stamp(x-2,y-3,h>.5?'kk...kk/..kkk':'kk....kk/kk....kk/...kk')
  if(a>.25)p.stamp(x+4,y,'kkkk/kwwk/.kk')
  if(painted){
    p.stamp(x-6,y+1,'.El/lD')
    p.stamp(x-6,y+3,'DDDDD/..CCC')
    if(h>.48||w>.6)p.stamp(trail-9,y-9,'EE/wD')
  }else p.stamp(x-6,y+4,'DDDDD/..CCCCC')
})
F.redraw('slime_m',(p,s,m)=>{
  const {step,wind:w,strike:a,hurt:h,returning:r}=m
  const x=q(3*step+7*a-6*w-5*(painted?reaction(s):h)),y=min(painted?-10:0,q(-13-4*step+4*w+3*h-3*r))
  const floor=-q(6*max(step,0))
  p.oval(0,floor-5,16+3*w,painted?4:3,'B')
  p.oval(x/2,floor-9,15+3*a,6,'C')
  p.oval(x,y-2,14,10,'D')
  p.oval(x-2,y-4,11,9,'l')
  p.oval(x-6+q(2*sin(s.time*6)),y-12,6,5,'l')
  if(painted){
    p.stamp(x-12,y-10,'...EE/..EE/.E/.E')
    p.stamp(x-11,y-3,'..D/.DEl/DEl')
    p.stamp(x+7,y+3,'..DDC/.DCC/CC')
  }
  gleam(p,x-10,y-15)
  p.stamp(x-4,y-5,h>.4?'...k....k/..k......k/..kk....kk':'..kk....kk/.kkk....kkk/.wkk....kwk/..kk....kk')
  p.stamp(x+1,y,a>.35?'kkkkkk/kwwwwk/.krrk/..kk':'k...k/.kkk')
  if(w>.35||h>.5)bubble(p,x-15,y-14,2,'C','l')
  p.stamp(x-9,y+4,painted?'DDEDD/.CD':'llEEl/.lll')
})

// A fluid cross section specified in rows from the crown to the ground.
// Each row is [height, left extent, right extent]. Pressure and drag act
// separately on each side of the body, with no image transform.
function pool(p,shape,dyes,dx,dy,drive,drag,sag,t,s){
  const rise=painted?reaction(s):0
  const wet=dyes==='Aetc'?'c':dyes==='dzpv'?'v':dyes==='TCDl'?'E':dyes==='k2df'?'8':'J'
  const {box:B}=p
  for(let k=1;k<shape.length;k++){
    const [h,l,r]=shape[k-1],[next,nl,nr]=shape[k]
    const y0=q(-h+dy*h/shape[0][0]),y1=(painted&&k===shape.length-1)?0:q(-next+dy*next/shape[0][0])
    for(let y=y0;y<y1;y++){
      const u=(y-y0)/(y1-y0),f=min(1,-y/shape[0][0])
      const lean=q(f*dx+sag*sin(8*f-t)-rise*4*f*(1-f)+
        (painted?1.4*sin(t-5*f)*(1-f)+drive*.26*sin(f*4):0))
      const x0=q(l+(nl-l)*u+lean-drag*(1-f))
      const x1=q(r+(nr-r)*u+lean+drive*sin(f*3))
      const span=max(1,x1-x0)
      if(painted){
        // A curved, translucent lower rim catches a reflected strip of
        // terrain. The crest and its much shorter reflection travel at
        // different speeds, like the two sides of a rolling drop.
        B(x0,y,span,1,dyes[0])
        if(span<4||y===-1)continue
        const left=x0+1
        B(left,y,span-2,1,dyes[1])
        if(y===-2||span<7)continue
        const shine=q(span*(.66+.19*f+.06*sin(t+6*f)))
        const slope=q(span*(.05+.2*f*f))
        B(left,y,shine,1,dyes[2])
        if(y<-8){
          B(x0,y,slope+1,1,dyes[3])
          if(f>.46&&f<.84)B(left,y,max(1,q(slope*.5)),1,wet)
          if(f>.68&&f<.81)B(x1-4,y,2,1,dyes[2])
          if(f>.31&&f<.46)B(x1-4,y,2,1,dyes[3])
        }else if(y===-4||y===-5){
          const lit=q(span*.25)
          B(left+q(span*.11),y,lit,1,dyes[3])
          B(x1-7,y,3,1,dyes[2])
        }
        continue
      }
      B(x0,y,span,1,dyes[0])
      if(span<4||y>=-3)continue
      B(x0+1,y,span-3,1,dyes[1])
      if(y>-6||span<8)continue
      const lit=q(span*(.67+.19*f))
      B(x0+1,y,lit,1,dyes[2])
      if(y< -10)B(x0+1,y,1+q(span*f*f*.3),1,dyes[3])
      if(y===-7)B(x0+4,y,lit-4,1,dyes[3])
    }
  }
}
const ooze=[[40,-7,2],[38,-13,7],[33,-16,12],[23,-16,16],[11,-23,19],[6,-26,23],[2,-22,20],[1,-14,13]]
F.redraw('slime_ooze',(p,s,m)=>{
  const {wind:w,strike:a,hurt:h,returning:r,step}=m,t=s.time*4
  const x=q(12*a-6*w+3*step-8*(painted?reaction(s):h)),y=q(5*a+10*w+9*h-3*r-3*step+m.breath)
  const tipX=q(-25-6*w+4*step-5*a),tipY=q(-33+6*sin(t)-5*r+9*h+3*w)
  if(painted){
    const u=q((tipX-14)*.5-4*a+3*r),v=q((tipY-14)*.5+3*w)
    const arm=F.ridge([[-12,-13,6],[u,v,4],[tipX,tipY,3]])
    F.sweep(p,arm,[['A',0,0,0],['e',-1,-1,1],['t',-2,-2,2]])
  }else p.line(-14,-14,tipX-3,tipY,'e',6)
  if(!painted)p.line(-14,-15,tipX-2,tipY,'t',3)
  bubble(p,tipX,tipY,6,'e','t')
  pool(p,ooze,'Aetc',x,y,8*a,6*w+5*h,step+2*h,t,s)
  const cx=q(x*.62)+4,cy=min(painted?-13:0,q(-21+y*.58))
  gleam(p,x-10,y-37)
  const look=painted?q(-4*(a+w)-r):0
  eye(p,cx-7,cy-3+look,3,5,h>.6)
  eye(p,cx+6,cy-3+look,3,5,h>.6)
  const gape=painted?min(-cy-9,q(2+4*w+4*a)):2+5*w+4*a
  p.oval(cx+1,cy+6,8+3*a,gape,'k')
  p.stamp(cx-5,painted?cy+6-gape:cy+4-q(4*w+3*a),'www.......ww/ww.........w')
  p.stamp(cx-2,painted?cy+4+gape:cy+6+q(3*a+3*w),'nnrrrn/.nnn')
})
const engulf=[[53,-8,3],[51,-14,9],[45,-23,15],[37,-26,21],[22,-27,25],[11,-31,31],[6,-34,34],[2,-29,25],[1,-20,21]]
F.redraw('slime_engulf',(p,s,m)=>{
  const {wind:w,strike:a,hurt:h,returning:r,step}=m,t=s.time*5
  const dx=q(-10*w+17*a-6*(painted?reaction(s):h)+4*step),dy=q(14*w+4*a+11*h-5*r-4*step)
  for(const side of [-1,1]){
    const tx=q(side*(35-7*r)+dx+side*4*w+8*a+(painted?side*5*a-2*reaction(s):0)),ty=q(-29-10*w+6*sin(t+side)+7*h-8*r)
    if(painted){
      const joint=q(side*(25+3*w)+dx*.58),level=q(-19-3*w+side*step+4*r)
      const arm=F.ridge([[side*20,-17,7],[joint,level,5],[tx,ty,4]])
      F.sweep(p,arm,[['d',0,0,0],['z',-1,-1,1],['p',-2,-2,2]])
    }else{
      p.line(side*20,-18,tx-3,ty-2,'z',8)
      p.line(side*20,-19,tx-2,ty-3,'p',5)
    }
    bubble(p,tx,ty,7,'p','v')
  }
  pool(p,engulf,'dzpv',dx,dy,9*a,6*w,3*h+2*step,t,s)
  gleam(p,dx-13,dy-48)
  const x=q(dx*.65)+6,y=min(painted?-14:0,q(-22+.56*dy))
  eye(p,x-13,y-12-q(5*a+3*r),4,5,h>.5);eye(p,x+10,y-12-q(5*a+3*r),4,5,h>.5)
  const rx=14+q(4*a+2*w),ry=min(painted?-y-6:99,7+q(5*a+3*r-3*w))
  p.oval(x,y+3,rx+2,ry+1,'v');p.oval(x,y+3,rx,ry,'k')
  p.oval(x+1,y+ry,6,2,'n')
  for(let i=-1;i<=1;i++)p.stamp(x-2+i*8,y+3-ry+abs(i),'wwww/wwww/.ww')
  p.stamp(x-9,y+ry-1,'.w...............w/ww..............ww')
})
const acid=[[37,-4,3],[35,-9,9],[29,-13,15],[22,-14,17],[16,-17,18],[8,-23,23],[4,-22,22],[1,-13,12]]
F.redraw('slime_acid',(p,s,m)=>{
  const {wind:w,strike:a,returning:r,hurt:h,step}=m,t=s.time*5
  const dx=q(-7*w+12*a-8*(painted?reaction(s):h)+3*step),dy=q(6*w+3*a-6*r+8*h-3*step+m.breath)
  pool(p,acid,'TCDl',dx,dy,6*a,4*abs(step)+3*w,2*h+2*step,t,s)
  for(let i=0;i<3;i++){
    const x=dx+(i-1)*11+(painted?q(sin(t+2*i)-4*a-r*i):0),y=-34+dy+q(3*sin(t+i*2)-3*r)-5*(i%2)
    bubble(p,x,y,i===1?7:5,'D','E')
    if(a>.33||w>.2)bubble(p,x+5,y-8-q(5*a),2,'C','l')
  }
  const x=3+q(dx*.6),y=-21+q(.55*dy)
  p.stamp(x-11,y-6,'kk.................kk/kkkk.............kkkk/.kkkkkk.......kkkkkk/.kkwkkk.......kkwkkk/..kkkkk.......kkkkk/...kkk.........kkk')
  p.stamp(x-7,y+3,h>.4?'..kkkkkkkkkk/kk..........kk':'kkkkkkkkkkkkkk/.wwkkkkkkkkww/..w.ww..ww.w/.....w..w')
  gleam(p,x-15,y-9)
})
const tar=[[34,-1,5],[30,-6,10],[19,-11,15],[13,-17,17],[10,-20,21],[6,-29,27],[2,-30,24],[1,-23,16]]
const pitch=[[36,-8,1],[32,-13,8],[22,-13,15],[14,-16,17],[8,-25,23],[4,-28,25],[1,-17,20]]
function seep(p,s,m,id){
  const fire=id==='slime_pitch',{wind:w,strike:a,hurt:h,step,returning:r}=m,t=s.time*6
  const dx=q(12*a-4*w-7*(painted?reaction(s):h)+4*step),dy=q(7*w+6*a+10*h-5*r-2*step+m.breath)
  for(let i=0;i<3;i++){
    const u=q(-17-i*6-3*step-2*a),v=-5+q(sin(i+t))
    p.oval(u,v,6,3,fire?'G':'d');p.line(u-3,v-1,u,v-1,fire?'I':'f')
  }
  pool(p,fire?pitch:tar,fire?'2GHI':'k2df',dx,dy,8*a,5*w+5*step,1+2*h,t,s)
  if(fire){
    for(let i=0;i<4;i++){
      const x=dx+8*i-14,base=dy-22-(i%2)*6,y=painted?min(-21+q(dy*.48),base-q(3+1.6*sin(t+i))):base,bend=q(2*sin(t*2+i)-5*a-3*s.walk),tip=y-15-q(3*cos(t+i)+4*w)
      p.poly('I',[x-6,y],[x-3,y-7],[x+bend,tip],[x+5,y-6],[x+4,y])
      p.poly('J',[x-4,y],[x-2,y-5],[x+bend,tip+4],[x+3,y])
      if(painted){
        p.line(x-1,y-4,x+bend*.64,tip+6,'o',2)
        p.poly('o',[x-3,y-2],[x-2,y-8],[x+bend-1,tip+6],[x+2,y-7],[x+2,y])
        if(sin(2*t+i)>.48)p.stamp(x+bend-1,tip-3,'o/.J')
      }
      p.stamp(x-2,y-6,'..g/.gg/.ggg/ggyyg/gywyg/.gyg')
    }
  }else{
    bubble(p,dx+1,dy-34,7,'d','f')
    p.stamp(dx-3,dy-39,'..swws/.sww/sws/s')
    p.stamp(dx-11,painted?min(-7,dy-20):dy-20,'...fs/..fs/.ff/ff')
  }
  const x=4+q(dx*.55),y=min(painted?-10:0,-17+q(.5*dy))
  p.stamp(x-9,y-4,fire?'JJ.............JJ/.ggo.........ogg/.gyyg.......gyyg/..gwwg.....gwwg/....gg.....gg':'ss...............ss/.fff...........fff/..yygg.......ggyy/..ywwg.......gwwy/...gg.........gg')
  p.stamp(x-4,y+4,a>.5?'kkkkkkkk/kyggggyk/.knnnnk':'..kkkkkk/kk')
}
F.redraw('slime_tar',seep)
F.redraw('slime_pitch',seep)
})(window.FO.fine)
