/* Bannerfolk · the tile painter for Fine
   Work in terrain pixels (two world units). The renderer already caches the
   ground and canopy separately. Only the short ripples and bubbles are live. */
(function (FO) {
'use strict';
if (!FO.fine) return;
const { floor, ceil, abs, round, min, max, sin, sqrt } = Math;
const world = FO.world, T = FO.TILE, D = T / 2;
const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
const ink = '#121a30', shadow = '#10162f66';
const water = ['#1c415a','#225271','#28647f','#2f7691','#388ca0','#53a7b0','#87c7c6','#c2e6da'];
const moon = ['#10233e','#143557','#19496a','#1b5578','#236987','#2d8399','#54acb7','#86d0cb'];
const lava = ['#672831','#a83229','#cc3f26','#e8531e','#f67421','#ff9d2e','#ffca54','#fff499'];
const ice = ['#496883','#688eab','#8fb4cb','#a4cddf','#b5daec','#c7e7f1','#d8f4fa','#ffffff'];
const mire = ['#233332','#344838','#4b6237','#617d36','#789435','#94a940','#b1cc52','#d7e67a'];
const pit = ['#231c2b','#372a36','#43303a','#51393b','#62453e','#745243','#8c6651','#b38968'];
const dayStone = ['#242434','#393541','#57555b','#747379','#909298','#b4b4ac','#c6c3ad','#e1dcc6'];
const nightStone = ['#10192c','#1d2940','#2e4057','#42566a','#536e80','#6d8793','#92a4a2','#b7c6b7'];
const dayWood = ['#281d2d','#492e32','#77483a','#985b3f','#ad714a','#c58853','#daab6b','#ffe09a'];
const nightWood = ['#15182c','#30233a','#4d323e','#633d40','#7f4f43','#99634d','#bd8458','#edc477'];
const meadow = ['#18273a','#1d3b3e','#265145','#386345','#517c49','#709352','#98b364','#c0ce79'];
const turf = ['#302739','#3b3e3e','#565f46','#65774d','#7e9158','#94a464','#adba77','#c9d389'];
const spruce = ['#0c182b','#0d2532','#123844','#174c4a','#216052','#307865','#50977a','#70ab80'];
const bracken = ['#301f33','#56313b','#814032','#9b542b','#c07a30','#da9235','#f1c657','#ffda7c'];
const dirs = [[0,-1],[1,0],[0,1],[-1,0]];
const bank = [null, '#272030','#543f3d','#785944','#937557','#a0946a'];

// A single moving surface drives the broken lamp paths, mirrored sprites
// and silver crest lines. Short cross-waves ride a slower downstream swell.
function swell(x,y,t){
  return .57*sin(y*.24-t*5.5+x*.062)+.3*sin(y*.72-t*7-x*.036)+.13*sin(t*2+y*.087+x*.12)
}
const littlePool = {
  snow: ['#a4b7cb','#c1d2df','#dae5ea','#e8f0f2','#f3f7f6'],
  mud: ['#483034','#543c36','#664738','#74503c','#886244'],
  oil: ['#100f20','#181325','#1c172c','#231b33','#2e243e'],
  road: ['#886048','#a98059','#bc9468','#c69f72','#d3ad7c'],
  grass: ['#304333','#405a34','#506633','#637833','#708337']
};
const dimPool = {
  snow: ['#526685','#7989a5','#93a7b8','#a5bacc','#b3c8ce'],
  mud: ['#302237','#3a2a37','#4d363c','#60443f','#724f46'],
  oil: littlePool.oil,
  road: ['#493945','#5b4647','#705653','#826052','#926f55'],
  grass: ['#102835','#153838','#21473c','#295a44','#386b47']
};

function bindLandscape({CH,tileAt,names,deckAt,runsAcross,mangrove,treesNear,palAt,groundOf,meadow:ground,hash2,rng,peek}) {
  const size = D * CH;
  const atlas=FO.flags.atlas;
  // Low-frequency colour drifts run straight through tile and chunk joins.
  const values = new Float32Array(8192);
  for (let i=0;i<values.length;i++) values[i] = hash2(i,32,47);
  function noise(x,y) {
    const a=floor(x), b=floor(y), k=a+b*131, u=x-a, v=y-b;
    return (values[k&8191]*(1-u)+values[(k+1)&8191]*u)*(1-v)
        + (values[(k+131)&8191]*(1-u)+values[(k+132)&8191]*u)*v;
  }
  const byName = (i,j) => FO.terrain[tileAt(i,j)]?.id;
  // A stone with water on opposite sides is a ford. Leave the little
  // channels between these stones wet instead of making a square island.
  function pool(i,j,n) {
    const k = tileAt(i,j);
    if (n.low[k]) return k;
    if (k===n.road) { const d=deckAt(i,j); return d<128 ? d : 0; }
    if (k===n.trees && mangrove(i,j)) return n.water;
    if (k===n.rock && ((tileAt(i,j-1)===n.water && tileAt(i,j+1)===n.water) ||
        (tileAt(i-1,j)===n.water && tileAt(i+1,j)===n.water))) return n.water;
    return 0;
  }
  // A little timber on the approaches gives the piles somewhere to sit.
  function span(i,j,night) {
    let d = deckAt(i,j);
    if (d) return {across:runsAcross(i,j),stone:(d&127)===names().lava};
    if (!night || byName(i,j)!=='road') return null;
    for (const [dx,dy] of dirs) for (let k=1;k<=3;k++) {
      const a=i+dx*k, b=j+dy*k;
      if (byName(a,b)!=='road') break;
      if (deckAt(a,b) && runsAcross(a,b)===!!dx) return {across:!!dx,stone:false};
    }
    return null;
  }
  function build(cx,cy) {
    const x0=cx*CH*T,y0=cy*CH*T,n=names();
    const scene=world.ground?.scene, night=scene===4||scene===5||scene===1;
    // Hand-picked atlas landscapes use the matching vegetation and stone
    // colours, but only generated maps have a per-tile colour wash.
    const field=groundOf() || (world.ground?.atlas && world.ground.biome ? world.ground : null);
    const rock=night?nightStone:dayStone, wood=night?nightWood:dayWood;
    const leaf=night?spruce:scene===0?bracken:meadow;
    const patches=[],low=[],raised=[],bridges=[],herbs=[],glints=[],piles=[];
    let trees=false;
    for(let j=max(0,cy*CH-2);j<min(world.TR,cy*CH+CH+(atlas?3:2));j++){
      for(let i=max(0,cx*CH-2);i<min(world.TC,cx*CH+CH+2);i++){
        const key=tileAt(i,j);
        const inChunk=i>=cx*CH&&i<(cx+1)*CH&&j>=cy*CH&&j<(cy+1)*CH;
        if(atlas&&inChunk&&(!key||key===n.mud))bankFringe(i,j,low,n);
        if(atlas&&inChunk&&!key){
          // A bare cell can carry the soft fringe of its neighbour.
          for(const [dx,dy] of dirs){
            const id=byName(i+dx,j+dy);
            if(earth[id]){patches.push({i,j,id,x:D*i,y:D*j,fringe:true});break}
          }
        }
        if(!key) continue;
        const id=FO.terrain[key].id,x=D*i,y=D*j;
        if(id==='trees') trees=true;
        if(i<cx*CH-1||i>=cx*CH+CH+1||j<cy*CH-1||j>=cy*CH+CH+1) continue;
        const t={i,j,x,y,id}, p=pool(i,j,n);
        if(p){
          const kind=FO.terrain[p].id;
          // All liquids share a cut in the ground. Never put a shore
          // between water and the new ice forming on it.
          const dry=(a,b)=>tileAt(a,b)>=0&&!pool(a,b,n);
          const edges=dirs.map(([u,v])=>dry(i+u,j+v));
          const corners=[dry(i-1,j-1),dry(i+1,j-1),dry(i+1,j+1),dry(i-1,j+1)];
          const colors=kind==='water'?(night?moon:water):kind==='lava'?lava:kind==='ice'?ice:kind==='pit'?pit:mire;
          low.push({...t,kind,edges,corners,colors});
          if(id===kind && inChunk &&
              (kind==='water'||kind==='lava'||kind==='bog')) {
            const r=rng(i,j,606);
            glints.push({x:x+3+floor(r()*5),y:y+3+floor(r()*5),seed:r(),delay:r(),kind,colors,
              channel:kind==='water'&&!edges.some(Boolean)&&byName(i,j-1)==='water'&&byName(i,j+1)==='water'});
          }
        }
        if(n.low[key]) continue;
        if(id==='road'){
          const deck=span(i,j,night);
          if(deck){
            const {across,stone}=deck;
            const near=dirs.map(([u,v])=>span(i+u,j+v,night)?.across===across);
            bridges.push({...t,across,stone,near});
            // Match the posts drawn by bridge(). The chunk halo supplies
            // neighbours only, so seams never get two overlapping wakes.
            if(across&&inChunk){
              for(const d of [-1,1]){
                if(near[d<0?0:2]||byName(i,j+d)!=='water')continue;
                const deep=byName(i,j+d*2)==='water';
                if(!near[3]||i%2===0)piles.push({x,y:y+(d<0?-7:16),d,deep,seed:hash2(i,j,d)*6.28});
                if(!near[1])piles.push({x:x+9,y:y+(d<0?-7:16),d,deep,seed:hash2(i,j,3)*6.28})
              }
            }
            continue;
          }
        }
        if(inChunk&&id==='rock'&&p===n.water&&byName(i,j+1)==='water'){
          piles.push({x:x+5,y:y+9+floor(rng(x,y,81)()*3),d:1,rock:true,
            deep:byName(i,j+2)==='water',seed:hash2(i,j,8)*6.28})
        }
        const like=(a,b)=>a===b||((a==='window'||a==='wall')&&(b==='window'||b==='wall'));
        const edge=dirs.map(([u,v])=>!like(id,byName(i+u,j+v)));
        if(id==='grass'||id==='thorns') herbs.push(t);
        if(n.built[key]||id==='hill') raised.push({...t,edge,ford:!!p});
        else patches.push({...t,edge});
      }
    }
    if(atlas)raised.sort((a,b)=>elevation(a.id)-elevation(b.id));
    const woods=trees?treesNear(x0-20,y0-20,x0+size*2+20,y0+size*2+20).filter(t=>
      t.x>x0-36&&t.x<x0+size*2+30&&t.y>y0-28&&t.y<y0+size*2+54):[];
    return {x0,y0,night,scene,field,rock,wood,leaf,patches,low,raised,bridges,herbs,woods,glints,piles,
      over:woods.length>0||herbs.some(t=>t.id==='grass')};
  }

  // Water divides round the foot of a pile. A low upstream bow curls
  // into two eddies. Their broken tails travel with the river.
  function whitewater(c,p,t,storm){
    const {x,y,d,deep,seed,rock}=p;
    const span=d<0?3:deep?storm?13:11:rock?8:3;
    const phase=t*(storm?1.47:1)+seed,roll=sin(phase*3)*.5+.5;
    const X=round(x),Y=round(y);
    c.globalAlpha=.67;
    c.fillStyle='#103052';c.fillRect(X-4,Y,9,2);
    c.fillStyle='#61bcc4';c.fillRect(X-3,Y,7,1);
    for(let side=-1;side<=1;side+=2){
      const a=phase+side*3.1;
      c.fillStyle='#d1fffb';
      c.globalAlpha=.37+.41*roll;
      c.fillRect(X+(side<0?-4:2),Y,d<0?1:2,1);
      c.fillRect(X+side*4,Y-1,1,1);
      if(d>0){
        // Tangents bend towards the empty pocket behind the obstacle.
        for(let j=1;j<span;j+=2){
          const f=j/span,u=X+round(side*(3-2.6*f+sin(f*7-a)*.98));
          c.globalAlpha=(.77-f*.65)*(.67+.23*sin(j*.51-4*phase));
          c.fillStyle='#4da7c5';c.fillRect(u-1,Y+j,3,2)
        }
      }
      for(let i=0;i<(d<0?2:4);i++){
        const age=(1+phase*(d>0?1.1:1.5)+i*.25+side*.07)%1;
        const q=d<0?1-age:age;
        const dx=3+q*(1.4+2*sin(a+i*.7+q*5));
        const u=X+round(dx*side),v=Y+round(q*span)*d;
        c.globalAlpha=(1-q)*(.47+.3*sin(i*2+a)**2);
        c.fillStyle=i%2?'#7ce7ef':'#4aaec7';
        c.fillRect(u-1,v,3+round(sin(a)*2),1);
        if(i===1||storm){
          c.fillStyle='#c4f7e9';c.fillRect(u,v-1,1,1)
        }
      }
    }
  }
  // Small details follow the same motion at any zoom. Only visit the
  // animated tiles in the visible, previously painted chunks.
  FO.fine.terrain.animate = function(c,now,vis) {
    const t=reduced?.matches?0:floor(now*16)/16,storm=world.ground?.storm;
    c.save(); c.scale(2,2);
    for(let j=max(0,floor(vis.y0/(size*2)));j<=min(floor(vis.y1/(size*2)),floor((world.TR-1)/CH));j++){
      for(let i=max(0,floor(vis.x0/(size*2)));i<=min(floor(vis.x1/(size*2)),floor((world.TC-1)/CH));i++){
        const g=peek(i,j);
        if(!g) continue;
        for(const p of g.piles)whitewater(c,p,t,storm);
        if(reduced?.matches)continue;
        for(const {x,y,seed,delay,kind,colors,channel} of g.glints) {
          if(atlas&&kind==='lava'){cinder(c,x,y,t,seed,delay);continue}
          if(channel&&(g.night||atlas)&&seed<.64){
            // Discontinuous blue bars appear only at the crest. Neighbouring
            // cells have coherent phases, so the highlight travels downstream.
            const crest=swell(2*x,2*y,t);
            if(crest>.21){
              const w=round((2+6*seed+3*crest)*(storm?1.3:1)),v=round(y+2*sin(t*3+delay*6));
              const u=x-round(w*.5);
              c.globalAlpha=(crest-.21)*(g.night?.65:.48);c.fillStyle=g.night?'#63c6d9':'#90ded0';c.fillRect(u,v,w,1);
              if(crest>.56){c.fillStyle='#b4f6ea';c.fillRect(u+1,v,round(w*.36),1)}
            }
            continue
          }
          const q=(t*(.33+.27*seed)+delay)%1;
          if (q>.47) continue;
          const a=q/.47, strength=4*a*(1-a);
          c.globalAlpha=strength*(seed<.81?.43:.82);
          c.fillStyle=colors[7];
          if(kind==='water') {
            const px=x+round(sin((t+delay)*3)*1.5),py=y-2+round(a*4),d=1+round(strength*(1+seed*2));
            c.fillRect(px-ceil(d*.5),py,d,1);
            if(seed>.62 && d>=3)c.fillRect(px+1,py-2,2,1);
            if(seed>.96 && strength>.88)c.fillRect(px,py-1,1,3);
          } else {
            const py=y-round(a*3);
            c.fillRect(x-1,py,2,1);
            if(strength>.52) c.fillRect(x-2,py+1,1,1);
            if(strength>.8) c.fillRect(x+1,py+1,1,1);
          }
        }
      }
    }
    c.restore();
  };

  // Helpers shared by all stamps. The scratch layer is only needed for
  // small/large previews, where scaling individual pixels would blur edges.
  let c, scratch;
  function px(x,y,w,h,col) {
    c.fillStyle=col; c.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(x,y,u,v,f,w=1){
    const n=max(1,ceil(max(abs(x-u),abs(y-v))));
    for(let k=0;k<=n;k++) px(x+(u-x)*k/n,y+(v-y)*k/n,w,w,f);
  }
  function oval(x,y,w,h,f) {
    for(let j=-h;j<=h;j++) {
      const d=round(w*sqrt(1-(j/(h+.35))**2));
      px(x-d,y+j,2*d+1,1,f);
    }
  }
  // Stamp the canopy once per cached chunk. Lay it down beneath the
  // fighters as well as over them, so the translucent top layer shows
  // their poses without making the forest itself look washed out.
  function foliage(g){
    if(!g.canopy){
      const dest=c,cv=document.createElement('canvas');
      cv.width=cv.height=size;c=cv.getContext('2d');
      c.translate(-g.x0/2,-g.y0/2);
      for(const t of g.herbs)if(t.id==='grass')reeds(t,g,true);
      for(const t of g.woods)grove(t,g);
      g.canopy=cv;c=dest;
    }
    c.drawImage(g.canopy,g.x0/2,g.y0/2);
  }
  function paint(ctx,g,over,k,tilesOnly) {
    ctx.imageSmoothingEnabled=false;
    if(k===.5){
      c=ctx; c.scale(2,2);
    } else {
      if(!scratch){
        scratch=document.createElement('canvas'); scratch.width=scratch.height=size;
      }
      c=scratch.getContext('2d');
      c.setTransform(1,0,0,1,-g.x0/2,-g.y0/2);
      c.clearRect(g.x0/2,g.y0/2,size,size);
      c.imageSmoothingEnabled=false;
    }
    if(over&&atlas)foliage(g);
    else if(over) {
      for(const t of g.herbs) if(t.id==='grass') reeds(t,g,true);
      for(const t of g.woods) crown(t,g);
    } else {
      if(!tilesOnly) {
        const generated=g.field?.at && ground();
        const bg=(atlas && FO.fine.atlas?.ground(generated)) || generated || FO.fine.ground(g.scene??3);
        c.drawImage(bg,0,0,FO.W/2,FO.H/2);
      }
      if(g.field?.at) biome(g);
      for(const t of g.patches) patch(t,g);
      if(atlas){
        for(const t of g.low)shallows(t,g);
        for(const t of g.low)waterside(t,g);
      }else for(const t of g.low) basin(t,g);
      if(atlas)hotShore(g);
      for(const t of g.bridges) bridge(t,g,0);
      for(const t of g.bridges) bridge(t,g,1);
      for(const t of g.bridges) bridge(t,g,2);
      for(const t of g.raised) {
        if(atlas&&(t.id==='hill'||t.id==='cliff'||t.id==='wall'&&world.ground?.crags))continue;
        if(t.ford) oval(t.x+6,t.y+6,5,3,shadow);
        else px(t.x+2,t.y+4,D+1,D+2,shadow);
      }
      for(const t of g.raised) obstacle(t,g);
      for(const t of g.herbs) if(t.id==='grass') reeds(t,g,false); else thorns(t,g);
      for(const t of g.woods) oval(round(t.x/2)+3,round(t.y/2)+5,round(t.r/2),4,shadow);
      if(atlas&&g.over)foliage(g);
    }
    if(k!==.5) ctx.drawImage(scratch,g.x0,g.y0,size*2,size*2);
    c=null;
  }
  // A smoothed footprint in world pixels. Sample the surrounding 3x3
  // cells with a moving box, so an inside bend meets the outside bend
  // on the next tile. The centre of every tile keeps its own material.
  function footprint(i,j,id,mask) {
    const opt=mask||((x,y)=>byName(max(0,min(world.TC-1,i+x)),max(0,min(world.TR-1,j+y)))===id?1:0);
    const nw=opt(-1,-1),n=opt(0,-1),ne=opt(1,-1),w=opt(-1,0),mid=opt(0,0),e=opt(1,0);
    const sw=opt(-1,1),s=opt(0,1),se=opt(1,1);
    const span=mid&&n&&e&&w&&s&&ne&&se&&sw&&nw;
    return (u,v)=>{
      if(span)return 6;
      // Kernel falls to zero at the next cell centre.
      const a=max(0,4.5-u),b=max(0,u-4.5),l=max(0,4.5-v),h=max(0,v-4.5);
      const p=10-a-b,q=10-h-l;
      return ((a*nw+p*n+b*ne)*l+(a*w+p*mid+b*e)*q+(a*sw+p*s+b*se)*h)*.1-5;
    };
  }
  const earth={
    road:['#48383a','#735341','#946947','#ae835b','#c29769','#d1aa79','#e3bf8b'],
    mud: ['#342534','#472e32','#5a3934','#6a4739','#7d5741','#946950','#ac7e5c'],
    grass:['#202e33','#2b4334','#405834','#526838','#64773c','#82904a','#b0b761'],
    snow:['#556e8b','#71889f','#97adc4','#b6c8d9','#cfdee6','#e7edef','#fffaf4'],
    oil:['#0e1021','#101327','#18162b','#211b33','#322441','#483361','#63457a']
  };
  const midnight={
    road:['#221f32','#3b3039','#503d43','#614849','#735750','#876656','#ab8865'],
    mud: ['#171828','#261f2d','#332835','#44333a','#523f40','#685144','#83614b'],
    grass:['#0c1d30','#132c32','#173a38','#22483c','#325843','#416950','#56805b'],
    snow:['#283a54','#344865','#526685','#7989a5','#93a7b8','#a5bacc','#b3c8ce'],
    oil:earth.oil
  };
  function soil(t,g) {
    const {x,y,i,j,id,fringe}=t;
    const track=id==='road',mud=id==='mud',oil=id==='oil',snow=id==='snow';
    const B=id==='grass'&&g.field&&palAt(i,j).grass;
    const P=B?[B.edge,B.edge,B.under[0],B.fill,B.under[1],B.under[1],B.heads]:(g.night?midnight:earth)[id];
    const shape=footprint(i,j,id);
    for(let v=0;v<D;v++){
      let start=0,last;
      const Y=y+v;
      for(let u=0;u<D;u++){
        const X=x+u,d=shape(u,v);
        if(fringe&&d< -3){if(last)px(x+start,Y,u-start,1,last);last=null;continue}
        const grit=noise(.36*X,.5*Y),bank=d+2.6*(grit-.52);
        const wash=noise(.061*X,.109*Y),streak=noise(.081*X,.55*Y);
        let col;
        if(bank<-.36){
          if(bank> -1.6)col=track?'#73493266':'#1d183247';
          else if(bank> -2.3&&grit>.45) col='#c9b0733b';
        }else if(track){
          // Worn wheel paths follow the bends. Leave grass showing in
          // shallow divots and break up straight runs with loose gravel.
          const rut=d+(wash-.5)*3+(streak-.5)*1.2;
          let q=bank<.4?2:bank<1.2?3:4;
          if(wash+streak*.5>1.03)q++;
          if(rut>1.9&&rut<2.94&&wash>.24)q--;
          if(rut>=2.94&&rut<3.6&&grit>.5)q++;
          if((d>4||d>2&&wash<.37)&&streak<.24)q--;
          col=P[q];
        }else if(oil){
          const bands=noise(.047*X+5,.112*Y)+.1*streak;
          col=bank<.5?P[0]:bands<.48?P[1]:bands<.62?P[2]:bands<.77?P[3]:P[4];
          if(bank>.38&&grit>.33&&bands>.56&&bands<.62) col=bands>.598?'#315067':'#5f3863';
        }else{
          const q=wash+streak*.55+grit*.18;
          col=P[bank<.35?(snow?2:1):bank<1.1?2:q<.5?2:q<.97?3:q<1.21?4:5];
          if(mud&&q<.56&&d>1&&streak<.28) col=streak<.19?'#674c4c':P[1];
          if(snow&&q>1.28) col=P[6];
        }
        if(col!==last){if(last)px(x+start,Y,u-start,1,last);start=u;last=col}
      }
      if(last)px(x+start,Y,D-start,1,last);
    }
    if(fringe)return;
    const r=rng(i,j,719),a=x+2+floor(r()*6),b=y+3+floor(r()*4);
    if(track&&r()<.43){
      px(a-1,b,3,1,P[2]);px(a-1,b-1,2,1,P[5]);px(a-1,b-1,1,1,P[6]);
      if(r()>.5)px(a+2,b-2,1,1,P[3]);
    }else if(mud&&r()<.42){
      px(a-2,b,5,1,P[1]);px(a-1,b-1,4,1,P[2]);px(a-2,b-1,3,1,g.night?'#775850':'#a67e62');
      px(a+2,b+1,2,1,P[4]);
    }else if(oil&&r()<.2){
      px(a-2,b,4,1,'#434262');px(a,b-1,3,1,'#496579');px(a+3,b-2,2,1,'#714c68');
    }
  }
  // Stagger full lengths of boards and blocks across seams. The edge of
  // a room, rather than the grid, is where the sill goes.
  function floorboards(t,g){
    const {x,y,id,edge:[n,e,s,w]}=t,m=id==='metal',board=id==='floor';
    const P=m?['#202236','#36374d','#495771','#596882','#697891','#8090a5','#a2b0bb','#c0c8ca']:board?g.wood:g.rock;
    const length=m?20:board?28:11,height=m?10:board?5:5;
    px(x,y,D,D,P[2]);
    for(let v=0;v<D;v+=height){
      const row=(y+v)/height,shift=floor(hash2(row,92,37)*length);
      for(let u=0;u<D;){
        const a=x+u+shift,k=a%length,h=min(length-k,D-u),seed=floor(a/length);
        const r=rng(seed,row,37),q=r()<.35?3:4;
        const X=x+u,Y=y+v;
        px(X,Y,h,height-1,P[q]);
        px(X,Y,h,1,P[q+1]);
        if(!k){
          px(X,Y,1,height,P[1]);
          if(h>1)px(X+1,Y,1,height-2,P[5]);
        }
        for(let i=0;i<h;i++){
          const step=i+k;
          if((board||m)&&(step===3||step===length-2)){
            for(let j=3;j<height;j+=5){px(X+i,Y+j,1,1,P[1]);px(X+i,Y+j-1,1,1,P[6])}
          }else if(m&&step>4&&step<11)px(X+i,Y+12-step,1,2,'#bcdbf923');
          else if(!m&&noise((X+i)*.2,Y*.42)>.61)px(X+i,Y+2,1,1,board?P[q-1]:'#eef0d831');
        }
        u+=h;
      }
    }
    if(n)px(x,y,10,1,P[6]);
    if(s)px(x,y+9,10,1,P[1]);
    if(w)px(x,y,1,10,P[5]);
    if(e)px(x+9,y,1,10,P[1]);
    if(m&&n!==s){
      const Y=y+(n?1:7);
      for(let line=0;line<2;line++)for(let u=0;u<D;u++){
        px(x+u,Y+line,1,1,(x+u+line)%8<4?'#493744':'#dda75e');
      }
    }
  }

  // Broken stone planes. The same cells give horizontal plates to the
  // walkable cliff and steep flutes to the impassable mountain wall.
  function strata(X,Y,steep) {
    const bend=steep?noise(X*.021,Y*.027):.5;
    const u=X*(steep?.045:.068)+Y*.011+bend*.69;
    const v=Y*(steep?.063:.14)-X*.008-bend*.55;
    const i=floor(u),j=floor(v);
    let closest=4,next=4,sx,sy,shade;
    for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++){
      const x=u-a-.15-.7*hash2(a,b,513),y=v-b-.15-.7*hash2(a,b,517),d=x*x+y*y;
      if(d<closest){
        next=closest;closest=d;sx=x;sy=y;
        shade=hash2(a,b,518)>.63?1:0;
      }else if(d<next) next=d;
    }
    const chip=noise(X*.22,Y*.33);
    const side=sx+sy*(steep?bend-.31:.35)+.12*(chip-.5);
    if(next-closest<.033&&chip>.23)return steep?1:0;
    if(sy<-.17-.42*abs(sx))return chip>.56?5+shade:4+shade;
    if(side<-.08&&sy<.18)return 4+shade;
    if(side>.18)return 1+shade;
    if(sy>.21)return 2+shade;
    return 3+shade;
  }
  const terrace=['#253139','#3f4336','#5b643e','#717c49','#849252','#97a160','#b5bc76','#d8d486'];
  const golden=['#583238','#764436','#99603e','#aa7940','#c3944c','#d3a956','#e1bd6e','#f7d990'];
  const chalk=['#19233d','#32405a','#566985','#798ca2','#97aaba','#b1c4cf','#cfdbdf','#ecf1ed'];
  const granite=['#262539','#3a3949','#504d59','#6c6770','#888184','#a4a098','#c4bca9','#dad6bf'];
  function ridge(t,g) {
    const {x,y,i,j,id}=t,crag=id==='wall',hill=id==='hill';
    const p=palAt(i,j),tone=g.field&&(hill?p.hill:p.cliff);
    const cap=g.scene===2?chalk:g.night?g.leaf:g.scene===0?golden:terrace;
    const stone=g.scene===2?chalk:g.night?g.rock:granite;
    const P=tone?[stone[0],tone[3],tone[2],tone[2],tone[1],tone[1],tone[0],tone[0]]:hill?cap:stone;
    const R=hill?g.wood:stone,shape=footprint(i,j,id);
    const r=rng(i,j,662),rise=hill?2:crag?5:4;
    for(let u=0;u<D;u++){
      const X=x+u;
      let end=-1;
      for(let v=0;v<D;v++){
        const Y=y+v,grain=noise(.29*X,.37*Y),d=shape(u,v)+1.52*(grain-.52);
        if(d< -.27)continue;
        const slope=d<1.75?shape(u+1,v+1)-shape(u-1,v-1):0;
        let shade;
        if(hill){
          const sun=noise(.041*X+12,.073*Y)+.5*noise(.09*X,.45*Y);
          shade=sun<.37?3:sun<.71?4:sun<1.21?5:6;
          if(d<.72)shade=slope>0?6:3;
          else if(d<1.51&&slope>1.3&&grain>.45)shade=7;
        }else{
          shade=strata(X,Y,crag);
          if(crag){
            const sun=noise(X*.018+33,Y*.03);
            if(sun<.35)shade=max(1,shade-1);
            if(sun>.64&&shade>1)shade=min(6,shade+1);
            if(grain>.62&&shade>2)shade--;
          }else if(g.field){
            // A cliff top is walkable. Keep broad, sunlit shelves between
            // fissures, especially in the high contrast desert palette.
            const sun=noise(X*.027+31,Y*.058);
            shade=shade<2&&sun<.39 ? 3 : shade>=5&&sun>.62 ? 6 : 4;
            if(grain>.77&&sun>.53)shade=6;
          }else shade=max(3,shade);
          if(d<1)shade=slope>0?min(6,shade+1):max(1,shade-1);
        }
        px(X,Y-rise,1,1,P[shade]);
        end=v;
      }
      if(end<0||end===9&&!t.edge[2])continue;
      const foot=y+end-rise,vein=noise(.25*X,y*.19),z=(hill?4:8)+floor(vein*3);
      const q=vein<.33?1:vein<.62?2:3;
      px(X+2,foot+1,1,z+3,shadow);
      px(X,foot+1,1,z,R[1]);
      px(X,foot+1,1,z-1,R[q]);
      if(vein>.5)px(X,foot+1,1,ceil(z*.52),R[q+1]);
      if(hill){
        px(X,foot,1,vein>.42?2:1,P[3]);
        if(vein>.74)px(X,foot+1,1,2,P[4]);
      }else{
        px(X,foot+4,1,1,R[2]);
        if(vein>.67)px(X,foot+3,1,1,R[4]);
      }
    }
    if(crag&&r()<.22&&g.scene!==2){
      const a=x+2+floor(r()*6),b=y-1+floor(r()*5),L=g.scene===0?cedar:fir;
      px(a-2,b,5,2,L[1]);px(a-1,b-1,4,2,L[3]);px(a-1,b-1,2,1,L[4]);
      px(a-2,b+2,1,1,L[3]);px(a+2,b,1,3,L[2]);
    }
    if(hill&&r()<.28){
      const a=x+2+floor(r()*6),b=y+1+floor(r()*5);
      px(a-1,b+1,4,1,P[3]);px(a-1,b,1,1,P[6]);px(a,b-1,1,2,P[7]);px(a+2,b-1,1,1,P[6]);
      if(r()<.26)px(a-1,b-2,2,1,g.night?'#7db2b5':'#ffe09c');
    }else if(!hill&&t.edge[2]&&r()<.48){
      const a=x+3+floor(r()*5);
      px(a-2,y+13,5,1,R[1]);px(a-2,y+11,3,2,R[3]);px(a-1,y+10,2,2,R[5]);
      px(a+2,y+12,2,1,R[4]);
    }
  }
  // A low walkable slab. Keep the foam anchor aligned with whitewater().
  function outcrop(t,g){
    const {x,y,ford}=t,r=rng(x,y,81);
    const hot=dirs.find(([u,v])=>byName(t.i+u,t.j+v)==='lava');
    const P=hot||world.ground?.atlas==='kilns'?basalt:g.rock;
    const b=y+floor(r()*3),a=x+(ford?1:0),w=ford?8:10;
    const left=1+floor(r()*3),right=1+floor(r()*2),step=2+floor(r()*4);
    if(ford){
      const surf=g.night?moon:water;
      px(x+1,b+8,8,1,surf[5]);px(x+3,b+9,5,1,surf[7]);px(x+1,b,5,1,surf[6]);
    }
    for(let i=0;i<w;i++){
      const v=max(0,left-i,i+right-w+1),h=7-v+round(noise(.4*(a+i),b)*2);
      px(a+i,b+v+1,1,h-v,P[1]);px(a+i,b+v,1,h-v-1,P[i<step?3:2]);
      const lit=i<step+1?5:4;
      px(a+i,b+v,1,max(1,h-v-3),P[lit]);px(a+i,b+v,1,1,P[lit+1]);
    }
    if(r()>.42)line(a+step,b+4,a+step+2,b+2,P[3]);
    if(hot){
      const [u,v]=hot;
      if(u)px(a+(u>0?9:0),b+3,1,3,P[6]);
      else px(a+3,b+(v>0?7:0),4,1,P[6]);
    }
    if(!ford){
      const u=r()>.5?a+w-4:a;
      px(u,b+6,5,3,P[1]);px(u+1,b+5,3,3,P[3]);px(u,b+6,3,1,P[4]);px(u+1,b+5,2,1,P[5]);
    }
  }

  // Offset stone beds, with a single parapet around the whole wall.
  // Corners and freestanding columns take the weight of the coping.
  function curtain(t,g){
    const {x,y,id,edge:[n,e,s,w]}=t,P=g.rock,L=g.leaf,r=rng(x,y,612);
    const corner=(e||w)&&(n||s);
    const light=g.scene===2?chalk[6]:P[6];
    const cap=(a,b,len,height,top)=>{
      px(a,b+1,len,height+1,P[1]);
      px(a,b,len,height,P[3]);
      px(a,b,len-1,height-1,P[top]);
      px(a,b,len-2,1,light);
      px(a,b+1,1,height-2,P[top+1]);
      if(r()>.56)px(a+len-2,b+height-2,1,1,P[3]);
    };
    // Southern face lies below the cap. Alternating long and short
    // stretches of blockwork keep the mortar from following the tiles.
    if(s){
      px(x,y+6,D,8,P[0]);
      for(let k=0;k<2;k++){
        const b=y+6+3*k,off=k?3:0;
        px(x,b+1,D,2,P[k?2:3]);
        if(r()<.58)px(x,b+1,3+floor(r()*6),1,P[k?3:4]);
        px(x+off,b+1,1,2,P[1]);px(x+off+1,b+1,1,1,P[4]);
        if(k)px(x+8,b+1,1,2,P[1]);
      }
      px(x,y+12,D,1,P[2]);
      if(w||e){
        const a=w?x:x+6;
        px(a,y+6,4,7,P[1]);px(a,y+6,3,6,P[3]);px(a,y+6,1,6,P[4]);
        px(a,y+9,3,1,P[1]);px(a,y+10,2,1,P[4]);
        px(a,y+12,4,1,P[3]);
      }else if(r()>.55){
        px(x+3,y+7,3,5,P[1]);px(x+4,y+6,1,6,P[0]);
        px(x+3,y+11,3,1,P[3]);px(x+6,y+7,1,3,P[3]);
      }
    }
    // The wall walk is in shade behind the crenels. The painter keeps
    // the open centre of a broad bastion quiet.
    px(x,y-4,D,D,P[3]);
    for(let j=0;j<2;j++){
      const b=y-4+j*5,a=x+j*5;
      px(x,b,D,1,P[2]);px(a,b,1,5,P[2]);
      px(a+1,b+1,4,1,P[4]);
      if(r()<.46)px(a+2,b+3,2,1,P[2]);
    }
    if(n){
      px(x,y-4,D,3,P[1]);px(x,y-4,D,1,P[4]);
      if(!corner)cap(x+1,y-6,6,4,5);
    }
    if(s){
      px(x,y+5,D,2,P[1]);px(x,y+4,D,1,P[5]);
      px(x+2,y+6,5,1,P[3]);
      if(!corner)cap(x+1,y+1,6,4,4);
    }
    if(!corner&&(w||e)){
      for(const a of [w?x:-1,e?x+6:-1]){
        if(a<0)continue;
        px(a,y-4,4,D,P[2]);px(a,y-4,1,D,P[4]);
        cap(a,y-3,4,6,4);
      }
    }
    if(corner){
      const a=w?x:x+1;
      px(a,y-2,9,9,P[1]);px(a+1,y-1,7,7,P[3]);
      px(a,y,1,4,P[4]);px(a,y+4,8,1,P[2]);px(a+2,y+5,5,1,P[4]);
      cap(a,y-5,9,6,5);
      px(a+1,y-5,3,1,P[7]);
      if(n&&s){
        px(a+2,y-3,5,3,P[3]);px(a+3,y-3,4,2,P[2]);px(a+2,y,5,1,P[6]);
      }else{
        px(a+1,y-3,5,2,P[4]);px(a+2,y-3,2,1,P[3]);
        cap(a+(w?0:4),y-6,4,4,5);
      }
      if(r()>.4)px(a+5,y-4,3,1,P[4]);
    }
    if(id==='window'){
      const pane=(a,b,u,v,k)=>w&&e?px(x+b,y+a-3,v,u,k):px(x+a,y+b-3,u,v,k);
      pane(0,1,10,8,P[2]);pane(1,1,8,7,ink);
      pane(2,2,6,4,'#275a77');pane(2,2,3,1,'#a9e9d6');pane(6,3,2,1,'#5aa9c2');
      pane(4,1,1,6,P[1]);pane(1,7,8,1,P[6]);
    }else if(g.scene!==2&&r()<.34){
      const a=x+1+floor(r()*4),b=s?y+5:y;
      px(a,b,4,2,L[2]);px(a-1,b,3,1,L[4]);px(a+2,b-1,2,1,L[3]);
      px(a,b+1,1,s?3+r()*4:2,L[3]);px(a+2,b+1,1,s?2+r()*3:1,L[4]);
      px(a-1,b-1,2,1,L[5]);
    }
  }
  function palisade(t,g){
    const {x,y,i,j,edge:[n,e,s,w]}=t,P=g.wood,r=rng(x,y,622);
    const running=w&&e&&(!n||!s);
    const pole=(a,b,h,light)=>{
      px(a,b+3,5,h-3,P[1]);px(a+1,b+1,3,h-2,P[3]);
      px(a+1,b+3,1,h-5,P[light?5:4]);px(a+3,b+3,1,h-5,P[2]);
      px(a+2,b,1,4,P[6]);px(a+1,b+2,2,3,P[5]);px(a+1,b+2,1,2,P[6]);px(a+2,b,1,2,P[7]);
      px(a+3,b+2,1,2,P[4]);
      if(h>11&&r()<.72)px(a+2,b+5,1,3,P[2]);
    };
    if(running){
      px(x+2,y-3,6,15,P[1]);
      for(let v=0;v<10;v+=5){
        const b=y+v-5;
        pole(x+1,b+1,11,false);pole(x+5,b,11,true);
        px(x,b+7,2,5,P[2]);px(x,b+7,1,4,P[5]);
        px(x+8,b+7,2,5,P[2]);px(x+8,b+7,1,5,P[4]);
      }
      if(!s){px(x+2,y+7,6,3,P[2]);px(x+3,y+6,2,5,P[4])}
    }else{
      px(x,y+1,10,11,P[1]);
      for(let u=0;u<10;u+=5){
        const b=y-5+floor(r()*4);
        pole(x+u,b,13+y-b,r()>.22);
      }
    }
    if(!running||s){
      const Y=running?y+5:y+3;
      for(const b of [Y,y+9]){
        px(x,b+1,10,3,P[0]);px(x,b,10,3,P[2]);px(x,b,10,1,P[5]);
        if(r()<.58)px(x+1,b+1,4,1,P[3]);
        px(x+2,b+1,1,1,P[0]);px(x+2,b,1,1,g.rock[5]);
      }
      if(w||e||r()<.33){
        const a=w?x+1:x+7;
        px(a,Y-1,2,6,P[1]);px(a,Y-1,1,5,P[5]);px(a-1,Y+1,3,1,P[6]);
        px(a,Y+3,3,1,P[4]);
      }
    }
    if(s&&r()<.55){
      const a=x+round(r()*7);
      px(a,y+12,4,1,P[2]);px(a,y+11,2,1,P[4]);
    }
    // The ends of a diagonal run are joined with a short timber.
    if(s)for(const d of [-1,1])if((d<0?w:e)&&byName(i+d,j+1)==='barricade'){
      const a=x+(d<0?2:7);
      line(a,y+9,a+d*5,y+13,P[1],2);
      line(a,y+8,a+d*5,y+12,P[5]);
    }
  }

  // The bank continues a little way onto dry ground. This also lets a
  // narrow stream round a bend without the familiar square inside corner.
  function bankFringe(i,j,low,n){
    let key=0;
    for(const [u,v] of dirs){
      const k=tileAt(i+u,j+v);
      if(n.low[k]){key=k;break}
    }
    if(!key)return;
    const kind=FO.terrain[key].id,other=(u,v)=>tileAt(i+u,j+v)!==key;
    const edges=dirs.map(([u,v])=>other(u,v)),corners=[other(-1,-1),other(1,-1),other(1,1),other(-1,1)];
    low.push({i,j,x:i*D,y:j*D,kind,edges,corners,fringe:true});
  }
  const pond=['#202b33','#2e4133','#415934','#597137','#73873c','#929f46','#b4bf5e','#d7d875'];
  function shallows(t,g) {
    const {x,y,i,j,edges,corners,kind,fringe}=t;
    const stream=kind==='water',frost=kind==='ice',trench=kind==='pit',magma=kind==='lava';
    const P=stream?g.night?moon:water:frost?ice:trench?pit:magma?hot:pond;
    const rim=g.scene===2?chalk:g.night?nightStone:g.rock;
    const inside=(a,b)=>!a&&!b?+!fringe:+!(a&&b?corners[b<0?a<0?0:1:a<0?3:2]:edges[a?a<0?3:1:b<0?0:2]);
    const field=footprint(i,j,kind,inside);
    for(let v=0;v<D;v++){
      const Y=y+v;
      let last,start=0;
      for(let u=0;u<D;u++){
        const X=x+u,shape=field(u,v);
        if(fringe&&shape<-2.8){if(last)px(x+start,Y,u-start,1,last);last=null;continue}
        const grit=noise(.23*X,.34*Y+1),d=shape+1.66*(grit-.5);
        const slope=shape<4?field(u,v+1)-field(u,v-1):0;
        const a=noise(.046*X+.028*Y,.063*Y+7),b=noise(.103*X+2,.55*Y);
        let col;
        if(d<-.55){
          if(d> -1.52) col=trench?pit[5]:magma?hot[0]:frost?rim[4]:rim[2];
          else if(d> -2.27&&grit>.3)col=trench?'#d0ad7866':'#1519374a';
        }else if(trench){
          const q=noise(X*.19,Y*.054);
          if(d<.19)col=slope<-.4?P[4]:P[3];
          else if(d<1.56+.75*slope)col=P[q<.3?1:q>.68?3:2];
          else if(d<2.28+.68*slope)col=P[0];
          else col=P[a+.62*b<.47?1:a+.62*b<.86?2:a+.62*b<1.26?3:4];
        }else if(stream){
          const depth=noise(.019*X+22,.038*Y+8);
          const wave=a+.7*b+.35*depth;
          let shade=wave<.54?1:wave<.94?2:wave<1.26?3:wave<1.56?4:5;
          if(d<.02)shade=0;
          else if(d<.63+max(0,slope*.73))shade=1;
          else if(d<2.35+.26*slope)shade=b>.65?6:b>.41?5:3;
          else if(d<3.5&&b>.55)shade=b>.82?6:4;
          else if(b>.82&&a>.42)shade=5;
          col=P[shade];
        }else if(frost){
          // Cross-light glances off the plates. The fractures run past
          // the tile edges and join, with one bright side and one teal.
          const plate=strata(.54*X,.37*Y,false);
          const sheen=noise(.08*(X+Y),.02*Y);
          const q=.51*sheen+.58*a+.28*b;
          const gap=plate===0&&a>.31;
          col=P[d<.15?1:d<.92?2:d<1.57?5:gap?(grit>.5?1:2):
            q<.42?2:q<.64?3:q<.84?4:q<1.14?5:6];
          if(d>1.7&&plate===6&&grit>.38)col=P[6];
        }else if(magma){
          const q=heat(X,Y);
          col=P[d<-.12?0:d<.68?2:d<1.5?max(2,q-1):q];
        }else{
          const ooze=noise(.074*X,.19*Y);
          col=P[d<0?0:d<.66+max(0,slope*.66)?1:d<1.87?2:
            ooze+b*.21<.42?2:ooze+b*.21<.65?3:ooze+b*.21<.83?4:5];
        }
        if(col!==last){if(last)px(x+start,Y,u-start,1,last);last=col;start=u}
      }
      if(last)px(x+start,Y,D-start,1,last);
    }
  }
  function waterside(t,g){
    if(t.fringe)return;
    const {x,y,kind,edges}=t,r=rng(x,y,801),R=g.rock;
    const stream=kind==='water',bog=kind==='bog',frost=kind==='ice',trench=kind==='pit';
    const X=x+2+floor(r()*6),Y=y+3+floor(r()*5);
    if(frost){
      if(r()<.28){
        line(X-3,Y+2,X+2,Y-3,ice[6]);line(X,Y+1,X+2,Y-1,ice[5]);
        if(r()<.3)px(X+2,Y-3,1,1,ice[7]);
      }
      return;
    }
    if(trench){
      if(r()<.41){
        px(X-1,Y,4,1,pit[0]);px(X-1,Y-1,3,1,pit[4]);px(X-1,Y-1,1,1,pit[5]);
        px(X+2,Y+2,2,1,pit[4]);
      }
      return;
    }
    if(!stream&&!bog)return;
    // New water beneath an ice sheet should read as broken ice, not as
    // bare blue squares. Add a thin scalloped shelf and drifting slivers.
    if(stream)for(const [dx,dy] of dirs){
      if(byName(t.i+dx,t.j+dy)!=='ice')continue;
      for(let step=0;step<D;step++){
        const a=x+(dx?dx>0?9:0:step),b=y+(dy?dy>0?9:0:step);
        const h=floor(3*noise(a*.23,b*.3));
        px(a-dx*h,b-dy*h,1,1,ice[1]);
        for(let k=0;k<h;k++)px(a-dx*k,b-dy*k,1,1,ice[k===0?5:3]);
      }
      if(r()>.45)px(X-1,Y,3,1,ice[4]);
    }
    const P=bog?pond:g.night?moon:water,L=bog?meadow:g.leaf;
    if(bog&&r()<.31){
      px(X-3,Y,7,2,P[1]);px(X-2,Y-1,5,2,P[3]);px(X-2,Y-1,3,1,P[5]);
      px(X-3,Y,2,1,P[6]);px(X+1,Y-2,2,1,P[6]);px(X+3,Y-1,1,1,P[4]);
      if(r()<.3){px(X-1,Y-3,2,2,'#f5bc90');px(X,Y-2,2,1,'#fff1ad')}
    }else if(r()>.6){
      px(X-2,Y,2+floor(r()*4),1,P[r()>.91?6:5]);
      if(r()>.77)px(X+1,Y+2,2,1,P[5]);
    }
    for(let side=0;side<4;side++){
      if(!edges[side])continue;
      const [dx,dy]=dirs[side],dry=byName(t.i+dx,t.j+dy);
      if(dry&&dry!=='mud'||r()<.35)continue;
      const a=dx?x+(dx>0?10:-1):X,b=dy?y+(dy>0?10:-1):Y;
      if(g.scene===2||r()<.36){
        const q=r()<.65?2:3;
        px(a-2,b,6,2,P[0]);px(a-2,b-1,5,2,R[q]);
        px(a-1,b-2,3,2,R[q+1]);px(a-1,b-2,2,1,R[q+2]);
        px(a+3,b+1,2,1,R[3]);px(a+2,b,2,1,R[4]);
        if(dy)px(a-2,b-dy*3,4,1,P[5]);
      }else{
        const tall=bog||dry==='mud'||r()<.28;
        px(a-3,b,8,1,L[1]);px(a-2,b-1,5,1,L[2]);
        for(let k=-2;k<=2;k++){
          const h=1+floor(r()*(tall?6:3));
          line(a+k,b-1,a+k*1.5,b-h,L[k>0?3:4]);
          if(h>=4)px(a+round(k*1.5),b-h,1,2,L[5]);
          if(h>=5&&r()<.51)px(a+round(k*1.5),b-h-1,1,2,g.night?'#829b7b':'#d7ae65');
        }
        if(r()<.41)px(a-3,b-1,2,1,L[5]);
      }
    }
  }

  // Individual crowns share colour with the groves around them. All
  // branches, snow and roots are sorted together by their tree's depth.
  const fir=['#112033','#173038','#23433d','#305849','#467253','#608956','#829f62','#aab96b'];
  const oak=['#172636','#253a38','#344d38','#456137','#5b773d','#779345','#a2af5b','#c8c977'];
  const cedar=['#291f34','#383138','#544637','#6c593a','#846c3e','#a68240','#caa052','#e2c16d'];
  const copper=['#362332','#582d31','#733833','#9a4b2b','#b6592e','#d67832','#eda046','#ffc85e'];
  const willow=['#0e2030','#172e37','#1c413d','#2c5742','#416c47','#60844c','#93a65d','#b5c869'];
  const spruceIce=['#16243a','#213553','#304866','#48607b','#65829b','#87a0ba','#b1c9d9','#e4f3ef'];
  function grove(t,g){
    const x=round(t.x/2),y=round(t.y/2),a=round(t.r/2);
    const r=rng(x,y,371),i=floor(t.x/T),j=floor(t.y/T),p=palAt(i,j);
    const snow=p.snowy||g.scene===2,autumn=g.scene===0,swamp=mangrove(i,j)||g.scene===1;
    const band=noise(x*.021,y*.032),choice=.61*band+.39*r();
    const oakTree=!snow&&(swamp||choice<(autumn?.66:g.night?.33:.52));
    let P=snow?spruceIce:autumn?oakTree?choice>.48?bracken:copper:cedar:
      g.night?oakTree?willow:spruce:oakTree?oak:choice>.72?meadow:fir;
    if(g.field&&!snow){
      const leaf=p.leaves[floor(r()*p.leaves.length)];
      P=[fir[0],p.under,leaf[2],leaf[2],leaf[1],leaf[1],leaf[0],leaf[0]];
    }
    const W=g.wood,foot=y+round(a*.7),bend=r()>.5?1:-1;
    const width=round(a*(.7+.29*r()));
    // A flared trunk at the root, then a short fork where it enters the leaves.
    px(x-2,foot-10,4,11,P[0]);px(x-1,foot-10,2,11,W[2]);px(x-1,foot-8,1,7,W[4]);
    for(const d of [-1,1]){
      line(x,foot-3,x+d*3,foot+1,P[1],2);line(x-1,foot-3,x+d*3-1,foot+1,W[d<0?3:2]);
      if(swamp)line(x+d,foot-5,x+d*5,foot+1,W[2]);
    }
    if(oakTree){
      for(const d of [-1,1]){
        line(x,foot-5,x+d*5,foot-10,W[1],2);
        line(x,foot-6,x+d*5,foot-11,W[3]);
      }
      const wide=width+1,top=y-round(a*(.32+.25*r()));
      oval(x,top+2,wide,round(a*.66),P[1]);
      // Build the light side of each spray as a few broad planes. Short
      // breaks in the lower edge suggest separate groups of leaves.
      function spray(cx,cy,radius,q){
        for(let v=-radius;v<=radius;v++){
          const d=round(radius*sqrt(1-(v/(radius+.35))**2));
          const left=cx-d-(r()<.28?1:0);
          px(left,cy+v,2*d+1,1,P[q-2]);
          if(v>=radius-1)continue;
          px(left,cy+v,2*d,1,P[q-1]);
          if(v>0)continue;
          px(left,cy+v,d+round(d*.64),1,P[q]);
          if(v<-.42*radius)px(left,cy+v,d+1,1,P[q+1]);
        }
        const n=1+floor(r()*3);
        for(let k=0;k<n;k++){
          const X=cx-radius+floor(r()*radius),Y=cy-floor(r()*radius*.7);
          px(X,Y,2,1,P[q+1]);px(X+2,Y-1,1,1,P[q]);
          if(k===0&&q>=4)px(X+1,Y-2,2,1,P[q+2]);
        }
      }
      for(const d of [1,-1]){
        const u=x+d*round(wide*.61);
        spray(u,top+1+floor(r()*3),ceil(wide*.47),d>0?3:4);
        if(swamp){
          for(let k=-2;k<=2;k+=2){
            const X=u+d*round(wide*.27)+k,len=2+floor(r()*5);
            px(X,top+2,1,len,P[3]);px(X,top+2,1,ceil(len*.54),P[4]);
          }
        }
      }
      spray(x+1,top+round(a*.32),ceil(wide*.43),3);
      spray(x+round(wide*.25),top-round(wide*.42),ceil(wide*.54),4);
      spray(x-round(wide*.35),top-round(wide*.42),ceil(wide*.54),5);
      if(a>7)spray(x+bend,top-round(a*.82),ceil(wide*.44),5);
      return;
    }
    const tall=round(a*(2.21+.46*r())),layers=tall<20?4:5;
    const tip=foot-tall;
    line(x,foot-7,x+bend,tip,P[2],2);
    for(let k=0;k<layers;k++){
      const f=k/(layers-1);
      const m=x+round(f*bend),b=foot-4-round((tall-9)*f);
      const half=max(2,round(width*(1-.69*f))),height=4+round(half*.56);
      for(const d of [1,-1]){
        const w=max(2,half-round(r()*2)),drop=round(r()*2);
        for(let u=0;u<=w;u++){
          const X=m+d*u,s=u/w;
          const v=b-height+round(s*(height-2))+drop;
          const h=max(2,round((height+1)*(1-s*.7)))+(r()<.32?1:0);
          px(X,v,1,h,P[1]);
          px(X,v,1,max(1,h-2),P[d<0?3:2]);
          if(u===0||u===w||r()>.23){
            const light=d<0?5:3;
            px(X,v,1,max(1,ceil(h*.44)),P[light]);
            if(snow)px(X,v,1,max(1,ceil(h*.33)),P[d<0&&k>0?6:5]);
            else if(d<0&&r()>.58)px(X,v,1,1,P[6]);
          }
        }
      }
      px(m-1,b-height+2,2,height-2,P[3]);px(m-1,b-height+1,1,ceil(height*.53),P[snow?5:4]);
    }
    if(snow)px(x-3,tip+5,2,1,P[7]);
    px(x+bend,tip-1,1,4,P[snow?7:6]);px(x+bend-1,tip+1,1,2,P[snow?6:5]);
  }
  function woodlandFloor(t,g) {
    if(mangrove(t.i,t.j))return;
    const {x,y}=t,r=rng(x,y,417),L=g.leaf;
    oval(x+5,y+6,7,5,'#0c192e51');
    if(r()<.45){
      const a=x+2+floor(r()*6),b=y+3+floor(r()*5);
      px(a-2,b,6,2,L[1]);px(a-2,b-1,3,2,L[3]);
      px(a+1,b-2,2,2,L[2]);px(a-1,b-2,2,1,L[4]);
      if(r()>.57)px(a+3,b+1,2,1,g.wood[4]);
    }
  }

  // Cooling crust moves as long rafts. Two displaced, crossing currents
  // leave narrow bright seams and occasional larger pools of exposed rock.
  const hot=['#302030','#482532','#6f2931','#a63429','#cf3820','#f35a1c','#ff9529','#ffdb65'];
  const basalt=['#1b1828','#31202f','#46303a','#553740','#795041','#9a5943','#c76b41','#f89b54'];
  function heat(X,Y){
    const warp=noise(X*.037+17,Y*.089),shear=noise(X*.067,Y*.037+29);
    const u=X+12*warp,v=Y+7*shear;
    const flow=noise(.054*u+.017*v,.11*v),cell=noise(.14*u-.14*v,.16*v+19);
    const fire=noise(.024*X+1,.049*Y+8);
    const vein=abs(.85*flow+.15*cell-.46);
    const pulse=.4*cell+.6*fire;
    if(vein<.017)return pulse>.63?7:pulse>.39?6:5;
    if(vein<.048)return pulse>.62?6:5;
    if(vein<.082)return pulse>.49?5:4;
    if(cell<.38&&abs(flow-.35)<.18)return 4;
    const q=.74*pulse+.85*(.31-vein);
    return q<.23?0:q<.36?1:q<.53?2:q<.7?3:4;
  }
  function hotShore(g){
    for(const t of g.low){
      if(t.kind!=='lava'||t.fringe||!t.edges.some(Boolean))continue;
      const a=t.x+5,b=t.y+5;
      const light=c.createRadialGradient(a,b,0,a,b,15);
      light.addColorStop(0,'#ff53092a');light.addColorStop(.52,'#ff4c0c28');light.addColorStop(1,'#ed370000');
      px(a-15,b-15,30,30,light);
    }
  }
  function cinder(ctx,x,y,t,seed,delay){
    if(seed<.42)return;
    const f=(t*(.23+.11*seed)+delay)%1;
    if(f>.47)return;
    const u=f/.47,k=4*u*(1-u),a=x+round(1.5*sin(f*7+seed*7)),b=y-round(f*3);
    ctx.globalAlpha=.85*k;
    ctx.fillStyle='#fc6221';ctx.fillRect(a-1,b,3,2);
    ctx.fillStyle='#ffcf4b';ctx.fillRect(a-1,b,2,1);
    if(seed>.81){
      ctx.fillStyle='#ffb54a';ctx.fillRect(a+1,b-1-round(u*6),1,2);
      ctx.fillStyle='#fff094';ctx.fillRect(a,b-1,1,1);
    }
  }

  // Stone over lava has a dark, hot underside. Keep the crossing light
  // and cool so the way over still reads amongst the surrounding glow.
  function causeway(t,g,pass){
    const {x,y,i,j,across,near}=t,P=g.rock;
    const a=across?i:j,b=across?j:i;
    const top=!near[across?0:3],bottom=!near[across?2:1];
    const block=across?(u,v,w,h,k)=>px(x+u,y+v,w,h,k):(u,v,w,h,k)=>px(x+v,y+u,h,w,k);
    const r=rng(a,b,742);
    if(pass===0){
      px(x+2,y+3,10,11,'#190e237a');
      if(!near[2]){
        px(x,y+9,10,5,basalt[1]);px(x+2,y+11,6,2,basalt[3]);px(x+3,y+13,4,1,hot[4]);
        px(x,y+11,2,3,basalt[4]);px(x+1,y+13,1,1,hot[5]);
      }
      return;
    }
    if(pass===1){
      block(0,0,10,10,P[1]);
      for(const u of [0,5]){
        const cut=4+floor(r()*4),q=r()>.5?4:3;
        block(u,0,4,cut,P[q]);block(u,0,1,cut,P[5]);
        block(u,cut+1,4,9-cut,P[4]);block(u,cut+1,4,1,P[5]);
        if(r()<.7)block(u+2,2,2,1,P[3]);
        if(r()<.42)block(u+2,7,1,2,P[5]);
      }
      return;
    }
    for(const side of [-1,1]){
      if(side<0?!top:!bottom)continue;
      const v=side<0?-2:8;
      block(0,v+2,10,3,P[0]);block(0,v+1,10,2,P[3]);block(0,v,9,2,P[5]);
      block(0,v,6,1,P[6]);block(1,v+4,7,1,basalt[4]);
      if(a%2===0||!near[across?3:0]){
        const X=x+(across?0:v+2),Y=y+(across?v+2:0);
        px(X-2,Y-3,5,7,P[1]);px(X-1,Y-2,3,5,P[3]);
        px(X-2,Y-4,5,3,P[4]);px(X-2,Y-4,4,2,P[6]);
        px(X-2,Y-4,2,1,P[7]);px(X-2,Y+3,5,1,basalt[5]);
      }
    }
  }

  function sedge(t,g,over){
    const {x,y}=t,r=rng(t.i,t.j,over?933:934);
    const biome=g.field&&palAt(t.i,t.j).grass;
    const blades=biome&&(over?biome.over:biome.under);
    const L=biome?[biome.edge,...blades]:g.night?['#183437','#29513f','#49704c','#6a8a54']:
      ['#304435','#536637','#778344','#a6aa51'];
    const band=noise(.021*x,.046*y);
    const n=over?1+floor(r()*2):2+floor(r()*2),h=2+round(band*5);
    for(let k=0;k<n;k++){
      const X=x+1+floor(r()*8),Y=y+2+floor(r()*8);
      const d=1+floor(h*r()),wind=round(noise(.06*X,.08*Y)*4)-1;
      px(X-2,Y,5,1,L[0]);
      line(X-1,Y-1,X+wind-3,Y-d,L[1]);
      line(X,Y-1,X+wind+2,Y-d,L[2]);
      line(X,Y-1,X+wind,Y-d-1,L[k===0?3:2]);
      if(d>3&&r()>.44)px(X+wind,Y-d-2,1,2,biome?biome.heads:g.night?'#a29368':'#ddbe70');
    }
  }

  function biome(g){
    const a=g.x0/2,b=g.y0/2;
    px(a,b,size,size,'#1d22433c');
    for(let y=b-D;y<b+size+D;y+=D) for(let x=a-D;x<a+size+D;x+=D) {
      const r=rng(x,y,333),p=palAt(x/D,y/D);
      const X=x+floor(r()*D),Y=y+floor(r()*D);
      const shadow=p.tuft[0]+'77',light=p.tuft[1]+'70';
      px(X,Y,2+r()*6,1,r()>.5?'#13173718':'#ffe5ab17');
      px(X+1,Y-1,2+r()*4,1,noise(.07*X,.12*Y)>.54?'#fffac612':'#12163319');
      if(r()>.35*p.tufts) continue;
      px(X,Y,2,1,shadow); px(X+2,Y-1,1,1,shadow);
      px(X+1,Y-2,1,2,light); px(X-1,Y-1,1,1,light);
      if(p.flowers&&r()<p.bloom*.3) px(X,Y-2,2,1,p.flowers[floor(p.flowers.length*r())]);
    }
  }

  // Draw one connected surface. Distance to exposed edges controls the
  // depth, the narrow bands of silt, and the broken line of foam. The
  // diagonal neighbours matter at inside bends in the river.
  function basin(t,g) {
    const {x,y,colors:P,edges:[n,e,s,w],corners,kind}=t;
    const stream=kind==='water',molten=kind==='lava',deep=kind==='pit';
    const edge=n||e||s||w||corners.some(Boolean);
    const lip=g.night?g.rock:bank;
    for(let v=0;v<D;v++){
      let start=0,last;
      for(let u=0;u<D;u++){
        const X=x+u,Y=y+v;
        const a=noise(X*.055+31,Y*.08),b=noise(X*.16,Y*.58);
        let col=P[min(6,floor(1.25+3*a+1.7*b))];
        if(stream&&g.night){
          const depth=noise(X*.037+20,Y*.021);
          col=P[min(6,max(1,floor(.4+2.35*a+1.32*b+1.7*depth)))];
        }
        if(molten) {
          const flow=noise(X*.144+Y*.069,Y*.204);
          col=P[flow<.21?1:flow<.35?3:flow<.52?4:flow<.67?5:flow<.81?6:7];
        }
        if(edge){
          const U=D-u-1,V=D-v-1;
          const top=min(n?v:20,w?u:20), base=min(s?V:20,e?U:20);
          let d=min(top,base);
          if(corners[0])d=min(d,u+v+1);
          if(corners[1])d=min(d,U+v+1);
          if(corners[2])d=min(d,U+V+1);
          if(corners[3])d=min(d,u+V+1);
          const grit=noise(45+X*.31,Y*.28);
          const vertical=min(n?v:20,s?V:20),horizontal=min(w?u:20,e?U:20);
          if(vertical<5&&horizontal<5)d=5-sqrt((5-vertical)**2+(5-horizontal)**2);
          const near=d+.3+2.6*(grit-.5);
          if(near<-.68) col=lip[3];
          else if(near<.16) col=lip[2];
          else if(near<1) col=P[0];
          else if(near<1.6+(top<base?.95:0)) col=P[1];
          else if(near<3.3+(top<base?.9:0)){
            col=P[deep?1:molten?2:stream && b>.54 ? (b>.78?7:6):4];
          } else if(near<5.6&&stream&&b>.43) col=P[b>.67?5:4];
          else if(near<6&&deep) col=P[2];
        }
        if(u && col!==last){px(x+start,Y,u-start,1,last);start=u}
        last=col;
      }
      px(x+start,y+v,D-start,1,last);
    }
    const r=rng(x,y,39),a=x+2+floor(r()*5),b=y+3+floor(r()*5);
    if(stream||molten){
      if(r()>.43) px(a-1,b,2+floor(r()*3),1,P[r()>.8?6:5]);
      if(r()>.8) px(a+1,b+2,2,1,P[6]);
      if(stream && (n||e||s||w)) {
        shore(t,g);
        const X=w?x:e?x+D-1:a,Y=n?y:s?y+D-1:b;
        if(r()>.39){
          const L=g.leaf;
          px(X-2,Y,5,1,L[1]); px(X-1,Y-1,3,1,L[3]);
          line(X,Y-1,X-2,Y-3,L[4]);px(X,Y-4,1,3,L[5]);
          px(X+2,Y-2,1,1,L[4]);px(X-1,Y-1,1,1,L[6]);
        }else{
          px(X-2,Y,4,2,P[0]);px(X-1,Y-1,3,2,g.rock[3]);
          px(X-1,Y-1,2,1,g.rock[5]);px(X-1,Y+2,3,1,P[6]);
        }
      }
    }else if(kind==='ice'){
      if(r()>.5)line(a-2,b+1,a+2,b-3,P[6]);
      if(r()>.4)line(a,b+2,a+3,b-1,P[5]);
      if(r()>.8){
        line(a-2,b-3,a+1,b,P[1]);line(a+1,b,a,b+2,P[2]);px(a+2,b,2,1,P[2]);
      }
    }else if(deep){
      px(a-2,b,4,1,P[1]);px(a-1,b-1,2,1,P[5]);
    }else{
      px(a-1,b,3,1,P[2]);px(a,b-1,2,1,P[5]);
      if(r()>.57){px(a-1,b-2,2,1,P[6]);px(a-2,b-1,1,1,P[5])}
    }
  }

  // Spill a few pixels of roots and wet shale onto bare earth. Avoid
  // overpainting roads or other kinds of terrain at a junction.
  function shore(t,g) {
    const {x,y,i,j,edges}=t,L=g.leaf,R=g.rock;
    for(let side=0;side<4;side++){
      if(!edges[side])continue;
      const [dx,dy]=dirs[side];
      if(tileAt(i+dx,j+dy)!==0)continue;
      const r=rng(i,j,123+side);
      const a=x+(dx>0?9:0),b=y+(dy>0?9:0);
      const bx=k=>a+k*abs(dy),by=k=>b+k*abs(dx);
      for(let k=0;k<D;k++){
        const X=bx(k),Y=by(k), f=noise(X*.19,Y*.17);
        const w=1+floor(f*4);
        px(X+min(0,w*dx),Y+min(0,w*dy),1+w*abs(dx),1+w*abs(dy),L[2]);
        px(X+dx,Y+dy,1,1,R[f<.37?2:3]);
        px(X+dx*w,Y+dy*w,1,1,L[f<.42?3:4]);
      }
      if(r()>.67){
        const u=2+floor(r()*6), a=bx(u)+dx*2,b=by(u)+dy*2;
        px(a-2,b,6,2,R[1]);px(a-1,b-2,4,3,R[2]);
        px(a-2,b-1,4,2,R[3]);px(a-1,b-2,3,1,R[4]);
        px(a-1,b-2,1,1,R[5]);px(a+3,b-1,2,1,R[3]);
        const q=a-dx*5,w=b-dy*5;
        px(q-1,w,3,1,t.colors[6]);px(q+1,w+1,2,1,t.colors[5]);
      }else{
        for(let h=0;h<2;h++){
          const u=2+floor(r()*6),X=bx(u)+dx*4,Y=by(u)+dy*4;
          px(X-2,Y,5,1,L[2]);line(X,Y-1,X-2,Y-4,L[4]);
          line(X,Y-1,X+1,Y-5,L[3]);px(X+1,Y-5,1,2,L[5]);
          px(X+2,Y-2,1,1,L[5]);
          if(r()>.68)px(X+1,Y-6,1,2,g.night?'#8db799':'#e0bc79');
        }
      }
    }
  }

  // The same deck can run north or east. Transpose plank coordinates,
  // but keep the piles upright and the shadow falling towards the viewer.
  function bridge(t,g,pass) {
    if(atlas&&t.stone)return causeway(t,g,pass);
    const {x,y,i,j,across,near,stone}=t;
    const P=stone?g.rock:g.wood;
    const block=across?(u,v,w,h,k)=>px(x+u,y+v,w,h,P[k]):(u,v,w,h,k)=>px(x+v,y+u,h,w,P[k]);
    const a=across?i:j,b=across?j:i;
    const left=!near[across?3:0],right=!near[across?1:2],top=!near[across?0:3],bottom=!near[across?2:1];
    if(!pass){
      px(x+5,y+8,D,D,'#11172f60');
      px(x+3,y+6,D,D,'#10122c85');
      if (!near[2]){
        px(x,y+D,D,4,P[0]);px(x,y+D,D,2,P[2]);
        px(x+2,y+D,5,1,P[3]);
        if(atlas){
          px(x,y+D+3,10,1,P[1]);px(x+1,y+D,1,4,P[0]);
          px(x+2,y+D,1,3,P[4]);px(x+2,y+D+2,1,1,g.rock[4]);
          if(across)line(x+4,y+13,x+8,y+10,P[3]);
        }
        if(byName(i,j+1)==='water'){
          const surf=g.night?moon:water;
          px(x+1,y+15,2+hash2(i,j,12)*5,1,surf[3]);
          px(x+2,y+17,2+hash2(i,j,9)*4,1,surf[4]);
        }
      }
      return;
    }
    if(pass===1){
      block(0,0,D,D,1);
      // Choose widths along the bridge, lengths across it. Cut marks are
      // tied to the board rather than the tiles underneath it.
      const cut=4+floor(hash2(a,0,56)*3);
      for(const z of [0,cut]){
        const l=(z?D-cut:cut)-1, key=a*D+z;
        const length=17+floor(hash2(key,0,153)*24);
        const offset=floor(hash2(key,0,11)*length);
        for(let v=0;v<D;){
          const step=v+b*D+offset, which=floor(step/length), h=min(D-v,length-step%length);
          const seed=hash2(key,which,175),r=rng(key,which,177);
          const seam=(v===0&&top)||step%length===0?1:0;
          const shade=seed>.76?5:seed>.24?4:3;
          block(z,v+seam,l,h-seam,shade);
          block(z,v+seam,1,h-seam,shade+1);
          if(seam) {
            block(z,v+1,l,1,shade+1);
            if(h>3)block(z+1,v+2,1,1,2);
          }
          if(h>=4){
            const grain=1+floor(r()*(l-1)),f=1+floor(r()*(h-2));
            block(z+grain,v+f,1,h-f,shade-1);
            if(r()>.57)block(z+l-1,v,1,2,2);
            if(r()>.76)block(z+1,v+2,2,1,shade+1);
          }
          v+=h;
        }
        if(top||bottom){
          block(z+1,top?3:6,1,1,1);
          if(hash2(key,b,79)>.38)block(z+1,top?2:5,1,1,6);
        }
      }
      if(left||right){
        const u=left?0:7;
        block(u,0,3,10,1);block(u,0,2,10,3);block(u,0,1,10,5);
        block(u,2,1,1,1);block(u,7,1,1,1);
      }
      return;
    }
    for(const side of [-1,1]) {
      if(side<0?!top:!bottom) continue;
      const v=side<0?-1:8;
      block(0,v+1,10,2,0);block(0,v,10,2,2);block(0,v,10,1,5);
      const r=rng(a,b,500+side);
      if(r()>.52&&!stone){
        const q=2+floor(r()*4),m=v+(side<0?2:-1),L=g.leaf;
        const moss=(u,v,w,h,k)=>across?px(x+u,y+v,w,h,L[k]):px(x+v,y+u,h,w,L[k]);
        moss(q-2,m,5,2,2);moss(q-1,m,3,1,4);moss(q+2,m-1,2,1,5);
        moss(q-1,m-1,1,1,5);moss(q+1,m+1,1,2+floor(r()*4),3);
      }
      const first=left||a%2===0;
      if(!stone){
        for(let u=0;u<D;u++){
          const phase=first&&(right||a%2===1)?u/9:(u+(first?0:10))/19;
          const sag=round(12*phase*(1-phase)), q=across?v+sag-5:v+side;
          block(u,q,1,2,1);block(u,q,1,1,u%3===0?4:6);
        }
      }
      function post(u){
        const X=x+(across?u:v+1),Y=y+(across?v+1:u);
        const leg=across&&side>0?7:4;
        px(X-2,Y-6,5,leg+6,P[0]);px(X-1,Y-6,3,leg+5,P[2]);
        px(X-1,Y-5,1,leg+4,P[4]);px(X-2,Y+2,5,1,P[1]);
        px(X-2,Y-4,5,2,P[1]);px(X-1,Y-3,3,1,g.rock[3]);
        px(X-2,Y-7,5,3,P[0]);px(X-1,Y-7,3,2,P[5]);
        px(X-1,Y-7,2,1,P[7]);px(X-2,Y-2,2,1,P[6]);
        if(atlas){
          px(X-2,Y-4,5,1,P[4]);px(X-2,Y-4,2,1,P[6]);
          px(X-1,Y-3,4,1,P[3]);px(X,Y-3,1,2,P[5]);px(X+1,Y-6,1,1,P[3]);
          px(X-1,Y+1,2,1,g.rock[4]);px(X+1,Y+2,1,2,P[3]);
        }
      }
      if(first)post(0);
      if(right)post(9);
    }
  }

  function patch(t,g) {
    if(atlas&&t.id==='trees')return woodlandFloor(t,g);
    if(atlas&&earth[t.id])return soil(t,g);
    if(atlas&&(t.id==='metal'||t.id==='floor'||t.id==='paving'))return floorboards(t,g);
    const {x,y,id,edge:[n,e,s,w]}=t, r=rng(x,y,64);
    if(id==='trees'){
      if(!mangrove(t.i,t.j)) {
        oval(x+5,y+5,6,5,shadow);
        px(x+2,y+4,4,1,g.leaf[2]);
      }
      return;
    }
    if(id==='thorns'){
      oval(x+4,y+5,6,4,'#16192970');return;
    }
    if(id==='metal') {
      px(x,y,D,D,'#36374d');px(x+1,y+1,D-1,D-1,r()<.6?'#738198':'#65728b');
      px(x+1,y+1,9,1,'#bec5cd');px(x+1,y+1,1,9,'#a7b7c5');
      px(x+3,y+3,1,1,'#343853');px(x+8,y+8,1,1,'#343853');
      if(r()>.5)line(x+3,y+7,x+7,y+3,'#bbc7d047');
      return;
    }
    if(id==='paving'||id==='floor') {
      const planks=id==='floor',P=planks?g.wood:g.rock;
      for(let j=0;j<10;j+=5){
        const cut=planks?(r()>.5?3:10):4+floor(r()*4);
        for(const i of [0,cut]){
          if(i===D) break;
          const width=i?D-i:cut,shade=planks?3+floor(r()*2):4+floor(r()*2);
          px(x+i,y+j,width,5,P[2]);px(x+i,y+j,width-1,4,P[shade]);
          px(x+i,y+j,width-1,1,P[shade+1]);
          if(width>4) px(x+i+1,y+j+2,width-4,1,r()>.5?'#1519343d':'#ffe4ac30');
          if(planks) px(x+i+1,y+j+3,1,1,P[1]);
          else if(r()>.7)px(x+i,y+j,1,1,P[2]);
        }
      }
      return;
    }
    const blades=id==='grass'&&g.field&&palAt(t.i,t.j).grass;
    const P=blades?[blades.edge,blades.under[0],blades.fill,blades.fill,blades.under[1]]:(g.night?dimPool:littlePool)[id];
    if(!P) return;
    const z=2+floor(noise(x*.025,y*.06)*2);
    px(x,y,D,D,P[z]);
    for(let i=0;i<4;i++){
      const u=floor(r()*6),v=floor(r()*9);
      px(x+u,y+v,1+floor(r()*4),r()>.8?2:1,P[2+floor(r()*3)]);
    }
    for(let j=0;j<10;){
      const d=min(10-j,2+floor(r()*4)),f=1+floor(r()*2);
      if(n){px(x+j,y,d,f,P[1]);px(x+j,y,d,1,P[0])}
      if(e)px(x+10-f,y+j,f,d,P[1]);
      if(s){px(x+j,y+10-f,d,f,P[1]);px(x+j,y+9,d,1,P[2])}
      if(w)px(x,y+j,f,d,P[1]);
      j+=d;
    }
    const a=x+1+floor(r()*4),b=y+2+floor(r()*5);
    if(id==='mud'){
      px(a,b,4,1,P[0]);px(a+1,b-1,4,1,P[1]);px(a+1,b-1,2,1,'#ad776170');
    }else if(id==='oil'){
      if(r()>.42){px(a,b,3,1,'#47355c');px(a+2,b-1,3,1,'#325062')}
      if(r()>.74)px(a,b+1,2,1,'#784270');
    }else if(id==='road'){
      px(a,b,2,1,P[1]);px(a,b-1,2,1,P[4]);
      if(r()>.7)px(a+3,b-2,1,1,P[2]);
    }else if(id==='snow'){
      px(a,b,3,1,P[2]);px(a+2,b-1,3,1,P[4]);
    }
  }

  const elevation=id=>id==='hill'?0:id==='cliff'?1:2;
  function obstacle(t,g) {
    if(atlas){
      if(t.id==='hill'||t.id==='cliff'||t.id==='wall'&&world.ground?.crags)return ridge(t,g);
      if(t.id==='rock')return outcrop(t,g);
      if(t.id==='wall'||t.id==='window')return curtain(t,g);
      if(t.id==='barricade')return palisade(t,g);
    }
    const {x,y,id,ford,edge:[n,e,s,w]}=t;
    if(id==='wall'||id==='window') return masonry(t,g);
    if(id==='hedge') return hedge(t,g);
    if(id==='barricade') return stakes(t,g);
    if(id==='statue') return statue(t,g);
    const P=g.rock,L=g.leaf,r=rng(x,y,81);
    if(id==='rock'){
      // Hexagonal chunks. Narrower in a ford, with a leading curl of foam.
      const h=ford?2:3+floor(r()*3),off=ford?1:0,a=x+off,b=y+(ford?1+floor(r()*3):floor(r()*3)),w=D-2*off;
      if(ford) {
        const surf=g.night?moon:water;
        px(x+1,b+7,8,1,surf[5]);px(x+3,b+8,5,1,surf[7]);
        px(x+1,b-1,5,1,surf[6]);
      }
      px(a,b+2,w,h+3,P[0]);px(a+1,b+1,w-2,h+5,P[0]);
      px(a+1,b+2,w-2,h+3,P[2]);px(a+1,b+1,3,h+3,P[3]);
      const stone=P[r()>.71?3:4];
      px(a,b+1,w-1,4,stone);px(a+1,b,w-3,6,stone);
      px(a+1,b,w-4,1,P[6]);px(a,b+1,1,2,P[6]);
      px(a+1,b+1,3,1,P[5]);px(a+w-3,b+3,2,2,P[3]);
      if(!ford) {
        const u=r()>.5?a+w-4:a;
        px(u,b+5,5,4,P[1]);px(u,b+4,4,3,P[3]);px(u+1,b+4,3,1,P[5]);
        if(r()>.5)line(a+4,b+1,a+2,b+3,P[3]);
      }
      return;
    }
    const hill=id==='hill',z=hill?4:7;
    const top=hill?(g.night?L:turf):P,face=hill?g.wood:P;
    const biome=palAt(t.i,t.j);
    const tone=g.field?(hill?biome.hill:biome.cliff):null;
    const cap=tone?tone[1]:top[hill?5:4], light=tone?tone[0]:top[6];
    if(s){
      px(x,y+D,D,z,face[0]);
      for(let j=0;j<D;){
        const d=min(D-j,3+floor(r()*4)),h=z-1-floor(r()*2);
        px(x+j,y+D,d,h,tone?tone[3]:face[2]);
        px(x+j,y+D,d-1,h,tone?tone[2]:face[3]);
        px(x+j,y+D,1,h-1,face[4]);
        if(!hill&&r()>.38)px(x+j+1,y+D+2,d-2,1,face[2]);
        j+=d;
      }
    }
    px(x,y,D,D,cap);
    for(let k=0;k<4;k++){
      const u=floor(r()*6),v=floor(r()*9);
      px(x+u,y+v,1+floor(r()*4),1,r()>.44?'#d7e9d325':'#2723391a');
    }
    if(n)px(x,y,D,1,light);
    if(w)px(x,y,1,D,light);
    if(e)px(x+D-1,y,1,D,top[3]);
    if(s){
      for(let j=0;j<D;j+=2){
        const f=floor(r()*3);
        px(x+j,y+D-1,2,f+1,top[3]);
        px(x+j,y+D-2,2,f+1,cap);
      }
    }
    if(hill){
      if(r()<.42){
        const a=x+1+floor(r()*6),b=y+2+floor(r()*6);
        const dark=tone?biome.htuft[0]:top[4],lit=tone?biome.htuft[1]:top[6];
        px(a,b,3,1,dark);px(a+1,b-2,1,2,lit);px(a+3,b-1,1,1,tone?lit:top[7]);
        if(r()>.77&&!tone)px(a+1,b-2,2,1,g.night?'#87c7b4':'#f7d28b');
      }
    }else {
      px(x+1+r()*3,y+1+r()*3,4,1,'#d8e4dd38');
      if(r()>.45){
        const a=x+1+floor(r()*5);
        line(a,y+9,a+2,y+6,P[2]);px(a+1,y+9,1,1,P[5]);
      }
    }
  }

  // Offset courses, chipped caps and occasional hanging moss. The dark
  // glazed slit is the one place a shooter can fire through the wall.
  function masonry(t,g) {
    const {x,y,id,edge:[n,e,s,w]}=t;
    const r=rng(x,y,924),P=g.rock,L=g.leaf;
    const stone=(a,b,l,h,z)=>{
      px(a,b,l,h,P[1]);px(a,b,l-1,h-1,P[z]);px(a,b,l-1,1,P[z+1]);
      if(l>4){
        px(a,b,1,h-1,P[z+1]);px(a+1,b+1,1,1,P[z]);
        px(a+1,b+2,1+floor(r()*2),1,r()>.6?P[z+1]:P[z-1]);
      }
      if(r()>.66)px(a,b,1,1,P[1]);
    };
    if(s){
      px(x,y+9,D,8,P[0]);
      stone(x,y+13,10,3,2);
      stone(x,y+9,5,4,2);stone(x+5,y+9,5,4,2);
    }
    const mid=4+floor(r()*3);
    stone(x,y,10,mid,r()>.78?3:4);
    stone(x,y+mid,10,10-mid,r()>.63?3:4);
    if(n||s){
      const b=n?y-2:y+3,u=6+floor(r()*3);
      px(x,b+3,u,3,P[1]);stone(x,b,u,4,5);
    }
    if((w||e)&&!n&&!s)stone(w?x-1:x+5,y+1,6,6,5);
    if(id==='window'){
      const slit=w&&e;
      const pane=(a,b,u,v,k)=>slit?px(x+b,y+a,v,u,k):px(x+a,y+b,u,v,k);
      pane(0,2,10,7,P[2]);pane(1,2,8,6,ink);
      pane(2,3,6,3,'#295e7d');pane(2,3,3,1,'#94dacc');pane(4,2,1,5,P[1]);
      pane(1,7,8,1,P[6]);
    }else if(r()>.48){
      const a=x+1+floor(r()*4),b=s?y+7:y+2;
      px(a,b,4,2,L[3]);px(a-1,b,3,1,L[5]);
      px(a+3,b-1,2,1,L[4]);px(a,b+1,1,s?3+r()*4:2,L[3]);
      px(a+2,b+1,1,s?2+r()*3:1,L[4]);
    }
  }

  function stakes(t,g) {
    const {x,y}=t,P=g.wood,r=rng(x,y,99);
    for(let i=0;i<2;i++) {
      const a=x+i*5,b=y+2-floor(r()*4),h=y+14-b;
      px(a,b+2,5,h-2,P[0]);px(a+1,b+1,3,h-2,P[3]);px(a+2,b,1,h-3,P[4]);
      px(a+1,b+1,1,h-5,P[5]);px(a+2,b,1,3,P[7]);px(a+3,b+1,1,2,P[5]);
    }
    for(const b of [y+5,y+10]){
      px(x,b,10,3,P[0]);px(x,b,10,2,P[3]);px(x,b,9,1,P[5]);
      px(x+2,b,1,1,g.rock[5]);px(x+7,b,1,1,ink);
    }
  }
  // The figure turns away from the gaze with one hand still raised.
  // A thin shattered plinth keeps the feet separate from the ground.
  const petrified=[
    '    7665    ',
    '   765544   ',
    '   644342  6',
    '   576632 64',
    '    5322  53',
    '  7654465542',
    ' 6755643222 ',
    ' 5446743    ',
    ' 5346542    ',
    '  325433    ',
    '   653343   ',
    '   642 53   ',
    '  542  43   ',
    '  531  523  ',
    ' 6542  4443 ',
    '765544655543',
    ' 4333333221 '
  ];
  function topiary(t,g) {
    const {x,y,edge:[n,e,s,w]}=t;
    const r=rng(x,y,776),P=g.night?willow:g.scene===0?cedar:oak;
    const glow=g.scene===2?chalk[6]:P[6];
    if(s){
      px(x,y+6,D,7,P[1]);
      for(let u=0;u<D;u++){
        const f=noise(.17*(x+u),.34*y);
        px(x+u,y+6,1,2+floor(5*f),P[f>.33?2:3]);
      }
    }
    // A flat clipped top with a sunlit shoulder, then twig tips, berry
    // pairs and hanging leaves on the face. No seams between shrubs.
    for(let v=0;v<D;v++){
      for(let u=0;u<D;u++){
        const X=x+u,Y=y+v-3;
        const f=noise(X*.19,Y*.24)+.3*noise(X*.5,Y*.51);
        let z=f<.45?3:f<.81?4:5;
        if(e&&u>7||s&&v>7)z--;
        if(w&&u<2||n&&v<2)z++;
        px(X,Y,1,1,P[z]);
      }
    }
    for(let k=0;k<3;k++){
      const X=x+1+floor(r()*7),Y=y-2+floor(r()*8);
      px(X,Y,3,1,P[3]);px(X+1,Y-1,2,1,P[5]);px(X,Y-1,1,1,glow);
      if(s&&k===0){
        px(X,y+7,1,3,P[3]);px(X-1,y+6,2,2,P[4]);px(X-1,y+6,1,1,P[5]);
        if(r()<.42){px(X+2,y+6,1,2,'#b34840');px(X+3,y+5,1,1,'#ee835e')}
      }
    }
    if(n)px(x+2,y-3,4,1,glow);
  }
  function brambles(t,g){
    const {x,y}=t,r=rng(x,y,976);
    const dark=g.night?'#1a192e':'#312336',stem=g.night?'#5d3546':'#804146';
    const spine=g.night?'#cb8257':'#e3a05f',light=g.night?'#f8c87e':'#ffe5a2';
    const side=r()<.5?-1:1,X=x+(side>0?3:6),Y=y+7+floor(r()*3);
    const L=g.night?willow:oak;
    oval(X,Y-1,4,2,L[1]);
    // Interlocked canes bend to either side. The warm tips remain
    // readable among the cool reeds of the fen.
    for(const d of [side,-side]){
      const a=X+(side-d),b=Y-floor(r()*3),h=5+floor(r()*5);
      const elbow=a+d*(1+floor(r()*3)),tip=a+d*floor(r()*3);
      line(a-2*d,b,elbow,b-4,dark,2);
      line(elbow,b-4,tip,b-h,dark,2);
      line(a-2*d,b,elbow,b-4,stem);
      line(elbow,b-4,tip,b-h,stem);
      if(d===side||r()<.5){
        px(tip,b-h-1,1,2,spine);px(tip-d,b-h-2,1,1,light);
      }
      if(r()<.62){
        px(elbow+d,b-4,2,1,spine);px(elbow+2*d,b-5,1,1,light);
      }
      const u=a-d,v=b-2;
      px(u-1,v,4,2,L[2]);px(u,v-1,3,2,L[3]);px(u,v-1,2,1,L[4]);
      px(u-1,v-2,1,1,L[5]);
    }
    if(r()<.35){
      px(X+side*2,Y-2,2,2,'#962c41');px(X+side*2,Y-2,1,1,'#e84b43');
    }
  }
  function statue(t,g) {
    if(atlas){
      for(let j=0;j<petrified.length;j++)for(let i=0;i<petrified[j].length;i++){
        const tone=petrified[j][i];
        if(tone!==' ')px(t.x+i-1,t.y+j-4,1,1,g.rock[tone]);
      }
      return;
    }
    const {x,y}=t,P=g.rock;
    const rows=[
      '...6666...','..655554..','..653344..','..655545..','...5334...',
      '.66555544.','6555655443','5425544332','4325544332','..544343..',
      '..555443..','..533243..','.544.443..','6555555543','4333333332'
    ];
    for(let j=0;j<rows.length;j++)for(let i=0;i<D;i++){
      const q=rows[j][i];
      if(q!=='.')px(x+i,y+j,1,1,P[q]);
    }
  }
  function hedge(t,g){
    if(atlas)return topiary(t,g);
    const {x,y,edge:[n,e,s,w]}=t,P=g.leaf,r=rng(x,y,776);
    px(x,y,D,s?D+5:D,P[1]);
    if(s)px(x,y+10,D,3,P[2]);
    px(x,y,D,D,P[4]);
    if(n)px(x,y,D,1,P[6]);
    if(w)px(x,y,1,D,P[6]);
    if(e)px(x+9,y,1,D,P[3]);
    for(let k=0;k<6;k++){
      const u=x+floor(r()*9),v=y+floor(r()*10);
      px(u,v,2,2,P[3]);px(u,v,2,1,P[5]);px(u+1,v-1,1,1,P[6]);
    }
  }
  function thorns(t,g) {
    if(atlas)return brambles(t,g);
    const {x,y}=t,r=rng(x,y,976),P=g.night?spruce:meadow;
    for(let s of [-1,1]){
      const a=x+4+floor(r()*3),b=y+6+floor(r()*4);
      line(a-3*s,b,a+2*s,b-4,P[1],2);line(a+2*s,b-4,a+s,b-8,P[1],2);
      line(a-3*s,b,a+2*s,b-4,P[4]);
      px(a+3*s,b-7,2,1,'#c86e50');px(a,b-4,1,2,'#e0aa6b');
      px(a+s,b-9,1,2,P[6]);px(a+2*s,b-10,1,1,P[6]);
    }
  }
  function reeds(t,g,over) {
    if(atlas)return sedge(t,g,over);
    const {x,y}=t,r=rng(x,y,over?63:61);
    const meadow=g.field&&palAt(t.i,t.j).grass;
    const blades=meadow&&(over?meadow.over:meadow.under);
    const P=meadow?[null,null,meadow.edge,blades[0],blades[1],blades[1],blades[2]]:g.leaf;
    for(let k=0;k<(over?2:3);k++) {
      const a=x+1+k*(over?5:3)+floor(r()*4),b=y+2+floor(r()*8);
      const h=3+floor(r()*5);
      px(a-2,b,5,1,P[2]);line(a-1,b-1,a-3,b-h*.65,P[3]);
      line(a,b,a+1,b-h,P[4]);line(a+1,b-1,a+3,b-h+1,P[5]);
      px(a+1,b-h,1,2,P[6]);
      if(r()>.55)px(a+1,b-h-1,1,2,meadow?meadow.heads:g.night?'#99ae7e':'#ddca76');
    }
  }

  // Resolve the palette at the trunk, so a crown never changes colour at
  // a biome seam. A wood has tall spires, shorter saplings and round oaks.
  function crown(t,g) {
    if(atlas)return grove(t,g);
    const x=round(t.x/2),y=round(t.y/2),a=round(t.r/2);
    const r=rng(x,y,272), p=palAt(floor(t.x/T),floor(t.y/T));
    const broad=g.scene===0||g.field&&p.leaves.length>1&&!p.snowy&&r()<.6;
    const snow=p.snowy||g.scene===2;
    const w=g.wood;
    let [dark,under,base,mid,high,light,tip]=g.leaf;
    if(g.field) {
      const colors=p.leaves[floor(r()*p.leaves.length)];
      [under,base,mid,high,light,tip]=[p.under,colors[2],colors[1],colors[1],colors[0],colors[0]];
    }else if(r()<.44) {
      mid=g.night?'#204a58':'#416954';
      high=g.night?'#275e63':'#618357';
      light=g.night?'#387777':'#879d5e';
    }
    if(snow){high='#7296a8';light='#aec7d4';tip='#e0f1ef'}
    const foot=y+round(a*.72);
    px(x-2,foot-10,4,12,dark);px(x-1,foot-10,2,11,w[2]);px(x-1,foot-8,1,9,w[4]);
    px(x-3,foot+1,3,1,under);px(x+2,foot+1,2,1,under);
    if(broad) {
      line(x,foot-4,x-5,foot-9,w[2],2);
      oval(x,y-3,a,a-1,under);
      oval(x-1,y-5,a-1,a-2,base);
      for(let j=0;j<8;j++){
        const q=x+round(a*.68*sin(j*2.42)),b=y+round(a*(.06-j*.158)),d=ceil(a*(.36+r()*.24));
        oval(q,b,d,d-2,under);oval(q-1,b-1,d,d-2,base);
        oval(q-1,b-2,d-1,d-3,mid);
        for(let k=0;k<5;k++){
          const i=q-d+floor(r()*d*1.5),v=b-d+floor(r()*max(2,d-1));
          px(i,v,1+floor(r()*3),1+floor(r()*2),r()>.46?high:base);
          if(i<q&&r()>.45)px(i,v-1,2,1,light);
        }
        px(q-2,b-d,3,1,tip);
      }
      return;
    }
    const h=round(a*(2.35+r()*.62)), count=h>24?5:4;
    const lean=r()>.5?1:-1;
    for(let k=0;k<count;k++) {
      const f=k/(count-1),b=foot-3-round(f*h*.69),half=max(3,round(a*(1-f*.69)));
      const m=x+round(f*lean),depth=round(half*.8)+4;
      // Each spray slopes outward and then breaks into hanging needles.
      for(let v=0;v<depth;v++){
        const z=v/depth,d=round(half*z);
        const X=m-d,Y=b-depth+v;
        px(X,Y,2*d+1,2,dark);
        if(d<1)continue;
        px(X,Y,2*d,1,under);
        if(v>=depth-1)continue;
        px(X,Y,d+ceil(d*.64),1,base);
        px(X,Y,d+floor(r()*2),1,mid);
        px(X,Y,max(1,floor(d*.58)),1,high);
        if(d>=2 && r()>.28)px(X+floor(r()*2),Y,2,1,light);
        if(snow && v<depth-3)px(X,Y,d+1,1,light);
      }
      for(let j=-half;j<=half;j+=2){
        const d=abs(j),a=b-floor((half-d)*.38),len=1+floor(r()*3);
        px(m+j,a,2,len,dark);px(m+j,a-1,1,len,j>0?under:base);
        if(j<0 && r()>.33)px(m+j,a-2,2,1,mid);
        if(snow){
          px(m+j,a-3,2,1,high);
          px(m+j,a-4,2,1,j<0?tip:light);
        }
      }
      line(m,b-depth-1,m-2,b-depth+3,k===count-1?tip:light);
      if(k===count-1)px(m,b-depth-2,1,2,tip);
    }
  }
  // Replacing a road or its neighbouring water can change the whole
  // crossing, including the approach and the lower rail's shadow.
  function bridgeReach(d) {
    const road=names().road;
    for(let j=max(0,d.y0-1);j<=min(world.TR-1,d.y1+1);j++)
      for(let i=max(0,d.x0-1);i<=min(world.TC-1,d.x1+1);i++)
        if(tileAt(i,j)===road) return world.ground?.scene===4||world.ground?.scene===1 ? 11 : 8;
    return 0;
  }
  FO.fine.terrain.deck = (i,j) => span(i,j,world.ground?.scene===4||world.ground?.scene===1);
  return {build,paint,bridgeReach};
}
FO.fine.terrain={bindLandscape,swell};
})(window.FO);
