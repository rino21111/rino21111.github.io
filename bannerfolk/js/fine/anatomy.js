// A drawing is a set of moving parts in field pixels, relative to the feet.
// Complete the native brush with scan-converted planes and curved sections.
(function(FO){
'use strict'
if(!FO.fine || !FO.flags.redraw || !FO.flags.craft)return
const F=FO.fine,{min,max,round:q,cos,sin,abs,sqrt}=Math
function brush(p){
  const {box,line}=p
  function put(x,y,key){box(x,y,1,1,key)}
  function oval(x,y,a,b,key){
    a=abs(q(a));b=abs(q(b))
    for(let i=-b;i<=b;i++){
      const n=q(a*sqrt(1-(i/(b+.3))**2))
      box(x-n,y+i,2*n+1,1,key)
    }
  }
  function poly(key,...v){
    let t=Infinity,b=-Infinity
    for(const pt of v){
      pt[0]=q(pt[0]);pt[1]=q(pt[1])
      t=min(t,pt[1]);b=max(b,pt[1])
    }
    const cuts=[]
    for(let y=t;y<b;y++){
      cuts.length=0
      for(let j=v.length-1,i=0;i<v.length;j=i++){
        const a=v[j],c=v[i]
        if((a[1]>y)!==(c[1]>y)){
          const x=q(a[0]+(y-a[1])*(c[0]-a[0])/(c[1]-a[1]))
          let k=cuts.length
          while(k>0&&cuts[k-1]>x){cuts[k]=cuts[k-1];--k}
          cuts[k]=x
        }
      }
      for(let i=1;i<cuts.length;i+=2)box(cuts[i-1],y,cuts[i]-cuts[i-1]+1,1,key)
    }
    for(let j=v.length-1,i=0;i<v.length;j=i++)line(v[j][0],v[j][1],v[i][0],v[i][1],key)
  }
  return {...p,oval,poly,put}
}
function ease(x){x=max(0,min(1,x));return x*x*(3-2*x)}
function phase(s){
  const a=s.swing||0, stride=s.stride||0, walk=s.walk||0, foot=cos(stride)*walk
  const fire=ease((a-.28)/.17)
  return {
    step:sin(stride)*walk, lift:max(0,foot), other:max(0,-foot),
    wind:ease(a/.28)*(1-fire), strike:fire*(1-ease((a-.45)/.45)),
    returning:ease((a-.45)/.23)*(1-ease((a-.68)/.32)),
    hurt:min(1,max(s.hit||0,.74*(s.recoil||0))),
    breath:sin((s.time||0)*3.9+(s.variant||0)*1.7),
    brace:s.brace||0,cast:s.casting?1:0,drive:s.drive||0
  }
}
// A spine with a radius at each joint. The sweep also lets a material
// follow the curve from the shoulder into a moving wrist or jaw.
function ridge(knots,loop=false){
  const points=[],end=knots.length-1
  for(let j=0;j<(loop?knots.length:end);j++){
    const A=knots[j-1]||knots[loop?end:0],B=knots[j],C=knots[j+1]||knots[0]
    const D=knots[j+2]||knots[loop?j+1-end:end]
    const n=q((loop?.33:.95)*Math.hypot(B[0]-C[0],B[1]-C[1]))+1
    for(let i=0;i<n;i++){
      const t=i/n
      const q=B.map((b,k)=>b+.5*t*((C[k]-A[k])+t*((2*A[k]-5*b+4*C[k]-D[k])+t*(-A[k]+3*b-3*C[k]+D[k]))))
      points.push(q)
    }
  }
  if(!loop)points.push(knots[end])
  return points
}
// Merge the overlapping cross sections before touching the field grid.
// A row that doubles back (the tail) may have more than one run of ink.
const sections=[],start=new Int16Array(192),end=new Int16Array(192)
function sweep(p,a,planes){
  for(const [c,dx,dy,thick] of planes){
    let low=end.length,high=0
    end.fill(-32768)
    for(const point of a){
      const r=max(0,q(point[2])-thick),x=q(point[0])+dx,y=q(point[1])+dy+160
      // Identical radius rounding to the other native ovals.
      const disc=sections[r]||(sections[r]=Array.from({length:r*2+1},(_,j)=>
        q(r*Math.sqrt(1-((j-r)/(r+.3))**2))))
      low=min(low,y-r);high=max(high,y+r)
      for(let i=0;i<disc.length;i++){
        const row=y-r+i,l=x-disc[i],h=x+disc[i]
        if(end[row]===-32768){start[row]=l;end[row]=h}
        else if(l>end[row]+1||h<start[row]-1){
          p.box(start[row],row-160,end[row]-start[row]+1,1,c)
          start[row]=l;end[row]=h
        }else{
          start[row]=min(start[row],l);end[row]=max(end[row],h)
        }
      }
    }
    for(let row=low;row<=high;row++){
      if(end[row]!==-32768)p.box(start[row],row-160,end[row]-start[row]+1,1,c)
    }
  }
}
F.ridge=ridge
F.sweep=sweep
const brushes=new WeakMap()
function install(id,paint,pass){
  const def=FO.units[id],art=F.registry.get(id)
  if(!def)return // optional tree disabled
  if(!art||art[pass])throw Error('Invalid redraw: '+id)
  art.native=art[pass]=true
  art.custom=false
  // motion.js divides the fighter's field height by master + 2.
  art.master=def.r*2.3-2
  art.draw=(p,key,s)=>{
    let tool=brushes.get(p)
    if(!tool){tool=brush(p);brushes.set(p,tool)}
    return paint(tool,s,phase(s),key)
  }
}
F.redraw=(id,paint)=>install(id,paint,'native')
F.finish=(id,paint)=>{
  if(FO.flags.finish&&FO.flags.painted)install(id,paint,'finished')
}
})(window.FO)
