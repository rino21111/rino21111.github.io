(function(FO){
'use strict';
if(!FO.flags.fine)return;
// Light the finished pose on its native grid, keeping the artist's negative space.
// Each drawing uses a subset of this palette. All coordinates are local to the feet.
const inks={
  n:'#8c2840',f:'#536284',e:'#10575f',y:'#ffe598',u:'#ac4626',i:'#5489ea',z:'#492864',
  k:'#171528',d:'#313052',b:'#316ac4',c:'#64dbed',t:'#168b8a',w:'#fff5d5',s:'#98afc8',
  g:'#ffcb4e',o:'#ed6d2d',r:'#d63742',h:'#f4b580',a:'#eac282',j:'#ac7842',m:'#844137',l:'#adcf46',p:'#844eb7',v:'#c4a1ff',
  // The troll has room for a longer ramp, from deep blue-green to sunlit skin.
  A:'#18344a',B:'#22605e',C:'#409362',D:'#8abb4d',E:'#c5da68',F:'#f3eb96',
  G:'#402135',H:'#792b38',I:'#b54032',J:'#ea6936',
  // Friends. Warm skin, hair and apricot curls, then the Grungus transformations.
  K:'#28242b',L:'#fff0d4',M:'#563521',N:'#895434',O:'#b9693c',P:'#d68950',
  R:'#efb474',S:'#ffe0ab',T:'#205645',U:'#438865',V:'#ff939c',W:'#fdfbfa',
  q:'#ffd1aa',x:'#e69871',0:'#96ab79',1:'#637958',2:'#362844',3:'#e48aa4',
  4:'#ac815b',5:'#090912',6:'#ff3b6b',7:'#cc8078',8:'#8094b2'
};
// Leave space above and ahead of the feet for the nine-headed hydra.
const {round,abs,max,min}=Math, W=256,H=176,X=110,Y=148;
const grid=new Uint8Array(W*H), colors=new Uint32Array(128);
const lit=new Uint32Array(128),shade=new Uint32Array(128),tone=new Uint8Array(128);
const painted=FO.flags.painted&&FO.flags.craft&&FO.flags.redraw;
const sun=new Uint32Array(128),bounce=new Uint32Array(128),cool=new Uint32Array(128);
const im=new ImageData(W,H),pixels=new Uint32Array(im.data.buffer);
for(const [key,hex] of Object.entries(inks)){
  const a=parseInt(hex.slice(1),16);
  const i=key.charCodeAt(0),r=a>>16,g=(a>>8)&255,b=a&255;
  const rgb=(r,g,b)=>0xff000000|(round(b)<<16)|(round(g)<<8)|round(r);
  colors[i]=rgb(r,g,b);
  tone[i]=(3*r+6*g+b)/10;
  lit[i]=rgb(r+(255-r)*.21,g+(244-g)*.16,b+(211-b)*.10);
  shade[i]=rgb(r*.82+4,g*.83+4,b*.88+7);
  // Cool reflected sky under a warm key. Metal catches a tighter, brighter glint.
  const metal='fs8'.includes(key);
  sun[i]=metal?rgb(r*.64+91,g*.67+82,b*.72+65):rgb(r*.76+61,g*.81+45,b*.89+21);
  bounce[i]=rgb(r*.89+28,g*.91+21,b*.95+9);
  cool[i]=rgb(r*.73+8,g*.76+6,b*.83+17)
}
// Only model contiguous planes. Never outline a silhouette, change an
// isolated pixel or shade across a seam between different materials.
function paint(i,k){
  const v=tone[k];
  if(v<50||v>228)return colors[k];
  const up=grid[i-W],down=grid[i+W],left=grid[i-1],right=grid[i+1];
  if(left===k&&right===k){
    if(down===k&&tone[up]+22<v)return sun[k];
    if(up===k&&tone[down]+22<v)return cool[k];
    if(up===k&&down===k){
      if(tone[grid[i-2*W]]+22<v&&grid[i-W-1]===k)return bounce[k];
      if(tone[grid[i+2*W]]+22<v&&grid[i+W+1]===k)return shade[k]
    }
  }else if(up===k&&down===k){
    if(right===k&&grid[i+2]===k&&tone[left]+30<v)return bounce[k];
    if(left===k&&grid[i-2]===k&&tone[right]+30<v)return shade[k]
  }
  return colors[k]
}
// Light the edges of continuous patches of colour. Require a strip of
// adjoining pixels so one-pixel lines, eyes and trim retain their own ink.
function plane(i,k){
  if(tone[k]<55||tone[k]>228)return colors[k];
  const u=grid[i-W],d=grid[i+W],a=grid[i-1],b=grid[i+1];
  if(a===k&&b===k){
    if(d===k&&tone[u]<tone[k]-22)return lit[k];
    if(u===k&&tone[d]<tone[k]-22)return shade[k]
  }else if(u===k&&d===k){
    if(b===k&&grid[i+2]===k&&tone[a]<tone[k]-30)return lit[k];
    if(a===k&&grid[i-2]===k&&tone[b]<tone[k]-30)return shade[k]
  }
  return colors[k]
}
const stamps=new Map();
let l,r,t,b;
function bounds(x,y,w,h){
  l=min(l,x);r=max(r,x+w);t=min(t,y);b=max(b,y+h)
}
function box(x,y,w,h,key){
  x=X+round(x);y=Y+round(y);w=round(w);h=round(h);
  if(w<=0||h<=0)return;
  bounds(x,y,w,h);
  const col=key.charCodeAt(0);
  for(let j=y*W+x;j<(y+h)*W+x;j+=W)grid.fill(col,j,j+w);
}
function line(x,y,u,v,key,width=1){
  const n=max(1,round(max(abs(u-x),abs(v-y))));
  for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,width,width,key)
}
function stamp(x,y,art){
  x=X+round(x);y=Y+round(y);
  let item=stamps.get(art);
  if(!item){
    const rows=art.split('/'),dots=[];
    rows.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(inks[s[i]])dots.push(j*W+i,s.charCodeAt(i))});
    item={dots,w:max(...rows.map(row=>row.length)),h:rows.length};
    stamps.set(art,item);
  }
  bounds(x,y,item.w,item.h);
  const base=y*W+x;
  for(let i=0;i<item.dots.length;i+=2)grid[base+item.dots[i]]=item.dots[i+1];
}
const p={stamp,line,box};
// Every drawing faces right and has a baseline at (0,0). Store the trimmed
// rectangle and its bearing so changing poses never recentres the character.
const registry=new Map(), frames=new Map();
function register(ids,master,draw,custom=false){
  for(const id of Array.isArray(ids)?ids:ids.trim().split(/\s+/)){
    if(registry.has(id))throw Error('Duplicate Fine art: '+id);
    registry.set(id,{master,draw,custom})
  }
}
function raster(out,art,id,s,grade){
  out.shield=out.seat=null;
  if(out.soles)out.soles.length=0;
  if(art.custom){
    out.left=-92;out.top=-110;out.w=176;out.h=134;
    if(out.cv.width!==out.w||out.cv.height!==out.h){out.cv.width=out.w;out.cv.height=out.h}
    out.ctx.clearRect(0,0,out.w,out.h);
    out.point=art.draw(out.ctx,92,110,art.master+2,s);
    if(out.point)out.point={x:out.point.x-92,y:out.point.y-110};
    if(grade)washCanvas(out,grade);
    return
  }
  // Previous bounds include a one-pixel gutter. Large head fans
  // shouldn't make every tiny fighter clear a full atlas.
  if(r)for(let y=t;y<b;y++)grid.fill(0,y*W+l,y*W+r);
  l=W;r=0;t=H;b=0;
  out.point=art.draw(p,id,s);
  // A shield can travel independently of the torso. Keep its bearing
  // in native pixels alongside (but separate from) the casting hand.
  if(out.point?.shield){out.shield=out.point.shield;out.point=null}
  if(out.point?.seat){out.seat=out.point.seat;out.point=null}
  if(!r||l<2||r>=W-1||t<2||b>=H-1)throw Error('Invalid Fine pose: '+id+' '+[l,t,r,b]);
  --l;--t;++r;++b;
  const ink=colors[107],relief=FO.flags.craft&&id!=='ogre';
  if(painted){
    for(let j=t;j<b;++j)
      for(let i=j*W+l;i<j*W+r;++i)pixels[i]=grid[i]?paint(i,grid[i]):0
    // Cache only the runs of pixels at ground level. A planted paw casts
    // a contact shadow. A lifted foot and the gap between boots do not.
    if(b>=Y&&t<Y&&!s.def.flying){
      const soles=out.soles||(out.soles=[]);
      let from=-1;
      for(let x=l;x<r;x++){
        const i=(Y-1)*W+x;
        if(grid[i]||grid[i-W]){
          if(from<0)from=x
        }else if(from>=0){
          if(x-from>1)soles.push(from-X,x-from);
          from=-1
        }
      }
    }
  }else for(let j=t;j<b;++j){
    for(let i=j*W+l;i<j*W+r;++i)
      pixels[i]=grid[i]?(relief?plane(i,grid[i]):colors[grid[i]]):grid[i-1]||grid[i+1]||grid[i-W]||grid[i+W]?ink:0
  }
  // Without the legacy border, the authored sole itself touches the ground.
  out.left=l-X;out.top=t-Y-(painted?0:1);out.w=r-l;out.h=b-t;
  // Round allocations to keep common poses on the same size surfaces.
  const w=(out.w+15)&~15,h=(out.h+15)&~15;
  if(out.cv.width!==w||out.cv.height!==h){out.cv.width=w;out.cv.height=h}
  if(grade)wash(grade,out.master);
  out.ctx.putImageData(im,-l,-t,l,t,out.w,out.h)
}
// Bake local light into the opaque native pixels before uploading the
// pose. A small set of shared ramps avoids a mask canvas per fighter.
// Positive grades are reflected team colours. Negative grades add light
// to the two participants when a blow connects.
const ramps=new Map();
function ramp(grade){
  const n=abs(grade)-1,team=FO.teams[n>>2],light=grade<0;
  const k=((n&3)+1)*(light&&!team ? .05 : .088);
  const rgb=parseInt((team?.color||(light?'#ffda88':'#141932')).slice(1),16);
  const low=light?rgb:parseInt((team?.dark||'#141932').slice(1),16);
  const rows=[];
  for(let i=0;i<=24;i++){
    const y=i/24,upper=min(1,max(0,(.67-y)*3)),foot=max(0,3*y-2);
    const alpha=light?k:k*min(1,.33+1.6*y);
    const mix=b=>alpha*((rgb>>b&255)*upper+(low>>b&255)*(1-upper-foot)+(0x13132e>>b&255)*foot);
    rows.push([light?1:1-alpha,mix(16),mix(8),mix(0)])
  }
  ramps.set(grade,rows);return rows
}
function wash(grade,master){
  const rows=ramps.get(grade)||ramp(grade),bytes=im.data;
  for(let y=t;y<b;y++){
    const row=rows[min(24,max(0,round(24*(1+(y-Y)/master))))],k=row[0];
    for(let i=4*(y*W+l),end=4*(y*W+r);i<end;i+=4){
      if(!bytes[i+3])continue;
      bytes[i]=k*bytes[i]+row[1];bytes[i+1]=k*bytes[i+1]+row[2];bytes[i+2]=k*bytes[i+2]+row[3]
    }
  }
}
// The larger canvas rigs paint directly, without passing through grid.
// Keep the tint inside their alpha mask, including gaps in the wings.
function washCanvas(p,grade){
  const ctx=p.ctx,n=abs(grade)-1,team=FO.teams[n>>2];
  ctx.save();ctx.globalCompositeOperation='source-atop';
  ctx.globalAlpha=((n&3)+1)*(grade<0 ? .066 : .088);
  if(grade>0&&team){
    const tint=ctx.createLinearGradient(0,-p.top-p.master,0,-p.top);
    tint.addColorStop(0,team.color+'55');tint.addColorStop(.34,team.color+'dd');
    tint.addColorStop(.67,team.dark);tint.addColorStop(1,'#13132e');
    ctx.fillStyle=tint
  }else ctx.fillStyle=team?.color||(grade<0?'#ffda88':'#141932');
  ctx.fillRect(0,0,p.w,p.h);ctx.restore()
}
// Cel 6 is the hit or release. Keep a separate final anticipation pose
// even when a cooldown stalls with the target just outside reach.
const strokes=[0,.125,.25,.3,.375,.4,.45,.525,.65,.75,.85,.925];
function strokeFrame(s){
  const a=s.swing||0;
  if(a<.06||a>=.98)return 0;
  if(a<.45)return a<.19?1:a<.275?2:a<.34?3:a<.39?4:5;
  return a<.495?6:a<.59?7:a<.70?8:a<.8?9:a<.89?10:11;
}
// Sample only the painter. Movement, attack events, projectiles and sound
// continue on the simulation clock. Freeze the same inputs for previews,
// the travelling company, paused battles and a fighter's last pose.
function cel(s){
  const gait=4*(round(s.stride*4/Math.PI)&7);
  const tick=Math.floor(s.time*12);
  return {...s, gait, stride:gait*Math.PI/16, swing:strokes[strokeFrame(s)],
    tick:tick*2, time:tick/12};
}
// Reuse a bounded pool of native canvases. A unit never owns a canvas, so
// transformations and mass spawns cannot leave per-fighter textures behind.
function frame(def,s){
  const art=registry.get(def.id);if(!art)return null;
  const grade=FO.fine.melee?.grade(s)||0;
  if(FO.flags.frames&&s.tick!==-1)s=cel(s);
  // A rider can share a tick and gait with a knight still on foot.
  const seated=art.finished&&FO.flags.coherence&&s.unit?.riding&&!s.unit.thrown;
  const key=[def.id,s.tick,s.gait,s.walk,s.swing,s.hit,s.breath,s.aimY,s.scared,
    s.unit?.ts.heads,!!s.unit?.ts.wind,s.variant,s.brace,s.drive,s.alt,s.backhit,s.recoil,s.beastCue,s.casting,grade,!!seated,
    def.bannerId ? s.unit?.team : '',def.bannerId ? FO.bannerArt?.lift(s.unit) : '',
    def.bannerId==='storm'?round((s.unit?.banner?.charge||0)*20):''].join('/');
  let out=frames.get(key);
  if(out)return out;
  if(frames.size>=1200){
    const first=frames.keys().next().value;
    out=frames.get(first);frames.delete(first)
  }else{
    const canvas=document.createElement('canvas');
    out={cv:canvas,ctx:canvas.getContext('2d')}
  }
  out.master=art.master+2;
  raster(out,art,def.id,s,grade);
  frames.set(key,out);
  return out
}
function still(def){
  return frame(def,{def,unit:null,team:0,tick:-1,time:0,stride:0,gait:0,walk:0,swing:0,hit:0,breath:0,variant:0,face:1,aimY:0})
}
function opaque(pose){
  // Size from the opaque bounds, including tails and ears, on the first render.
  const g=pose.ctx,rgba=g.getImageData(0,0,pose.w,pose.h).data;
  let x0=pose.w,x1=0,y0=pose.h,y1=0;
  for(let y=0;y<pose.h;y++)for(let x=0;x<pose.w;x++)if(rgba[(y*pose.w+x)*4+3]){
    x0=min(x,x0);x1=max(x+1,x1);y0=min(y,y0);y1=max(y+1,y1)
  }
  return {x0,y0,x1,y1}
}
// Sample the widest parts of both swings once per hovered definition.
// Bounds are foot-relative, so the portrait neither swims nor shrinks
// when a wing unfolds, the forward hand extends, or a spear tips down.
const demos=new WeakMap();
function previewBounds(def){
  if(demos.has(def))return demos.get(def);
  const {lead,recover}=FO.fine.rhythm(def),span=lead+recover+1.22;
  const custom=registry.get(def.id).custom;
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  function include(p){
    const a=custom?opaque(p):{x0:0,y0:0,x1:p.w,y1:p.h};
    l=min(l,p.left+a.x0);r=max(r,p.left+a.x1);
    t=min(t,p.top+a.y0);b=max(b,p.top+a.y1)
  }
  for(const time of [0,.17,.35,.53,.69])include(FO.fine.previewPose(def,time));
  for(const leadIn of [.76,.76+span]){
    for(const k of [.4,.70,.91,.96,.985,1])include(FO.fine.previewPose(def,leadIn+lead*k));
    for(const k of [.05,.14,.28,.43,.61,.81])include(FO.fine.previewPose(def,leadIn+lead+k*recover))
  }
  const scale=min(130/(r-l),78/(b-t));
  const bounds={x:(l+r)/2,y:(t+b)/2,scale};
  demos.set(def,bounds);return bounds
}
function portrait(def,team,res){
  const key='fine'+(res?'@'+res:'');
  if(def._sprites[key])return def._sprites[key];
  const pose=still(def);
  const {x0,y0,x1,y1}=opaque(pose);
  const size=res?Math.ceil(2.8*def.r*res)+4:96;
  const cv=document.createElement('canvas');cv.width=cv.height=size;cv.s=res||1;
  const c=cv.getContext('2d'),w=x1-x0,h=y1-y0,z=(size-4)/max(w,h);
  c.imageSmoothingEnabled=false;
  c.drawImage(pose.cv,x0,y0,w,h,round((size-w*z)/2),round((size-h*z)/2),round(w*z),round(h*z));
  return def._sprites[key]=cv
}
FO.fine={add:register,registry,frame,still,strokeFrame,portrait,previewBounds,inks,has:d=>registry.has(d.id)};
})(window.FO);
