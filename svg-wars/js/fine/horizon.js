// A single world-space layer over both the field and its painted outskirts.
// Its clear centre preserves the tile and sprite palettes. At the far edges
// the last ridge dies into the same ink that covers the rest of the viewport.
(function(FO){
'use strict';
if(!FO.fine||!FO.flags.horizon)return;
const {max,min,abs,floor,round,sqrt}=Math;
const ink=[14,20,33];
const tones={
  forest:[40,65,61],pine:[37,58,77],ash:[72,42,49],burn:[70,44,48],
  snow:[70,88,112],sand:[92,63,58],fen:[28,61,65],fall:[85,51,53]
};
function climate(){
  const g=FO.world.ground;
  const id=g?.atlas||g?.main;
  if(['wormsign','river','desert','steppe'].includes(id))return 'sand';
  if(['dragon','refinery','volcanic','kilns','blight'].includes(id))return 'burn';
  if(['tundra','ice','taiga'].includes(id))return 'snow';
  if(['swamp','marsh','fen','tide'].includes(id))return 'fen';
  if(['friday','maths','crowns','ambush','moor'].includes(id))return 'pine';
  if(id==='autumn')return 'fall';
  return ['fall','fen','snow','forest','pine','ash'][g?.scene]||'forest';
}
// Smooth variations at three scales break up the light around the tree line.
// No random draws from the battle or weather streams.
let seed=2047;
const grain=Float32Array.from({length:65536},()=>((seed=seed*16807%2147483647)/1073741824)-1);
function noise(x,y){
  const u=floor(x),v=floor(y),i=(u+v*193)&65535,j=(i+193)&65535;
  const a=x-u,b=y-v;
  return (grain[i]*(1-a)+grain[(i+1)&65535]*a)*(1-b)+(grain[j]*(1-a)+grain[(j+1)&65535]*a)*b
}
function smooth(t){
  return t<0?0:t>1?1:t*t*(3-2*t)
}
const veil=document.createElement('canvas');
const w=veil.width=1400,h=veil.height=880;
const c=veil.getContext('2d');
// A few facing planes are enough to read the shadow of each distant crown.
// Rows overlap in depth order, leaving winding gaps for the mist.
function skyline(tone){
  const light=new Int8Array(w*h);
  const pines=tone==='pine'||tone==='snow'||tone==='ash',rock=tone==='sand'||tone==='burn';
  let state=57829+tone.charCodeAt(0)*29+tone.length;
  const roll=n=>floor((state=state*16807%2147483647)*n/2147483647);
  function span(x,y,r,k){
    const i=y*w+x;
    light.fill(k,i-r,i+r+1)
  }
  function crown(x,y,r,v){
    for(let j=-r;j<=r;j++){
      const reach=floor(sqrt(r*r-j*j)*1.45)+roll(3);
      const i=y+j,a=x+floor(j*.32);
      span(a,i,reach,v+(j+roll(4)>2?-4:-1));
      if(j<=roll(4)-1){
        const ledge=floor(reach*.67);
        span(a+reach-ledge-roll(3),i,ledge,v+(j<-.65*r?4:1))
      }
    }
  }
  for(let y=68;y<h-50;y+=6)for(let x=55;x<w-55;x+=7+roll(17)){
    const X=x+roll(10),Y=y+roll(8),k=noise(X/83,Y/34)+noise(X/29,Y/16)*.65;
    if(k<-.29||roll(10)<2)continue;
    const v=roll(5)-3;
    if(pines){
      const tall=17+roll(25),wide=7+roll(6),tilt=roll(5)-2;
      for(let j=0;j<tall;j++){
        const t=j/tall,row=(j*6/tall)%1;
        const r=floor(t*wide*(.39+.61*row)+roll(2)),left=X+floor(tilt*t);
        span(left,Y-tall+j,r,v-3);
        if(row<.8)span(left+(r>>1),Y-tall+j,r>>1,v+(row<.45?4:0))
      }
    }else if(rock){
      if(k<.18||roll(5)<2)continue;
      const r=2+roll(10),height=6+roll(20);
      for(let j=0;j<height;j++){
        const reach=r+floor(j*.62)+roll(3);
        span(X,Y-height+j,reach,j<2?v+3:v-3);
        const part=floor((.18+.28*j/height)*reach);
        span(X+reach-part-1,Y-height+j,part,v+1+roll(3))
      }
    }else{
      const r=6+roll(7);
      crown(X,Y,r,v);crown(X-r,Y-3,r-2,v+1);crown(X+4,Y-r,r-1,v+2)
    }
  }
  return light
}
let key;
function paint(tone,px,py){
  const k=tone+'-'+px+'-'+py;
  if(key===k)return;
  key=k;
  const details=skyline(tone);
  const contrast={sand:.022,burn:.026,snow:.032,pine:.039,ash:.037}[tone]||.048;
  const color=tones[tone],layer=c.createImageData(w,h),p=layer.data;
  for(let y=0,i=0;y<h;y++){
    const v=abs(y-h*.5)/(h*.25),b=max(0,(v-.5)/py+.67);
    for(let x=0;x<w;x++,i+=4){
      const u=abs(x-w*.5)/(w*.25),a=max(0,(u-.5)/px+.67);
      if(!a&&!b)continue;
      const r=sqrt(u*u+v*v);
      if(r>=1.95)continue;
      const ridge=noise(x/91,y/52),clump=noise(x/24,y/13),leaf=noise(x/6,y/4);
      const variation=ridge*.22+clump*.12+leaf*.035;
      // The fade reaches opacity before either source texture ends, even
      // when the windings pull the treeline out towards the corners.
      const edge=sqrt(a*a+b*b)-.56;
      const alpha=smooth(max(edge+variation*min(1.08,edge*2.3), (edge-.8)*4.4));
      if(!alpha)continue;
      const haze=1-smooth((r-.65+variation*.67)/1.05);
      const slope=noise(x/43+y/26,y/18);
      const light=.62+ridge*.23+clump*.09+leaf*.045+slope*.14+details[i>>2]*contrast;
      const depth=haze*max(.16,light);
      for(let t=0;t<3;t++)p[i+t]=ink[t]+(color[t]-ink[t])*depth;
      p[i+3]=round(255*alpha);
    }
  }
  c.putImageData(layer,0,0);
}
function draw(g,W,H,full,mx,my,fw,fh){
  paint(climate(),mx/fw,my/fh);
  g.save();
  g.resetTransform();
  g.fillStyle='rgb('+ink.join(',')+')';
  g.fillRect(0,0,g.canvas.width,g.canvas.height);
  g.restore();
  g.drawImage(full,-mx*W/fw,-my*H/fh,full.width*W/fw,full.height*H/fh);
}
function finish(g,W,H){
  g.drawImage(veil,-W*1.5,-H*1.5,W*4,H*4)
}
FO.fine.horizon={draw,finish};
})(window.FO);
