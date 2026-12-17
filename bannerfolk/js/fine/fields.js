(function(FO){
'use strict';
if(!FO.fine)return;
const backgrounds=[];
FO.fine.ground=function(scene){
  if(FO.flags.atlas){
    if((scene===4||scene===5)&&FO.fine.night?.art)return FO.fine.night.art(scene);
    if(scene>=0&&scene<4&&FO.fine.daylight)return FO.fine.daylight.ground(scene);
  }
  if(!backgrounds[scene]){
    const cv=document.createElement('canvas');cv.width=700;cv.height=440;
    if(scene===4||scene===5)FO.fine.night.ground(cv.getContext('2d'),scene);
    else landscape(cv.getContext('2d'),scene);
    backgrounds[scene]=cv;
  }
  return backgrounds[scene]
};
// Paint each field just once on a half-resolution canvas. One terrain pixel
// spans two world units, so the characters always have the finer silhouette.
// A sparse layer of falling leaves, winter flurries or lights above the marsh.
// Motion and palette are local to a scene. They never use the game's dice.
const stillAir=window.matchMedia?.('(prefers-reduced-motion: reduce)');
FO.fine.weather=function(c,clock){
  const scene=FO.world.ground?.scene;
  if(scene==null||scene>=4||stillAir?.matches)return;
  if(FO.flags.atlas&&FO.fine.daylight)return FO.fine.daylight.weather(c,clock,scene);
  const marsh=scene===1, snow=scene===2, n=scene===3?36:108;
  const {round,sin,cos}=Math;
  c.save();
  for(let i=0;i<n;i++){
    const a=clock+i*23.1;
    const x=(i*829+(marsh?1:13)*clock)%FO.W+sin(a*.71)*10;
    const y=(i*217+clock*(marsh?0:snow?32:21))%FO.H+cos(a)*5;
    if(x<4||x>=FO.W-6||y<4||y>=FO.H-6)continue;
    if(scene===3&&x>190&&x<FO.W-190&&y>130&&y<FO.H-130)continue;
    c.fillStyle=marsh?sin(3*a)>.4?'#9effccdc':'#82deac59':snow?'#ffffffbf':i%2?'#ffba55a5':'#ed823494';
    c.fillRect(round(x),round(y),snow||marsh?2:round(3+cos(a*4)*2),2)
  }
  c.restore()
};
function landscape(c,scene) {
  const W=700,H=440,night=scene===1,ice=scene===2;
  let seed=5327+scene*233;
  const {abs,sin,cos,round,sqrt,floor,max,min}=Math;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647), r=n=>floor(n*rnd()), pick=a=>a[r(a.length)];
  const px=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(round(x),round(y),round(w),round(h))};
  function oval(x,y,w,h,f,k=0){
    for(let j=-round(h);j<=round(h);j++){
      let d=w*sqrt(max(0,1-(j/(h+.45))**2));px(x-d-r(k),y+j,1+2*d+r(k),1,f)
    }
  }
  function line(x,y,u,v,f,w=1){
    const n=max(1,round(max(abs(x-u),abs(y-v))));
    for(let i=0;i<=n;i++)px(x+(u-x)*i/n,y+(v-y)*i/n,w,w,f)
  }
  const map=Array.from({length:8192},rnd);
  function noise(x,y,w){
    x/=w;y/=w;
    const i=floor(x),j=floor(y),a=x-i,b=y-j,at=(u,v)=>map[(u+v*137)&8191];
    return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b;
  }
  const paint=[
    ['#79574c','#956442','#ad7748','#b8854b','#c99451','#ce9c59','#d2a65f','#dab26b','#deb877'],
    ['#20233e','#232945','#293955','#30405b','#344b61','#365366','#39596a','#3d5e6e','#43646c'],
    ['#425577','#53678d','#647e9d','#7294ad','#81a0b7','#8eacc0','#9bb9ca','#a8c7d3','#b6cfd8'],
    ['#455960','#526869','#667770','#717e72','#788477','#7f8877','#858c78','#89917a','#90947c']
  ][scene];
  const path=x=>220+sin(x*.021)*8+cos(x*.033)*5;
  const bank=(x,y)=>abs(y-path(x))-sin(x*.04+y*.015)*10-noise(x,y,24)*21;
  const water=['#203452','#203a57','#254663','#285273','#306087'];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const d=bank(x,y), z=noise(x,y*1.5,35)*4.3+noise(x,y*1.4,14)*2+noise(x,y*2,6)*1.2+rnd()*.42;
    let color=paint[min(8,floor(z+(d<77?1:0)))];
    if(night&&d>64&&noise(x,y,65)>.47)color=water[floor(noise(x,y*4,26)*5)];
    if(ice&&d>60)color=paint[min(8,round(z+1.45))];
    if(!scene&&d<44)color=pick(['#ba865d','#bd885f','#bd885f','#c18d61']);
    px(x,y,1,1,color);
  }
  const shade=night?'#12112662':ice?'#293e6b61':'#6b383d48';
  for(let i=0;i<(scene===3?3400:7800);i++){
    const x=r(W),y=r(H),gap=bank(x,y),l=2+r(gap>64?13:6);
    px(x,y,l,1,r(2)?'#27213a13':'#ffefc927');
    if(night&&gap>64&&r(10)===0)px(x-3,y+1,l+3,1,'#71d5d960');
  }
  // Long seams and worn corners on the old road. Leave bare earth down the middle.
  if(!scene){
    for(const dy of [-42,-30,22,34])for(let x=0;x<700;){
      const y=path(x)+dy+r(3),w=11+r(13);
      if(r(6)){
        px(x+1,y,w-2,10,'#8a5b4c88');px(x,y+1,w,7,'#ae7960');
        px(x+1,y-1,w-3,8,pick(['#c19070','#bb876b','#ca9670','#b78c71']));
        px(x+1,y-1,w-3,1,'#e2ae7c');px(x+2,y+6,w-2,1,'#724b4f66');
        if(!r(3))line(x+w*.6,y,x+w*.5,y+4,'#8a5d5359')
      }x+=w+1
    }
    for(let i=0;i<520;i++){
      const x=r(W),y=path(x)+r(120)-60;px(x,y,4+r(9),1,'#96574240');
    }
  }
  function stone(x,y,h) {
    const palette=scene===3?['#32334a','#4d5060','#747571','#a4a089']:night?['#171934','#34314c','#4d4e65','#687594']:ice?['#2d385d','#485581','#778baf','#c9e6f0']:['#663f41','#884e40','#a96249','#dd9663'];
    oval(x+2,y,h+2,h*.29,shade,1);
    for(let i=0;i<h;i++){
      let w=round((1-i/h*.56)*h);
      px(x-w,y-i,2*w,1,palette[0]);px(x-w+1,y-i,1.3*w,1,palette[1]);px(x-w+1,y-i,w*.54,1,palette[2]);
    }
    oval(x-h*.08,y-h,h*.52,h*.26,palette[3],1)
  }
  function pine(x,y,h){
    oval(x+h*.14,y,.31*h,h*.08,shade,2);
    px(x-2,y-h*.73,5,h*.75,'#323250');
    for(let k=0;k<6;k++){
      let b=y-h*(.1+.13*k),w=h*(.31-.034*k);
      for(let j=0;j<w*1.48;j++){
        const d=w-j*.68;
        px(x-d,b-j,2*d+2,1,ice?'#202e50':'#17293e');px(x-d+1,b-j,1.6*d,1,ice?'#2c4766':'#213e49');
        if(j>w*.19)px(x-d,b-j,d*1.25+1,1,ice?'#536884':'#305453');
        if(j>w*.32){
          px(x-d-1-r(2),b-j,2*d,1,ice?'#94adc7':'#3f6759');px(x-d-1,b-j,d*(1+rnd()*.69),1,ice?'#d1e7ea':'#578160')
        }
      }
    }
    line(x,y-h,x-2,y-h+5,ice?'#f3faff':'#96a761',2)
  }
  function oak(x,y,h){
    const w=h*.47;
    oval(x+w*.45,y,w,.22*w,shade,3);
    line(x,y,x-3,y-h*.73,'#502939',6);line(x,y-2,x-4,y-h*.7,'#a25b41',2);
    for(let side of [-1,1])line(x,y-.28*h,x+side*w*.68,y-.57*h,'#66313a',3);
    const colors=r(3)?['#682d3a','#9e3730','#d85728','#ed8127','#ffc259']:['#863938','#ae532d','#e38925','#f9b631','#ffdc76'];
    for(let j=0;j<12;j++){
      const a=x+sin(j*2.4)*w*.68*(1-j*.06),b=y-h*.52-j*.03*h,v=w*(.26+rnd()*.35);
      oval(a,b,v,v*.7,colors[0],2);
      oval(a-1,b-v*.18,v*.95,v*.68,colors[1],1);
      oval(a-2,b-v*.34,v*.83,v*.53,colors[2],2);
      for(let q=0;q<v*2;q++)px(a+r(v*1.5)-v*.95,b-v*.72+r(v*.44),2+r(4),2,colors[3+r(2)])
    }
  }
  function toadstool(x,y,h){
    oval(x+2,y,h*.64,h*.22,'#0d172975',1);
    line(x,y,x-2,y-h*.72,'#211d42',4);line(x+1,y-1,x-1,y-h*.71,'#8771a1',2);
    const t=y-h*.75,w=h*.63;
    oval(x,t,w,h*.29,'#211b46');oval(x,t-1,w-1,h*.2,'#a64c98');
    oval(x,t-3,w*.8,h*.31,'#684394');oval(x-1,t-4,w*.7,h*.27,'#8761bf');
    px(x-w*.39,t-5,w*.45,2,'#dca4f8');px(x+1,t-3,2,2,'#ffc6f2')
  }
  function pillar(x,y,h) {
    oval(x,y,21,6,shade,2);
    for(let j=0;j<h;j+=7){
      let w=j===0||j>h-8?23:17;
      px(x-w*.5,y-j-7,w,8,'#171a36');px(x-w*.5,y-j-7,w*.72,7,'#393658');
      px(x-w*.5,y-j-7,2,6,'#665982');px(x-w*.5,y-j-7,w*.92,1,'#575077');
    }
    oval(x,y-h-3,10,2,'#746682');
    for(let i=-6;i<=6;i++)px(x-3+abs(i)*.5,y-h-14+i,7-abs(i),1,i<0?'#70f1f2':'#3696bb');
    line(x-1,y-h-18,x-3,y-h-13,'#cbfcff')
  }
  const objects=[];
  for(let i=0;i<4200;i++){
    const x=r(W),y=r(H),d=bank(x,y);
    if(scene===3){
      const margin=min(x,W-x,y*1.9,(H-y)*1.9);
      if(margin<noise(x,y,50)*114+noise(x,y,18)*50&&r(3)===0){
        for(let j=0;j<5;j++){
          const a=x+r(12),b=y+r(5),h=1+r(5),dx=r(5)-2;
          line(a,b,a+dx,b-h,'#4559567c');px(a+dx,b-h,2,1,'#bbc78381');
          if(!r(16))px(a+dx,b-h,2,2,'#e4bc6d')
        }
      }
      continue
    }
    if(d<(night?51:63)&&r(22))continue;
    if(ice&&d<60){px(x,y,2+r(7),1,'#d8f8ff69');continue}
    if(ice)oval(x,y,3+r(5),1,'#dfedf67d');
    else if(night&&d>65&&noise(x,y,65)>.47){if(!r(6))oval(x,y,3+r(4),2,'#35676b');continue}
    else{
      const col=night?['#183451','#22516a','#358181','#5ba88c']:['#88402f','#b06929','#e39b35','#ffcb5a'];
      for(let j=0;j<4;j++){
        let a=x+r(5),b=y+r(3),h=2+r(4);line(a,b,a+r(5)-2,b-h,col[j]);px(a,b-h,1,1,col[3])
      }
    }
    if(d<55||r(5))continue;
    let h=5+r(15),fn=stone;
    if(ice&&r(3)===1){fn=pine;h+=19+r(38)}
    if(!scene&&r(5)===1){fn=oak;h+=25+r(30)}
    if(night&&r(3))fn=toadstool;
    if(y<220?y<(scene?129:101):y-h>(scene?302:342))objects.push({x,y,h,fn})
  }
  if(scene===3){
    // Frame the clearing. Keep the middle clear even on a smaller board.
    for(let i=0;i<92;i++){
      let x=r(W), y=r(2)?r(22):H-r(14);
      if(i%3===0){x=r(2)?r(48):W-r(48);y=r(H)}
      const h=5+r(10);
      objects.push({x,y,h,fn:stone})
    }
    for(let i=0;i<175;i++){
      const left=r(2),bottom=r(2);
      const x=i%3?r(W):left?r(31):W-r(31);
      const h=26+r(40),y=i%3?bottom?H+h*.75+r(15):r(28)+10:r(H);
      const nearCorner=min(x,W-x)<95;
      if(nearCorner||i%5||x>240&&x<460)objects.push({x,y:y+(bottom?-1:1)*(nearCorner?r(20):0),h,fn:!r(6)?oak:pine})
    }
  }
  if(night)for(const x of [110,185,251,443,516,589])for(const y of [117,370])objects.push({x,y:y+r(17),h:29+r(17),fn:pillar});
  objects.sort((a,b)=>a.y-b.y).forEach(o=>o.fn(o.x,o.y,o.h));
  if(ice){
    for(let i=0;i<12;i++){
      let x=r(W),y=pick([142,278])+r(22),d=r(2)?1:-1;
      for(let k=0;k<6;k++){
        const u=x+5+r(10),v=y+d*r(7);
        line(x,y,u,v,'#4461868a');line(x,y+1,u,v+1,'#e1ffff94');x=u;y=v;d=-d
      }
    }
  }
  const edge=c.createRadialGradient(350,210,88,350,223,405);
  edge.addColorStop(0,'#14142700');edge.addColorStop(.62,'#19153316');edge.addColorStop(1,'#18142b9a');
  c.fillStyle=edge;c.fillRect(0,0,W,H);
}

