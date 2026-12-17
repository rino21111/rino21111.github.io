// A forest clearing on both banks of the ford. The same landscape extends
// past the playable rectangle, so even a wide view has a foreground.
(function(FO){
'use strict';
const fine=FO.fine;if(!fine)return;
const {floor,ceil,round,abs,min,max,cos,sin,sqrt,PI}=Math;
const lamps=[[604,377],[796,377],[604,504],[796,504],
  [562,177],[758,177],[562,264],[758,264],[624,617],[816,617],[624,704],[816,704],
  [148,301],[1252,301],[148,550],[1252,550]];
const tx=440,ty=240;
let atlas,reach;
function paint(){
  const cv=atlas=document.createElement('canvas');
  cv.width=1580;cv.height=920;
  const c=cv.getContext('2d');c.translate(tx,ty);
  const W=700,H=440;
  let seed=34127;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647),r=n=>floor(rand()*n),pick=a=>a[r(a.length)];
  const pix=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))};
  function line(x,y,u,v,w,col,end=w){
    const n=max(1,ceil(max(abs(u-x),abs(v-y))));
    for(let i=0;i<=n;i++){
      const a=i/n,b=max(1,round(w+(end-w)*a));pix(x+(u-x)*a-b*.5,y+(v-y)*a-b*.5,b,b,col)
    }
  }
  function oval(x,y,w,h,f,k=0){
    for(let i=-floor(h);i<=floor(h);i++){
      const d=sqrt(max(0,1-(i/(h+.45))**2))*w;
      pix(x-d-r(k),y+i,2*d+1+r(k*2),1,f)
    }
  }
  const lut=Array.from({length:8192},rand);
  function noise(x,y,d){
    x/=d;y/=d;const a=floor(x),b=floor(y),u=x-a,v=y-b,i=a+b*139;
    return ((1-u)*lut[i&8191]+u*lut[i+1&8191])*(1-v)+((1-u)*lut[i+139&8191]+u*lut[i+140&8191])*v
  }
  const shade=['#102238','#132c40','#183646','#1c414c','#244b56','#2d535b','#335b61','#3a6669','#47716f','#58807a'];
  const trace=(x,y)=>min(...[110,220,330].map(m=>abs(y-m-sin(x*.026+m)*4)));
  pix(-tx,-ty,cv.width,cv.height,'#0d1b32');
  // Shape the moonlit gaps and the three worn tracks in the grass.
  for(let y=-30;y<475;y++)for(let x=-52;x<753;x++){
    const d=min(x,700-x,y*1.75,(440-y)*1.7);
    const n=noise(x,y*1.4,70)*4+noise(x,y*1.25,20)*2+noise(x,y*1.8,6)*1.4+rand()*.38;
    const v=trace(x,y),road=1-min(1,v/(24+25*noise(x,y,17)));
    const bright=sin(x*.029+y*.016)*.32+sin(x*.05+y*.03)*.17;
    const col=shade[max(0,min(9,floor(n+min(1.9,(d-24)*.048)+bright+road*.92)))];
    pix(x,y,1,1,col)
  }
  for(let i=0;i<9900;i++){
    const x=r(W+24)-12,y=r(H),b=trace(x,y),n=noise(x,y,36);
    pix(x,y,r(6)+1,1,r(3)?'#04132921':'#84ddc732');
    if(b>19+n*27&&n>.28&&r(3)===0){
      const green=pick(['#357268','#468778','#2a635c','#28605e']);
      for(let j=0;j<4;j++){
        const a=x+r(10),b=y+r(4),h=r(4)+2;
        line(a,b,a-1,b-h,1,'#143341');pix(a-1,b-h,1,2,green);
        if(!r(11))pix(a-1,b-h,2,1,pick(['#94cab0','#61babc','#67b9c2','#618ac3']))
      }
    }
  }
  // Ancient stone rings, half sunk beneath the grass.
  function slab(x,y,w,h,stone){
    pix(x,y+1,w,h,'#192d408f');pix(x+1,y,w-2,h,stone);pix(x,y+1,w,h-2,stone);
    pix(x+2,y,w-4,1,'#89a6a471');pix(x,y+1,1,h-2,'#75989b73');
    if(!r(3)){pix(x+w-3,y+1,2,1,'#24454e');pix(x+w-4,y+2,2,1,'#24454e')}
  }
  function ring(x,y,rad){
    for(let i=0;i<38;i++){
      const a=PI*2*i/38;
      if(r(6)===0)continue;
      const x0=x+cos(a)*rad,y0=y+sin(a)*rad*.59;
      const t=cos(a)>.5||cos(a)<-.5;
      slab(x0-4,y0-2,t?7:10,t?5:4,pick(['#4c646f','#435961','#44616b','#506a75']));
      if(!(i%5))pix(x0-2,y0,3,1,'#9bddc3ad')
    }
  }
  for(const x of [93,607]){
    ring(x,220,54);ring(x,220,42);
    for(let z=-3;z<=3;z++)for(let k=-2;k<=2;k++)if(r(4))slab(x+k*13+z%2*4-6,218+z*6,12,5,'#405968')
  }
  for(let j=0;j<490;j++){
    const x=r(700),y=pick([110,220,330])+r(22)-11+sin(x*.026)*5;
    if(abs(x-350)<60||abs(x-350)>287||r(4)===0)continue;
    slab(x,y,5+r(10),2+r(4),pick(['#416270','#435f68','#405e6a','#335561']))
  }
  function boulder(x,y,h){
    oval(x+h*.24,y,h*.92,h*.3,'#07162b9d',1);
    const w=ceil(h*(.55+rand()*.65)),dx=r(6)-3;
    for(let j=0;j<h;j++){
      const a=round(w*(1-.4*(j/h)**3))-(j===0?2:0);
      pix(x-a+dx*j/h,y-j,a*2+1,1,'#10243a');
      pix(x-a+1+dx*j/h,y-j,round(a*1.21),1,j<h*.42?'#22374c':'#314960');
      if(j>h*.66)pix(x-a+1+dx*j/h,y-j,round(1.48*a),1,j>h*.8?'#45627a':'#374e68')
    }
    pix(x-w*.52+dx,y-h,w,1,'#688b94');
    for(let i=0;i<h*.4;i++)pix(x-w*.6+r(w),y-h+r(3),r(4)+1,2,'#39746a')
  }
  function ruin(x,y,h){
    const w=h>40?18:13;
    oval(x+4,y,w+8,6,'#09192ec9',2);
    for(let j=0;j<h;j+=7){
      const edge=(j===0||j>=h-7),a=w+(edge?6:0),dx=x-floor(a/2);
      pix(dx-1,y-j-7,a+2,8,'#101a33');
      pix(dx,y-j-7,a,6,'#29344d');
      pix(dx,y-j-7,a*.63,6,'#455777');
      pix(dx+1,y-j-7,2,6,'#546889');
      pix(dx,y-j-7,a,1,'#7391a1');
      if(!r(2))line(dx+r(4),y-j-5,dx+5,y-j-2,1,'#1f3852');
      if(j>=h-7)for(let k=0;k<12;k++)pix(dx+r(a-3),y-j-8+r(3),2+r(3),2+r(3),'#3f8070')
    }
    for(let j=0;j<6;j++){
      const a=x-w*.4+r(w),h0=2+r(h*.59);
      for(let k=0;k<h0;k+=2)pix(a+sin(k)*1.4,y-h+k,2+r(2),2,pick(['#20504f','#34726a','#356266']))
    }
    for(let j=0;j<4;j++)boulder(x+r(36)-18,y+r(4),3+r(5))
  }
  const palettes=[
    ['#0a1125','#121d36','#192b42','#25415a','#375871'],
    ['#0b1729','#10273b','#17394a','#20515c','#316a70'],
    ['#14182c','#1d2544','#253456','#394874','#51628d'],
    ['#091b28','#0e2d35','#16433f','#266257','#3e7969']
  ];
  function leaves(x,y,w,h,p){
    oval(x,y,w,h,p[0],2);
    for(let i=0;i<10;i++){
      const a=i*2.4,rr=.76-i*.062,u=x+cos(a)*rr*w,v=y+sin(a)*rr*h-i*.055*h;
      const k=w*(.31+rand()*.22);
      oval(u,v,k,k*.62,p[1],1);oval(u+1,v-k*.18,k*.88,k*.51,p[2],2);
      oval(u-1,v-k*.3,k*.71,k*.4,p[3],1);
      for(let j=0;j<k*1.3;j++){
        const b=u-k*.75+r(k*1.46),d=v-k*.66+r(k*.37);
        pix(b,d,1+r(k*.32),1+r(2),j%3?p[4]:p[2])
      }
    }
  }
  function tree(x,y,h,p){
    const a=x+r(12)-6,w=h*.51;
    oval(x-3,y,w*.84,h*.14,'#0b162ace',2);
    for(let j=-1;j<=1;j++)line(x+j*11,y,x,y-h*.22,2,'#0e162a',8);
    line(x,y,a,y-h*.63,h*.2,'#101931',h*.09);line(x-3,y,a-1,y-h*.67,h*.05,'#383850',1);
    for(const s of [-1,1]){
      line(x,y-h*.3,x+s*w*.75,y-h*.61,h*.08,'#101931',3);
      leaves(a+s*w*.48,y-h*.62,w*.68,h*.25,p)
    }
    leaves(a,y-h*.84,w*.83,h*.31,p)
  }
  function fern(x,y,s){
    for(let j=-3;j<=3;j++){
      const a=x+j*s*.4,b=y-s*(1.18-abs(j)*.26);
      line(x,y,a,b,2,'#092434');line(x,y-2,a,b-1,1,'#386c66');
      pix(a,b-2,2,2,'#518773')
    }
  }
  const pieces=[];
  for(let i=0;i<210;i++){
    const x=r(760)-30,y=r(2)?r(47):420+r(38);
    if(abs(x-350)>65)pieces.push([x,y,3+r(11),boulder])
  }
  for(let i=0;i<110;i++){
    const y=r(430),x=r(2)?r(39):665+r(39);
    pieces.push([x,y,6+r(13),boulder])
  }
  for(const [x,y,h] of [[78,91,48],[106,82,33],[577,77,44],[617,73,54],[185,50,27],[518,49,39],[246,392,29],[467,396,36],[88,398,46],[588,416,33],[48,250,39],[660,198,47]])pieces.push([x,y,h,ruin]);
  for(let i=0;i<320;i++){
    const x=r(710),y=r(440);
    if(min(x,700-x,y,440-y)<61)pieces.push([x,y,3+r(9),fern])
  }
  // A broken silhouette at the forest edge. The atmosphere outside the map
  // is continuous, dark enough to tell where deployment stops.
  for(let x=-210;x<=925;x+=16+r(18)){
    for(const low of [true,false]){
      if(abs(x-352)<72)continue;
      const h=37+r(53);
      pieces.push([x,low?H+h*.85+r(29):8+r(42),h,tree])
    }
  }
  for(let j=0;j<7;j++)for(const side of [0,1]){
    for(let y=-80;y<H+180;y+=18+r(20)){
      const x=side?W-25+39*j+r(22):26-39*j-r(26);
      pieces.push([x,y,50+r(64),tree])
    }
  }
  pieces.sort((a,b)=>a[1]-b[1]).forEach(([x,y,h,draw])=>draw(x,y,h,pick(palettes)));
  for(let i=0;i<550;i++){
    const x=r(W+140)-70,y=r(H);
    if(min(x,W-x,y,H-y)>63)continue;
    const a=pick(['#66eee6','#487398','#4aadc1','#b289ff']);
    pix(x,y,2,1,a);if(!r(4))pix(x-1,y+1,4,1,a+'88')
  }
  // Directional shafts between the high branches.
  c.save();c.globalCompositeOperation='screen';
  for(let j=0;j<32;j++){
    const x=pick([91,140,395,612])+r(86)-40,w=3+r(26),h=170+r(210);
    const g=c.createLinearGradient(x,0,x-120,h);
    g.addColorStop(0,'rgba(68,138,202,'+(.03+rand()*.076)+')');
    g.addColorStop(1,'#45a9dc00');c.fillStyle=g;
    c.beginPath();c.moveTo(x,-5);c.lineTo(x+w,-5);c.lineTo(x+w-212,h);c.lineTo(x-212,h);c.fill()
  }
  c.restore();
  // Fallen masonry at either end of the procession.
  for(const x of [73,627])for(const y of [150,274]){
    slab(x-10,y-3,20,7,'#4d6074');slab(x-8,y-4,16,5,'#536b7e')
  }
  // Continue the water into the trees, fading into shadow beyond the
  // playable strip. The same short reach is turned round for upstream.
  reach=document.createElement('canvas');reach.width=192;reach.height=144;
  const g=reach.getContext('2d');
  for(let y=0;y<144;y++){
    const x=round(96+sin(y*.037)*21+r(3)-1),w=round(56-y*.19+r(4)-2);
    g.globalAlpha=(1-y/144)**1.7;
    g.fillStyle='#0b2035';g.fillRect(x-w-6,y,2*w+12,1);
    g.fillStyle='#143557';g.fillRect(x-w,y,2*w,1);
    for(let i=-w+3;i<w-7;i+=3+r(5)){
      const d=noise(x+i,y*2,19);
      if(d<.33)continue;
      g.fillStyle=d<.6?'#19496a':d<.8?'#1b5578':'#216887';
      g.fillRect(x+i,y,r(8)+2,1)
    }
    if(!r(3)){g.fillStyle='#4f9ead';g.fillRect(x-w+r(2*w-12)+3,y,r(6)+1,1)}
    g.fillStyle='#36758a';g.fillRect(x-w,y,1+r(2),1);g.fillRect(x+w-1,y,r(3),1)
  }
}
function riverEdge(c,H,d){
  const {TC,TR,tiles}=FO.world,T=FO.TILE,water=FO.terrainById.water.index;
  const row=d<0?0:TC*(TR-1);
  let a=floor(TC/2),b=a;
  while(a>0&&tiles[row+a-1]===water)a--;
  while(b<TC&&tiles[row+b]===water)b++;
  if(b-a<3)return;
  const scale=(b-a)*T/112;
  c.save();c.translate((a+b)*T/2,d<0?0:H);c.scale(d*scale,d*2);
  c.drawImage(reach,-96,0);c.restore()
}
function dusk(c,height){
  const g=c.createLinearGradient(0,0,0,height);
  g.addColorStop(0,'#d6453d66');g.addColorStop(.31,'#67293d30');
  g.addColorStop(.73,'#20142c27');g.addColorStop(1,'#0c092c8a');
  return g
}
// These four clearings share a set of brushes. The landmarks, paths and
// light are specific to each place. Everything below the tile layer is
// painted once, in landscape pixels (two world units), on its own seed.
const duskFields={};
function locale(scene){
  const field=FO.world.ground;
  return scene===5?'burn':field?.storm?'watch':field?.encounter==='fork'?'abbey':'wood'
}
function evening(scene){
  const id=locale(scene);
  const key=id+(FO.flags.horizon?'-wide':'');
  if(!duskFields[key])duskFields[key]=paintEvening(id);
  return duskFields[key]
}
// Keep the noise table for edited rivers without retaining the whole
// painting pass (brushes, conifer stamps and temporary canvases).
function landscapeNoise(lut){
  return (x,y,d=1)=>{
    x/=d;y/=d;const a=floor(x),b=floor(y),u=x-a,v=y-b,i=a+b*139;
    return ((1-u)*lut[i&8191]+u*lut[(i+1)&8191])*(1-v)+((1-u)*lut[(i+139)&8191]+u*lut[(i+140)&8191])*v
  }
}
function paintEvening(id){
  const burn=id==='burn',watch=id==='watch',abbey=id==='abbey',wood=id==='wood';
  const W=700,H=440,L=260,T=168,cv=document.createElement('canvas');
  cv.width=W+2*L;cv.height=H+2*T;
  const c=cv.getContext('2d'),lights=[],pennants=[];
  let brush=c;
  c.translate(L,T);
  let seed={wood:87221,watch:3971,abbey:31313,burn:29201}[id];
  const rand=()=>((seed=seed*16807%2147483647)/2147483647),r=n=>floor(rand()*n),pick=a=>a[r(a.length)];
  const pix=(x,y,w,h,f)=>{brush.fillStyle=f;brush.fillRect(round(x),round(y),round(w),round(h))};
  function stroke(x,y,u,v,f,w=1,end=w){
    const n=max(1,ceil(max(abs(x-u),abs(y-v))));
    for(let j=0;j<=n;j++){
      const k=j/n,b=max(1,round(w+(end-w)*k));
      pix(x+(u-x)*k-(b-1)*.5,y+(v-y)*k-(b-1)*.5,b,b,f)
    }
  }
  function patch(x,y,w,h,f,j=0){
    for(let i=-h;i<=h;i++){
      const a=round(w*sqrt(1-(i/(h+.38))**2));
      pix(x-a-r(j),y+i,2*a+1+r(2*j),1,f)
    }
  }
  function glow(x,y,w,h,col){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  const noise=landscapeNoise(Array.from({length:8192},rand));
  const basalt=burn?'#261926':watch?'#101c32':abbey?'#0e1d28':'#0b1930';
  pix(-L,-T,cv.width,cv.height,basalt);
  // Flattened turf, waterlogged earth and paving follow the actual lanes.
  // A narrow path of exposed soil through the grass broadens at each camp.
  const tones=burn?
    ['211a28','342331','492f38','58393c','654441','754f44','835a49','90674b','9d7051','ae8057']:
    watch?['101d32','15283b','1a3545','203e4e','274754','304f5a','365664','405f6b','4c6c75','597881']:
    abbey?['112332','162c39','1c3640','214447','284e4c','325859','3b6361','466969','527871','678679']:
    ['0f2138','122b40','173647','1b434e','205058','275960','316467','3b6d70','447976','53867e'];
  const rgba=rgb=>(255<<24)|(parseInt(rgb.slice(4),16)<<16)|(parseInt(rgb.slice(2,4),16)<<8)|parseInt(rgb.slice(0,2),16);
  const shades=tones.map(rgba),dust=(burn?
    ['3b2934','51363a','5c4042','6d4b44','7c574a','90664f','9c755b','aa835e','ba9366','c4a070']:
    watch?['151f32','1a2c40','25394b','30465b','364e63','40586b','486174','536d7d','617a87','708592']:
    abbey?['1c2a37','243843','30464b','3b5357','465f5e','506a63','5b766e','728273','848f78','899c84']:
    ['19273b','233145','2b4054','324a5d','3c5566','46616f','506d79','5d7b83','68858a','75999b']).map(rgba);
  const split=x=>46*Math.exp(-(((x-218)/84)**2));
  const road=(x,y)=>{
    if(abbey)return abs(abs(y-220)-split(x));
    if(watch||burn)return abs(y-220-6*sin(.021*x));
    return min(abs(y-110-4*sin(x*.029)),abs(y-220+5*cos(.02*x)),abs(y-330-4*sin(x*.017)))
  };
  const wide=FO.flags.horizon,bedrock=rgba(basalt.slice(1));
  const img=c.createImageData(860,560),data=new Uint32Array(img.data.buffer);
  for(let y=-60,i=0;y<500;y++)for(let x=-80;x<780;x++){
    const edge=min(x,W-x,y*1.52,(H-y)*1.52);
    const broad=noise(x,y*1.18,54),local=noise(x,y*1.84,11),grit=noise(x,y*1.4,3);
    const lane=road(x,y),dist=lane/(wood?21:abbey?29:40);
    const track=dist<.4+local*.55+grit*.3;
    const beam=noise(x+.57*y,y*.11,33);
    const level=1.1+broad*1.97+local*.86+grit*.87+beam*1.4
      +min(1.18,(edge-21)*.052)+(track?.32:0)+(rand()-.5)*.43;
    // Break up the transition from the paths to rock underneath the trees.
    data[i++]=wide&&edge<-29-local*24-grit*22?bedrock:(track?dust:shades)[min(9,max(0,floor(level)))]
  }
  c.putImageData(img,L-80,T-60);
  // Flat stones with a bevel only on the sunward edge. Irregular gaps
  // in the pavement let grass and runoff cut across the march.
  function flag(x,y,w,h,broken=false){
    const shade=burn?'#321e313b':'#071b3045';
    pix(x,y+1,w,h,shade);pix(x+1,y,w-2,1,shade);
    pix(x+1,y+1,w-2,h-1,pick(burn?['#ba80534f','#a8704d60','#d3915757']:['#95b2bc45','#89a4bb45','#aac5bf44']));
    pix(x+1,y,w-3,1,burn?'#e5b2704f':'#abd4ca51');
    if(broken){pix(x+w-4,y+2,3,1,shade);pix(x+w-3,y,1,2,shade)}
  }
  if(!burn){
    for(let y=72;y<369;y+=6){
      for(let x=24+r(15);x<662;){
        const w=10+r(9),d=road(x+w/2,y+3.5);
        if(d<(wood?10:watch?30:19)+noise(x,y,22)*7&&noise(x,y*1.22,25)+rand()*.35>(wood?.60:.43))flag(x,y,w,5,!r(4));
        x+=w+r(2)
      }
    }
  }
  // A broken mosaic at each end of the abbey causeway. Its two outer
  // arcs wrap the standing pier and leave both approaches visible.
  if(abbey){
    c.save();c.globalAlpha=.48;
    for(const [x,y,rad] of [[210,220,55],[483,220,37]]){
      for(const d of [-7,0,6])for(let i=0;i<72;i++){
        const a=i*PI/36,rr=rad+d;
        if(r(12)<2||noise(x+cos(a)*rr,y+sin(a)*rr,17)<.26)continue;
        const u=x+cos(a)*rr,v=y+sin(a)*rr*.84;
        stroke(u,v+2,x+cos(a+.05)*rr,y+2+sin(a+.05)*rr*.84,'#15273b57',4);
        stroke(u,v,x+cos(a+.05)*rr,y+sin(a+.05)*rr*.84,d?'#b8be9e42':'#cec18260',3)
      }
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        stroke(x+cos(a)*9,y+sin(a)*7,x+cos(a)*(rad-10),y+sin(a)*(rad-10)*.84,'#b2b28145',4,1)
      }
    }
    c.restore()
  }
  const leaf=burn?['#432732','#643339','#90473b','#b25a3c','#d28745','#e5ac65']:
    abbey?['#132333','#163d3d','#246050','#387f60','#67a86f','#9ac282']:
    watch?['#10253a','#1a3b4b','#255268','#387185','#5794a4','#80b5b8']:
    ['#0a2336','#114248','#1b645c','#24816b','#55aa84','#95d7a3'];
  function tuft(x,y,h,flowers=false){
    for(let j=-2;j<=2;j++){
      const u=x+j*h*.42,v=y-h*(1.05+rand()*.45-abs(j)*.24);
      stroke(x,y,u,v,leaf[0],2,1);
      pix(u,v-1,1,2,leaf[2+r(2)]);
      if(flowers&&j%2)pix(u-1,v-2,2,1,burn?'#ee924d':abbey?'#c6d7ab':'#7cb3cd')
    }
  }
  for(let i=0;i<4400;i++){
    const x=r(730)-15,y=r(462)-8,edge=min(x,W-x,y,H-y);
    const wet=noise(x,y,28);
    pix(x,y,1+r(6),1,r(2)?'#10122426':burn?'#fcaa5f38':'#acd8cf28');
    if(road(x,y)<27||wet<.51||r(5))continue;
    const h=edge<82?5:3;
    c.globalAlpha=edge<65?.93:.58;
    for(let k=0;k<4;k++)tuft(x+r(14),y+r(7),2+r(h),wet>.67&&!r(4));
    c.globalAlpha=1
  }
  const stone=burn?['#20172a','#301e2a','#482633','#694039','#8c5241','#b26842','#d89651']:
    watch?['#09162b','#102339','#1a334b','#28475d','#3a5e76','#548099','#87b2c4']:
    abbey?['#0d1b2b','#182b36','#284041','#3b534e','#567063','#829379','#bfc09c']:
    ['#101a30','#17253c','#263955','#364f6a','#4a6a80','#678da2','#97bec5'];
  // On a single skyline each tuft would be equally sharp. Lay in three
  // receding colours for the large conifers, then rim only the outer sprays.
  const treeColors=burn?[
    ['#291828','#3a1924','#56232b','#793133','#a74b33','#ce6032'],
    ['#181627','#211729','#37202c','#502832','#7b3530','#9c4634'],
    ['#120f20','#191223','#261625','#331a27','#522432','#632e31']]:
    watch?[
    ['#0c162c','#0c233c','#183650','#27485e','#3c647b','#6299ad'],
    ['#0a142b','#0d1b36','#142947','#213c56','#315670','#456e87'],
    ['#080f23','#0b1629','#101f37','#172d44','#234057','#36566f']]:
    abbey?[
    ['#0d1828','#122833','#203f40','#315957','#467660','#719372'],
    ['#0b1924','#102230','#19313d','#234948','#326455','#53846a'],
    ['#091422','#0e1b2a','#142734','#1b3a3c','#295048','#386355']]:
    [['#091529','#10263c','#153d4d','#1b5662','#2e7779','#55a39a'],
     ['#0a142b','#101f3b','#172c50','#1f4263','#2d5a7d','#447ca1'],
     ['#081124','#0a1b2f','#10283f','#12394a','#1a515b','#276d6e']];
  // Bake branch clusters at native size. Dozens of trees can then be
  // layered into the understorey without redrawing individual needles.
  const conifers=new Map();
  function pine(x,y,h,p){
    const size=round(h/9)*9,key=size*3+treeColors.indexOf(p);
    if(!conifers.has(key)){
      const tree=document.createElement('canvas');tree.width=110;tree.height=size+12;
      brush=tree.getContext('2d');needles(55,size+5,size,p);
      brush=c;conifers.set(key,tree)
    }
    c.drawImage(conifers.get(key),x-55,y-size-5)
  }
  function needles(x,y,h,p){
    const w=h*(.19+rand()*.085),bend=watch?5+r(9):r(11)-5,root=ceil(h*.055);
    const sx=t=>x+bend*t*t;
    pix(x-root,y-h*.79,root*2,h*.8,p[0]);
    pix(x-root,y-h*.47,1,h*.47,p[2]);
    for(let i=0;i<4;i++)stroke(x,y-h*.17,x+r(h*.26)-h*.13,y-r(4),p[0],root,1);
    const twig=r(2);
    for(let j=0;j<8;j++){
      const q=.23+j*.095,top=y-h*(q+.14),axis=sx(q);
      pix(axis-1,top,3,h*.16,p[0]);
      for(const sign of [-1,1]){
        const len=w*(1.13-j*.125)*(.76+rand()*.35),u=axis+sign*len;
        const v=y-q*h+r(6)-3,sh=sign===1?1:2;
        const slope=(v-top)/max(1,len);
        for(let i=0;i<len;i+=2){
          const a=axis+sign*i,b=top+i*slope-2*r(2),depth=(1-i/len)*h*.14;
          pix(a,b,3,depth+3+r(4),p[0]);
          pix(a,b,3,depth*.64+3,p[sh]);
          pix(a,b,3,2+r(3),p[sh+1]);
          if(i>len*.4&&!r(3))pix(a,b-1,2,2,p[sh+2])
        }
        stroke(u-sign*4,v-2,u+sign*2,v-3,p[sh+1],2,1);
        if(sign===-1||twig)pix(u,v-4,2,1,p[4])
      }
    }
    stroke(x+bend,y-h,x+bend*.8,y-h*.85,p[2],1,4);
    pix(x+bend-1,y-h-1,1,4,p[5])
  }
  function crag(x,y,h){
    const w=round(h*(.8+rand()*.63)),off=r(w)-w*.65;
    patch(x+4,y+1,w+4,ceil(h*.24),'#0a1126a6',2);
    for(let j=0;j<h;j++){
      const k=j/h,b=y-j,a=x+off*k,d=w*(1-.49*k**3),joint=sin((j+5)*.33)*1.2;
      pix(a-d,b,d*2,1,stone[1]);
      pix(a-d,b,d*.83+joint,1,stone[2]);
      pix(a-d+1,b,d*.36-joint*.35,1,stone[3]);
      if(j>h*.64)pix(a-d,b,d*(1+(j-h*.65)/h),1,stone[4])
    }
    pix(x+off-w*.5,y-h,w,1,stone[5]);
    if(h>9)for(let j=0;j<h*.45;j++){
      const a=x+off-w*.55+r(w),b=y-h+r(3);
      pix(a,b,2+r(5),1+r(3),leaf[1+r(3)])
    }
  }
  function bush(x,y,w,p){
    patch(x,y,w,round(w*.44),p[0],3);
    for(let j=0;j<21;j++){
      const u=x-w*.87+r(w*1.7),v=y-r(w*.4)-(.85-abs(u-x)/w)*w*.25;
      const h=2+r(w*.12);
      pix(u-h,v,h*2,h*2,p[1]);pix(u-h+1,v-1,h*2,h,p[2]);
      for(let k=0;k<6;k++){
        const a=u+r(h*2)-h,b=v-r(4);
        pix(a,b,2+r(4),2,p[2+r(2)]);
        if(!r(3))pix(a,b-1,2,1,p[4+r(2)])
      }
    }
  }
  function snag(x,y,h){
    // Forked charcoal wood catches a hot edge facing the distant fire.
    const hot='#c34e2e',bark='#201525';
    const lean=r(21)-10,w=h*.092;
    stroke(x,y,x+lean*.5,y-h*.6,bark,w*1.55,w);
    stroke(x+lean*.5,y-h*.6,x+lean,y-h,bark,w,2);
    stroke(x-w*.57,y-3,x+lean*.5-w*.43,y-h*.6,'#6b3130',2,1);
    stroke(x+lean*.5-w*.43,y-h*.6,x+lean-1,y-h,hot);
    for(const sign of [-1,1]){
      stroke(x,y-13,x+sign*w*2,y,bark,w,2);
      for(let j=0;j<3;j++){
        const a=x+lean*(.25*j+.3),b=y-h*(.28+j*.22+rand()*.12);
        const u=a+h*sign*(.15+rand()*.13-j*.04),v=b-h*(.06+rand()*.1);
        stroke(a,b,u,v,bark,w*.76,3);
        stroke(a,b-w*.35,u,v-1,'#7d372e');
        stroke(u,v,u+sign*r(8),v-h*.149,bark,4,1);
        stroke(u,v+1,u+sign*h*.12,v-h*.07,bark,3,1);
        pix(u,v-3,1,2,hot)
      }
    }
    for(let i=0;i<4;i++)pix(x+r(w)-w*.5,y-r(h*.28),1,2+r(4),'#743030')
  }
  function ivy(x,y,w,h){
    for(let i=0;i<w*.75;i++){
      const u=x+r(w),len=2+r(h);
      for(let j=0;j<len;j+=2){
        const a=u+round(sin(j*.37+i)*1.3);
        pix(a,y+j,2,3,leaf[0]);
        pix(a-1,y+j-1,2+r(2),2,leaf[(j<6?2:1)+r(2)]);
        if(!r(5))pix(a-1,y+j-1,2,1,leaf[4])
      }
    }
  }
  function course(x,y,w,h,k=3){
    pix(x,y,w,h,stone[1]);
    pix(x,y,w*.74,h-1,stone[k]);
    pix(x+w*.74,y,w*.26,h-1,stone[2]);
    pix(x+1,y,w*.14,h-1,stone[k+1]);
    pix(x+1,y,w-2,1,stone[k+1]);
    if(!r(3))pix(x+w*.31+r(w*.29),y+1,1+r(3),1,stone[2]);
    if(!r(4))stroke(x+w*.38,y+1,x+w*.38+2,y+3,stone[1])
  }
  function pier(x,y,h,w){
    patch(x+4,y,w+4,5,'#091026a5',2);
    for(let j=0;j<h;j+=6){
      const a=(!j||j===h-6)?w+7:w;
      course(x-floor(a/2),y-j-6,a,6,r(4)?3:2)
    }
    course(x-w*.5-5,y-h-3,w+10,4,4);
    if(!watch)ivy(x-w*.5-2,y-h-4,w*.6,h*.49)
  }
  // A small flame behind glass. Halos and pools stay in the painting.
  // The moving glint is bound to the fixture, never to a gameplay light.
  const core=burn?'#ffd082':watch?'#ffdd8e':abbey?'#98f6b5':'#9ceffc';
  const spill=burn?'#f14219':watch?'#ff9634':abbey?'#50e39b':'#44ccf5';
  function lantern(x,y,len){
    pix(x,y,1,len,stone[0]);
    y+=len;
    pix(x-3,y,7,11,stone[0]);pix(x-4,y+1,9,2,stone[1]);
    pix(x-2,y-1,5,2,stone[4]);
    pix(x-2,y+3,5,6,spill);pix(x-1,y+3,2,5,core);
    pix(x-2,y+10,5,1,stone[4]);pix(x,y+11,1,3,stone[1]);
    glow(x,y+5,11,11,spill+'73');glow(x,y+5,26,26,spill+'28');
    lights.push([x,y+5])
  }
  function arch(x,y,h,w,lanterns=true){
    const a=y-h;
    for(const s of [-1,1])pier(x+s*w,y,h,13);
    // Voussoirs follow an ellipse with a deeper soffit looking south.
    for(let i=0;i<18;i++){
      const b=i*PI/18,d=b+.169,px=x+cos(b)*w,py=a-sin(b)*w*.85;
      const u=x+cos(d)*w,v=a-sin(d)*w*.85;
      stroke(px,py+3,u,v+3,stone[1],12);
      stroke(px,py,u,v,stone[2],12)
    }
    for(let i=0;i<18;i++){
      const b=i*PI/18,d=b+.158;
      for(let j=-4;j<=5;j++){
        const u=x+cos(b)*(w+j),v=a-sin(b)*(w*.85+j);
        stroke(u,v,x+cos(d)*(w+j),a-sin(d)*(w*.85+j),stone[j===5?5:j===4?4:j===-4?2:i%4?3:4],2)
      }
    }
    const top=round(a-w*.85);
    course(x-5,top-8,11,15,4);
    pix(x-2,top-6,5,8,stone[2]);pix(x-1,top-5,3,5,spill);
    pix(x,top-6,1,7,core);
    if(abbey&&((x===352&&y===58)||(x===258&&y===477)))gable(x,top-5);
    if(wood){
      // Crescent finial over the moon gates.
      patch(x,top-16,10,10,stone[3]);
      patch(x,top-16,8,8,stone[1]);
      patch(x-1,top-16,6,6,stone[6]);patch(x+2,top-17,5,6,stone[1]);
      pix(x+2,top-17,1,3,core);pix(x+1,top-16,3,1,core)
    }
    for(const s of [-1,1]){
      ivy(x+s*(w-4)-4,a-w*.44-4,8,15+r(11));
      if(!watch)ivy(x+s*(w*.49)-4,top-2,7,9+r(10))
    }
    if(lanterns){
      lantern(x,top+7,w*.54);
      glow(x,y-3,w+13,8,spill+'43');glow(x,y-20,w+8,32,spill+'22')
    }
    for(let i=0;i<6;i++)crag(x+(r(2)?1:-1)*(w+r(13)-6),y+r(5),2+r(6))
  }
  function cable(x,y,u,v,slack,count){
    const at=t=>y+(v-y)*t+4*t*(1-t)*slack;
    for(let j=0;j<=abs(x-u);j++){
      const q=j/abs(x-u),a=x+(u-x)*q,b=at(q);
      pix(a,b,1,2,stone[0]);if(!(j%3))pix(a,b,1,1,stone[4])
    }
    for(let j=0;j<count;j++){
      const t=(j+1)/(count+1);
      lantern(x+(u-x)*t,at(t),5)
    }
  }
  function gable(x,y){
    // The surviving transept has a rose window above the middle arch.
    // Its eight petals echo the mosaic worn into the roadway.
    for(let j=0;j<30;j++){
      const w=35-round(j*.96);
      pix(x-w,y-j,2*w,1,stone[j%5?2:1]);
      pix(x-w+1,y-j,4,1,stone[4]);pix(x+w-5,y-j,3,1,stone[3])
    }
    for(const s of [-1,1]){
      stroke(x+s*40,y,x+s*4,y-31,stone[1],5);
      stroke(x+s*39,y-2,x+s*4,y-33,stone[5],2);
      ivy(x+s*30-6,y-7,9,12)
    }
    const cy=y-11;
    patch(x,cy,16,16,stone[4]);patch(x,cy,14,14,stone[1]);
    for(let j=0;j<8;j++){
      const a=PI*j/4;
      stroke(x+cos(a)*6,cy+sin(a)*6,x+cos(a)*11,cy+sin(a)*11,j%2?'#338b7c':'#3e9c90',4,3);
      pix(x+cos(a)*10,cy+sin(a)*10,2,2,core)
    }
    patch(x,cy,4,4,stone[4]);patch(x,cy,2,2,core);
    glow(x,cy,24,24,spill+'47');
    lights.push([x,cy])
  }
  function watchtower(x,y,h,w,high=true){
    const top=y-h;
    patch(x+8,y,w+12,8,'#0b172eb0',3);
    for(let j=0;j<h;j+=6){
      const d=w+(j<9?3:0);
      course(x-d,y-j-6,d*2,6,3);
      for(let k=-1;k<=1;k++){
        const a=x+w*k*.67+(j%12?4:-2);
        pix(a,y-j-5,1,5,stone[2])
      }
    }
    for(const s of [-1,1]){
      course(x+s*(w-1)-3,top+13,6,h-13,s===1?2:4);
      course(x+s*(w-1)-5,y-9,10,8,3)
    }
    for(const j of [-1,0,1]){
      const a=x+j*w*.49,b=top+14;
      pix(a-3,b,7,12,stone[0]);pix(a-2,b-2,5,2,stone[0]);
      pix(a-2,b+1,4,9,spill);pix(a-1,b,2,10,core);
      pix(a-3,b+5,7,1,stone[2]);pix(a-4,b+12,9,2,stone[5]);
      glow(a,b+4,16,21,'#e894365f')
    }
    lights.push([x,top+19]);
    for(let i=-2;i<=2;i++)course(x+i*w*.46-2,top+5,5,6,3);
    course(x-w-4,top-1,w*2+8,7,4);
    course(x-w-2,top+30,w*2+4,4,3);
    if(high){
      // Lip on each shingle course catches the last light before the rain.
      const roof=round(w*1.73);
      for(let j=0;j<roof;j++){
        const d=round(3+(w+3)*(1-j/roof)**1.38),b=top-2-j;
        pix(x-d,b,2*d,1,stone[0]);pix(x-d,b,d*1.44,1,stone[1]);
        pix(x-d,b,d*.9,1,stone[2]);pix(x-d+1,b,d*.32,1,stone[3]);
        if(j%5===1){pix(x-d,b,d*.94,1,stone[4]);pix(x,b,d,1,stone[2])}
        if(!(j%6))pix(x-d+r(d),b,2,1,stone[4])
      }
      const b=top-roof-15;
      pix(x-1,b,3,16,stone[1]);pix(x-1,b,1,16,stone[5]);pix(x-2,b-1,5,3,stone[6]);
      pennants.push([x+1,b+2])
    }else for(let j=-2;j<=2;j++)course(x-3+j*w*.47,top-9,7,9,3);
    for(let j=0;j<6;j++)crag(x+r(w*2)-w,y+r(5),2+r(7))
  }
  function pyre(x,y,w){
    patch(x,y,w,5,'#1e1420',4);glow(x,y,w*2,18,'#ee38195c');
    for(let i=0;i<w*1.8;i++){
      const a=x+r(w*2)-w,b=y-r(6);
      pix(a,b,2+r(5),2,'#3c1e26');
      pix(a,b,1+r(3),1,pick(['#ac3421','#de4922','#f29439','#bc3721']))
    }
    lights.push([x,y-4])
  }
  function ruin(x,y,w){
    // Burnt roof timbers, broken in the middle, on a low foundation.
    patch(x,y,w+7,8,'#1d1126a6',4);
    for(const d of [-1,1]){
      for(let j=0;j<3;j++)course(x+d*w*.65-w*.34,y-6*j-6,w*.67,6);
      const h=31+r(22);
      pier(x+d*(w-3),y,round(h/6)*6,11);
      stroke(x+d*w,y-h+4,x+d*(w*.52),y-h-12,stone[0],7);
      stroke(x+d*w,y-h+2,x+d*(w*.52),y-h-15,stone[5],2);
      for(let j=0;j<3;j++)stroke(x+d*(w-j*7),y-14,x+d*(w-6-j*7),y-h-r(9)+j*5,stone[0],5,2)
    }
    course(x-w,y-7,w*2,7,3);
    for(let j=0;j<11;j++)crag(x+r(w*2)-w,y+r(8),4+r(7));
    pyre(x,y-7,w-6)
  }
  // Reserve voids for the live rivers. The undergrowth on the margins
  // is painted back-to-front so high limbs can cross the board boundary.
  const layers=[],add=(f,x,y,...args)=>layers.push([y,f,x,...args]);
  const gorge=x=>(wood||watch)&&abs(x-350)<(watch?88:68);
  if(burn&&!wide){
    const sky=c.createLinearGradient(0,-79,0,87);
    sky.addColorStop(0,'#9d3730');sky.addColorStop(.44,'#cd4b23');sky.addColorStop(1,'#ba331300');
    c.fillStyle=sky;c.fillRect(-L,-80,cv.width,170)
  }
  for(let x=-L;x<W+L;x+=14+r(19)){
    if(gorge(x))continue;
    add(pine,x,-8+r(36),43+r(54),treeColors[r(2)]);
    add(pine,x,515+r(70),57+r(67),treeColors[1+r(2)]);
    if(!burn&&r(3))add(pine,x,450+r(24),27+r(36),treeColors[r(3)])
  }
  for(const side of [-1,1])for(let j=0;j<6;j++){
    for(let y=-31;y<605;y+=21+r(29)){
      const x=(side===-1?0:W)+side*(j*29-r(23));
      if(abbey&&(abs(y-104)<39||abs(y-422)<38))continue;
      if(burn&&!r(3))add(snag,x,y,40+r(88));
      else add(pine,x,y,41+r(68),treeColors[j>2?2:r(3)])
    }
  }
  for(let i=0;i<140;i++){
    const side=r(2)?0:W,x=side?r(74)+666:r(74)-40,y=r(490);
    if(abbey&&(abs(y-86)<34||abs(y-376)<36))continue;
    add(r(3)?crag:bush,x,y,5+r(17),treeColors[r(3)])
  }
  for(let i=0;i<145;i++){
    const x=r(806)-53,y=r(2)?r(46)-10:416+r(55);
    if(!gorge(x))add(r(2)?crag:bush,x,y,5+r(16),treeColors[r(3)])
  }
  if(wood){
    add(arch,51,79,36,24);add(arch,642,73,30,22);
    add(arch,-28,337,42,28);add(arch,744,167,36,23);
    for(const [x,y,h] of [[168,42,30],[263,56,36],[493,29,18],[540,50,36],[101,416,36],[269,411,36],[442,430,30],[659,389,30]])add(pier,x,y,h,12);
    add(arch,172,478,42,31);add(arch,541,461,36,27);
    add(cable,201,433,269,378,38,2);add(cable,442,400,514,427,21,1);
    add(cable,75,45,168,13,25,1);add(cable,540,16,620,43,28,1)
  }else if(watch){
    add(watchtower,37,85,57,21);add(watchtower,657,91,60,23);
    add(watchtower,-30,369,67,22,false);add(watchtower,736,308,78,23,true);
    add(watchtower,78,457,66,23,false);add(watchtower,621,461,60,25,true);
    add(watchtower,256,457,48,18,false);add(watchtower,453,455,48,19,false);
    add(cable,38,35,168,-13,41,2);add(cable,490,-24,658,37,52,2);
    add(cable,78,391,256,400,36,3);add(cable,453,407,621,401,34,3)
  }else if(abbey){
    for(const [x,y] of [[77,55],[295,46],[352,58],[409,44],[579,49],[629,48],[204,480],[258,477],[315,477],[368,481],[520,458],[577,461]]){
      add(arch,x,y,x===352?36:30,26,x!==258&&x!==409&&x!==629)
    }
    add(arch,-17,254,42,26);add(arch,728,226,48,29);
    for(const [x,y] of [[150,28],[223,34],[515,45],[111,447],[438,467],[644,458],[626,443]])add(pier,x,y,30+r(4)*6,13);
    for(let i=0;i<38;i++){
      const x=r(590)+55,y=r(2)?r(30):416+r(21);
      add(pier,x,y,12+r(2)*6,6)
    }
  }else{
    for(let i=0;i<34;i++){
      const x=r(730)-16,y=r(2)?r(36)+10:430+r(66);
      add(snag,x,y,38+r(74))
    }
    for(const [x,y,w] of [[64,97,31],[651,90,33],[566,451,32],[120,450,34]])add(ruin,x,y,w);
    for(const [x,y] of [[-18,180],[-17,327],[64,400],[643,385],[729,277],[709,175]])add(snag,x,y,69+r(53));
    for(let i=0;i<21;i++){
      const x=r(710),y=r(2)?r(26)+9:437+r(17);
      add(pyre,x,y,7+r(17))
    }
  }
  if(wide){
    // Charred slopes and broken stands of firs behind the landmarks. Keep
    // this brush pass independent of the ruin, lantern and pennant seeds.
    const resume=seed;
    const haze=burn?'#df4924':abbey?'#408574':watch?'#5782a8':'#3888ac';
    for(let x=-55;x<W+85;x+=77+r(95)){
      const y=-50+r(31);
      glow(x,y,140+r(69),60+r(47),haze+(burn?'cd':'45'));
      if(burn)glow(x+23,y+14,105,39,'#ff952290');
      glow(x,H+47+r(60),137,56,haze+'39')
    }
    for(let row=0;row<2;row++){
      c.globalAlpha=row?.85:.54;
      for(let x=-L+43;x<W+L-43;x+=7+r(11)){
        const ridge=noise(x,row*83,62);
        if(gorge(x))continue;
        const y=round(-52+32*row+17*ridge)+r(14);
        pine(x,y,22+round(55*ridge)+r(25),treeColors[2]);
        pine(x,H+76+row*49+r(27),48+r(50),treeColors[2])
      }
      for(const side of [-1,1]){
        const edge=side===1?W:0;
        for(let y=-13;y<H+134;y+=8+r(11)){
          const x=edge+side*(201-52*row+r(34));
          pine(x,y,61+r(57),treeColors[2])
        }
      }
    }
    c.globalAlpha=1;
    for(let x=-54;x<W+76;x+=68+r(82)){
      if(!gorge(x))glow(x,-13-r(15),110+r(50),42+r(37),haze+(burn?'d7':'38'))
    }
    conifers.clear();seed=resume
  }
  for(const [y,paint,x,...args] of layers.sort((a,b)=>a[0]-b[0]))paint(x,y,...args);
  for(const side of [-1,1]){
    const x=side===1?W:0;
    const fog=burn?'#db562e4f':watch?'#4f82ac46':abbey?'#499d7d39':'#3f92bd42';
    glow(x+45*side,104,116,54,fog);
    glow(x+58*side,313,128,65,fog);
    if(!burn)glow(x+75*side,208,48,174,fog);
    for(let j=0;j<6;j++){
      const y=31+j*97+r(42);
      pine(x+side*(68+r(28)),y,98+r(45),treeColors[2]);
      if(j%2)bush(x+side*(67+r(29)),y-21,24+r(13),treeColors[2])
    }
  }
  if(burn){
    glow(65,60,170,67,'#eb482346');glow(632,59,139,66,'#be452440');
    glow(403,199,110,193,'#3e5f802c');
    for(let i=0;i<13;i++)glow(40+i*54,466+r(22),82+r(77),15+r(14),'#9f605428')
  }else{
    glow(167,476,175,32,watch?'#5499bb28':'#4e96b428');
    glow(498,470,172,43,abbey?'#6fb58832':'#5e9cc030')
  }
  for(let i=0;i<430;i++){
    const x=r(836)-68,y=r(468);
    if(min(x,W-x,y,H-y)>50||gorge(x))continue;
    if(!r(3))tuft(x,y,3+r(6),true);
    else pix(x,y,2+r(4),1,leaf[3+r(2)])
  }
  // Slanted, broken moonlight across the upper banks. Keep the fighting
  // area clear of opaque beams and the storm under a flat overcast.
  if(!watch){
    c.save();c.globalCompositeOperation='screen';
    for(const u of (burn?[131,385,660]:abbey?[135,361,598]:[81,229,465,661])){
      for(let j=0;j<6;j++){
        const x=u+r(56)-21,w=4+r(26),h=151+r(118);
        const col=burn?'#ff611e':abbey?'#80cdae':'#56a4df';
        const g=c.createLinearGradient(x,0,x-h*.51,h);
        if(wide){g.addColorStop(0,col+'00');g.addColorStop(.18,col+'19')}
        else g.addColorStop(0,col+'1d');
        g.addColorStop(1,col+'00');
        c.fillStyle=g;c.beginPath();c.moveTo(x,-36);c.lineTo(x+w,-36);
        c.lineTo(x-h*.51+w*1.45,h);c.lineTo(x-h*.51,h);c.fill()
      }
    }
    c.restore()
  }
  const board=document.createElement('canvas');board.width=W;board.height=H;
  board.getContext('2d').drawImage(cv,L,T,W,H,0,0,W,H);
  return {cv,L,T,board,lights,pennants,spill,id,basalt,noise}
}
// Follow every uninterrupted reach touching the board. Bank edits
// invalidate the small strips, without rebuilding the whole landscape.
function channels(paint){
  const w=FO.world;
  if(paint.owner===w.ground&&paint.version===w.tileVersion)return paint.streams;
  const {TC,TR,tiles}=w,water=FO.terrainById.water.index,step=FO.TILE/2;
  const streams=[];
  for(const lateral of [true,false])for(const near of [true,false]){
    const total=lateral?TR:TC,base=near?0:lateral?TC-1:TC*(TR-1),stride=lateral?TC:1;
    for(let i=0;i<total;){
      if(tiles[base+i*stride]!==water){i++;continue}
      const first=i;
      while(i<total&&tiles[base+i*stride]===water)i++;
      if(i-first<2)continue;
      const center=(first+i)*step*.5,width=(i-first)*step;
      const cached=paint.streams?.find(s=>s.center===center&&s.width===width&&s.lateral===lateral&&s.near===near);
      streams.push(cached||makeReach(center,width,lateral,near,paint.noise))
    }
  }
  paint.owner=w.ground;paint.version=w.tileVersion;paint.streams=streams;
  return streams
}
function makeReach(center,width,lateral,near,noise){
  const wide=FO.flags.horizon,len=144,w=width/2,pad=w+49,fall=!lateral&&!near&&w>21;
  const strip=document.createElement('canvas');
  strip.width=lateral?len:2*pad;strip.height=lateral?2*pad:len;
  const g=strip.getContext('2d');
  let seed=center*19+width*503+(near?743:113);
  const r=n=>floor(n*(seed=seed*16807%2147483647)/2147483647);
  const px=(x,y,a,b,col)=>{
    g.fillStyle=col;
    if(lateral)g.fillRect(near?len-y-b:y,pad+x,b,a);
    else g.fillRect(pad+x,near?len-y-b:y,a,b)
  };
  const drift=d=>fall?round(sin(d*.15)*min(1,d*.1)):round(min(1,d*(wide?.036:.12))*(sin(d*.05+center)*9+4*sin(d*.11)));
  const aqua=['#102843','#193c5b','#19496a','#1b5578','#236987','#2d8399','#54acb7','#86d0cb'];
  for(let d=0;d<len;d++){
    if(wide){
      // Keep glints horizontal as a stream turns the corner. Long, shared
      // colour patches carry the moonlit shallows out between the trees.
      const mid=drift(d),half=round(w*(1-.001*d)+noise(d,center,5)*2-1);
      px(mid-half-2,d,2*half+4,1,'#2e4057');
      px(mid-half-1,d,2*half+2,1,aqua[0]);
      let start=-half,last;
      for(let j=-half;j<half;j++){
        const x=lateral?(near?-d:700+d):center+mid+j,y=lateral?center+mid+j:(near?-d:440+d);
        const ripple=noise(.103*x+2,.55*y);
        const v=noise(.046*x+.028*y,.063*y+7)+.7*ripple+.35*noise(.019*x+22,.038*y+8);
        const bank=min(j+half,half-j-1);
        const tone=bank===0?1:bank<3?(ripple>.65?6:ripple>.41?5:3):
          v<.54?1:v<.94?2:v<1.26?3:v<1.56?4:5;
        if(last!==tone){
          if(j>start)px(mid+start,d,j-start,1,aqua[last]);
          start=j;last=tone
        }
      }
      px(mid+start,d,half-start,1,aqua[last]);
      if(!r(2))px(mid-half+3+r(2*half-10),d,lateral?1:2+r(4),lateral?1+r(4):1,aqua[4+r(3)]);
      continue
    }
    const a=drift(d),b=round(w*(1-.001*d)-r(3));
    px(a-b-6,d,2*b+12,1,'#0d1b31');
    px(a-b,d,2*b,1,aqua[1]);
    const cut=1+r(3);
    px(a-b+cut,d,2*b-2*cut,1,aqua[2]);
    for(let j=-b+3+r(6);j<b-6;j+=3+r(8)){
      const v=sin(d*.24+j*.11)+sin(d*.16-j*.15)+r(4)*.28;
      if(v<-.4)continue;
      px(a+j,d,lateral?1:2+r(6),lateral?1+r(6):1,aqua[v>1.7?4:3])
    }
    if(!r(2))px(a-b+5+r(2*b-12),d,lateral?1:2+r(4),lateral?1+r(4):1,aqua[4+r(3)]);
    if(!r(2))px(a-b,d,2,1,aqua[5]);if(!r(3))px(a+b-2,d,2,1,aqua[5])
  }
  if(lateral&&!wide)for(let i=0;i<3*width;i++){
    const y=r(len),x=drift(y)+r(width-9)-w+3;
    px(x,y,1,3+r(6),aqua[r(6)?2+r(3):5+r(2)])
  }
  // Rock ribs frame the channels. Turn the downstream sill into a
  // cataract, with separated ribbons of water in front of the rock.
  if(fall){
    px(-w-4,18,width+8,len,'#10233d');
    for(let j=-w+1;j<w-3;){
      const band=2+r(7),k=r(3),lip=13+round(3*sin(j*.055))+r(3);
      px(j,lip,band,len,aqua[2+k]);
      px(j,lip,band-1,18+r(33),aqua[3+k]);
      px(j,lip,band,3+r(6),aqua[4+k]);
      px(j,lip-2,band,3,aqua[5+k]);
      if(!r(3))px(j,lip-1,1,22+r(21),aqua[5]);
      for(let m=0;m<5;m++)px(j+r(band),lip+r(78),1,2+r(14),aqua[3+r(3)]);
      j+=band
    }
  }
  for(const side of [-1,1])for(let i=0;i<54;i++){
    const y=3+r(len-7),h=4+r(13),x=drift(y)+side*(w+4+r(33));
    if(lateral){
      const height=ceil(h*.68);
      for(let j=0;j<height;j++){
        const b=round(h*(.78-.38*((height-j)/height)**3));
        px(x+j,y-b,1,b*2,'#102431');
        px(x+j,y-b,1,b,j<height*.4?'#335360':'#1d3648');
        if(j<height*.24)px(x+j,y-b,1,floor(b*1.6),j?'#435f67':'#548180')
      }
      if(r(2))px(x-1,y-3,2,6,'#387660');
      continue
    }
    for(let j=0;j<h;j++){
      const b=round(h*(.8-.38*((h-j)/h)**3));
      px(x-b,y+j,b*2,1,'#0e1b2d');
      px(x-b,y+j,b,1,j<h*.4?'#254458':'#182a40');
      if(j<h*.24)px(x-b,y+j,b*1.5|0,1,j?'#335569':'#426372')
    }
    if(!r(2))px(x-4,y-1,5,2,'#245656')
  }
  if(fall){
    for(let j=0;j<width*.72;j++){
      const x=pad-w+r(width),y=61+r(26)+round(7*sin(x*.17)),s=7+r(19),fog=g.createRadialGradient(x,y,0,x,y,s);
      fog.addColorStop(0,'#8ddcec2b');fog.addColorStop(1,'#8ddcec00');
      g.fillStyle=fog;g.fillRect(x-s,y-s,s*2,s*2)
    }
    for(let i=0;i<width*1.6;i++)px(r(width+18)-w-9,57+r(19),2+r(4),1,'#b5ecff51')
  }
  const fade=(x,y,u,v)=>{
    const a=g.createLinearGradient(x,y,u,v);
    a.addColorStop(0,'#000');a.addColorStop(1,'#0000');
    g.fillStyle=a;g.fillRect(0,0,strip.width,strip.height)
  };
  g.globalCompositeOperation='destination-in';
  if(lateral){
    fade(near?len-21:21,0,near?0:len,0);
    fade(0,37,0,0);fade(0,2*pad-37,0,2*pad)
  }else{
    fade(0,near?len-25:39,0,near?0:len);
    fade(37,0,0,0);fade(2*pad-37,0,2*pad,0)
  }
  return {strip,center,width,lateral,near,fall,
    x:lateral?(near?-len:700):center-pad,y:lateral?center-pad:near?-len:440}
}
function mist(c,s,t,visible){
  if(!s.fall||!visible(s.center*2,947,s.width+55))return;
  const count=min(62,s.width*.6);
  for(let i=0;i<count;i++){
    const j=(i*17.31)%(s.width-9)-.5*s.width+4;
    const q=(t*(1.1+.25*sin(i*47))+i*.617)%1;
    const x=round(s.center+j+sin(q*4+i)*1.1);
    const y=round(440+13+3*sin(j*.055)+q*(33+31*q));
    c.globalAlpha=(1-q)*.44;
    c.fillStyle=i%2?'#b6f0f3':'#78def9';
    c.fillRect(x*2,y*2,2,2+round(q*18));
    if(i%3===2)c.fillRect(x*2+2,y*2,4,2);
    c.globalAlpha=(1-q)*.35;
    c.fillRect(x*2+round(10*q*sin(i)),1008-round(sin(q*PI)*18),2,2)
  }
  c.globalAlpha=1
}
function margins(c,W,H,scene){
  const paint=evening(scene),{cv,L,T,basalt}=paint;
  if(FO.flags.horizon&&fine.horizon){
    fine.horizon.draw(c,W,H,cv,L,T,700,440);
    if(scene===4){
      c.save();c.scale(W/700,H/440);
      for(const s of channels(paint))c.drawImage(s.strip,s.x,s.y);
      c.restore()
    }
    return
  }
  c.save();c.scale(W/700,H/440);
  c.fillStyle=basalt;c.fillRect(-800,-700,2300,1840);
  c.drawImage(cv,-L,-T);
  if(scene===4)for(const s of channels(paint))c.drawImage(s.strip,s.x,s.y);
  c.fillStyle=scene===5?'#160c2134':'#0b112c39';
  c.fillRect(-800,-700,2300,1840);
  c.restore()
}
// Animate only the edge props. The art, collision map and simulation
// clock are independent, and replacing a tile occludes its light.
function ambient(c,now,visible){
  const {scene}=FO.world.ground||{};
  if(scene!==4&&scene!==5)return;
  const paint=evening(scene),{lights,pennants,spill,id}=paint,burn=id==='burn';
  const w=FO.world;
  const covered=(x,y)=>x>=0&&x<700&&y>=0&&y<440&&w.tiles[floor(y*2/FO.TILE)*w.TC+floor(x*2/FO.TILE)];
  const t=fine.vfx.reduced?0:floor(now*16)/16,glow=FO.glowSprite(spill);
  c.save();c.imageSmoothingEnabled=false;
  if(scene===4)for(const s of channels(paint))mist(c,s,t,visible);
  for(const [x,y] of pennants){
    if(!visible(2*x,2*y,78)||covered(x,y))continue;
    for(let i=0;i<32;i++){
      const k=i/32,sway=sin(t*6-k*7+x);
      const a=2*(x+i),b=2*round(y+k*(sway*3+2)+sin(t*3-k*4)*k*2);
      c.fillStyle=sway>.5?'#914b46':sway>-.33?'#733644':'#4d2336';
      c.fillRect(a,b,2,k>.66&&k<.95?8:12);
      c.fillStyle=sway>0?'#d49c60':'#9e6949';c.fillRect(a,b,2,2)
    }
  }
  c.globalCompositeOperation='lighter';
  for(const [x,y] of lights){
    if(!visible(x*2,y*2,67)||covered(x,y))continue;
    const pulse=.5+.26*sin(t*3.64+y)+.22*sin(t*1.75+x);
    c.globalAlpha=.08+pulse*.22;
    c.drawImage(glow,x*2-39,y*2-38,78,76);
    if(burn){
      c.drawImage(glow,x*2-56,y*2-24,112,48);
      for(let j=0;j<4;j++){
        const q=(t*(.46+.07*j)+x*.0123+y*.02+j*.54)%1;
        const u=x-8+j*4+q*16+sin(q*7+j)*3,v=y-q*(23+j*5);
        c.globalAlpha=(1-q)*.72;c.fillStyle=j%2?'#ffc247':'#fa5d28';
        c.fillRect(round(u)*2,round(v)*2,2,2+(q<.18?2:0))
      }
    }
  }
  c.restore()
}
fine.night={
  lamps,ambient,
  art(scene){return evening(scene).board},
  ground(c,scene){
    if(FO.flags.atlas)return c.drawImage(evening(scene).board,0,0);
    if(!atlas)paint();
    c.drawImage(atlas,tx,ty,700,440,0,0,700,440);
    if(scene===5){c.fillStyle=dusk(c,440);c.fillRect(0,0,700,440)}
  },
  edges(c,W,H,ground){
    if(FO.flags.atlas&&fine.daylight?.edges(c,W,H,ground))return;
    const scene=FO.world.ground?.scene;
    if(FO.flags.atlas&&(scene===4||scene===5))return margins(c,W,H,scene);
    if(!atlas)paint();
    c.save();
    c.drawImage(atlas,-tx*W/700,-ty*H/440,atlas.width*W/700,atlas.height*H/440);
    if(FO.world.ground?.scene===4){riverEdge(c,H,-1);riverEdge(c,H,1)}
    if(FO.world.ground?.scene===5){
      c.fillStyle=dusk(c,H);c.fillRect(-W,-H,W*3,H*3);
      c.fillStyle='#11122022'
    }else c.fillStyle=FO.world.ground?.scene===4?'#09132b55':'#0a1021bd';
    c.fillRect(-W,-H,W*3,H*3);c.restore()
  }
};
})(window.FO);