// Standards and camp lights belong to the field. Bridge lights follow
// the editable terrain, even if the player moves or builds a crossing.
const camps={
  night:{lamps:[[148,301],[1252,301],[148,550],[1252,550]],standards:[[173,464,-1],[1227,464,1]]},
  storm:{lamps:[[148,301],[1287,340],[148,550],[1287,550]],standards:[[111,464,-1],[1282,496,1]]}
};
FO.fine.camp=ground=>FO.flags.coherence&&ground.camp||camps[ground.storm?'storm':'night'];
function nightField(scene,storm=false){
  const ground=FO.world.ground={scene};
  if(storm)ground.storm=true;
  if(FO.flags.coherence)ground.camp=FO.fine.camp(ground)
}

// The same painted backdrop can host several editable formations.
function encounter(id,name,blurb,scene,place){
  return {id,name,blurb,scene,build(b){
    FO.world.ground={scene,encounter:id};
    function rank(type,side,cols,rows,x,dx,dy,offset=0){
      for(let col=0;col<cols;col++)for(let row=0;row<rows;row++)
        FO.spawn(type,x+(side?1:-1)*dx*col,440+(row-(rows-1)*.5)*dy+col%2*offset,side)
    }
    place(rank,b)
  }}
}
FO.scenarios.unshift(
  encounter('stampede','Stampede','65 vs 39  ·  Shields and boars',0,r=>{
    r('shielder',0,5,13,549,48,33);
    for(let i=-6;i<=6;i++)for(let k=0;k<3;k++)FO.spawn('boar',835+Math.abs(i)*24+k*67,440+i*34,1)
  }),
  encounter('chain','Chain Reaction','10 vs 30  ·  Wizards and slimes',1,r=>{
    r('wizard',0,2,5,530,70,68,23);
    r('slime',1,3,10,846,67,45,20)
  }),
  encounter('thaw','The Thaw','1 vs 30  ·  Fire dragon and snowmen',2,r=>{
    r('dragon',0,1,1,449,0,0);
    r('snowman',1,3,10,864,55,39,9)
  }),
  encounter('crossing','The Crossing','55 vs 55  ·  Vanguard and revenants',3,r=>{
    r('knight',0,1,14,504,0,44);
    r('viking',0,1,12,436,0,48);
    r('ninja',0,1,11,366,0,56);
    r('medic',0,1,6,294,0,98);
    r('archer',0,1,12,222,0,53);
    r('troll',1,1,5,887,0,127);
    r('mummy',1,1,9,965,0,70);
    r('imp',1,1,21,1037,0,29);
    r('ghost',1,1,14,1106,0,44);
    r('banshee',1,1,6,1177,0,98)
  })
);
// Three lanes. These are ordinary terrain tiles, so the same water, sight,
// pathfinding and road bonuses apply when the player edits the encounter.
FO.scenarios.unshift({
  id:'night', name:'Night Crossing', blurb:'55 vs 55  ·  Three bridges', scene:4,
  build(b){
    nightField(4);
    for(let row=0;row<44;row++){
      const c=35-Math.round(1.65*Math.sin(row*.14));
      b.box('water',c-4-(row%11===3?1:0),row,c+4+(row%9===0?1:0),row+1)
    }
    for(const [x,y,h] of [[27,9,4],[29,19,6],[30,31,4]])b.box('road',x,y,x+12,y+h);
    for(const [x,y] of [[31,1],[39,4],[41,27],[30,28],[32,38],[35,39],[37,40],[40,40]])b.box('rock',x,y,x+1,y+1);
    for(const flip of [false,true]){
      for(const [x,y,w,h] of [[8,2,4,3],[11,3,3,2],[20,2,3,2],[24,4,2,2],[21,15,4,2],[23,16,3,2],[10,28,5,2],[8,29,3,2],[21,38,4,3],[19,39,3,3],[5,36,3,3],[4,9,3,4]]){
        const i=flip?70-x-w:x;
        b.box('trees',i,y,i+w,y+h)
      }
      for(const [x,y,w,h] of [[13,14,4,3],[20,27,6,2],[17,26,4,2],[10,37,4,2],[19,5,5,2]]){
        const i=flip?70-x-w:x;b.box('grass',i,y,i+w,y+h)
      }
      for(const [x,y,w] of [[26,14,2],[26,17,1],[23,26,3],[12,26,2],[15,16,2],[27,36,1]]){
        const i=flip?70-x-w:x;b.box('wall',i,y,i+w,y+1)
      }
    }
    function line(type,side,x,y,n,dy,sweep=0){
      for(let i=0;i<n;i++){
        const f=i-(n-1)/2;
        FO.spawn(type,x+Math.abs(f)*sweep,y+dy*f,side)
      }
    }
    for(const y of [220,660]){
      line('knight',0,500,y,5,34,-10);line('viking',0,423,y,4,36,-8);
      line('lion',0,370,y,1,0);line('valkyrie',0,351,y-55,1,0);line('ninja',0,351,y+55,1,0);line('archer',0,241,y,3,48,-10);
      line('wizard',0,300,y-28,1,0);line('medic',0,300,y+28,1,0);
      line('troll',1,933,y,2,77);line('harpy',1,1014,y,4,39,9);
      line('imp',1,883,y,5,30,9);line('ghost',1,1096,y,4,36,9);
      line('banshee',1,1175,y,2,76)
    }
    line('shielder',0,534,440,6,32,-9);line('knight',0,448,440,5,37,-7);
    line('archer',0,252,440,4,46,-8);line('wizard',0,329,440,2,60);
    line('firewizard',0,387,440,2,54);line('medic',0,351,440,2,148);
    line('ogre',1,957,440,1,0);line('mummy',1,1053,440,4,45,5);
    line('necromancer',1,1139,440,2,98);line('skeleton',1,844,440,8,25,5);
    line('imp',1,899,440,6,33,3)
  }
});
// A second front for the fire and water systems. All ignition, spread
// and extinguishing come from the same rules as an edited sandbox.
FO.scenarios.splice(5,0,{
  id:'firebreak',name:'Firebreak',scene:5,blurb:'Dragon fire  ·  Water wizards',
  build(b){
    nightField(5);
    for(const flip of [false,true]){
      const patch=(name,x,y,w,h)=>{
        if(flip)y=44-y-h;
        b.box(name,x,y,x+w,y+h)
      };
      for(const [x,y,w,h] of [[12,4,5,3],[16,5,6,2],[24,6,4,3],[29,5,4,5],[34,4,3,3],[39,6,6,3],[47,4,9,3],[55,6,5,4],[31,15,5,3],[34,17,3,2],[37,14,2,3],[29,16,2,2],[32,11,3,2]])patch('trees',x,y,w,h);
      for(const [x,y,w,h] of [[29,10,3,3],[30,13,5,2],[34,9,2,3],[35,11,3,3],[31,18,3,2],[34,19,2,3],[40,14,3,2]])patch('grass',x,y,w,h);
      patch('water',37,18,6,2);patch('water',39,17,5,2);
      patch('rock',37,19,1,1);patch('rock',42,17,1,1);
      patch('barricade',36,10,1,5);
      patch('wall',39,9,3,1);patch('wall',39,10,1,2);
    }
    FO.spawn('dragon',516,440,0);
    for(const d of [-1,1]){
      const band=(type,team,x,offset,n,step)=>{for(let j=0;j<n;j++)FO.spawn(type,x+8*(j%2),440+d*(offset+j*step),team)};
      band('firewizard',0,422,74,4,48);
      band('imp',0,551,67,5,36);
      band(FO.units.drg_scorcher?'drg_scorcher':'firewizard',0,350,171,1,1);
      band('waterwizard',1,828,30,5,43);
      band('shielder',1,788,21,2,32);
      band('shielder',1,787,146,3,38);
      band('crossbow',1,929,28,5,43);
      band('archer',1,990,21,6,41);
      band('medic',1,881,64,2,102)
    }
  }
});
// The central bridge is the only way across for ground troops. The old
// abutments leave room for fliers to peel away from the first charge.
FO.scenarios.splice(6,0,{
  id:'storm',name:'Stormwatch',scene:4,blurb:'One bridge  ·  A shield wall in the rain',
  build(b){
    nightField(4,true);
    for(let y=0;y<44;y++){
      const bend=Math.round(1.7*Math.sin((y-22)*.22));
      const gorge=Math.abs(y-22)<=6;
      const west=gorge?30:29+bend-(y%8<2?1:0),east=gorge?40:41+bend+(y%9>6?1:0);
      b.box('water',west,y,east,y+1)
    }
    b.box('road',29,17,41,27);
    for(const [x,y] of [[31,1],[37,3],[41,5],[31,9],[33,11],[38,11],[39,12],
                        [31,14],[37,29],[32,32],[35,33],[43,32],[31,37],[39,39],[36,42]]){
      b.box('rock',x,y,x+1,y+1)
    }
    for(const side of [0,1]){
      const bank=(name,x,y,w,h)=>{
        if(side)x=70-x-w;
        b.box(name,x,y,x+w,y+h)
      };
      for(const [x,y,w,h] of [[7,2,6,3],[12,3,5,4],[21,1,4,4],[25,3,3,3],[23,6,4,2],
        [3,11,4,3],[5,30,3,4],[12,34,6,3],[19,36,4,4],[21,39,6,3],[25,35,3,2]]){
        bank('trees',x,y,w,h)
      }
      for(const y of [10,33]){
        bank('wall',25,y,4,1);
        bank('wall',25,y===10?9:34,1,1);
        bank('grass',17,y-1,6,2)
      }
      bank('wall',26,15,2,1);bank('wall',26,28,2,1);
      bank('grass',19,13,4,2);bank('grass',21,29,3,2)
    }
    const line=(id,team,x,n,step,bend=0,center=440)=>{
      for(let i=0;i<n;i++){
        const j=i-(n-1)*.5;
        FO.spawn(id,x+Math.abs(j)*bend,center+j*step,team)
      }
    };
    line('shielder',0,547,8,33,-3);
    line('shielder',0,502,9,33,-3);
    line('knight',0,451,8,35,-4);
    line('viking',0,396,7,40,-3);
    line('medic',0,341,5,53);
    line('archer',0,293,9,34,-5);
    line('wizard',0,222,2,65);
    line('boar',1,859,7,34,15);
    line('boar',1,925,8,34,11);
    line('shielder',1,1008,7,36,7);
    line('ogre',1,1092,1,0);
    line('crossbow',1,1164,7,47,7);
    for(const flank of [-1,1]){
      const y=440+flank*184;
      line('firearcher',0,347,3,32,0,y);
      line('valkyrie',0,486,2,45,0,y+flank*17);
      line('catapult',0,241,1,0,0,y);
      line('archer',1,1066,4,31,0,y);
      line('harpy',1,959,5,34,0,y+flank*19);
      line('troll',1,1102,2,72,0,440+flank*81);
      line('skeleton',1,1255,5,34,0,440+flank*105);
      line('medic',1,1211,1,0,0,440+flank*65)
    }
  }
});
if(FO.flags.exchanges)FO.scenarios.splice(7,0,
  encounter('snapback','Snapback','Frogs and slimes  ·  A pride on the hunt',1,r=>{
    // The centre hits elastic bodies first. The outer pairs have a
    // clear line to the frogs, with the lions arriving last.
    r('slime',0,1,5,595,0,55);
    r('frog',0,1,8,539,0,54);
    r('frog_bull',0,1,3,456,0,131);
    r('gorilla',0,1,2,395,0,241);
    r('cub_lioness',1,1,5,815,0,55);
    r('cub',1,1,6,869,0,59);
    r('lion',1,1,4,937,0,118);
    r('minotaur',1,1,2,777,0,379)
  }),
  encounter('faultline','Fault Line','Pikes and giants  ·  A charge across ice',2,(r,b)=>{
    // Staggered shelves leave two slick lanes and a dry centre.
    for(const y of [12,27]){
      b.box('ice',29,y,40,y+5);
      b.box('ice',31,y-1,37,y+6);
      b.box('wall',26,y+1,27,y+4);
      b.box('wall',43,y+1,44,y+4)
    }
    r('pikeman',0,2,7,563,44,34);
    r('viking',0,1,9,464,0,45);
    r('archer',0,1,9,357,0,43);
    r('gorilla',0,1,2,414,0,206);
    r('golem',0,1,2,584,0,291);
    r('rhino',1,1,3,842,0,93);
    r('ogre',1,1,1,980,0,0);
    r('troll',1,1,2,929,0,320);
    r('harpy',1,1,6,1073,0,76)
  })
);
if(FO.flags.ranks)FO.scenarios.splice(9,0,
  encounter('breach','The Breach','Shield wall  ·  Knights in reserve',0,(r,b)=>{
    // The first volley hits the levy between the two banks of shields.
    for(const y of [10,32]){
      b.box('wall',33,y,37,y+2);
      b.box('wall',31,y,33,y+1);
      b.box('wall',37,y+1,39,y+2);
      b.box('rock',32,y+1,33,y+2);
      b.box('rock',38,y,39,y+1)
    }
    for(let i=-4;i<=4;i++)FO.spawn(Math.abs(i)<2?'peasant':'shielder',558,440+i*44,0);
    r('knight',0,1,9,504,0,44);
    r('pikeman',0,1,9,444,0,44);
    r('axeman',1,1,6,842,0,52);
    r('peasant',1,1,7,948,0,44);
    r('crossbow',1,1,6,897,0,36)
  }),
  encounter('fork','The Fork','A ruined causeway  ·  The undead',4,(r,b)=>{
    // The old gate pier divides the column. Leave enough open ground
    // beyond it for the two halves to meet again before the first volley.
    b.box('wall',19,21,23,23);
    b.box('wall',20,20,22,24);
    for(const edge of [0,1]){
      const bank=(id,x,y,w,h)=>{
        if(edge)y=44-y-h;
        b.box(id,x,y,x+w,y+h)
      };
      for(let x=0;x<70;x++){
        const y=5+Math.round(2*Math.sin(.24*x+edge));
        bank('water',x,y,1,3+(x%7<2?1:0))
      }
      bank('trees',12,5,6,3);
      bank('trees',42,2,8,4);
      bank('grass',32,10,5,2);
      bank('wall',18,10,6,1);
      bank('wall',20,11,3,1)
    }
    r('shielder',0,1,10,329,0,40);
    r('viking',0,1,10,286,0,40);
    r('pikeman',0,1,10,243,0,40);
    r('archer',0,1,10,201,0,40);
    r('skel_wall',1,2,12,1081,39,31);
    r('vampire',1,1,10,1159,0,38);
    r('skel_marrow',1,1,10,1198,0,38)
  })
);
})(window.FO);
