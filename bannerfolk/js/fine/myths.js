// The craft flag selects the larger masters and their poses at registration.
// The two branches of a family share its skeleton. The pixel pieces change
// with the actual form. 0 is the base, 1..3 and 4..6 are its two branches.
(function () {
'use strict';
if (!window.FO.fine) return;
const F=window.FO.fine,craft=!!window.FO.flags.craft;
const painted=craft&&window.FO.flags.painted;
const {round:Q,abs,max,min,sin,cos,sqrt,PI}=Math;

// Cache alternate materials per form. The rig can use the untouched brush
// for a metal rim, a tooth or another highlight shared by every material.
function dye(keys,palette){
  if(!palette)return p=>p;
  const swap={},cache=new Map();
  for(let i=0;i<keys.length;i++)swap[keys[i]]=palette[i];
  return p=>({
    stamp(x,y,art){
      let tinted=cache.get(art);
      if(!tinted){tinted=art.replace(/[a-zA-Z]/g,c=>swap[c]||c);cache.set(art,tinted)}
      p.stamp(x,y,tinted);
    },
    box(x,y,w,h,c){p.box(x,y,w,h,swap[c]||c)},
    line(x,y,u,v,c,n){p.line(x,y,u,v,swap[c]||c,n)}
  });
}
function family(names,height,keys,palettes,draw,offset=0){
  names.split(' ').forEach((id,i)=>{
    const n=i+offset,brush=dye(keys,palettes[n]);
    F.add(id,typeof height==='number'?height:height[n],(raw,type,s)=>{
      const {time:t=0,walk:w=0,stride=0,hit=0,swing:a=0}=s;
      const ease=v=>(v=min(1,max(0,v)),v*v*(3-2*v));
      const r=(l,h)=>ease((a-l)/(h-l));
      const wind=r(0,.26)-r(.29,.44),strike=r(.28,.45)-r(.5,.81),back=r(.51,.69)-r(.7,1);
      const step=w*sin(stride),heel=w*cos(stride);
      // The head and trailing extremities finish their recoil after the
      // hips check. Reverse that counter-motion for a hit from behind.
      const settle=s.recoil||0,flinch=(s.backhit?1:-1)*(hit-.56*settle);
      return draw(brush(raw),n,{t,w,step,heel,hit,wind,strike,back,r,s,raw,settle,flinch,alt:s.alt});
    });
  });
}
// All primitives use inclusive integer centers.
function oval(p,x,y,rx,ry,color){
  rx=Q(rx);ry=Q(ry);x=Q(x);y=Q(y);
  for(let j=-ry;j<=ry;j++){
    const w=Q(rx*sqrt(1-j*j/((ry+.25)*(ry+.25))));
    p.box(x-w,y+j,w*2+1,1,color);
  }
}
function spark(p,x,y,t,size=0){
  p.stamp(x-2,y-4,'..o/..oo/.ogo/ogggor/rgygor/.rorr');
  if(size)p.stamp(x-3,y-6,'..o/...o..r/.ooo.oo/ooooooo/rooggoo/rogygoo/rogggor/.rooor');
  p.stamp(x-1+sin(t*8),y-5-size*2,'..o/.oo/ooo');
}
function skull(p,x,y){
  p.stamp(x-3,y-3,'..www/.wwwww/wwwkwws/wkkwkkw/wkkwkkw/.swkws/..wsw');
}
function talon(p,x,y){
  p.stamp(x,y,'..ffsss/.sssssss/sswsswss/ww..ww.w/w...w');
}
function tide(p,x,y,t){
  p.stamp(x,y+sin(t*4),'..wwc/.wc..c/wc..cc/ccccc/tttttt');
}

// Sweep cross sections perpendicular to the long axis. A fuller muscle
// at the root narrows at the joint. Keep the far side in the local shadow
// colour, with a broken highlight on the upper or left-facing plane.
function limb(p,x,y,u,v,w,shadow,mid,light){
  if(painted&&w>=4){
    const horiz=abs(u-x)>abs(v-y),n=max(1,Q(max(abs(u-x),abs(v-y))));
    for(let i=0;i<=n;i++){
      const f=i/n,a=Q(x+f*(u-x)),b=Q(y+f*(v-y));
      const breadth=w+Q((w>5?1:.5)*4*f*(1-f)-f*f*(w>7?2:1));
      const half=breadth>>1,rim=max(1,breadth>>2);
      const glint=light&&i*4<3*n?max(1,breadth>>2):0;
      if(horiz){
        p.box(a,b-half,1,breadth,shadow);
        p.box(a,b-half,1,breadth-rim,mid);
        if(glint)p.box(a,b-half,1,glint,light);
      }else{
        p.box(a-half,b,breadth,1,shadow);
        p.box(a-half,b,breadth-rim,1,mid);
        if(glint)p.box(a-half,b,glint,1,light);
      }
    }
    // The cap covers the inside corner between two angled sections.
    const d=max(1,(w>>1)-1);
    oval(p,x,y,d,d,mid);
    if(light)p.box(x-d,y-d+1,d,1,light);
    return;
  }
  const half=w>>1;
  p.line(x-half,y-half,u-half,v-half,shadow,w);
  p.line(x-half,y-half,u-half,v-half,mid,w-1);
  if(light&&w>=4)p.line(x-half+1,y-half,u-half+1,v-half,light,w>6?2:1);
}

// The evolved spirits share the base anatomy. Keep these accessory
// anchors on the same beat as the head and wrists in drawSpirits.
function spiritPose({r,s,hit}){
  const snap=(s.backhit?-1:1)*(hit-.55*(s.recoil||0));
  return {wind:r(0,.26)-r(.3,.44),blow:r(.28,.45)-r(.49,.83),trail:r(.46,.66)-r(.68,1),snap};
}
const impDyes=['','uoj','IuG','nHG','tzp','zpn','nJG'].map(palette=>dye('IJH',palette));
function ember(p,n,state){
  const {t,step,hit,s,raw}=state,{wind,blow,trail,snap}=spiritPose(state);
  const x=Q(5*blow-3*wind-3*snap),y=Q(-5*max(0,step)-sin(t*8)+wind);
  const u=x+Q(2*blow+step+snap),v=y-22+Q(2*blow+trail-hit);
  const flap=Q(3*sin(11*t)-4*wind+3*blow-3*hit);
  if(n===2||n===3||n===6){
    const tip=x-(n===3?24:20),up=y-21+flap;
    limb(p,x-4,y-12,tip+5,up-2,5,'n','r','o');
    p.stamp(tip,up-4,'.....oooo/...oorrrro/.oorrrnnrro/.orrnnnnnrro/orrnnnnnnnro/ornn..nnnrrr/rn....nnrnnr/r......nn.nnr/.......n...nr/.......n....n');
    if(n===3)raw.stamp(tip+4,up-8,'w/.w/.ws/..ws/..sy');
  }
  const dyed=impDyes[n](p);
  F.registry.get('imp').draw(dyed,'imp',s);
  if(n===1||n===2){
    spark(raw,u-1,v-2,t,1);
    if(n===2){
      raw.stamp(u-5,v-6,'.......r/.....rro/..r.ooro/.roofggo/.rogggggo/..ooyyo');
      raw.stamp(u-7,v-2,'...kkkgkkk/..kdgggggdk/kkggyyyyyggk/gggkkkggkkggg/kkkkkkkkkkkkk');
    }
  }
  if(n===3){
    raw.stamp(u-11,v-8,'w...................w/ww.................ww/aww...............wwa/.yyw.............wyy/.ayyw...........wyya/..jyyw.........wyyj/...jyy.........yyj/...jayya.....ayyaj/....jaaa.....aaaj');
    if(blow>.4||s.breath)spark(raw,u+9,v+13,t,1);
  }
  if(n===4){
    raw.stamp(u-13,v-4,'ll..............ll/lDl............lDl/.lDDl........lDDl/.llDDl......lDDll/..lCCDllllllDCCl/...ltCClDDlCClt/....ttCllllCCt/......tttttt');
    raw.stamp(u+1,v+7,'l...l/ll.ll');
  }
  if(n===5){
    raw.stamp(u-15,v-6,'.........vvvvvvvv/......vvvvppppppppp/.....vppppvvppvppppp/....vp...pvppvvpppppp/...vp....vppppzzpppppv/..vp....ppppzzzzzzpppp/gvv....pzpppvvvpppvppp/gy.....zzzzppvvvvppzzz');
    raw.stamp(u-1,v+6,'zkppppppvv/kkkpkkykyk');
  }
  if(n===6){
    const h=Q(x+12+10*blow-4*wind+2*trail),k=y-18-4*wind+5*blow-3*hit;
    raw.line(h,k,x+7-blow*2,y-1-4*blow,'j',2);
    raw.stamp(h-3,k-6,'...y/g..g..g/g..g..g/g..g..g/.ggggg/..ggg/...g');
    raw.stamp(u-7,v-3,'g...g...g...g/.g..g...g..g/.gggygggyggg/..gyyyyyyyg/..gggrrrggg');
  }
}
// The curse branch leaves torn, live strips of linen. The sealed branch
// carries its dead weight in its shoulders, with one heel always dragging.
function wrappedProcession(p,n,{t,s,w,step,heel,hit,flinch,raw,wind,strike,settle,back,r}){
  const curse=n===1,scarab=n===2,king=n===3,sealed=n===4,hollow=n===5,tomb=n===6;
  const stiff=sealed||tomb,drag=max(0,-step),shove=r(.3,.45)-r(.52,.84);
  const sway=sin(3.6*t),x=Q(2*step+4*shove-3*wind+3*flinch),y=Q(2*drag-2*max(0,heel)+hit+wind-sway*.7);
  const hx=x+Q((stiff?1:3)+strike*3+flinch*2),hy=y-33+Q(1.5*hit+back+(curse?1:0));
  const stride=(stiff?4:5)*step+2*shove;
  for(const d of [-1,1]){
    const foot=Q(d*((stiff?6:5)+stride)),toe=-4-Q(max(0,d*heel)*(d>0?4:1));
    const knee=Q((x+foot)/2+4+drag*3);
    limb(p,x+3*d,y-11,knee,toe-4,6,'M','j','a');
    limb(p,knee,toe-4,foot,toe,5,'N','a','y');
    p.stamp(foot-3,toe-3,'...yaaj/..aajjj/.jjjaaa/.ayyyaj/jjaajjja/ajaayyyyy/Njjjjjjjj');
  }
  if(curse||scarab){
    for(const d of [-1,1]){
      const lag=sin(t*5+d*1.8),tip=x-18-8*shove-4*w+3*back;
      const sy=y-20+d*6,mid=sy+3*lag+3*wind-3*shove+(scarab?3*d:0);
      const ey=sy+lag*4-6*back+5*step+(scarab?8*d:0);
      const ink=curse&&d<0?'r':'y',edge=curse&&d<0?'n':'j';
      limb(raw,x,sy,x-12,mid,5,'M',edge,ink);
      limb(raw,x-12,mid,tip,ey,4,'M',edge,ink);
      raw.line(tip-1,ey,tip-5,ey+3*lag+d*2,edge,2);
    }
  }
  if(tomb||sealed){
    p.stamp(x-12,y-25,'.....yyyyyyyyyyyyy/...wyyaaaaaayyyyyyya/..wyyaaaajjjjaaayyaaa/.wyaajjjjyyaaaaajjjjaaj/wyaajjywyyyyyyaaaajjjaaj/wajyyyyyaaaaaaaaajjjyyaa/wyyyaaaaaajjjjjjaayyyyaj/yaaaajjjjjjaaaaayyyyyaaj/ajjjjjaaaaayyyaaaaajjjjj/jjjaaaawyyyyyaaajjjjjaa/jaayyyyyyyaajjjjaayyyaj/.yyyyyaaajjjjaayyyyyaaj/.aajjjjjjaayyyyyyaaaaj/..jjjaayyyaaaajjjjjaj/..aayyyyaajjjjjyyyaa/..yaaajjjjjyyyyyyyaa/...jjjjyaayyyyyaajj/...jaayyyyaajjjjaa/....yaajjjjjjjaaa/.....jjjaaaaaaa');
    if(tomb){
      raw.stamp(x-16,y-34,'....gggg/..ggyyyyg/.gggttttg/gygttgggg/ggttggggg/ggttgtttt/ggttgtttt/ggttggggg/ggttggggg/ggttgtttt/ggttgtttt/ggttggggg/ggttggggg/ggttgtttt/ggttgtttt/ggttgtttt/.ggttgggg/.gggggggg/.ggttgggg/..ggttttt/..ggttttt/..ggttggg/..ggggggg/...gggggg/...gjjjjj');
    }
  }
  function reach(side){
    const lead=(side<0)!==!!s.alt,throwArm=lead?shove:r(.37,.56)-r(.63,.95);
    const stretch=throwArm*(lead?13:8),drift=side*(2*step+2*flinch);
    let u=x+(side>0?12:7)+stretch+drift-5*wind;
    let v=y+(side>0?-18:-13)+2*sway-4*throwArm*side-7*wind+4*back-4*hit;
    if(stiff){
      u=x+(side>0?9:4)+stretch+2*flinch+3*shove;
      v=y+(side>0?-12:-16)+side*2*throwArm+3*back;
    }
    if(curse&&side<0){u+=5;v-=2+4*throwArm+2*hit}
    if(hollow&&side<0){u=x-11+2*step;v=y-10-4*wind+2*shove}
    const elbow=x+5*side+3*throwArm-2*wind,level=y-11-3*wind+3*side*step;
    const weight=stiff?7:5;
    limb(p,x+side*5,y-18,elbow,level,weight,'N','j','a');
    limb(p,elbow,level,u,v,weight,'M','a','y');
    const band=Q(elbow*.45+u*.55),k=Q(level*.45+v*.55);
    if(stiff)p.stamp(band-3,k-4,'..yyaj/.yyaaj/.yaajj/ayaaj/aaajj/ajjja/jjaa');
    else p.stamp(band-2,k-2,'.jyya/.jaaj/jjaa/jaa');
    if(curse&&side<0){
      const burn=max(shove,hit);
      raw.stamp(u-2,v-5,burn>.38?'.....o/..r..g..r/..ro.y.oo/r.oogyog../roogyygo/..oywygoor/.noyygoor/.nroggo/.nnrrr':'...r..r/.n.rr.rr/.rrrror/..rogor/.rogygo/.nroorr/.nrrrn/..nnn');
      raw.stamp(u-3,v+1,'yaaaa/aaaaj/jjjj');
      return;
    }
    if(stiff)p.stamp(u-3,v-4,'..yyyyy/.ywwwwya/ayyyyaaj/ajjjjjaa/jaaaaaaj/jjjjajj/.Njjjj');
    else p.stamp(u-2,v-3,'....ya..a/..ayyyyaj/ayyyaj...j/aaaaajjaj/ajjj..a..j/Njj...j');
  }
  reach(1);
  p.stamp(x-7,y-21,'..jaaaaaaaaj/..yyyyyyyyaaj/.aaaajjjjjaaaj/aajjjjaaaaaaaj/jjaaaayyyaaaaj/jayyyyaajjjja/jyaaajjjjyaaj/.aajjjyaaaaj/.jjayyyaaaajj/.ayyyaaaajjjj/.yaaajjjjaaa/jjjyaayyyyaa/aaayyyyaaaaajj/yyyaaaajjjjjaa/aaajjjjaaaaajj/jjjjaaaajj..jj');
  if(king||tomb)for(const d of [-1,1]){
    const side=hx+(d>0?5:-11);
    raw.stamp(side,hy,king?'..ggg/.gyyyy/ggbbggg/ggbbgbg/ggbgggg/ggbggbb/ggggbbb/ggbbbgg/gggbggg/ggbggbb/ggbggbb/ggbbbgg/ggggbbb/ggbbbgg/ggggbbb/ggbbbgg/ggggggg/.gjjjj':'.ggggg/ggttgg/ggccgg/ggttgg/gggggg/ggttgg/ggccgg/ggttgg/gggggg/ggttgg/ggccgg/ggttgg/gggggg/ggttgg/ggttgg/gggggg');
  }
  p.stamp(hx-8,hy,'.....yyyyyyy/...yywwwyyyaaj/..ywwyyyyaaajjj/.ywyaaajjjyyyaaj/.yajjjjyyyyyaajjj/ayyyyyyyaajjjaaaa/yaaaaaajjjjjNNNjj/aaaajjNNkkkkkkkkk/ajjjNNkkkgggkkgyk/jjjyaaNkkgygkkggk/.jyyajNNkkkkkkkkj/.yaajjjjjjaaaaayy/.ajjjaaayyyyyyyaj/..aayyyyyyaaaajj/..yyyyaaajjjjjj/...aaajjjjaaaa/....jjjaaaaaj');
  if(hit>.45)raw.box(hx,hy+8,8,2,'k');
  if(curse){
    raw.stamp(hx-13,hy-6,'..n/..nr/..rrr......nnn/..rrror..nnrrrnnn/...nrrroorrroorrrnn/....nnrrrrroorrrrnnn/......nnrroorrrrrrrnn/.......rrroorrrnnnnnn/.......nrrryrrrnn/......nrrrnnn/.....nrnn');
    raw.stamp(hx,hy+8,'korrkkook/krrrkkrrk');
    raw.stamp(x-8,y-18,'nnr/nnrrr/.nnrrr/..nnrrr/...nnrrr/....nnrrr/.....nnrrr/......nnrrr/.......nnrrr/........nnrrr');
  }
  if(sealed){
    raw.stamp(hx-7,hy-2,'.....wwwww/..wwwwsswww/.wwssswwwwwss/wsswwwwwsssss/wwwwwsssssfff');
    raw.stamp(x-12,y-23,'...ssssww/..swwwssss/.swwssssff/wwssssffff/wssfffsssw/ssffswwwss/fffwwsssff/fwwssssfff/ssfffffff/.ffffff');
  }
  reach(-1);
  if(sealed)raw.stamp(x-6,y-18,'..sssss/.swyyyws/swygggyws/syggwggys/sygwwwgys/syggwggys/.sygggys/..sfysf/...fff');
  return {x,hx,hy,y};
}

function bound(p,n,state){
  const {s,step,heel,hit,t,raw}=state,{blow,wind,snap}=spiritPose(state);
  const body=window.FO.flags.redraw?wrappedProcession(p,n,state):null;
  const x=body?body.x:Q(step+3*blow-3*wind-2*snap),y=body?body.y:Q(-2*max(0,heel)+hit);
  const u=body?body.hx:x+Q(2*blow),v=body?body.hy:y-31+Q(2*hit);
  if(!body&&(n===3||n===6))for(const side of [-1,1]){
    const edge=u+side*10;
    raw.stamp(edge-3,v+1,n===3?'..ggggg/.gyyygg/gbbbggbg/gggbbbgg/gbbbgggb/gggbbbgg/gbbbgggb/gggbbbgg/gbbbgggb/gggbbbgg/gbbbgggb/gggbbbgg/gbbbgggb/gggbbbgg/gggggggg':'.gggggg/gttttttg/gggggggg/ttttggtt/..ttggtt/..ttggtt/..ttggtt/..ttggtt/.tttggtt/.tttggtt/ttttggtt/gggggggg');
  }
  if(!body)F.registry.get('mummy').draw(p,'mummy',s);
  if(body&&(n===1||n===4))return;
  if(n===1){
    raw.stamp(u-9,v-3,'...nrrrnn/..rrrorrnn/.rn....rrnn/.n......rrr/nn.......nnr');
    raw.stamp(u-8,v+7,'nnn/.nrr/..rrr/...rrr/....nrr/....nnrr/.....nrrr/.......nrrr');
  }
  if(n===2){
    raw.stamp(u-6,v-4,'....y...y/..gggggggg/.gbgtlttgbg/gggtlkktgggg/.ggtlttggg/..ggggggg');
    const wing=x-19-3*blow-3*hit;
    if(body){
      const wingY=y-26+3*sin(t*5);
      for(const d of [-1,1]){
        const end=wing+4+d*8;
        const pitch=5*sin(t*16)+4*hit;
        limb(raw,wing+4,wingY+3,end,wingY+pitch,3,'B','c','w');
        raw.stamp(end-1,wingY+pitch-2,'wc/.cc/.tc');
      }
      raw.stamp(x-10,y-18,'...ll/.gleeg/.teeteg/tcettte/teettle/.tttet/..eee');
    }
    raw.stamp(wing,y-27+3*sin(t*5),'l.......l/.ll...ll/..leTel/.eetteee/ltlklttte/etcllctte/.tteette/..ee.ee');
  }
  if(n===3){
    raw.stamp(u-8,v-6,'......ggggg/.....gyyyggg/....gyyyggggg/..gggyyygggggg/.ggbbggoggbbggg/ggggggggggggggggg/ggbbgggogggbbgggg/.ggggggggggggggg');
    raw.stamp(x-7,y-16,'gg..........gg/bggggggggggggb/gbbbbbbbbbbbbg/.gggggggggggg/..gbbbbbbbbg');
    raw.stamp(x+1,y-15,'bbgg/.bg/.bg/.bg');
  }
  if(n===4){
    raw.stamp(u-8,v-3,'......wwwww/....wwwsswww/..wwwsswwwsss/.sswwwssswwwss/..sswwwsssssww');
    raw.stamp(x-9,y-19,'wswswsw/.ssgss/.sgggs/.ssgss/.wswsw');
  }
  if(n===5){
    raw.stamp(x-7,y-17,'jjjjjjjjj/jkkkkkkkj/jknrnnrkj/jkrrrrrkj/.jkrrrkj/..jkrkj/...jjj');
    raw.stamp(x-18-5*blow-3*hit,y-14+sin(t*3)-3*wind,'...ggggg/...jyyyj/..jgwyygj/.ggrrrrrgg/ggnrrrnrgg/gggnrrnggg/.gggyyygg/..jjgggj/..gggggg');
  }
  if(n===6){
    raw.stamp(u-8,v-8,'........cc/.......cggc/......ggkkgg/.....gkkggkkg/....gkkgcctkkg/...gkkgyccygkkg/..gkgggyyygggkkg/.gggggggggggggggg/gggyyygggggyyygggg/ggkkkkgggggkkkkggg');
    raw.stamp(x-7,y-16,'ggttttttttgg/eggttttttgge/eeggggggggee/ttteggggtttt/egggccccggge/..ggccccgg/..ttggggtt/..ttggggtt');
  }
}
function wisp(p,n,state){
  const {s,w,t,hit,raw}=state,{wind,blow,snap}=spiritPose(state);
  const x=Q(w+7*blow-3*wind-4*snap),y=Q(2.5*sin(t*4)-3*wind+blow);
  const flutter=sin(t*6)*2+4*wind-3*blow+3*hit;
  if(n===2){
    const u=x-21-6*blow,v=y-21+flutter;
    raw.line(u+3,v+5,x-8,y-10,'v',2);
    raw.stamp(u,v,'...vvv/..vwwwv/.vwkkkwv/vwkkwkkw/vwkkwkkw/.vwkkkw/..vwwv/...vv');
  }
  if(n===3)raw.stamp(x-16,y-28,'w.........................w/ww.......................ww/.ww.....................ww/.yaw...................way/..yaa.................aay/...yaa...............aay/...jyyya...........ayyyj/....jaaaa.........aaaaj');
  if(n>=4)raw.stamp(x-17,y-28+flutter,'w......w.......ww/.wc....cw.....www/..wc...ccw..wwwww/...wwwwwwwwwwwwww/...wcccccccccccc/..wccttccccttttc');
  F.registry.get('ghost').draw(p,'ghost',s);
  if(n===1){
    raw.stamp(x-8,y-32,'....cccccccccc/..cccccccccccccc/.pvvvccccccccvvvp/ppppvccccccccvpppp/ppppvvccccccvvpppp/......vvccvv/........vv');
    raw.stamp(x-5,y-18,'...vvvvv/.vvvkkvvv/vvkwcckkvv/.vkkcckkv/..vvkkvv');
  }
  if(n===2)raw.stamp(x+5+10*blow,y-14+flutter,'w.w.w/wwwww/.vvv/..v');
  if(n===3){
    skull(raw,x,y-28);
    raw.stamp(x-8,y-13,'yy.........yy/.ay.......ya/..aaaaaaaya/...annnna/...a...aa');
  }
  if(n===4){
    raw.stamp(x-13,y-32,'w....w/ww..cww/ccwwwccw/.cccwwcccc/.icccciicc/..iicciii/..i.ici/.....i');
    raw.stamp(x-6,y-11,'cc..cccc...c/.ccccc.ccccc/.ccccc..cc.c/..c.cc..c../....c');
  }
  if(n===5)raw.stamp(x-13,y-17,'...www/..wcccw/.wcccccw/.cbbbbbc/cb..c..b/c..cb..b/...b');
  if(n===6)raw.stamp(x-9,y-36,'v................v/.v..............v/.vv.....pp.....vv/..pvv..pppp..vvp/..ppvvvpwwpvvvpp/...pppvwccwvppp/.....pvwccwvp/.....vvvpvvv/.......pppp');
}
// Death-knell holds the bell by the crown. The Pale Lady opens her veil
// and calls three attendants up from the hem on successive beats.
function funeral(p,n,{s,t,r,step,hit,raw,flinch,settle,wind,back}){
  const pale=n===6,cry=r(.28,.45)-r(.73,.95),echo=r(.41,.59)-r(.65,.9);
  const x=Q(3*cry-4*wind+3*flinch),y=Q(1.7*sin(4*t)-4*wind+hit+back);
  const hx=x+Q(4*cry+2*flinch),hy=y-30-Q(2*wind+2*hit);
  // Anchored at the nape and trailing in the air at uneven lengths.
  for(let i=0;i<(pale?4:3);i++){
    const sway=sin(4*t+i*.84);
    const ax=x-11-i*2-3*wind,ay=y-23+5*i+3*sway;
    const u=Q(ax-(pale?5:2)-10*cry-4*back+3*flinch);
    const v=min(-6,Q(ay+(pale?7:5)-9*echo+3*step));
    limb(p,hx-4,hy+5,ax,ay,7,'z','p','v');
    limb(p,ax,ay,u,v,5,'z','p',i%2?'w':'v');
    p.line(u,v,u-5,v-4*sway,'v',2);
    p.line(u,v+2,u-4,v+2-4*sway,'p');
  }
  for(const d of [-1,0,1]){
    const fx=x+Q(9*d+sin(t*5+d)*2-7*cry),fy=y-4+d+2*sin(t*6+d)-4*settle;
    limb(p,x,y-13,fx,fy,6,'z','p','v');
    p.stamp(fx-3,fy-2,'vvvppp/.vvppz/..vpp/..vp/...v');
  }
  p.stamp(x-7,y-21,'.....pppppp/...vvpppvppp/..vvvpppvppvv/.vpvvpppvpppvv/.ppvvvpvvpzzpp/zzppvvvvppzzpp/zzppppvppzzzpp/zzzpzpvpzzzpvp/.pzzzzpzzzzppp/.ppzzpppzzppp/.ppzpvvvpzppp/.pzppvpvppzpp/.pppvpppvpppp/vvvvpppppvvvv');
  for(const side of [-1,1]){
    const edge=x+side*7-4*cry,trail=sin(t*5+side);
    limb(p,x+side*3,y-12,edge,y-6+2*trail,5,'z','p','v');
    p.stamp(edge-3,y-7+2*trail,'...vpp/..vvpz/.vvppz/vvppz/vppz/vpz/v');
  }
  const hand=x-11-9*cry+3*wind,left=y-14-8*cry+5*hit+3*sin(t*3);
  limb(p,x-4,y-17,hand,left,5,'z','p','v');
  raw.stamp(hand-4,left-4,'w..w/.w.sw/.wwws/.swwww/..sss');
  if(pale){
    raw.stamp(hx-11,hy-8,'..w.......w.......w/.wsw.....ww.....wws/.wsww...wcw...wwcw/..wcww.wwcw..wwcw/..wccwwwccwwwccww/..sccwwwwwwwwwwws/.sswwwwccccwwwwss/..swwccccccccccss/..swwwwwwwwwwwwws');
    raw.stamp(hx-10,hy,'....wwwwwwwwwwwww/...wwwwWWWWWWwwwww/..wwwsssssssssswww/.wwwsvvvvvvvvvvsww/.wwsvvwwwvvvvvvsww/wwwsvwWWWWWWWWwvsw/wwsvwwkkkkwwkkkwsw/wwsvwwwskwwwwkswsw/wwsvwwwskwwwwksws/wwsvwwwwswwwsws/wwsvvwwwwkkwws/wsccvvwwwwwws/svcccsvvwwss/sscsccsssss/sscc...w/scsc/ccsc/cc/c');
    raw.stamp(x-8,y-17,'ssww........sww/ccsww......swwc/.ccswww..swwwc/..ccswwwwwwwc/...ccswwwwwc/....ccswwwc/.....ccswc/......ccs');
    for(let i=0;i<3;i++){
      const f=r(.29+i*.06,.49+i*.05)-r(.72+i*.05,.9+i*.04);
      const d=i-1,ax=x+Q(-23+6*d*d+(i===2?37:i===0?-14:1)*f+3*sin(3*t+i));
      const ay=min(-6,y-7-Q(12*i+2*cos(t*3+i)+f*(i===0?3:i===1?13:2)));
      raw.stamp(ax-4,ay-5,'...wwww/..wWWwww/.wwWWwww/.wkkwwkkw/.wckwwckw/.wswwwss/..wwkkw/..cwww/...cc/..c');
    }
  }else{
    raw.stamp(hx-9,hy-8,'.......gggg/......gyyygg/......gy.ggg/......gggggg/....ggywwwyggg/...gywwyyyyyygg/..gywyggyyyygggj/..gyygjggggggggjj/.gyygggggjjjjgggj/gwwyyyyyyyyyyyyygg/gggggggggggggggggg/jjjjjjjjjjjjjjjjjj');
    raw.stamp(hx-8,hy+3,'..nnrrwwwwwwwwwww/.nnrwwWWWWWWwwwss/nrrwwyyyywwwwyyww/nrrwwkkkkwwwwkkkw/nrrywwkwwwywwwkw/nrrywwkwyyyywwkw/.nnrywwwwkkwwws/.nnrrywwwwwwws/..nnrrsyyywws/...nnrrrssss/....nnrrr');
    raw.stamp(x-7,y-16,'gg..........gg/jggg......gggj/.jygggggggggj/..jgggyyyggj/...jjgywygj/.....jgygj/......jgj');
  }
  if(cry>.24){
    const top=hy+(pale?9:8);
    raw.stamp(hx-1,top,'wwkkkkww/wkkkkkkw/wkkkkkkw/wkkkkkkw/wkkkkkkw/wkknnkkw/swkkkkws/.swwwws/..ssss');
  }
  const elbow=x+11+2*echo,level=y-13+2*sin(t*5)-4*wind+4*hit;
  const u=Q(x+15+9*cry-5*wind+2*flinch),v=Q(y-20+2*sin(5*t)-10*cry-5*back+4*hit);
  limb(p,x+3,y-16,elbow,level,5,'z','p','v');
  limb(p,elbow,level,u,v,4,'z','p','v');
  if(!pale){
    const lean=Q(2.6*sin(5*t)-4*cry+8*echo+3*hit);
    const bx=u+lean,by=v+3;
    raw.line(u,v,bx,by+4,'j',3);
    raw.line(u,v,bx,by+4,'y');
    raw.stamp(bx-6,by,'.....ggg/....gyyyg/...gywyggg/..gywyggggj/..gyyyggggj/..gyyggggjj/.ggyyggggjjj/gyyyyyyyyyyyg/ggggggggggggj/.jjjjjjjjjjj');
    raw.stamp(bx-1+lean*.64,by+9,'ggg/gyg/.jj');
  }
  raw.stamp(u-2,v-4,pale?'....wwww/..wwwww/.wwwss/wwwwss/wwwss/.ss':'.sw.ww/.wwwww/ssssw/.www');
  return {x:hx+7,y:hy+11};
}

function lament(p,n,state){
  if(window.FO.flags.redraw&&(n===2||n===6))return funeral(p,n,state);
  const {s,t,r,hit,raw}=state,{wind,snap}=spiritPose(state);
  const cry=r(.28,.44)-r(.7,.95),x=Q(4*cry-4*wind-3*snap),y=Q(2*sin(t*4)-3*wind+cry);
  const fresh=window.FO.flags.redraw;
  if(fresh){
    // One hood splits into two ragged points. The queen's broad mantle
    // lifts as she inhales. The Omen's eye hangs from a separate crescent.
    if(n===1){
      for(let j=0;j<3;j++){
        const tip=x-19-j*2+3*sin(t*4+j)-7*cry,top=y-39+11*j+3*cos(5*t+j)+6*wind-5*hit;
        limb(raw,x-5,y-25,tip,top,5,'z','p','v');
        raw.stamp(tip-4,top-3,'v/wwv/.vvv/.vvvpp/..ppp/..zz');
      }
    }else if(n===3){
      for(const d of [-1,1]){
        const edge=x+d*(13+5*cry),v=y-4-4*sin(4*t+d)-7*wind+3*hit;
        limb(raw,x,y-21,edge-d*3,v-3,9,'n','r','J');
        limb(raw,x,y-19,edge,v,6,'n','r','g');
        raw.stamp(edge-4,v-1,'ggrrrrrr/.ggrnrrn/..ggrnnn/...ggrnn/....gg.n/.....g');
      }
    }else if(n===4){
      const orb=Q(x-15-7*cry+3*sin(t*3)),v=Q(y-36+4*sin(t*4)-4*wind);
      raw.stamp(orb-8,v-6,'...v/..vv/.vvc/.vc..c/vvc......v/vvc......cv/vvc......cv/.vvc....cvv/..vvccccvv/...vvvvvv/.....vv/.....vp/......p');
      raw.stamp(orb-5,v-4,'...v/.vvwvv/vwwkwwv/.vwwwv/...v');
    }
  }
  F.registry.get('banshee').draw(p,'banshee',s);
  if(fresh&&n===1){
    raw.stamp(x-8,y-22,'vw..........wv/..vw.......wv/..vvw....wwv/..vww....wwv');
    if(cry>.2)raw.stamp(x-3,y-22,'wkwwkkww/wwkkkkkw/wkkkkkkw/wknnnkkw/wknrnkkw/wknnnkkw/wknnnkkw/wwkkkkww/.wwkkww/..wwww');
  }
  if(n===1){
    raw.stamp(x-12,y-36,'..v....v/...vv..vv/..ppvvvvv/.pppvpvpv/.pppppp/ppp');
    raw.stamp(x-6,y-17,'vvvv...v/..ppvvvp/...pppp/...p..p');
  }
  if(n===2){
    raw.stamp(x-8,y-37,'......ggggg/.....gyyyggg/....gyyyyyggg/...gyyyyyggggg/..ggggggggggggg/.ggggggggggggggg/yjjjjjjjjjjjjjjjy');
    raw.stamp(x-6,y-16,'gg......gg/.gggggggg/..gyyyyg/..gyyyyg/.gggggggg/...jjjj');
  }
  if(n===3){
    raw.stamp(x-8,y-39,'g.......g......g/g......gyg.....g/gg.g..ggyg..g.gg/.gggggggggggggg/.ggggrrrrrrgggg/..gyyyyyyyyyyg/..gggggggggggg');
    raw.stamp(x-6,y-16,'ggg......ggg/.gggggggggg/..rrrryrrr/...ggyygg/....gyyg');
  }
  if(n===4)raw.stamp(x-8,y-34,'.....ppppp/..pppvvvvvpp/.pvvvyyyyyvvvp/pvvvyypppyyvvvp/ppvvvyyyyyvvvpp/.ppvvvvvvvvvpp');
  if(n===5){
    for(const d of [-1,1])raw.stamp(x+d*(16+8*cry+(fresh?5:0))-3,y-27-4*wind+3*hit+sin(t*5+d)*2+(fresh?d*8:0),'..www/.wwwww/wwkkkw/wkckcw/.wkkk/..www/.cc/cc');
    raw.stamp(x-4,y-35,'..cc..c/.cvvc.cc/cvwwvcc/cvvvvcc/..ccc');
  }
  if(n===6){
    raw.stamp(x-9,y-37,'...w.......w/.w.ww.....ww.w/w.wwwwwwwwwwww.w/wwcwccccccccwcww/wwwwwwwwwwwwwwww/.wccccccccccccw/.wwwwwwwwwwwww');
    raw.stamp(x-6,y-15,'ww........ww/.wwwwwwwwww/.ccwwwwwwcc/..cccccccc/...cwccwc/...cccccc/....cccc');
  }
}

family('imp_cinder imp_hellion imp_fiend imp_gremlin imp_trick imp_devil',
  craft?[0,27,29,32,26,28,28]:[0,18,20,22,16,18,19],'ronwg',['','uoHyg','IuGwg','nHGwg','tpzwy','pznwg','rHkwg'],
  craft?ember:(p,n,{t,step,heel,wind,strike,hit,s,raw,settle,back})=>{
    const x=Q(3*strike-1.6*wind-2*hit),y=Q(-3.1*max(0,step)-.7*sin(t*8)+wind);
    const flit=Q(sin(t*11)*1.8-3*wind+3*strike-3*hit+2*settle);
    if(n===1)raw.stamp(x-13,y-6+flit,'..r....o/...o..oo/.o.oooooo/.oooggooor/..oggyyorr/....rrrr');
    if(n===2){
      oval(raw,x-1,y-6,7,6,'r');oval(raw,x-2,y-7,6,4,'o');
      raw.stamp(x-8,y-8,'..gyygg/.gyyw/.gyy/.gg');
    }
    if(n===3||n===6){
      p.stamp(x-12,y-15+flit,'....rrrrr/.rrrnnnrrr/rnnnnnnooor/rn..nnnnooo/r.....nnnor/.......nnr/........r');
      if(n===3)raw.stamp(x-10,y-8,'..rroogggg/..oooyyygo/rroooygggo/.rrrrrooo/..rrr');
    }
    F.haunt(p,'imp',s);
    if(n===1)spark(raw,x-2,y-13,t);
    if(n===2){
      raw.stamp(x-2,y-16,'..kkk/..kk./.kkk/kkkkkk');spark(raw,x+1,y-17,t);
    }
    if(n===3){
      raw.stamp(x-8,y-21,'w..............w/ww............ww/.way........yaw/.yyaj......jay/..yyaa....aay/..jjjaaaaaajj/...rrroooorr');
      raw.stamp(x-7+strike*3,y-7,'...rroo/.rroooo/rrooooo/rnnroror/.w..w.w');
      if(strike>.4||s.breath)spark(raw,x+7,y-5,t);
    }
    if(n===4){
      raw.stamp(x-10,y-13,'ttt.......tt/.ttllt...lt/..tlllltlt/...ppttt/....ptt');
      raw.stamp(x+2,y-10,'l..l/ll.l');
    }
    if(n===5){
      raw.stamp(x-8,y-17,'....vvv/.vvvpppppp/g.ppzppvppp/.pp.zzpzzvvv/.p...zzzzp');
      raw.stamp(x-4,y-12,'kkpppppvvv/kkkpkkykyk');
    }
    if(n===6){
      const b=Q(x+7+10*strike-4*wind+2*back+3*settle),up=y-12-4*wind+5*strike-3*hit;
      raw.line(b,up,x+5-strike*2,y-1-4*strike,'j');raw.stamp(b-2,up-4,'g.g.g/g.g.g/ggggg/..g');
      raw.stamp(x-5,y-18,'..g.g.g/.ggggggg/.ygggygg');
    }
  },1);
family('mummy_accursed mummy_scarab mummy_pharaoh mummy_embalmed mummy_heartless mummy_tomb',
  craft?[0,34,35,38,34,32,40]:[0,23,24,27,23,24,26],'ajywm',['','ajywn','ajgwm','ajwyo','sfwwd','yjawG','gjwye'],
  craft?bound:(p,n,{step,wind,strike,heel,hit,t,s,raw,settle})=>{
    const x=Q(step+2*strike-2*wind-hit),y=Q(-1.4*max(0,heel)+hit);
    if(n===3||n===6){
      raw.stamp(x-8,y-22,'...ggggggggggg/..ggbbggbbggbbg/.gggbggbbggbbgg/gggggggggggggggg/gbbgkkggkkggkkgg/gggggggggggggggg/gggbbbgggbbbgggg/gggyyygggyyygggg/gggbbbgggbbbgggg/gggggggggggggggg/gggbbb....bbgggg/ggggg......ggggg/ggg..........ggg');
    }
    if(n===2)raw.stamp(x-10-4*strike-3*settle,y-20-4*hit+3*strike,'.l...l/.ll.ll/..eee/.ettte/ltlklte/etckttee/.ettte/..eee');
    if(n===4||n===6){
      p.stamp(x-7,y-17,'..jaaaaaaaa/.ayyyyyyaaaa/ayyyyyaaaaaaj/jaaaaaaaaaajj/jjjjjjjjjjjjj/jyyaaaaajjaaj/ajjjjjjjjaaaa/aaayyyyyyyaaj/.ajjjjjaaaaj/.aaayyyyyyaaj/..jjaaaaajj/..jjjjjjjj');
    }
    F.haunt(p,'mummy',s);
    if(n===1){
      raw.stamp(x-6,y-23,'...nrrrnn/..rrrorrnn/.rn....rrnn/.n......rrr');
      raw.stamp(x-7,y-16,'nnn/.nrr/..rrr/...rrr/....nrr/....nnrr');
    }
    if(n===2){
      raw.stamp(x-4,y-24,'...y/.ggggg/.gtltg/gggkggg/.gtltg');
      raw.stamp(x-4,y-12,'l...l/.ttt/ltktl/ltktl/.ttt/l...l');
    }
    if(n===3){
      raw.stamp(x-6,y-27,'.....gggg/....gyyggg/...gyyggggg/..ggggyggggg/.ggbbgoggbbgg/gggggggggggggg/.gbbbggggbbbgg/.gggggggggggg');
      raw.stamp(x-6,y-14,'gg......gg/bggggggggb/gbbbbbbbbg/.gggggggg/..gbbbbg');
      raw.stamp(x+2,y-13,'bbgg/.bg/.bg');
    }
    if(n===4){
      raw.stamp(x-4,y-20,'wwwss/sswwwss/..sswwwss');
      raw.stamp(x-6,y-14,'wswswsw/.ssgss/.sgggs/.ssgss/.wswsw');
    }
    if(n===5){
      raw.stamp(x-5,y-13,'jjjjjjj/jkkkkkj/jknrrkj/jkrrrkj/.jkrrj/..jjj');
      raw.stamp(x-11-5*strike-3*hit,y-10+sin(t*3)-3*wind+3*settle,'..gggg/..jyyj/.jgwygj/ggrrrrgg/ggnrrngg/.jgoogj/..jjjj');
    }
    if(n===6){
      raw.stamp(x-6,y-26,'.....cc/....cggc/...ggkkgg/..gkkggkkg/.gkkgcctkkg/gkkgyccygkkg');
      raw.stamp(x-5,y-13,'ggttttttgg/eggttttgge/eeggggggee/ttteggtttt/egggccggge/..ggccgg/..ttggtt/..ttggtt/..ttggtt');
    }
  },1);
family('ghost_possessor ghost_puppet ghost_thief ghost_wraith ghost_spectre ghost_dread',
  craft?[0,32,31,31,32,31,36]:[0,22,23,25,24,24,26],'ctw',['','vpc','vzw','rng','ibc','cbs','pfv'],
  craft?wisp:(p,n,{t,w,wind,strike,hit,s,raw,back,settle})=>{
    const x=Q(w+5*strike-2*wind-3*hit),y=Q(1.7*sin(t*4)-2*wind+strike);
    const flutter=sin(t*6)+4*strike-3*hit-3*back+2*settle;
    if(n===2){
      raw.stamp(x-12-6*strike,y-17+flutter,'..vvv/.vwwwv/vwkkkv/vkkwkw/vkkwkw/.vkkk/..vvv');
      raw.line(x-11-6*strike,y-10+flutter,x-12,y-6,'w');
    }
    if(n===3)raw.stamp(x-12,y-17,'w..............w/ww............ww/.ww..........ww/.yaw........way/..yaa......aay/...ggggggggggg/...nnnnnnnnnnn');
    if(n>=4){
      p.stamp(x-10,y-22+flutter,'w.........ww/.wc......www/..wc...wwww/...wwwwwwww/...wccccccc/..wccttcc');
      p.stamp(x-12,y-12,'cc......ccc/.tccccccccc/...tttcccc');
    }
    F.haunt(p,'ghost',s);
    if(n===1){
      raw.stamp(x-5,y-22,'...cccccc/.cccccccccc/.pvvccccvvv/pppvcccvvpp/pppvvccvppp/....vcv');
      raw.stamp(x-4,y-13,'..vvvvvv/.vkkwckyvv/.vkkkcckv/..vvkkvv');
    }
    if(n===2){
      raw.stamp(x-5,y-23,'v....v....v/.v..vvv..v/.vvvpppvvv/..vpppppv');
      raw.stamp(x+5,y-10+flutter,'w.w.w/wwwww/.vvv/..v');
    }
    if(n===3){
      raw.stamp(x-3,y-22,'..www/.wwwww/wwwwwww/wwkwkkw/wwkwkkw/.wwwww/..w.w');
      raw.stamp(x-6,y-12,'yy......yy/.ay....ya/..aaaaaa/...annna/...a..aa');
    }
    if(n===4)raw.stamp(x-3,y-9,'cc...c../.ccc.ccc/.ccccc.c/..c.cc/....c');
    if(n===5){
      raw.stamp(x-10,y-12,'...www/..wcccw/.wcccccw/.cbbbbbc/cb..c..b/c..cb..b/...b');
      raw.stamp(x+4+strike*2,y-11,'c.c.c/c.c.c/ccccc/.bbb');
    }
    if(n===6){
      raw.stamp(x-7,y-26,'v......w.....v/.v....vvv...v/.vvw.vvvvv.wv/..vvvvppvvvv/..ppppccpppp/..vvvvccvvvv/...pvvccvvp/....ppvvpp');
      raw.stamp(x-6,y-11,'vvvvv....vv/.cccvvvvvcv/..vccvcccv/..v.cv.vcv/..c..c..cv');
    }
  },1);
family('bansh_shrieker bansh_knell bansh_queen bansh_omen bansh_grave bansh_pale',
  craft?[0,36,37,39,34,35,37]:[0,23,25,28,24,25,27],'vpzw',['','vznw','grny','rnzw','svpb','cbtw','wsvw'],
  craft?lament:(p,n,{t,wind,hit,r,s,raw})=>{
    const cry=r(.28,.44)-r(.67,.95),x=Q(3*cry-3*wind-2*hit),y=Q(sin(t*4)-2*wind+cry);
    if(n===1||n===3)p.stamp(x-10,y-23+sin(t*6),'v...........v/vv........vv/.vvv.v..vvv/..vvvvvvvv/.vvpppppppv/ppp..pppppp');
    if(n===4||n===6)p.stamp(x-11,y-15,'...vvvvvv/..vvvvvpp/.vvvpppp/vvppppp/vpppppp/vpppppp/vpppppp/vpppppp/vpppppp/pppppp/.ppp/..pp/...p');
    if(n===5){
      raw.stamp(x-12-6*cry,y-16-6*wind+3*hit,'..www/.wwwww/wwkkkw/wkckcw/.wkkk/..www/.cc/cc');
      raw.stamp(x+5+6*cry,y-20+sin(t*4)-4*wind-3*hit,'..www/.wwwww/wwkkkw/wkckcw/.wkkk/..www/..cc/...cc');
    }
    F.haunt(p,'banshee',s);
    if(n===1)raw.stamp(x-5,y-13,'vvvv...v/..ppvvvp/...pppp/...p..p');
    if(n===2){
      raw.stamp(x-6,y-25,'....ggg/...gyyyg/..gyyyggg/.ggggggggg/ggggggggggg/yjjjjjjjjjy');
      raw.stamp(x-5,y-11,'gg....gg/.gggggg/..gyyg/..gyyg/.gggggg/...j');
    }
    if(n===3){
      raw.stamp(x-6,y-28,'g.....g....g/g....gyg...g/gg.g.gyg.ggg/.gggggggggg/.ggggrrgggg/..gyyyyyyg/..gggggggg');
      raw.stamp(x-6,y-11,'ggg....gggg/.ggggggggg/..rrryrrr/...gyyyg/....gyg');
    }
    if(n===4)raw.stamp(x-6,y-24,'....ppppp/..ppvvvvpp/.pvvvyyvvvp/pvvvyppyvvvp/ppvvvyyvvvpp/.ppvvvvvvpp');
    if(n===5)raw.stamp(x-3,y-25,'..cc..c/.cvvc.cc/cvwwvcc/cvvvvcc/..ccc');
    if(n===6){
      raw.stamp(x-7,y-27,'...w....w/.w.ww..ww.w/w.wwwwwwww.w/wwcwccccwcww/wwwwwwwwwwww/.wccccccccw/.wwwwwwwwww');
      raw.stamp(x-5,y-12,'ww......ww/.wwwwwwww/.ccwwwwcc/..cccccc/...cwcc/...ccc/....c');
    }
  },1);

// Match the hat, throwing hand and scarf of the full-size snowman rig.
const scarfDyes=['','bcf','bcd','jyu','tce','icb','icb'].map(palette=>dye('IJH',palette));
function winter(p,n,{t,step,hit,r,s,raw}){
  const rec=s.recoil||0,snap=(s.backhit?-1:1)*(hit-.55*rec);
  const wind=r(0,.265)-r(.265,.44),drive=r(.27,.45)-r(.45,.71),follow=r(.46,.66)-r(.66,1);
  const x=Q(step-4*wind+4*drive-3*snap),y=Q(-3*abs(step)-sin(t*4)+hit+follow);
  const hx=x-Q(3*drive-step+hit),hy=y-36-Q(5*hit+3*rec);
  if(n===2||n===3){
    oval(p,-5,-10,12,10,'s');oval(p,-6,-12,11,8,'w');
    p.stamp(-19,-13,'..wwww/.wWWwwww/wwWWWww/wwwwww/wwwww/ssww/.ss');
  }
  if(n===5||n===6)for(const d of [-1,1]){
    const base=x+d*11;
    raw.stamp(base-3,y-21,d<0?
      'w/wc/wcc/wccc...w/.wcic..wc/.wcicccwc/..wcibbcwc/..ccibbcwc/...iibbbic':
      '.........w/........cw/.......ccw/..w...cccw/.cw..cicw/.cwccciw/wcbbcicw/wcbbicc/cibbbii');
  }
  const cool=scarfDyes[n](p);
  const hand=F.registry.get('snowman').draw(cool,'snowman',s);
  if(n===1)raw.stamp(hx-11,hy-3,'......wwww...wwww/....wwWWWWwwwwwWWww/...wWWWWwwwwwwwwwwcc/..wwwwwwwwccccccccc/.wcccccc.ccccc....c/cc.c..cc...cc/..c....c');
  if(n===2){
    raw.stamp(hx-8,hy-5,'......wwwwww/....wwWWWWwwww/...wwWWWWWWwwww/..wwwwwwwwwwwwww/.wwwwwcccwwwwwwww/wccwwwccccwwccwwcc/cc.ccc..cccc..cc.c/c...c.....cc...c.c/..........c');
    raw.stamp(x-7,y-25,'gggkkkkggkkkkgg/.gkwcckgkwcckg/.ggkkkg.ggkkkg');
  }
  if(n===3){
    raw.stamp(hx-11,hy-3,'......yyyyyyyyyy/....yggggggggggggy/...ygggkkkkkkkkgggy/..ygkkgyyyyyyyygkkgy/.ygkkygygggggggygkkgy/gggkggygggggggggyggkgg');
    raw.stamp(-12,-10,'jgggggggggggggggggj/ggggyyygggkkkkgggggg/yggygggyggkkkkgggggy/.gggyyygggggggggggg');
    raw.stamp(7,-6,'..jjjj/.gggggg/ggkkkgg/ggkykgg/.ggkgg/..ggg');
  }
  if(n===4){
    raw.stamp(hx-9,hy-1,'....wwwwwww/..wwWWWWWWwww/.wWWWWwwwwwwwwc/wccwwwwwwwwcccc/cc..cwwwcc.ccc/c...c.cc....cc/....c..c.....c');
    raw.stamp(x-14,y-9,'www/wwwww/.wccwwc/..c.cccc/.....cc/.....c');
  }
  if(n===5)raw.stamp(hx-10,hy-6,'.....w........w/....wc.......wc/..wwcc..w..wwwc/.wcwwccwwwccwcic/.wcwwccwwccwwccc/wcwwcwwcccccwwicc/.ccccccwwcccccccic/..iiiiicciiiiiiii');
  if(n===6){
    raw.stamp(hx-10,hy-8,'..........w/w.........wc.......w/ww.......wwcc.....cw/wwc.....wwcic....ccw/.wwc...cwcwiic..cwcw/.wccwwcwcwiicccwwccw/..wcwwcwcwbiiccwwcc/.ccwwccwccbiiccccccc/.ccccicccbiiccciiicc/..iiiiiicbbicciiiii');
    raw.stamp(x-6,y-14,'w..www....ww/wcwwwwwcccww/cicwcccccccc/.icwciiccci.c/...wci..ci/...ccc..c/....c');
  }
  if(n<=3&&(s.swing<.45||s.swing>.82)){
    const bx=hand.x,by=hand.y;
    oval(raw,bx,by,3+n,3+n,'c');oval(raw,bx-1,by-1,2+n,2+n,'w');
    raw.stamp(bx-3,by-3,'..WW/.W');
  }
  return hand;
}

family('snow_blizzard snow_avalanche snow_roller snow_slush snow_icebound snow_permafrost',
  craft?[0,39,41,40,37,42,44]:[0,28,30,29,27,29,32],'srdnkm',['','sbbikm','sbgekf','sgmukm','ctebkm','cibekf','cbbeke'],
  craft?winter:(p,n,{step,hit,t,r,s,raw})=>{
    const brace=r(0,.28)-r(.28,.45),f=r(.29,.45)-r(.45,.68),follow=r(.48,.67)-r(.67,1);
    const x=Q(step-3*brace+3*f-2*hit),y=Q(-2*abs(step)-.6*sin(t*4)+hit+follow);
    const hx=x-Q(2*f-step+hit);
    if(n===2||n===3){
      oval(p,-3,-9,9,8,'s');oval(p,-4,-11,8,6,'w');
      p.stamp(-13,-10,'..www/.wwwww/wwwwww/wwwww/ssssw/.sss');
    }
    if(n===5||n===6){
      p.stamp(x-12,y-20,'w.................w/wc...............cw/wcc..w.........wccw/.ccwwwc.......wwcc/.ccwwccw....wwwcc/.cccccwwwwwwccccc/..cccccccccccccc');
    }
    const hand=F.recast(p,'snowman',s);
    const brim=Q(4*hit+2*(s.recoil||0));
    if(n===1)raw.stamp(hx-10,y-29-brim,'...www....wwww/..wwwwwwwwwwwc/.wwwwcwwcccccc/wccccc...ccc/w.c......c');
    if(n===2){
      raw.stamp(hx-6,y-30-brim,'...wwww/..wwwww/.wwwwwwww/wwwwwwwwwww/wwccwwccwww/c..cwwc..wc/....cc....c');
      raw.stamp(x-7,y-18,'gkkgkkkggkkkg/.gkkwccgbbwcg/.gggkkkggkkg');
    }
    if(n===3){
      raw.stamp(hx-9,y-29-brim,'....yyyyyyyyy/..yygggggggggg/.yggggggggggggg/gggggkkkkkkggggg/gggkyyyyyyykkggg');
      raw.stamp(-10,-8,'jgggggggggggggj/ggggyyygggkkgggg/yggygggyggkkgggy/.gggyyygggggggg');
      raw.stamp(6,-5,'...jk/.ggggg/ggkkkg/ggkykg/.ggkg');
    }
    if(n===4)raw.stamp(hx-6,y-27-brim,'...wwww/..wwwwwww/.wccwwwwcc/cc.cwwwc.c/...c..cc/......c');
    if(n===5)raw.stamp(hx-9,y-29-brim,'..w......w....w/..wc....ww....wc/.cwc...cwwc..cwc/cwwccwwwwwwccwwc/cccccwccccwccccc/iiiccwwwwwwcciii');
    if(n===6){
      raw.stamp(hx-9,y-32-brim,'........w/w.......wc......w/ww.....wwc.....cw/.ww...wwcic...cw/.wwc..cwciic.cww/.wccwwcwciicwwcw/..ccwccwciiccic/..iiiiccicciibi/...ccibbbibicc');
      raw.stamp(x-5,y-11,'w.www...ww/wcwwwcccww/cicwcccccc/.icwcici.c/...wci.i/...cc');
    }
    if(n<=3&&s.swing<.45){
      const bx=hand.x,by=hand.y+1;
      oval(raw,bx,by,2+n,2+n,'c');oval(raw,bx-1,by-1,1+n,1+n,'w');
    }
    return hand;
  },1);
family('slime_ooze slime_engulf slime_mother slime_acid slime_tar slime_pitch',
  [0,26,28,30,28,26,29],'ltew',['','etcw','vpsw','tbiw','lCor','dfkw','GHIg'],
  (p,n,{t,step,w,hit,r,s,raw})=>{
    const brace=r(0,.28)-r(.28,.45),f=r(.29,.45)-r(.45,.68),follow=r(.48,.67)-r(.67,1);
    const z=Q(-5*max(step,0)),h=Q(23+4*step+.7*sin(4*t)-6*brace-4*f-6*hit+2*follow);
    const lean=Q(4*step-6*brace+8*f+2*follow-5*hit),tip=Q(lean-2-w*4+sin(4*t-.5)*1.4);
    if(n===1||n===2)for(let i=0;i<n;i++){
      const x=lean-15+i*29+(i?7:-7)*(hit+f),u=z-h*.66+3*sin(t*5+i*4)-5*brace;
      p.line(x*.6,z-7,x,u,'t',4);oval(p,x,u,3,4,'l');raw.box(x-1,u-2,2,2,'c');
    }
    if(n>=5)for(let i=0;i<4;i++){
      oval(p,-14+i*8,z-2,7,2,'t');
      if(n===6)spark(raw,tip-8+i*6,z-h+3+(i%2)*3,t+i,1);
    }
    F.recast(p,'slime',s);
    if(craft){
      p.stamp(tip-3,z-h+4,'...ww/.www/.ww/w');
      const drip=tip-7-2*f;
      if(n<=2||n===4)raw.stamp(drip,z-h+10,'..w/.w');
      if(n===5||n===6)raw.stamp(drip,z-h+8,n===5?'..ss/.ssf/.ff':'..J/.JI/.IH');
    }
    const eye=Q(lean*.72+2),yy=z-Q(max(11,h*.655));
    if(n<=2){
      raw.stamp(eye-5,yy+5,'kkkkkkkkkk/kwkkknkknw/kkkkknnnnk/.kkkkkkkk');
      if(n===2)raw.stamp(eye-6,yy+5,'kkkkkkkkkkkk/kwwwwkkwwwwk/.kwkkknkkwk/.knnnnknnnk/..kwkkkkwk/...kkkkkk');
    }
    if(n===3){
      for(let i=0;i<3;i++){
        const x=tip-7+8*i+(i-1)*4*(hit+follow),y=z-h+3-3*sin(3*t+i)-7*(s.recoil||0)*(i===1?1:.55);
        oval(p,x,y,5,5,'l');p.stamp(x-3,y-4,'ww/.w/k..kk/k..kk/......t/.kkk');
      }
    }
    if(n===4){
      for(let i=0;i<3;i++){
        const x=tip+8-i*7-5*f,y=z-h+4-3*sin(t*5+i)-5*(s.recoil||0);
        oval(raw,x,y,3,3,'E');raw.box(x-1,y-2,2,2,'w');
      }
      raw.stamp(eye-6,yy+5,'kkkkkkkkkkkk/.kwwkkkkwwk/..ww....ww');
    }
    if(n===5)raw.stamp(tip+2,z-h,'..ssss/..swwws/..swsss/..ssfs/...sf/....f');
    if(n>=5){
      const color=n===5?'y':'o';
      raw.box(eye-6,yy+2,3,2,color);raw.box(eye+3,yy+2,3,2,color);
      if(n===6)spark(raw,tip,z-h,t,1);
    }
  },1);
// Heavy front-loaded stone shoulders, square masonry across the river
// brothers, and a longer reach from the weather and marsh branches.
const wildTrolls=craft&&window.FO.flags.redraw;
function countryTroll(p,n,{t,w,step,heel,wind,strike,back,settle,hit,flinch,alt,raw,r}){
  const stone=n===1,bridge=n===2||n===3,flood=n===3,rain=n===4,bog=n===5,moss=n===6;
  const crouch=r(.35,.5)-r(.54,.8),answer=r(.54,.72)-r(.73,.98);
  const x=Q((stone?6:4)*strike-4*wind+4*flinch+step);
  const y=Q(1.1*sin(t*2.9)-1.5*abs(step)+(stone?2:-3)*wind+4*crouch-2*answer+2*hit);
  const hip=Q(x*.56),belt=Q(y*.48)-15;
  const shoulder=y-(stone?27:rain?32:moss?24:flood?25:bridge?28:26);
  const width=stone?16:rain?11:moss?16:14;
  const hx=x+Q((stone?9:rain?5:bridge?7:10)+4*strike-2*wind+2*flinch);
  const hy=shoulder-(stone?9:moss?10:13)+Q(1.2*sin(t*3-.6)+back-2*hit-2*wind-(stone||moss?8:5)*strike);
  // Front toes spread under the new weight, while the rear heel peels up.
  for(const j of [1,-1]){
    const f=max(0,j*heel),wide=stone||moss?11:9;
    const foot=Q(j*(wide+5*step+2*crouch)+(j>0?4*strike:-3*settle));
    const sole=-7-Q(5*f+(j>0?3*wind:0)),knee=hip+j*6+Q(3+4*f+2*wind+j*step);
    limb(p,hip+j*5,belt,knee,belt+5-3*f,stone?11:9,'A','B','C');
    limb(p,knee,belt+5-3*f,foot,sole+2,8,'A',j<0?'C':'B',j<0?'D':'C');
    p.stamp(foot-5,sole,j>0?
      '..ABBBB/..BBBBC/.BBBBBBC/.BBCCCBBCC/ABBBCDCCBCBC/ABBBCBABCBBC/AABBBAABABAB':
      '..BCCCC/.BCCDDC/.BCDDDDC/BCCCDDDCCC/BCCDEEDCDECDC/BCCDDDBCCBCBC/ABBCCCBCBBCBB');
  }
  // A branch or cloud follows the torso a fraction after the hands.
  const drift=Q(2*sin(t*2.5)+3*wind-5*strike-2*flinch);
  if(rain||moss){
    const cx=x+drift+(rain?2:-8),cy=shoulder-(rain?21:24)+Q(sin(t*4)-5*crouch);
    for(let j=-1;j<=1;j++){
      const u=cx+j*9,v=cy+abs(j)*3;
      oval(raw,u,v,8,5,'d');oval(raw,u,v-1,8,4,'f');
      oval(raw,u-1,v-3,7,3,'s');
      raw.stamp(u-5,v-5,'..wwwww/.wwssssss/ws');
      raw.stamp(u-4,v+5+Q(1.5*sin(t*8+j)),'..c/.c/c');
    }
    if(rain)raw.stamp(cx+3,cy,'...yyyy/..ywyg/..yyg/.yyg/gywwyy/...yy/..gy/..y/.y');
  }
  if(bridge){
    for(const j of [-1,1]){
      const u=x+j*12-6,v=shoulder-16+(j>0?5:0);
      raw.stamp(u,v,
        'sss..sss..sss/sws..sws..sws/sssssssssssss/ffffffsffffff/.dddfddddddd/.sssssfsffff/.sffssfsffff/.fffddfddddd/.ssfsfffffff/.ssfssfffdff/.fffffdddfdd/.sssssfsffff/.sffssfsffff/.fffddfddddd/.ssfsfffffff/.ssfssfffdff/.fffffdddfdd/.sssssfsffff/.sffssfsffff/.fffddfddddd');
      if(flood)tide(raw,u+2,v-5,t+j);
    }
  }
  if(moss||bog){
    const count=moss?3:5;
    for(let i=0;i<count;i++){
      const a=x-13+i*5,b=shoulder-13+Q(sin(t*3+i))-((i&1)?3:0),tx=a-3+Q(drift*.45);
      raw.line(a,shoulder-2,tx,b,'M',moss?4:2);
      raw.line(a,shoulder-2,tx,b,moss?'j':'C',moss?2:1);
      raw.stamp(tx-4,b-5,moss?
        '....gyyyg/..ygywwgygg/.ogyyggggggo/ogggoooogoogg/uuuuujjuuuu/....aaj/....jaj':
        '..l.....l/..lD...lD/..DDE.lDC/...DCDDC/C..CDDCC/CC..BCB/.CC.BB/..CBB');
    }
  }
  function arm(near){
    const side=near?-1:1;
    const lead=near!==!!alt;
    const punch=lead?strike:0,load=lead?wind:0;
    const up=rain&&near,tideHand=flood&&!near;
    const root=x+side*(width-3)+Q((near?6:2)*punch);
    const span=up?17:near?width+4:width+(tideHand?15:11);
    const reach=Q(x+side*(span+3*step)+(near?span+35:14)*punch-(near?6:-5)*load-4*flinch+side*3*back);
    const ready=up?-42:tideHand?-30:stone||moss?-10:bog?-8:-14;
    const high=min(-10,Q(ready+(up?24:tideHand?14:stone?0:1)*punch+(-51-ready)*load+
      2*heel*side-(near?5:3)*hit-3*answer+(up?2*sin(t*3):0)));
    const ex=Q((root+reach)*.5+side*(6+4*load+(up?4:0))+4*punch);
    const ey=Q((shoulder+high)*.5+5+3*load+punch+(up?3:0));
    const mid=near?'C':'B',lit=near?'D':'C',radius=stone?9:moss?8:6;
    limb(p,root,shoulder,ex,ey,2*radius,'A',mid,lit);
    limb(p,ex,ey,reach,high,2*radius-2,'A',mid,lit);
    limb(p,ex-1,ey-1,reach-1,high-2,radius+1,mid,lit,near?'E':'D');
    oval(p,ex,ey,radius-1,radius-1,mid);
    oval(p,ex-1,ey-2,radius-3,radius-3,lit);
    if(near){
      p.stamp(ex-5,ey-5,'...DDCC/..DEDDCC/.DDEEDD/DDDDCCC/DDDCCB/.CCCBB/..BBB');
      p.line(ex-1,ey+radius-3,ex+4,ey+radius-4,'B',2);
    }
    oval(p,root,shoulder,radius+1,radius+1,'B');
    oval(p,root-1,shoulder-2,radius,radius-1,mid);
    oval(p,root-2,shoulder-4,radius-2,radius-3,lit);
    p.stamp(root-7,shoulder-8,'.....DDDD/..DDEEEEDD/.DDEFFEDDDD/DDEEDDDCC/DDDDCCCCC/DDCC..C/DCC');
    const bandX=Q(.53*ex+.47*reach),bandY=Q(.53*ey+.47*high);
    if(stone){
      raw.stamp(root-9,shoulder-14,'.......w/......ws...s/.....wss..ws/....wssf.wssf/..wwssffwsssf/.wsssssfffsfffs/wssssfffffsffff/sssffddfdfffffd/ffdddddfffddddd/d..dd..ddd');
      raw.stamp(bandX-6,bandY-5,'....ssss/.sswffffsff/sfffffddfffd/ffddddffddd/dfddddd.dd');
      raw.stamp(ex-6,ey-5,'......s/...sswsff/..ssffdfd/.ssfffdd/fffdfdd/ffddd');
    }else if(moss||bog){
      raw.stamp(root-8,shoulder-11,'..l......l/.DlDl...DCl/EDDDlDDDDCD/DDDCCDDCCCDCC/.DCCCBCBBCBC/..CC..BC..B/......B');
    }else{
      raw.stamp(bandX-5,bandY-5,'...GGGGGG/.GGmmmmmmG/GmmggmmmmmG/GmgygmmmmGG/GmmmmGGGGG/.GGGGG');
    }
    oval(p,reach,high,radius,radius-1,'A');
    oval(p,reach-1,high-1,radius-1,radius-2,mid);
    if(near||punch>.25){
      p.stamp(reach-6,high-5,
        '..DDDDCCCC/.DEEEEEDDCCC/DEDDDDDDDDDC/DDDCCCCCCDDCC/CDCCBBCBBCDDC/CCDDDDCCCCCC/BCCCDDCCCCCC/BBCBCBCCBCB/.ABABABBAB');
      if(stone)raw.stamp(reach-7,high-7,'...sswwsssss/.ssswssssfffss/ssfffffddfffs/fddfdddddff/..dd..dd');
    }else p.stamp(reach-5,high-4,'..CCCCC/.CCCCDBBB/BBCCCBBCBC/BBBCBBBBBB/ABBABABBAB/AABABABBAB');
    if(up&&punch<.32){
      raw.stamp(reach-7,high-9,'.....c/...wwc/..ccc..c./cciwccc/ciccccc/..iiic');
    }
    if(tideHand)tide(raw,reach-2,high-10,t*2);
  }
  arm(false);
  // A narrow waist sits below the overhanging chest and the back ridge.
  oval(p,hip,belt-5,11,8,'A');oval(p,hip,belt-6,10,7,'B');
  oval(p,x,shoulder,width,12,'A');oval(p,x-1,shoulder-1,width-1,11,'B');
  oval(p,x-2,shoulder-3,width-3,9,'C');
  p.stamp(x-12,shoulder-12,
    '.......DDDDEDDD/....DDDEEEFEEEEDD/...DEEEEEDDDDDDDDD/..DEEDDDDDDDDDDDDDC/.DDDDDDDDDDDDDDCCC/DDDDDDCCCCCCCCCC/DDCCC...CCCCCC');
  p.stamp(x-9,shoulder,
    '...CCDDDDDDDDD/..CDDDDEEEEDDDDCC/.CCDDDDDDDDDDDCCC/CCCCCCCBBBBBBCCCC/BBBBBBBBBBBBBBBBB/...BBCCCCCCCCC/..CCCCCCCDDDCCCC/..BBBCCCCCCCCBB');
  p.stamp(hip-11,belt-2,'..GGGGGGGGGGGGGGGGGGG/.GmmmmmmGGGgggggmmmmGG/.GGGGGGGGGGgkkkgGGGGGG/..GGGGGGGGGgggggGGGGG/..HHIHHIIIIHHHIIIHHHH/.HHHHGHHHIIIHIIHHGHGH/.HGG.HHHHHIHHIHHGH..G/.G...GGHHHHIHHHG/.....GGGHIIHHGG/.......GHHHGG/.......GGHG/........GG');
  if(stone)raw.stamp(x-12,shoulder-18,'....sw/....ssw...wws/...wsss..wsssf/..wssss.wsssff/.wsssffwssfffff/wsssfffffffffff/ssfffdddfddddddd/ffffdddffddddd/ddd....dd');
  if(flood){
    for(let j=0;j<3;j++)tide(raw,x-13+j*7,shoulder-14,t+j);
  }
  // Hinged jaw, a single glaring eye tucked beneath the brow, chipped tusks.
  limb(p,x+2,shoulder-3,hx,hy+10,11,'B','C','D');
  p.stamp(hx-7,hy,
    '.....dddddd/....ddfffdddd/..dffffddddddkk/.dddfdddkkCCCCCCC/dddkkkCCDDDEEEEDDC/ddkkCCDDDDEDDDDDDCC/.kkBCCDDDDCCCCCCCDD/.kBBBCCDDEEEEEDDDDDC/.ABBBCCCCDDDDEEEEDDDC/.ABBBCCCCCCCBBBBBCCDDC/..ABBBCCCBBkkkkkkBCDDC/..ABBCCCCBAkyygkkBCCDDDC/..ABCCCDDDCBkkkkCCDDDEDDC/...ABCCDDDDDCCCBCDDDDDDDC/....ABBCCCCCCCBBBBBBkBBkB/.....ABBBBBBBBBBAAAAAAAB/......ABBBAAAAAAAAAAAAA');
  const gape=Q(3*wind+3*strike+2*hit);
  p.stamp(hx-2,hy+15,'.kkkkkkkkkkkkkkkkkk/kkkHHHHHHHHHkkkkk/.kkIIIIHHHHHHHkk/..kkkkkkkkkkkk');
  p.stamp(hx-2,hy+15+gape,'..w............w/.Bww..........ww/.CywyCDDDDDDDyyC/BCCaCDDDDDDDDDDC/BCCDDDDDDDDDDDCC/.BBCCCCCCCCCCCB/..ABBBBBBBBBBB/...AAAAAAAAAA');
  if(hit>.3||sin(t*3-.7)>.992)p.stamp(hx+4,hy+10,'BBBBBB/kkkkkk/BBBBCC');
  else raw.stamp(hx+5,hy+11,'W');
  if(bridge){
    raw.stamp(hx-5,hy-4,'ss..sss..sss..ss/ss..sss..sss..ss/sssssffffffsssss/.fffffffffffffff/..ddddddffffddd');
    tide(raw,hip-14,-7,t);tide(raw,hip+7,-8,t+1);
  }else if(stone)raw.stamp(hx-7,hy-2,'...ssssssss/..wsssssfffs/.sssssffssffff/ssffffsffdddfdd/ffdddddffdddd/ddd...dd');
  else if(rain)raw.stamp(hx-10,hy-5,'....cc/..ccwc/.cwwcc..cc/cwwcc..ccwc/ccciicccwcc/ciiiiiccici/....iiiiii');
  if(n>=5)raw.stamp(hx-1,hy+20+gape,'..BcccccccB/.CCBBBBBBBC/CBCBBCBBBBC/CB..BCBB.BC/C...BCBB..C/....CCB...C/.....B');
  arm(true);
  if(flood){
    raw.stamp(x-17,shoulder-10,
      '.....wwwc/...wwwccccc/..wwcccciiic/.wwcccii..ic/wwcciii....c/wcciii/ccii..i/c..i..c/c..c');
    tide(raw,x-10,shoulder-13,t*2);
  }
  if(moss)raw.stamp(x-17,shoulder-12,'.....o/...oogoo/..ogyygoo/.ogyggggoo/..mmj4m/....jj/..l.Dj.l/.lDCDDlD/..BCCBB');
}
family('troll_stone troll_bridge troll_flood troll_rain troll_bog troll_moss',
  wildTrolls?[0,46,48,51,56,47,53]:[0,45,46,50,51,48,52],'ABCDEFHIJ',
  ['','kdfsswnro','detcswnro','Abicwwjgo','AdfiswHrg','kBeCDaljj','ABCDlFmor'],
  wildTrolls?countryTroll:(p,n,{t,step,w,hit,r,s,raw})=>{
    const drive=r(.27,.45)-r(.56,.94),rear=r(0,.26)-r(.27,.43),drop=r(.36,.48)-r(.5,.8),rise=r(.52,.76)-r(.78,1);
    const x=Q(-4*rear+5*drive-3*hit+step),y=Q(.72*sin(t*2.9)-w*cos(2*(s.stride||0)+.5)-3*rear+3*drop-1.6*rise-hit);
    if(n===2||n===3)for(let i=-1;i<=1;i+=2){
      raw.box(x+i*14-4,y-32,7,21,'f');
      for(let j=0;j<4;j++)raw.stamp(x+i*14-4,y-35+j*5,'sssssss/sssssff/fffffff/fffffdd/ddddddd');
      raw.stamp(x+i*14-5,y-38,'ss..ss.ss/ss..ss.ss/fffffffff/ffddddddf');
    }
    if(n===4||n===6){
      const u=x-2+3*sin(t*3)-6*drive+3*rear,v=y-45+sin(t*4)-4*drop-3*(s.recoil||0);
      for(let i=-1;i<=1;i++) {
        const h=v-(i?0:3);
        oval(raw,u+i*6,h,6,4,'f');oval(raw,u+i*6,h-2,6,3,'s');
        raw.stamp(u+i*7,h+2+sin(t*7+i)*2,'..c/.c/c');
      }
    }
    if(n===5||n===6){
      for(let i=0;i<5;i++){
        const u=x+i*4-12,v=y-39+sin(t*4+i);
        raw.line(u,v+7,u-3,v-5,'j',2);
        raw.stamp(u-4,v-4,n===6?'..g../.gggg/.ooooo/..j':'...l/.llD/lll/.DC/...C');
      }
    }
    F.haunt(p,'troll',s);
    if(craft){
      if(n===1||n===2)raw.stamp(x-20,y-35,'...sssss/..swwssss/.ssfffsfff/.sfdsfffffd/sffdsfffffd/fffdfffdfffd/dffddfdffdd/..dd..ddd');
      if(n===3||n===4)raw.stamp(x-20,y-34,'....cccc/...cwwc/..cwcwcc/.icc..cic/ic.....cc/c......c/...c..c');
      if(n===5||n===6)raw.stamp(x-21,y-36,n===6?'.....o/...oogoo/..ogyygoo/.ogyggggoo/..mmj4m/....jj/..l.Dj.l/.lDCDDlD/..BCCBB':'...l...l/...lD..lD/..lDD.lD/.DCCCClD/..CBBCC/..B..B');
    }
    if(n===1)raw.stamp(x-10,y-43,'....s..s/..ssf.sffs/.sfffssfff/ssfffddfffss/fffsfdddddff/fffdsfdddddff/dddddsfdfdd/.dddf..ddd');
    if(n===2||n===3){
      raw.stamp(x-3,y-45,'ss..sss...sss..ss/ss..sss...sss..ss/sssssffffffssssss/fffffffffffffffff/.dddddfffffddddd');
      raw.stamp(x-15,y-36,'ssssss/ss..sss/ffssffff/fffffdddf/fffffddddd/ddddd..ddd');
      tide(raw,x-11,-7,t);tide(raw,x+6,-8,t+1);
      if(n===3)for(let i=0;i<4;i++)tide(raw,x+i*4,y-49+i%2,t+i);
    }
    if(n===4)raw.stamp(x+3,y-47,'..ggg/.ggy/gyyy/gggggg/..yyg/..yg/..g');
    if(n>=5){
      raw.stamp(x+5,y-21,'..BcccccccB/.CCBBBBBBBC/CBCBBCBBBBC/CB..BCBB.BC/C...BCBB..C/....CCB...C/.....B');
      if(n===6)for(let i=0;i<4;i++)raw.stamp(x-15+i*6,y-38+sin(t*4+i),'..lll/.llEll/llDlCDC/.CDCCB/..BB.B/..B');
    }
  },1);


// The dead. A snapping mandible and alternating ribs stay legible even on
// the little ones that climb out of crypts in the middle of a crowd.
// Long bones articulate at knobby joints. The throwing hand draws the
// bone outside the rib cage, then flips over to release it at contact.
function rattle(p,n,{t,step,heel,wind,strike,back,hit,raw,s,settle,flinch,alt,r}){
  const wall=n===2,giant=n===3,toss=n>3,lance=n===6;
  const swing=painted?r(.33,.49)-r(.55,.84):0;
  const x=Q(step-3*wind+4*strike+2*flinch),y=Q(-2*abs(step)-wind+2*hit+back+swing);
  const dip=Q(2*sin(t*3)*(.5+wind));
  const bone=(u,v,a,b,wide=2,far=false)=>{
    if(painted){
      const h=wide>>1;
      p.line(u-h,v-h,a-h,b-h,far?'d':'f',wide);
      p.line(u-h,v-h,a-h,b-h,far?'8':'w',wide-1);
      p.stamp(a-1,b-1,far?'ss8/88f/.fd':'wws/wws/.sf');
      return;
    }
    limb(p,u,v,a,b,wide,'s','w');
    p.stamp(a-1,b-1,'ww/.ws');
  };
  for(const j of [-1,1]){
    if(painted){
      const far=j>0,lift=max(0,j*heel),reach=far?4*strike+2*back:-2*wind-3*settle;
      const fx=Q(j*(5.5*(1-s.walk)+7*step)+reach-lift);
      const fy=Q((far?-4:-3)-4*lift-(far?2*wind:0));
      const knee=Q((x+fx)*.5+(far?3:0)+4*lift+2*swing),ky=Q((fy+y)*.5-5-2*lift);
      bone(x+j*3,y-10,knee,ky,3,far);
      bone(knee,ky,fx,fy,far?2:3,far);
      p.stamp(fx-1,fy,far?'s8/888ss8/ffdfdf':'sw/wwwwsws/ssfssfsf');
      continue;
    }
    const fx=Q(j*(4+4*step+3*strike+settle)),fy=Q(-2-5*max(0,j*heel)-(j>0?3*wind:0));
    const knee=Q((x+fx)/2+2+abs(step)*2),ky=Q((y+fy)/2-5);
    bone(x+3*j,y-10,knee,ky,giant?4:3);
    bone(knee,ky,fx,fy,giant?3:2);
    p.stamp(fx-2,fy-1,'..sw/.sswwww/wwskwwww');
  }
  const farX=Q(x+11+(toss?-5:4)*strike+2*wind-2*flinch+2*step),farY=y-12-7*wind-3*hit+3*step+dip+(toss?6*strike:0);
  bone(x+3,y-15,farX-4,farY+3,3,true);bone(farX-4,farY+3,farX,farY,3,true);
  p.stamp(farX-1,farY-2,'..ss/wwsss/ww..w/.ws');
  if(n===1||giant){
    p.line(x-5,y-13,x-10,y-21,'s',3);skull(raw,x-9,y-22);
    if(giant){p.line(x+5,y-13,x+10,y-20,'s',3);skull(raw,x+10,y-22);}
  }
  p.stamp(x-6,y-18,painted?
    '..sswwwwwss/.swwssswsssf/wwfdddswddff/swwwwwwwsssf/.sfdddswddf/.swwwwwsssf/..sfddswdf/...sssswf/..fswwsff/.sssfsswss/.fswwssssf/..ffdddff':
    'wwwwsssswwwww/swkkkwkwkkkws/.swwwwwwwwws/..skkwkwkks/..swwwwwwws/..skkwkwkks/...swwwwws/....kwwk/.wwsswwwws/.swwwsswws/..sswwsss');
  const hx=x+Q(4*flinch-2*wind+strike+(painted?2+2*swing:0)),hy=y-Q(28+3*hit-2*settle)+dip;
  bone(x,y-16,hx,hy+8);
  // Throwers swing behind the head to keep their faces visible.
  const cranium=()=>{
    if(painted){
      p.stamp(hx-6,hy-1,'....swwwww/...swwWWwwws/..swwWWwwwwws/.sswwwwwwwwww/.s8swwwwwwwss/f88sswdkkwsdk/f8swskkkkwwkk/.f8wskkkkswkk/..8ssskkswkws/...fsswwskkws/....dfsswswsw');
      p.stamp(hx-1,hy+10+Q(2*swing+hit+wind),'f.w.s.w/swwwwww/.fssssf');
    }else{
    p.stamp(hx-5,hy,'...wwwwww/..wLLwwwwww/.wLLwwwwwwww/wwwswwwwwwwws/wwwwwwwwwwwss/wwskkkkwskkkw/swwkkkkwwkkkw/.sskkkkwwkkks/.sswwwwkkwws/...sswwkkwws/....wkwkwkw');
    p.stamp(hx-2,hy+10+2*strike+hit+2*wind,'s.w.w.w/.wwwwww/..ssss');
    }
    if(n===2||giant){
      raw.stamp(hx-7,hy-4,giant?'w......w......w/ww....www....ww/.ww..swwws..ww/.wwwwwkgkwwwww/..ssfssgssfss/....sssssss':'..sssssssss/.swwwwwwsssf/wwsfffffssssf/ssfffwwwffsssf/fffdsssgsssfff');
    }
    if(n===5)raw.stamp(hx-3,hy+6,'..l.....l/.Dkl...lk/..l.....l/..l');
    if(lance)p.stamp(hx-8,hy-4,'w.............w/ws...........sw/.ww.........ww/..ssww...wwss/....swwwwws');
  };
  if(!toss)cranium();
  const whip=r(.27,.43)-r(.45,.63);
  const handX=Q(x-8+step*2-3*wind+(toss?24:wall?12:6)*strike+5*back-2*flinch);
  const handY=Q(y-11-10*wind+2*back-(toss?4*whip:5*strike)-5*hit);
  bone(x-4,y-16,handX*.5-3,handY+3,giant?4:3);
  bone(handX*.5-3,handY+3,handX,handY,giant?4:3);
  if(wall){
    p.stamp(handX-6,handY-7,'..wwwwwwwwwww/.wwwssssssssww/wwswwwwwwwwwsw/wswwkkkkkkkwsw/wswsswwwwwwssw/wswkkwkskkwkww/wswsswwwwwwssw/.swkkwwkkwwksw/.wwswsswwssww/..swwkkkkkwws/...swwwwwwws/....sswwwss/......sss');
    skull(raw,handX+1,handY-3);
  }else if(toss){
    if(s.swing<.45||s.swing>.87){
      const tipX=Q(handX-(lance?6:5)-4*wind+12*whip),tipY=Q(handY-(lance?15:10)+2*wind);
      bone(handX,handY,tipX,tipY,3);
      p.stamp(tipX-2,tipY-2,'ww..ww/wwwwww/.swws');
      if(n===5)raw.stamp(tipX-3,tipY-5,'..l/...l/.D.ll/DllDDl/BDDDDB');
      if(lance)bone(handX,handY,handX+2,handY+6,3);
    }
    raw.stamp(handX-2,handY-1,'sswsw/www.s/.ssw');
    cranium();
    return {x:handX+2,y:handY};
  }else{
    const end=Q(farX+4+6*strike-5*wind+2*back),v=Q(y-23-7*wind+(alt?7:14)*strike+12*back-3*hit);
    p.stamp(farX-1,farY-1,'sss/fff/.ss');
    bone(farX+1,farY,end,v,giant?5:3);
    p.stamp(end-2,v-2,'ww.ww/wwwww/.sws');
    if(giant)skull(raw,end+1,v);
    p.stamp(handX-2,handY-1,'swsws/wwwws/.ws');
  }
}

family('skeleton skel_pile skel_wall skel_giant skel_thrower skel_marrow skel_lancer',
  craft?[28,30,31,35,28,29,30]:[19,21,22,23,19,20,22],'wsa',['','ysw','ysj','wsj','wsa','wly','wsy'],
  craft?rattle:(p,n,{t,step,heel,wind,strike,back,hit,raw,s,settle,flinch,alt})=>{
    const x=Q(step-3*wind+4*strike+2*flinch),y=Q(-2*abs(step)-wind+2*hit+back);
    const toss=n>3,giant=n===3;
    for(let d of [-1,1]){
      const fx=d*(3+3*step+2*strike+settle),fy=-2-3*max(0,d*heel)-(d>0?3*wind:0);
      p.line(x+d*2,y-6,fx-d,fy-2,'s',2);
      p.line(fx-d,fy-2,fx,fy,d<0?'w':'s',giant?2:1);
      p.stamp(fx-1,fy,'.ws/wwww');
    }
    if(n===1||giant){
      skull(raw,x-5,y-14);
      raw.line(x-5,y-11,x-9,y-7,'s',2);
      if(giant)skull(raw,x+6,y-13);
    }
    const reach=Q(x+6+4*strike-4*wind-flinch*2),u=y-9+2*step-3*hit+(alt?3*strike:0);
    p.line(x,y-10,reach-1,u,'s',2);
    p.stamp(x-4,y-12,'swkkkkws/.swssww/..kwsk/.wswsw/..kws/.wwwwww/..skks');
    const hx=x+Q(3*flinch),hy=y-Q(5*hit-2*settle);
    if(hit>.2)p.line(x,y-11,hx,hy-13,'s',2);
    p.stamp(hx-3,hy-19,'..wwwww/.wwwwwww/wwwwwwwws/wwkkkkwkk/wwkkkwkkk/swkkkwwkk/.sswwkkww/..swwwww');
    p.stamp(hx+1,hy-11+strike+3*hit+wind,'wwkw');
    if(n===2||n===3){
      raw.stamp(hx-5,hy-21,'w....ww..w/ww..wwwwww/.wsswsswws/.swwwwwww/..sssss');
      if(giant)p.stamp(x-7,y-13,'..w.......w/.wwww...www/sswwswwwswwss/ssswsswsssws/.sswwwkwwws/..sswwwww');
    }
    if(n===5)raw.stamp(hx-4,hy-16,'..l...l/.ll.ll.l/...ll....l');
    if(n===6)p.stamp(hx-7,hy-22,'w........w/.ws..w..ww/..wwwwwww/..sswwww');
    // A shield of fused ribs, a club, or a bone drawn over the shoulder.
    const a=Q(x-4-wind*4+strike*(toss?14:n===2?11:7)+4*back-2*flinch);
    const b=Q(y-7-(toss?12:7)*wind+3*back-(toss?5*strike:0)-4*hit);
    p.line(x-2,y-11,a,b,'s',2);
    if(n===2) {
      p.stamp(a-4,b-5,'wwwwwwwww/wkwkwkwkw/wwwwwwwww/wswswswsw/wwwwwwwww/wswswswsw/wwwwwwwww/wwwwwwwww/.wwwwwww/..wwwww/....w');
      skull(raw,a,b);
    }else if(toss){
      p.stamp(a-1,b-1,'wsw/www');
      if(s.swing<.45||s.swing>.87){
        const X=a-4-3*wind+9*strike,Y=b-7+3*wind;
        p.line(a+1,b,X,Y,'w',2);
        p.stamp(X-1,Y-1,'wsww/wwws');
        if(n===5)raw.stamp(X-3,Y-2,'.l..l/lllll/..ll/..l');
        if(n===6)p.line(X,Y,a+7,b+3,'w',2);
      }
      return {x:a+2,y:b};
    }else{
      const j=Q(reach+4+4*strike-11*wind+2*back),v=Q(y-15-8*wind+(alt?1:8)*strike+9*back-3*hit);
      p.line(reach,u,j,v,'w',giant?4:2);
      p.stamp(j-1,v-1,'ww.ww/wwwww/.sws');
      if(giant)skull(raw,j+1,v);
      p.stamp(a-1,b,'sws/.ww');
    }
  });

// The Abomination drags a grafted arm, grows into its harness, and
// drives through one shoulder. The little hand hangs from the same seam.
function stitchedDead(p,{step,heel,t,wind,strike,back,hit,settle,flinch,alt,r}){
  const limp=max(0,-step),heave=r(.25,.45)-r(.55,.83),late=r(.42,.63)-r(.71,.97);
  const x=Q(2*step-4*wind+4*strike+3*flinch),y=Q(limp-1.5*max(0,heel)+2*wind+hit+2*late-sin(4*t));
  for(const d of [-1,1]){
    const foot=Q(d*(6+5*step+2*strike)),toe=-4-Q((d>0?4:1)*max(0,d*heel));
    const knee=Q(.4*x+.7*foot+4+3*limp);
    limb(p,x+d*4,y-11,knee,toe-5,6,'k','d','f');
    limb(p,knee,toe-5,foot,toe,5,'k','A','B');
    p.stamp(foot-3,toe,'..AABBB/.AABBCCBC/ABBBABBBC/kkAkkAkkk');
  }
  const far=x+14+7*strike+3*step-2*wind,hang=y-11-3*wind-3*hit+2*sin(t*4);
  limb(p,x+5,y-19,x+12,y-16,5,'A','B','C');
  limb(p,x+12,y-16,far,hang,4,'A','B','C');
  p.stamp(far-2,hang-2,'..BBBC/.BBCBBA/AAAB.AA/AB.A..A/A..A');
  const graft=x-12+2*step-6*heave,graftY=y-29+2*sin(5*t)+5*back-3*hit;
  limb(p,x-6,y-20,graft,graftY,4,'A','B','C');
  p.stamp(graft-5,graftY-5,'..B..C/B.C..C..C/.CB.CCB.C/.BCCBBBC/.AABBBA/..AABB');
  p.stamp(x-10,y-24,'......CCCCCBB/....BBCCCCBBBBBB/...ABCBBBBBBCBBBB/..ABBBBBCBBBBBBBBA/.AAABBBBBBCCCCCBBBA/.ABABBBCCCCCBBBBBBA/AABBBBBBBBBBBBBBBBA/AABBBBBBBBBBBAABBBA/ABBBBBBBBBAAAAAABBA/ABBAAABBBAABBBBAAA/AAABBBBAABBBBBBAAA/.ABBBBBBBBBAABBAA/.AABBBBBBBBAAAA/..AAAABAAAAAddd/..ddffdddddfddd/..dfdffddddffddd/...ddddzzdddzzdd/..zdzzz.zzddzzdd');
  p.stamp(x-4,y-17,'...kss......s/..sskkss..ss.k/sskk.skkkskkss/.k..s...ss..k/.......s...s');
  const hx=x+5+Q(4*strike+2*flinch),hy=y-32+Q(1.3*sin(t*5)+2*strike+3*back-3*hit);
  p.stamp(hx-7,hy,'...sssssss/..ffsffkffsf/.AABCCBkkBBAA/ABCCBBBBBBBBAA/fABBBBBBBABBBA/sAABBAkkkkAkkA/fABBAAkywgAkyk/.ABBBAkggkAkgk/.AABBBBAABBBBA/..AABBkkkkkkkk/..AABkwkwkwkwk/..AABBkkkkkkk/...AABkrrrrk/....AAABBBB/......AAAA');
  if(hit>.36)p.stamp(hx-1,hy+6,'BBBBBBBA/kkkBBBkk');
  if(heave>.24)p.stamp(hx-2,hy+11,'kkkkkkkk/knnnnnnk/kkwwwkwk/ABBBBBA/..AAAA');
  // Elbow first, then wrist and heavy folded fingers.
  const elbow=x-13+heave*15-4*wind-3*step;
  const ey=y-11-8*wind-3*heave+3*late;
  const u=Q(x-11+29*heave-4*step+5*flinch),v=Q(y-7-11*wind-(alt?4:7)*strike-4*hit-3*settle-2*limp);
  function muscle(a,b,c,d,r,ink,shine){
    const l=max(1,Q(Math.hypot(c-a,d-b)/2));
    for(let j=0;j<3;j++)for(let i=0;i<=l;i++){
      const f=i/l,width=Q(r+sin(PI*f))-j;
      oval(p,a+(c-a)*f,b+(d-b)*f-j*.55,width,width,j===0?'k':j===1?ink:shine);
    }
  }
  muscle(x-7,y-19,elbow,ey,5,'A','B');
  muscle(elbow,ey,u,v,4,'B','C');
  p.stamp(x-14,y-23,'....ffdd/..fffsffdd/.sfffddkdd/ffddkkksff/ffkksffdd/fdfsfdddd/dsfdd.zzd/fddzzzz/..zz');
  p.stamp(u-3,v-4,'.BBCCCC/BBCCCCBB/BCCCCCCBA/BBCCBBBA/ABBAABAAB/AAABBAAAB/.AA.AA.AA/.A..A..A');
  p.stamp((u+elbow)/2-3,(v+ey)/2-4,'..dss../.sdk/..kss/..dk/..skf/..kss/..fk');
}
family('zombie zombie_ghoul zombie_plague zombie_zero zombie_bloat zombie_abom zombie_heap',
  craft?[28,29,30,32,30,33,37]:[22,22,24,25,24,29,32],'BCDGHI',['','BeElzn','eCDzpv','telHnr','eCDmHI','eCBfdz','ABCzdf'],
  (p,n,{step,heel,t,w,wind,strike,back,hit,raw,settle,flinch,alt,r})=>{
    if(craft&&window.FO.flags.redraw&&n===5)return stitchedDead(raw,{step,heel,t,wind,strike,back,hit,settle,flinch,alt,r});
    const fat=n>=4, speed=n===1?1.8:1;
    // The lead leg steps high. The back shoe scrapes along the ground.
    const limp=max(0,-step),grab=alt&&!fat;
    const x=Q(w*2-3*wind+4*strike+2*flinch+limp*2),y=Q(-max(0,heel)*1.6-.75*sin(4*t)+wind+hit+limp*2);
    const neck=y-(craft?(fat?24:20):(fat?22:17)),sag=sin(5*t)*1.2;
    for(let d of [-1,1]){
      const foot=d*((craft?4:3)+2.6*step*speed+strike*2),f=-3-(d>0?4:1)*max(0,d*heel)-wind*(d>0?2:0);
      if(craft){
        const knee=x*.4+d*3+limp*2;
        limb(p,x+d*2,y-8,knee,y-6,5,'k','G','H');
        limb(p,knee,y-6,foot,f,4,'k','G','H');
      }else p.line(x*.3+d*2-2,y-7,foot-1,f-1,'G',3);
      p.stamp(foot-1,f,d<0?'CCB/CCCB/BBBBB':'ddd/dddd/kkkkk');
    }
    function cadaver(X,Y){
      if(craft)p.stamp(X-7,Y-7,'...GGGGGGG/..GGCCBHHHH/.GCCDDCCGGHH/.GCDDDDCCBBG/.GCCCCCCCCBBG/BBCCCBBCCCBBB/BBCBkkkBCCkkk/.BCBkwgBCCgkk/.BBCCBBCBBCCB/..BBBCCCCCBCB/...BBCkkkkkk/..BBCCwkkkwk/...BCCkrnnk/....BBCCCC/.....BBBB');
      else p.stamp(X-5,Y-5,'..BBBGGGG/.BCCCCGGGI/.CCDDCCCCG/CCCCBBCCCB/CCBkkkCBkk/CBkwkgCCgk/.BBCBBBCCC/..BCkkkkk/..BCCwkkw/...BCCCCC');
    }
    if(n===6){
      cadaver(x-9-3*flinch,y-19+settle);cadaver(x-5+3*flinch,y-26-4*hit);
      p.line(x-4,y-16,x-13,y-9,'B',3);
      raw.stamp(x-16,y-9,'BBCCC/B.C.C/B.C');
    }
    const fx=x+9+(fat?10:7)*strike-2*wind+4*settle,fy=y-10+3*step-7*wind+4*back-4*hit;
    if(craft){
      const elbow=x+8+3*strike,up=y-9-4*strike-2*wind;
      limb(p,x,y-14,elbow,up,5,'B','C','D');
      limb(p,elbow,up,fx+3,fy-3,4,'B','C','D');
      p.stamp(fx+2,fy-4,'..CC../CCDCCC/CDBBCC/BB.C.C/...B');
    }else{
      p.line(x,y-12,fx,fy,'B',3);
      p.stamp(fx,fy,'BBCC/.B.C/..C');
    }
    p.stamp(x-6,y-15,'..GGHHHHHHG/.GHIIIGGHHHG/GHIIHIHHGHHG/GHIHHGHHHHGG/.GHIGHHHHHG/.GHHGIHHHIG/..GHIGHHIG/..GHGGHHHH/..GHHGGH.G/..GG..GG');
    if(fat){
      oval(p,x,y-12,n===4?9:11,9,'B');oval(p,x+1,y-13,n===4?8:10,8,'C');
      p.stamp(x-4,y-17,'DD...D/.DD....D/..D....CC/......BB');
      if(n===4)raw.stamp(x-6,y-16,'ll....lll/llll.lll.ll/.ll..ll/....l..l/..ll..ll/..l');
      else raw.stamp(x-5,y-13,'s..s/kssks..s/..kskssks/....ksskskk/.......kss');
    }
    const hx=x+2+(grab?3:6)*strike+3*flinch+limp,hy=neck+sag+2*strike+3*back-3*hit+settle;
    cadaver(hx,hy);
    if(strike>.4||wind>.5)p.stamp(hx+1,hy+2,'wkkkw/knnnk/kwkwk/.BBB');
    if(n===1){
      if(craft)p.stamp(hx-10,hy-11,'G/IG....G/..GII..G/...IIG.GG/....GHIH/....GHHH');
      p.stamp(hx-6,hy-6,'GG...G/.GI..GH/.GIHGGI/..GGG');
      raw.stamp(hx,hy+3,'ww..ww/.w..w');
    }
    if(craft&&n===2){
      // Vary the side and size of the swellings, clearing the eyes.
      raw.stamp(hx-11,hy-11,'..ll/..lDCl/.llDlCCC/.CCCBllCDC/..CCCDlDC/..BBCCDC/....BB');
      raw.stamp(x-10,y-18,'..D/..llD/.lDClC/.CCCB/...B');
    }
    if(n===2||n===3){
      for(let i=0;i<n;i++)raw.stamp(hx-6+i*3,hy-6+(i%2)*2,'.ll/lDCl/llC/.C');
      if(craft&&n===3){
        raw.stamp(hx-8,hy-12,'....l/...lD.l../..llDClD/..DDCCC..l/..DCBBCCllD/..CDCBDCDD/lllCDDCCB/.lCCBB/..BB');
        raw.stamp(x-9,y-18,'..D.D/..lDC/llDDCC/.DBlD/..CB');
      }else if(n===3)raw.stamp(hx-7,hy-7,'..r......r/.roor...or/.roor..roor/rrllrrrrrrr/..ggggggg');
    }
    if(n===5) {
      raw.stamp(hx-6,hy-7,'..ssssss/.ffkfffff/sssfkkksss/..f');
      raw.stamp(hx-8,hy-2,'fff/sff');
    }
    const shoulder=x-(fat?9:5),armY=y-12,handX=shoulder+strike*(grab?19:fat?17:10)-3-3*step-4*flinch;
    const handY=armY+7-(grab?11:7)*strike-6*wind+back-6*hit-2*limp;
    if(craft){
      const elbow=shoulder-4+8*strike-2*wind,v=armY+5-3*strike;
      limb(p,shoulder,armY,elbow,v,fat?6:5,'B','C','D');
      limb(p,elbow,v,handX,handY,fat?6:4,'B','C','D');
      p.stamp(handX-2,handY,'DCCCB/CCBCCC/B.C.BC/B.C..C/..B');
    }else p.line(shoulder-1,armY,handX-1,handY,'B',fat?5:3);
    p.stamp(shoulder-3,armY-2,'..HHHH/.HIIIHH/HIIHHHG/HHGHHGG/.G..H');
    if(!craft)p.stamp(handX-1,handY,'CCCBB/CDCB/.C.C');
    if(n===1)raw.stamp(handX-1,handY+2,'w.w.w/w.w.w');
    if(n===6)cadaver(x-3,y-10);
  });

family('necromancer necro_lord necro_lich necro_king necro_souls necro_banshee necro_reaper',
  craft?[28,30,31,32,29,29,31]:[23,25,27,28,25,25,26],'dpvlt',['','nzpyg','bifcw','zgjyo','zppcc','zifwc','dffrg'],
  (p,n,{t,step,heel,wind,strike,hit,raw,s,settle,flinch,back})=>{
    const raise=s.casting?strike:0,reap=n===6?strike:0;
    const x=Q(step+3*strike-3*wind+2*flinch),y=Q(sin(t*3.3)-1.4*abs(step)+hit-2*wind+settle-2*raise);
    const yoke=y-15;
    if(n===2||n===6) {
      p.stamp(x-11,yoke-2,'p........pp/pv......ppp/.ppp...pppp/..ppppppddp/...dddpddd/..dd..dd/..d...d');
      p.stamp(x-12,yoke+2+sin(t*6),'t.......t/.tt...ttt/..ttttt/.....tt');
    }
    const staff=Q(x+(craft?13:8)+10*strike+3*reap-9*raise-6*wind+2*heel-5*flinch),top=Q(y-(craft?24:19)-7*wind+7*strike+3*reap-15*raise-4*hit);
    const foot=x+(craft?10:6)-7*strike+heel,base=-1-5*wind-3*back-4*raise;
    p.line(x+2,yoke+1,(staff+foot)*.5+1,(top+base)*.5-2,'p',3);raw.line(foot,base,staff,top,'j',2);
    p.stamp(x-8,yoke,'....ppppppp/...pvppdpppp/..pvpppdpppd/..pppdldppdd/..ppddldpppd/...pddldpdp/..ppddldppd/..pdddldppdd/.ppdddldppdd/.pddpdldppdd/.pddpdldpppd/pddppdldppppd/pppppdlddppppd/ppdppppppdppdd/p...pppp...dd');
    p.stamp(x-6,y-23,'...pppppp/..pvpppppp/.pvppddddpp/pvppdkkkkkd/pppdkkkkkkk/pppdkllkkll/pppdkkkkkkk/dpppdkktkkd/ddpppddddpp/.dpppppppp');
    if(craft){
      p.stamp(x-9,y-28,'......pppp/.....ppvvpp/...ppvvvvppp/..ppvpppppppp/.ppvppppddddpp/.pvpppddkkkkdp/.vpppddkkkkkkd/ppppdkkkllkkll/pppddkkkllkkll/pppddkkkkkkkkd/dpppddkkkkkkdd/ddpppdddddddd/.ddpppppddpp/..ddppppppd/...dddddd');
      p.stamp(x-8,y-17,'vpppp....ppp/vpppvppppvppp/.vpppvllvpppd/..vpppllpdd/..dppplldd');
      p.stamp(x-11-2*step,y-7,'....pppp/..ppvpp/..pvp/.pvp/pvp/v');
      raw.line(foot+1,base,staff+1,top,'M');
      raw.stamp((staff+foot)*.5-2,(top+base)*.5-2,'swsws/wwwss/ss.s');
    }
    if(n===1||n===3){
      raw.stamp(x-5,y-(craft?30:25),'y....y...y/w...wy..ww/wwwwwwwww/..sswwws');
      skull(raw,x-6,yoke+1);
      if(n===3){
        skull(raw,x+4,yoke+1);
        raw.stamp(x-5,y-(craft?33:28),'g....g....g/g...gyg...g/gg.ggygg.gg/ggggggggggg/.ggykkyygg/.ggggggggg');
      }
    }
    if(n===2){skull(raw,x+1,y-(craft?20:17));raw.stamp(x-6,y-(craft?31:27),'...c.....c/cc.cc...cc.c/.cccccccccc/.bccbbbbccb/..bbccccbb')}
    if(craft&&n===4){
      // A second soul trails the collector's sleeve.
      const u=x-14-4*strike,v=y-19+3*sin(t*4)-4*wind;
      limb(raw,x-5,y-12,u,v+4,3,'b','c');
      raw.stamp(u-5,v-6,'...ccc/..cwwwc/.cwwwwwc/cwwkkwkk/ccwkkwkk/.ccwwww/.ccwcw/..ccc/..cc/...c');
    }
    if(craft&&n===5){
      const fringe=x-12-3*strike;
      limb(p,x-5,y-22,fringe,y-28-2*wind,4,'d','p','v');
      p.stamp(fringe-6,y-33-2*wind,'v/vv....v/vvvp.vv/.vppvvvvp/..ppppvvp/..p..pppv/.....d..p');
      raw.stamp(staff-6,top-7,'w..........w/ww........ww/.sw......ws/..sww..wws/...ss..ss');
    }
    if(n===4)raw.stamp(x-7,y-19,'v....v/cc..cc/..ccc/..ic/.ci');
    if(n===5)raw.stamp(x,y-(craft?21:18),'wwwwww/wkkkkw/wkkkkw/.wkkw/..ww');
    if(n===6) {
      raw.stamp(staff-11,top-5,'......wwwwwwww/....wwssssssss/..wwwffff..ffd/.wwsf/wsf/ws/w');
      skull(raw,x+1,y-(craft?20:17));
    }else if(n===4||n===5){
      p.stamp(staff-4,top-6,'....l/...ll/..lttl/.lttttl/.ltkktl/.ltktkl/..tllt/...tt');
    }else skull(raw,staff,top-1);
    const px=x-(craft?9:4)+(craft?19:10)*strike-4*wind-5*hit-3*back,py=y-11-10*wind-2*strike-7*hit-8*raise+2*settle;
    if(craft){
      limb(p,x-4,y-14,x-7+8*strike,y-8,5,'d','p','v');
      limb(p,x-7+8*strike,y-8,px,py,5,'d','p','v');
      raw.stamp(px-2,py-3,'s.s..s/s.w.ws/.wwws');
    }else p.line(x-4,y-12,px,py,'d',3);
    raw.stamp(px-1,py-1,'swsww/.sss/..s');
    if(n===4||n===6)p.stamp(px-3,py-4,'..t/.lll/llltl/.ttt');
    if(wind>.3||raise>.25){
      const glow=max(wind,raise);
      p.box(staff-2,top-1,1,2,'l');p.box(staff+1,top-1,1,2,'l');
      for(let i=0;i<3;i++){
        const a=i*2.1+t*8,span=5+glow*2;
        p.box(staff+span*sin(a),top-1+span*cos(a),2,2,'l')
      }
    }
    return {x:staff,y:top};
  });

// Folded lapels frame the face. Lift the outer point of the collar as
// the chin drops, letting the lower jaw trail the top teeth in the bite.
function nightBite(p,n,{t,w,step,heel,hit,wind,strike,back,raw,s,settle,flinch,r}){
  const fly=n>=1&&n<=3,lord=n>=5,flap=sin(8*t);
  const x=Q(step-4*wind+5*strike+3*flinch),y=Q((fly?1.6*flap-1:-abs(step)*2)+hit-2*wind+2*strike+settle);
  const pull=r(.19,.37)-r(.4,.64);
  for(const d of [1,-1]){
    const fx=d*5-4*d*step-4*w-strike,fy=-3-max(0,heel*d)*3-(fly?3:0);
    limb(raw,x+d*2,y-9,fx,fy,4,'k','d',d<0?'f':null);
    raw.stamp(fx-2,fy,'kffk/kddkk/kddkkk');
  }
  const hemX=Q(x-12-4*w-6*strike-2*back+2*flinch),hemY=Q(y-6-2*step-5*strike+2*hit+flap);
  limb(p,x-3,y-16,hemX+4,hemY-2,9,'n','d','n');
  p.stamp(hemX-4,hemY-2,'.......ndddddd/.....nndddnnnn/....nndnnnrrrn/...nndnnrrr..r/..nnnnrrr/.nnrrr/rrr');
  if(fly){
    const up=y-(n===2?22:28)+7*flap-5*wind-5*strike-3*hit,tip=up+6+7*flap+5*strike;
    const wrist=x-(n===2?17:13)-4*strike,span=n===3?17:n===2?9:13;
    for(let i=0;i<4;i++){
      const u=wrist-span+5*i,v=tip+4*i;
      limb(p,wrist,up,u,v,4,'k','n','r');
      if(i<3)limb(p,wrist+1,up+4,u+4,v-1,5,'k','d');
    }
    limb(p,x-5,y-16,wrist,up,5,'k','n','r');
    raw.stamp(wrist-2,up-4,'..w/.ww/.ws/ss');
  }
  // Dark coat, folded shirt and pin.
  raw.stamp(x-6,y-20,'...ddkkkdd/...ffwwwwwd/..dfwwwwwdd/.kddfwwwwdd/kddkdfwwddk/kddkkdfwddk/kkddkkdfdkk/.kddkkdgkk/...dkkkkkk/..ddffdfdd/..dddkkkdd/.kddkkkkkd/.kdkk..kkkd/kdk.....kkd');
  const elbow=x+8+2*strike,hand=Q(x+12+6*strike-2*wind-3*flinch),reach=Q(y-15-3*wind+2*back-3*hit+8*strike);
  limb(raw,x+3,y-17,elbow,y-10-3*wind+3*strike,4,'k','d');
  limb(raw,elbow,y-10-3*wind+3*strike,hand,reach,4,'k','d','f');
  raw.stamp(hand-1,reach-2,'...s...s/.sss.sw/swwwws/ss..ss');
  const point=n===4?10:lord?6:2;
  for(const d of [-1,1]){
    const collar=x+d*(8+point*.55),up=y-(d>0?20:23)-(d>0 ? .64 : 1)*point-2*wind;
    for(let i=0;i<6;i++)p.line(x+d*3,y-16-i,collar+(i-5)*d,up+2,'n',2);
    p.line(x+d*3,y-17,collar-3*d,up+4,'r',2);
    p.line(collar-2*d,up+3,collar,up,'r',2);
    p.line(collar-2*d,up+3,collar,up-2,'r');
  }
  const hx=Q(x-5+10*strike+3*flinch),hy=Q(y-33+(s.alt?1:3)*strike-2*hit+2*settle);
  raw.stamp(hx-2,hy,'......kkkkkkkk/....kkffdddkddk/...kdddddkkkkkk/..kddkkkkkkkkkkk/..kdkkssskkwwkkk/.kkkkwwwwskwwwsk/vkkkswwwwwwwwssk/svkkwwkkkwwwwkkk/.svkswkrkkwwkrkw/..vkswwrwwsswrww/..vksswwwwwwwws/...kvswwkkkkkkk/....vss');
  const gape=Q(1.4*pull+.4*strike+hit);
  raw.stamp(hx+3,hy+11,'vskkkkkkk/sskkGGGkk');
  if(gape)raw.box(hx+4,hy+13,8,gape,'G');
  raw.stamp(hx+3,hy+13+gape,'vssnnnnss/.vssssss');
  raw.stamp(hx+6,hy+11,'w....w/w....w');
  if(gape)raw.stamp(hx+6,hy+13,'w....w');
  if(n===4)raw.stamp(hx+5,hy+12,'r.....r/r.....r/.r');
  if(n===1||n===3)raw.stamp(hx-2,hy-2,'d.............d/dd...........dd/.kd.........dk/.kdd.......ddk/..kdd.....ddk');
  if(n===2){
    const curl=y-12+sin(5*t)-5*strike;
    limb(raw,hemX+1,hemY-1,hemX-8,curl,4,'b','i','c');
    raw.stamp(hemX-12,curl-5,'...ccc/.ccc..c/cccc..cc/cc..ccc/cicc/.iiccc/...iii');
    raw.stamp(hx,hy,'.....ccccc/...cicc...cc/..cii');
    raw.stamp(hemX-3,hemY+sin(t*4),'....cccc/.cic...ciii..ci/ci..ccccccccic/..iccc');
  }
  if(n===3)raw.stamp(hx-4,hy-4,'w...............w/.w.............ww/.sw...........ww/..ss.........ws/...ss.......ss');
  if(lord){
    raw.stamp(x-3,y-18,'yy....yy/.yyrggy/..grrg/...gg');
    if(n===6)raw.stamp(hx,hy-5,'g.....y.....g/gg...gyg...gg/.gggyyygyggg/.jgygrrgyygj/..gggyygggg/..jjgggggjj');
    else raw.stamp(hx,hy+1,'...sss/.sssf/ssff/sff');
  }
  const fist=Q(x-7+step*3+4*wind+6*strike+3*back-3*flinch),up=Q(y-11-step-6*wind-3*back-2*hit-2*strike);
  limb(raw,x-4,y-16,x-8+3*strike,y-10,6,'k','d','f');
  limb(raw,x-8+3*strike,y-10,fist,up,4,'k','d','f');
  p.stamp(fist-3,up-1,'nnrrn/rrrnr');
  raw.stamp(fist-2,up+1,'swww..w/swwwww/ss.w..w/s..w');
}

family('vampire vamp_wing vamp_mist vamp_terror vamp_drinker vamp_count vamp_lord',
  craft?[32,34,34,36,33,34,37]:[23,25,25,27,24,26,27],'nrvd',['','zpfk','fbsc','dprk','Hovz','nrwp','Hryz'],
  craft?nightBite:(p,n,{t,w,step,heel,hit,wind,strike,back,raw,s,settle,flinch})=>{
    const fly=n>=1&&n<=3;
    const x=Q(step-3*wind+5*strike+2*flinch),y=Q((fly?sin(8*t)*1.3-1:-abs(step)*2)+hit-3*wind+2*strike+settle);
    for(const d of [1,-1]){
      const fx=d*3-3*d*step-3*w,fy=-3-max(0,heel*d)*2-(fly?2:0);
      raw.line(x+d-1,y-8,fx-1,fy,'d',2);
      raw.stamp(fx-1,fy,'kk/kk/kkkk');
    }
    // The cape opens into a bat wing in the flying line.
    if(fly){
      const wingY=y-17+6*sin(t*8)-6*wind+4*strike-5*hit;
      p.line(x-4,y-10,x-9,wingY,'n',4);
      p.stamp(x-18,wingY-5,'............p/.........pppp/......pppnnnpp/....ppnnnnnnppp/...pnnnnnddnnnpp/..pnnnnddnddnnnp/.pnnndddnnnnddnn/pnndd..dnndd.dnn/pnd....dndd..dnn/pd.....dd....dn/p......d.....d');
      if(n===2)raw.stamp(x-13,y-8+sin(t*4),'...cccc/.cic...ciii/ci..ccccccc/..iccc');
    }
    const billow=4*w+7*strike+3*hit+3*back;
    if(billow>1){
      p.line(x-4,y-12,x-8-billow,y-3-billow*.67,'n',5);
      p.stamp(x-12-billow,y-6-billow*.67,'....nnnnnnnn/..nnnnnddddd/.rrnnnddddddd/rrrnnnnnn/rr...rr');
    }
    p.stamp(x-11,y-16,'....rrr...rrrr/.....rnnnnnrr/.....nndddnn/.....dnnddnnn/.....ddnvnvnnr/....dddnvvvnnr/....dddnvvvnnr/...ddddnnvnnnr/...ddddnnvnnnr/..dddddnnvnnnnr/.dddddnnnknnnnr/.dddnnnnrknnnrrr/ddnnnrrrrkrrr..rr/dnnrrr......r/rrr');
    const hx=x-4+5*strike+3*flinch,hy=y-23+strike*(s.alt?1:4)-2*hit+2*settle;
    p.stamp(hx,hy,'...kkkkkk/.kkdddkkkk/kkddkkkkkkk/kkkvvkkvvkk/kkvvvvkvvvv/vkkvkkkvkkk/vvkvvrkvvrr/.vkvvvvsvvv/..kvvkkkknn/..kvvwykwv/...vvvvvv');
    raw.stamp(hx+4,hy+9+wind,'ww..w/w...w');
    if(n===1||n===3)raw.stamp(hx-2,hy,'d.........d/kkk......kk/.kkk....kkk/.dk......d');
    if(n===3)raw.stamp(hx-3,hy-4,'w............w/.w..........ww/.sw........ww/..ss......ws/...ssssssss');
    if(n===4)raw.stamp(hx+3,hy+8,'wrr..rw/.wrr.r/.r..rr/....r');
    if(n>=5){
      raw.stamp(hx-4,hy-2,'r...r......r..r/nr..rr....rr.rr/.nrrnn....nrrr/..nnn......nn');
      raw.stamp(x-3,y-12,'yy...yy/.yyrgg/..grg/..grg');
      if(n===6)raw.stamp(hx,hy-4,'g....g....g/gg..gyg..gg/.ggggggggg/.grryyyrrg/.ggggggggg');
    }
    const hand=Q(x+4+7*strike-6*wind+2*back-3*flinch),up=Q(y-11-step-7*wind+5*back-3*hit);
    p.line(x-4,y-11,hand,up,'k',3);p.line(x-5,y-11,hand,up,'d',2);
    p.stamp(hand,up-1,'..vvv/vvv/vvvvv/vv..v');
  });

// Choir carries a tiny pipe organ. One hand works the bellows and the
// other runs up the keys, opening the pipes in sequence on the high note.
function chorusWitch(p,{t,step,heel,wind,strike,back,hit,raw,settle,flinch,r}){
  const finish=painted&&window.FO.flags.redraw&&window.FO.flags.finish;
  const song=r(.29,.45)-r(.71,.93),beat=sin(9*t);
  const x=Q(2*step+3*song-3*wind+3*flinch),y=Q(-2*abs(step)+wind-2*song+hit+settle-sin(t*3));
  for(const side of [-1,1]){
    const u=Q(side*(4+5*step)-2*wind),v=-4-Q(4*max(0,side*heel));
    if(finish)limb(raw,x+side*3,y-7,u,v+1,6,'d','f','s');
    else limb(raw,x+side*3,y-9,u,v,4,'k','d','f');
    raw.stamp(u-2,v,'..dd/dfdd..d/ddddddd/kkkkkk');
  }
  p.stamp(x-10,y-18,'......vvvvvvvv/....vvppppppppv/...vpppvvppvvppd/..vpppvvpppvvppd/..ppvvpppppvvppd/..pvvppppppvpppd/..ddpppppppppddd/..gggggggggggggg/..ddppvvpppppvvd/.ddppvvppppppvvd/.dpppvvpppvvppppd/dpppvvppppvpppvvpd/ppvvvpppppvppppvppd/ppvvppppppvppppvppd/vvppppvvppvppppvppdd/gggggggggggggggggggg/..ddddddddddddddd');
  const hx=x+Q(2*strike+2*flinch),hy=y-29+Q(2*hit-2*wind+back);
  const bx=Q(x-13-3*song+2*step),by=Q(y-13+2*back);
  for(let i=0;i<3;i++){
    const b=bx-4*i,k=Q(by-16+i*4-3*wind+sin(7*t+i)*song);
    raw.line(b-1,k,b-1,by,'j',4);
    raw.line(b,k,b,by,'y',2);
    raw.stamp(b-2,k-4,'gyyygg/gggggj/.jkkj/.gggj/.yggj');
  }
  raw.stamp(bx-10,by-5,'.ggggggggggggg/gyggggyygggggyg/jjffffggfffffjj/jgffffggfffffgj/jgffffggfffffgj/jjffffggfffffjj/ggggggggggggggg/.jjjjjjjjjjjj');
  // Bellows open on the draw, close when the voice carries.
  const elbow=Q(bx-3+4*song-4*wind+2*beat),level=Q(by+4*hit+2*back);
  for(let i=0;i<4;i++){
    const u=Q(x-4+(elbow-x+4)*i/4);
    raw.box(u,level-4+i%2,3,9-i%2,i%2?'n':'r');
    raw.box(u,level-4+i%2,2,2,'g');
  }
  limb(p,x-6,y-18,elbow,level,5,'d','p','v');
  raw.stamp(elbow-3,level-2,'..qq/.qhqq/.hhxh/.mxx');
  raw.stamp(hx-8,hy+1,finish?
    '.....mmmmmmmm/....mxxxxhhhhx/...mxxhhhqqqqqh/..mxhhhhhqqqqqhh/.mmxhhhxxxhhhxxh/.mxxhhqqkkhhhkkh/mmxxhhqqwkkhqwkq/mxhhhhhhhhhhqqhhh/.gmxxhhhxhhhqhhh/.ygmxhhhhrnrrh/..gmmxhhhhhqh/...mmmxxxxhh/......mmm':
    '......mmmmmm/....mxxhhhhhxx/...mxhhhhqqqqqh/..mhhqqqqqqqqqhh/.mxhhqqqqqqqqqqh/.mxhhhqqkkkhhkkh/mxxhhhqqkkhhhkkh/mxhhhhhqqqhhqqhhh/.xxhhhhhhhqqhhhhh/.mxhhhhhhhrhh/.mmxhhhhhhhhh/..mmxxhhhxx/.....xxxx');
  p.stamp(hx-11,hy-7,'....vvv/....vppvv/.....vpppv/.....vppppvv/....vpvpppppv/...vpvpppppppvv/..vpvppppppppppv/..dpppppppppppppd/.dddddggggggggdddd/ppppppgyyygpppppppp/vvvpppgggggpppppppvvv/vppppppppppppppppppppv/vpdddddddddddddddddddd/pvvp/pvvp/pvpp/pvpp/ppp/ppp');
  raw.stamp(hx-11,hy+4,'..vv/.vpp/vvpp/vppp/vppp/pvp/ppp/pvp/pppv/.pppv/..pppv/....pp');
  raw.stamp(hx-6,hy-10,'....wy/...wy/..wy/.gy/gg..y/g.yyy/gygy/ggg');
  if(song>.25||hit>.4)raw.stamp(hx,hy+6,'hhh.hh/kkk.kk');
  if(song>.25)raw.stamp(hx+2,hy+10,'.kkk/knnnk/knrrk/.kkk');
  const u=x+12+Q(5*song-3*wind+flinch),v=y-10+Q(2*beat-song+2*hit);
  limb(p,x+4,y-16,u-4,v+2,5,'d','p','v');
  raw.stamp(u-7,v-4,'..ggggggggggg/.ggyyyyyyyyyyg/ggfdfdfdfdfdfdg/jwwswsswsswswwj/jwwswsswsswswwj/jgggggggggggggj/.jjjjjjjjjjjjj');
  const hand=u+Q(4*sin(11*t)-4*wind+2*strike);
  raw.stamp(hand-3,v-6,'..qqq/.qhhqq/qhhhhh/xxhhxh/x.h.h');
  if(song>.28){
    const lift=Q(6*song+3*back);
    raw.stamp(u-4,v-12-lift,'...gyyyyg/...g...yg/...g....g/...g...yg/.yyg..yyg/yyyg..gg/.gg');
  }
  return {x:u+5,y:v-5};
}

function conjurer(p,n,{step,heel,wind,strike,hit,t,raw,back,flinch,settle,alt,r}){
  if(n===5&&window.FO.flags.redraw)return chorusWitch(p,{t,step,heel,wind,strike,back,hit,raw,settle,flinch,r});
  const x=Q(step-3*wind+3*strike+2*flinch),y=Q(.83*sin(t*3)-2*abs(step)+wind+hit+settle);
  const piper=n>=4;
  for(const d of [-1,1]){
    const u=d*(4+3*step);
    p.stamp(u-2,y-5,'ddd/dpp/dpp..d/dddddd/ddddd');
  }
  p.stamp(x-9,y-20,'......pppppp/....pppvvpppp/...ppvvppppppd/..ppvvpppdpvpd/..ppvpppddpvpd/..pppppddpvppd/...dpdddppvpp/...dddpdpvpp/....ddddgggg/....ddppgjgg/....dppppvppd/...ddppppvpppd/...dppdppvpppd/..dppddppvppppd/.dppddpppvpppppd/dppddppppvpppdppd/pddpppppvvpppddp/dddppvvvvvvvvvpp/..vvvddddddddpp');
  const hx=x+Q(flinch*2+2*strike),hy=y-26+settle;
  raw.stamp(hx-5,hy,'....hhhhhh/..hhqqqqqqhh/.hhhqqqqqqqqh/.xhhhkkkhhkkh/xxhhhkkhhhkkh/.xhhhhhqqqqhhhh/.xhhhhhqhhhhhha/..xhhhnnhh...aa/..xxhhhhh/....xxhh');
  p.stamp(hx-9,hy,'....vvpp/..vvpvpp/..vpvpp/.vppvpp/.vpvppp/vvpvppp/vvppvpp/vppvppp/.vpvppp/.vvpppp/..vppp/..vpp/..vp');
  const hat=hx-12+step-3*strike+2*wind-2*flinch;
  p.stamp(hat,hy-8,'.....ddpppp/...ddppvvppp/..dp..ppvpppp/..d....ppppppd/......ppvpppppd/.....ppvpppppppd/.....dpddddggddd/....ddppddgyygddp/..ppppppppggggpppppp/ppppvvvvpppppppppppppp/ddddpppppppppppppddddd/.....ddddddddd');
  if(!piper){
    if(n){
      raw.stamp(hat+6,hy-10,'.l.....l/lkl...lkl/llllCllll/CDDllllCD/.CCDDCCC/..CCCCC');
      if(n===2)raw.stamp(hat+4,hy-13,'..l/..Cl...l/.Cl...Cl/ll....l/l');
      if(n===3)raw.stamp(hat+4,hy-12,'ww/ww.........w/.ww......www/..sswwwwwss/....sssss');
    }
    const hand=x+4+8*strike-3*wind+2*back-2*flinch,up=y-13-9*wind+strike*(alt?1:-2)+back*3-4*hit;
    const bx=x-8+6*wind-5*strike-2*step,by=y-4-3*strike-4*back;
    const tip=hand+7+3*strike+5*wind;
    limb(raw,bx,by,tip,up-6,3,'M','j');
    raw.stamp(bx-7,by-5,'......aa/....aa4j/..aaa4jgg/.aa4ajjgj/.ajaajjjM/aaja4jjM/aa4ajjM/aj4jjM/j..j');
    p.stamp(tip-3,up-10,'...l/..lll/.llttl/lltwttl/llttttl/.ttttt/..ttt');
    if(wind>.5)p.stamp(tip-3,up-13,'..t/.tlt/tlwl/..l');
    const gripX=bx+.59*(tip-bx),gripY=by+.59*(up-6-by);
    limb(p,x-5,y-16,x-6,y-11,6,'d','p','v');
    limb(p,x-6,y-11,gripX,gripY,5,'d','p','v');
    raw.stamp(gripX-1,gripY-2,'.hh/qqhh/xhhx');
    return {x:tip+1,y:up-5};
  }
  const bell=hx+16+5*strike-2*wind,up=hy+9-4*wind-3*strike+3*back+3*hit;
  const grip=hx+.62*(bell-hx),lift=(up+hy+8)*.5;
  limb(p,x+3,y-16,x+7,y-10,5,'d','p','v');
  limb(raw,x+7,y-10,grip,lift,3,'m','h');
  raw.line(hx+5,hy+8,bell,up,'j',3);
  raw.line(hx+5,hy+8,bell,up,'g',2);
  raw.stamp(bell-3,up-3,'....yy/...yggj/..gggkj/yggggkj/yggggkj/.jgggkj/..jjgg/...jy');
  raw.stamp(grip-2,lift-1,'MhhM/MxxM/.MM');
  p.stamp(hat+2,hy-8,'v...v/.v.vv/..vv/..vv');
  if(n>=5)raw.stamp(x-11,y-17,'g..g/g..g/g..g/ggggg/ggggg/.gjg');
  if(n===6){
    raw.stamp(hat+1,hy-12,'..w/wwww/.wwy/.yy/...g/...g');
    const wrist=x-9-4*strike,lift=y-18-7*wind-3*strike;
    limb(p,x-5,y-14,wrist,lift,5,'d','p','v');
    raw.line(wrist,lift,wrist-6+3*wind,lift-17-3*strike,'w');
    raw.stamp(wrist-2,lift-2,'.qqh/qhhx/xhh');
  }
  return {x:bell+2,y:up};
}

family('witch witch_frog witch_plague witch_crone witch_piper witch_choir witch_maestro',
  craft?[34,36,38,38,34,35,38]:[23,24,25,26,23,25,26],'pvdlt',['','CBelf','CDEtl','fsvco','nrygy','bpvcy','nrozg'],
  craft?conjurer:(p,n,{step,wind,strike,hit,t,raw,back,flinch,settle,alt})=>{
    const x=Q(step-3*wind+3*strike+2*flinch),y=Q(.83*sin(t*3)-2*abs(step)+wind+hit+settle);
    p.stamp(x-7,y-15,'....pppppp/...pppvvppp/..pppvpvppd/..ppdpvppdd/...ddpvppd/..dddpvpd/..dddpvpp/.ddpppvppp/.ddpppvppp/dpppppvpppp/dppddpvppppp/ppddppvppppppd/dddpppvppppddd/ddppppvvvvvpd/p...dd...dd');
    p.stamp(x-6,y-18,'ddpppppppp/dpphhhhhha/dpphhkkhhk/pppaahhhhhh/vvphhhhhaaaaa/vvpphkhh/.vvpaaaa/..vvphh/..vp');
    // Hat brim trails behind her crooked nose.
    const hat=x-8+step-3*strike+2*wind-3*flinch;
    p.stamp(hat,y-23,'..ddppp/.d..pppp/....ppppd/....pppppd/...pvvppppd/...dddggddd/ppppppggpppppppp/ddddddddddddddd');
    if(n>0&&n<4){
      raw.stamp(hat+3,y-24,'.l...l/lkl.lkl/lllllll/CCCCCCC/..CCC');
      if(n===2)raw.stamp(x-8,y-13,'ll/Cll..l/.l...Cl/...l/..ll');
      if(n===3) {
        raw.stamp(hat-2,y-26,'ww/ww.........w/.ww......www/..sswwwwwss/....sssss');
        raw.stamp(x-6,y-13,'wsw/.wsw/.sww/..www/..ssww/....ss');
      }
    }
    const hand=x+5+strike*(n>=4?6:8)-3*wind+back*2-2*flinch,up=y-10-wind*9+strike*(alt?1:-2)+back*3-4*hit;
    p.line(x-3,y-10,hand,up,'p',3);
    if(n<4){
      const bx=x-3+6*wind-5*strike-2*step,by=y-1-3*strike-4*back;
      const tip=hand+1+3*strike+5*wind;
      raw.line(bx,by,tip,up-5,'j',2);
      raw.stamp(bx-3,by-6,'....aa/...aja/..ajjj/.ajjaj/aajaj/ajaj/aa');
      p.stamp(tip-2,up-7,'..l/.lll/llltl/.ttt');
      if(wind>.5)p.stamp(tip-3,up-10,'..t/.tlt/tlwl/..l');
      return {x:tip+1,y:up-5};
    }else{
      raw.line(x+3,y-12,hand+4,up,'g',2);
      if(wind+strike>.4)raw.stamp(hand+3,up-2,'..g/.gg/gjg/.gg/..g');
      raw.stamp(hand,up-1,'yggkg/.ghgg');
      p.stamp(hat+2,y-23,'v...v/.v.vv/..vv/..vv');
      if(n>=5)raw.stamp(x-9,y-16,'g..g/g..g/g..g/ggggg/ggggg/.gjg');
      if(n===6){
        raw.stamp(hat+1,y-26,'..w/wwww/.wwy/.yy/...g/...g');
        raw.line(hand-3,up,hand+3,up-8,'w');
      }
    }
    return {x:hand+2,y:up-3};
  });


// The Medusa's hair can look in different directions. A moving fan of
// serpents frames the gaze, with a much longer grounded coil for the Lamia.
family('medusa medusa_gazer medusa_gorgon medusa_queen medusa_viper medusa_nest medusa_lamia',
  craft?[31,33,34,37,35,37,40]:[24,26,27,29,26,29,31],'lCetzg',['','yftdbw','wdfzfg','gsdfzy','DBeCno','gtetny','ElBCmg'],
  (p,n,{t,w,step,wind,strike,hit,raw,settle,flinch,back,s})=>{
    const x=Q(1.4*step+strike*3-2*wind+2*flinch),y=Q(.8*sin(t*3)-abs(step)+hit+settle)-(n===6?4:0);
    const fan=s.casting?strike:max(wind,back*.4);
    if(n===6){
      for(let i=0;i<6;i++){
        const x0=-16+i*4+step*i*.53,y0=-4+sin(t*4-i)*1.6-w*1.5*sin(s.stride-i*.74)-3*hit;
        oval(p,x0,y0,i*.55+1,i*.45+1,'e');oval(p,x0,y0-1,i*.54+1,i*.44+1,'C');
      }
      oval(p,2,-5,11,5,'e');oval(p,2,-6,10,4,'C');p.stamp(-6,-8,'...ll..ll/..CCeCCeeCCee/..ggeCCgeCCegg/..gggllggllggg');
    }
    p.stamp(x-6,y-16,'....CCC/...CCCCC/..CCCCCCC/..CCCCCCC/..eeeeeee/...gezge/..zggggzz/..zzggzzz/..zzggzzz/.zezzgzzee/.zezzgzzee/zeeezgzzeee/zeeezgzzzee/zeeezgzzzeee/zzzzggggzzzz/gge....egggg');
    if(craft){
      p.stamp(x-8,y-20,'......CCCCC/....CCCllCCC/...CClllllCCC/..CCggllllgCCC/.CCCggggggggCC/.eCCeCgggCeCCC/..eeCCegeCCee/..eegggegggee/...eegggggee/...ezezgezez/...zezgggez/..zezzgggezze/..zezzgggezze/.zezzgggggezze/.eezzgggggezee/eezzgegggggezz/eezgezzgzzegzz');
      p.stamp(x-7+step*2,y-5,'ze..zzggzz..ez/ez.zzggggzz.ze/ezggggggggggze/eggg...gg..gge');
    }
    const count=[5,5,6,7,6,8,9][n];
    for(let j=0;j<count;j++){
      const angle=(j/(count-1)-.5)*(3+fan*.94-hit*.53),dx=sin(angle);
      const reach=(craft?11:8)+n*.56+fan*(j%2?5:3)+2*hit-2*settle,whip=s.casting?0:strike*(j%2?8:4);
      const u=Q(x+dx*reach+sin(t*5+j)+whip+3*flinch),v=Q(y-(craft?19:15)-cos(angle)*reach+1.2*sin(t*4+j*2)-2*hit+whip*.48);
      if(craft||fan+whip>.1){
        const bend=x+dx*reach*.72+3*sin(j+t*5)*fan;
        const mid=(v+y-16)*.5-3*abs(dx)*fan-2*whip*.4;
        p.line(x-1,y-16,bend-1,mid,'e',4);p.line(bend-1,mid,u-1,v,'e',3);
        p.line(x-1,y-15,bend-1,mid,'C',3);p.line(bend-1,mid,u-1,v,'C',2);
      }else{
        p.line(x-1,y-16,u-1,v,'e',3);p.line(x-1,y-15,u-1,v,'C',2);
      }
      if(craft){
        if(dx<-.2)p.stamp(u-4,v-3,'..lll/.lCCll/llkklC/ClglCC/..eCC');
        else p.stamp(u-1,v-3,'.lll/llCCl/Clkkll/CCllgC/.CCe');
      }else if(dx<-.2)p.stamp(u-3,v-1,'.lll/lkll/.CCC');
      else p.stamp(u-1,v-1,'lll./llkl/CCl');
      if(n>=4)raw.box(u+(dx<-.2?-3:2),v+1,1,2,'r');
    }
    if(craft)p.stamp(x-6,y-26,'.....Clllll/...CClllllll/..CCllllyylll/.CCllllyyyyyy/.CClllyyyyyyyy/CCCllyykkkyykk/CCClyyykgyyykg/.CCllyyyyyyyyy/.CCllyyyyyyyy/.eCClyyyymmy/..eCClyyyyyy/...eCClllyy/....eCCll');
    else p.stamp(x-4,y-21,'...Clll/..Cllllll/.Cllyylll/CCllyyyyyy/CClykkyykk/CCkyygyyyg/CCkyyyyyyy/.Ckyyymyy/..ekyyy');
    p.stamp(x-4,y-13,'g........g/.gg.ggg.gg/..ggggggg/....g');
    if(n>0&&n<=3){
      raw.stamp(x-(craft?1:2),y-(craft?21:18),'kkgkkgkk/kgygkkgy/..g...g');
      if(n>=2)raw.stamp(x-6,y-(craft?29:24),'g.........g/gg..ggg..gg/gggggyggggg/..gggcgggg/....ggg');
      if(n===3)raw.stamp(x-7,y-(craft?34:29),'g.....g.....g/.g...gyg...g/.gggggyggggg/..ggggggggg/...ggggggg/...jgcccgj');
    }
    if(s.casting&&strike>.2)raw.stamp(x,y-(craft?21:17),'yy..yy/ww..ww/.g..g');
    const hand=x+(craft?10:7)+6*strike+2*step-2*flinch,wrist=y-10-6*wind-4*fan+back*3;
    if(craft){
      const elbow=x-9-2*fan;
      limb(p,x-4,y-14,elbow,y-10,4,'e','C','l');
      limb(p,elbow,y-10,x-12-3*fan,y-13-2*fan,3,'e','C');
      p.stamp(x-15-3*fan,y-15-2*fan,'l.l/l.ll/.CCll/.CCC');
      limb(p,x+4,y-14,x+7+2*strike,y-9,4,'e','C','l');
      limb(p,x+7+2*strike,y-9,hand,wrist,4,'e','C','l');
      p.stamp(hand-2,wrist-1,'gggg/jgjg');
    }else{
      p.line(x-3,y-12,x-6,y-7,'C',2);
      p.line(x+3,y-12,hand,wrist,'C',2);
    }
    p.stamp(hand-1,wrist-2,'l.l/lll/.C');
    if(n===5) {
      p.stamp(x-9,y-10,'.lll/llkl/CCCl/.eCCCCe/..CCeCC/..CeCC');
      p.stamp(x+3,y-6,'..lll/.llkl/CCCl/CCee');
    }
  });

// The ogre is almost twice as tall as a troll. One huge hanging belly,
// two independent planted feet and a sweep that starts above the shoulders.
family('ogre ogre_glutton ogre_bully ogre_stomper ogre_hurler ogre_juggler ogre_boulder',
  [51,53,53,56,51,54,56],'muohdn',['','nmIafI','GHIJdz','nHJodI','mfjsdr','nIJosb','HImhdk'],
  (p,n,{t,step,heel,w,hit,wind,strike,back,s,raw,settle,flinch,alt,r})=>{
    const x=Q(2*step+5*strike-6*wind+4*flinch+back),y=Q(-2.2*abs(step)+1.1*sin(t*2.7)+4*strike-2*wind-2*hit+3*settle);
    const hurl=n>3,sweep=hurl?0:strike;
    // First lift the elbow clear of the belly, then swing the mass past
    // the wrist. Keep the arm low as it trails the heavy head home.
    const cross=(r(.27,.37)-r(.37,.45))*(alt?.58:1);
    const drag=r(.49,.68)-r(.68,.92);
    for(let d of [1,-1]){
      const a=d*11+8*d*step+4*d*sweep+2*d*settle,b=-5-6*max(d*heel,0)-(d===1?(n===3?12:5)*wind:4*sweep);
      p.line(x*.6+d*7-4,y*.5-17,a-5,b-3,'m',9);
      p.line(x*.6+d*7-3,y*.5-15,a-4,b-4,d>0?'u':'o',6);
      p.stamp(a-5,b-1,'..mmmmmmm/.muoooooum/muohhooooou/muooouoooouum/muooumooumuum/mmummmmmmmm');
      if(n===3)raw.stamp(a-6,b-2,'ffffffffffff/.sssgsssgsss/fffggfffggff/sssssssssssss/fsfffsfffsfff/ddddddddddddd');
    }
    const far=x+20-step*5-6*sweep+3*settle,farY=y-20-step-10*wind+4*sweep-8*hit;
    p.line(x+5,y-33,far-4,farY-3,'m',9);
    oval(p,far,farY,6,7,'u');p.stamp(far-5,farY,'ooooomoom/oooumuoum/uuumumumm/.mmm.mm');
    // Skin lit from the left. The belt sits under the belly.
    oval(p,x,y-27,17,16,'m');oval(p,x-1,y-29,16,14,'u');
    oval(p,x+2,y-22,n===1?19:16,13,'u');
    oval(p,x+3,y-23,n===1?17:14,11,'o');
    p.stamp(x-8,y-30,'....hhhh/..hhh/.hh/hh/h/.............u/............um/.............m');
    if(n===1)p.stamp(x-6,y-34,'www..........www/.www........www/..wwwwwwwwwwww/..wwwwwwwwwwww/...wwwwwwwwww/....wwwmmwwww/....wwmmmwwww/....wwwwwwwww/.....wwwwwww/......wwwww');
    const belt=Q(y*.6);
    p.stamp(x*.5-16,belt-15,'nnnnnnnnnnnnnnnnnnnnnnnnnnnnnn/nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn/dddddddddddddddddddddddddddddddd/dddddddddddddddddddddddddddddddd/dd..dddddddddddddddddddddd..ddd/....ddd.....dddddddddd..dd...d/.....d......ddddddddd....d/.............ddddd');
    raw.stamp(x*.5+2,belt-16,'gggggggg/gygggggg/ggkkkkgg/ggkkgggg/ggkkkkgg/jggggggj');
    // Broad flat nose and underbite. A stomp briefly raises the chin.
    const hx=x+strike*3+4*flinch,hy=y-50+step+strike*2-back*2-3*hit+2*settle;
    p.stamp(hx-9,hy,'......kkkkkkkkkk/....kddddddddddkk/..kkddkkkkkkdddddkk/.kkdkkkuooooooukkdk/kkdkkuooooooohhoouk/kkdkuoohhooooooooouk/kkdmuooooooouuuuoouu/kkkmuuuuuuuuummmmmmu/oommuummmmmmmmmmmmmu/.oomuomkkkkkuummkkkku/..mmuomkwggkuoomkgwk/..kmuuumkkmmooouummu/..kmuoooooouuhhoouuuu/...muoooouummummmuumm/...muooouuuummmmmuuu/...mmuuuuuuummmmmmmm/...mmmuummmmmmmmmmm');
    p.stamp(hx-5,hy+14+3*strike+wind,'..w..............w/..ww............ww/mmwwkknnnnknnnkwww/muwwkkkkkkkkkkkwwu/muuwwuuuuuuuuuwwuu/.muuwwooooooowwouu/.muuooohhhhhooouu/..mmuuooooooooum/...mmmmuuuuuumm/......mmmmmm');
    if(n>=2&&n<=3){
      raw.stamp(hx-10,hy-3,'.....ssssssssssss/...sssffffffffffffs/.ssffffffffffffffff/ffddddddddddddddddd/fffggggggggggggggggg/.ddgsgddgsgdddgsgdd');
      if(n===3)for(let d of [-1,1])raw.stamp(hx+d*8-3,hy-7,'...w/...w/..yww/..wyw/.wyyya/.yyyja/yyajjj');
    }
    if(n===5)raw.stamp(hx-9,hy-4,'g...........g/...g....g.....gg/r..gr..gr....rr/rrrbbbrrrrrrrrr/.rrbbyybbbbbbbr/.gggggggggggggg');
    const ax=x-14+6*strike-3*hit,ay=y-32-6*wind+4*drag;
    const wristX=Q(x-16-6*wind+33*strike-5*step+4*sweep+9*drag-5*flinch);
    const wristY=Q(y-14-24*wind-8*strike-24*cross+3*heel+(s.aimY||0)*sweep*.65-9*hit+5*drag-(alt?5:0)*strike);
    if(painted){
      // Lead with the elbow. Straighten at the reach, then let the heavy
      // forearm swing below the shoulder while the hand comes back.
      const elbow=Q(.57*ax+.43*wristX-5*(1-strike)-3*wind+4*drag);
      const bend=Q(.51*ay+.49*wristY+5-4*cross+2*drag+2*wind);
      limb(p,ax,ay,elbow,bend,12,'m','u','o');
      oval(p,elbow,bend,6,6,'m');oval(p,elbow-1,bend-1,5,5,'u');
      limb(p,elbow,bend,wristX,wristY,11,'m','u','o');
      p.stamp(elbow-4,bend-4,'..ooo/.ooo/oo/o');
    }else{
      p.line(ax-5,ay-4,wristX-5,wristY-4,'m',11);
      p.line(ax-5,ay-4,wristX-5,wristY-5,'u',9);
      p.line(ax-5,ay-5,wristX-5,wristY-5,'o',6);
    }
    oval(p,ax,ay,9,8,'u');oval(p,ax-2,ay-1,7,6,'o');
    if(n===2||n===3||n===6)raw.stamp(ax-10,ay-8,'....sssssssssss/..sssffffffffffss/.ssffffffffffffffs/ssdddddddddddddddds/ffddddddddddddddfff/fddggdddddggdddddgg/dddggdddddggdddddgg/..fffffffffffffff');
    if(!hurl){
      const tx=Q(wristX-(craft&&n?14:8)-8*wind+24*strike+17*cross+16*drag-5*settle);
      const ty=min(-9,Q(wristY-20+wind*5+(alt?12:21)*strike+15*drag+3*hit));
      raw.line(wristX,wristY,tx,ty,'m',6);raw.line(wristX,wristY,tx,ty,'j',4);
      oval(raw,tx+1,ty,6,8,n===3?'f':'m');oval(raw,tx,ty-2,5,7,n===3?'s':'j');
      raw.stamp(tx-4,ty-2,'ddddddddddd/dfdddddddfd/fssffssffss');
      if(craft&&n)raw.stamp(tx-4,ty-7,n===3?'..ww.s/.wsss/.ssf/..f':'..aa.a/.a4a/.4j/..j');
      if(n===1)raw.stamp(tx-6,ty-9,'..wwwwww/.wayyaaww/wwyyyaaww/wyyyyyaaw/wyyaaaaaw/.waaaaaw');
    }else if(n===6&&(s.swing<.45||s.swing>.9)){
      raw.stamp(wristX-9,wristY-14,'.....sssssss/...sswwwwwwss/.sswwwwwwwwsss/sswwwwwwssssssf/sswsssssssssfff/fssssssssssffff/fffffffffffffff/.fffffffdddddd/..fdddddddddd');
    }
    if(craft&&n===4)raw.stamp(ax-9,ay-6,'...ggggygg/.gggjyyjgggg/gyjggggggjjjg/ggj.......ggg/.jj.......jj');
    if(craft&&n===6)raw.stamp(ax-8,ay-11,'..s....w....s/..ss..ww...ss/.sws..wws.sws/.sssfssssfffs/..fffddddfff');
    if(craft&&n===5)for(let i=0;i<3;i++){
      const bx=x-22+7*cos(4*t+2*i)+12*strike,by=y-33+8*sin(4*t+2*i)-13*wind-4*hit+4*settle;
      oval(raw,bx,by,4,4,'jbn'[i]);oval(raw,bx-1,by-1,3,3,'gir'[i]);raw.box(bx-2,by-2,2,1,'w');
    }else if(n===5)for(let i=0;i<3;i++)oval(raw,x-22+7*cos(4*t+2*i)+12*strike,y-33+8*sin(4*t+2*i)-13*wind-4*hit+4*settle,3,3,'gbr'[i]);
    oval(p,wristX,wristY,7,6,'u');oval(p,wristX-1,wristY-1,6,5,'o');
    p.stamp(wristX-6,wristY,'oooououuuuu/oooououmuouu/uoomuoumuoum/uuumuuumuuum/.mmm.mm.mm');
    if(n===4)raw.stamp(wristX-8,wristY-8,'....gggggggg/..ggygggggggg/gggjjjjjjjjjgg/ggjjjjjjjjjjjg');
    return {x:wristX,y:wristY};
  });

// Suspended stone blocks. Offsets between the joints open and close with the stride.
family('golem golem_quake golem_magnet golem_lodestone golem_kiln golem_lava golem_volcano',
  craft?[35,37,36,42,40,39,43]:[32,33,34,36,34,35,39],'mujac',['','dfsac','dfswc','dbisc','nuryg','kHroy','kHroy'],
  (p,n,{step,heel,t,wind,strike,back,hit,raw,alt,settle,flinch})=>{
    const x=Q(-3*wind+4*strike+3*flinch+step),y=Q(-abs(step)*1.7+hit+2*strike+.6*sin(t*3)+2*settle);
    const quake=n===1||n>=4&&alt,magnet=n===2||n===3;
    const block=(x,y,w,h)=>{
      if(craft){
        // Chamfered corners, a lit top plane and a chipped outer edge.
        p.box(x+1,y,w-2,h,'m');p.box(x,y+1,w,h-2,'m');
        p.box(x+1,y+1,w-2,h-3,'u');p.box(x+1,y+1,w-4,h-4,'j');
        p.box(x+2,y,w-4,1,'a');p.box(x+1,y+1,1,h-4,'a');
        if(w>=9){
          p.box(x+2,y+1,w-6,1,'a');
          p.stamp(x+w-5,y+h-6,'...u/..um/.uu/..um');
          p.stamp(x+2,y+h-4,'u...u/.ummm');
        }
        return;
      }
      p.box(x,y+1,w,h-2,'m');p.box(x+1,y,w-2,h,'u');p.box(x+1,y+1,w-3,h-3,'j');
      p.box(x+1,y,w-3,1,'a');p.box(x,y+2,1,h-4,'a');
      p.box(x+1,y+h-2,w-2,2,'m');
    };
    for(let d of [-1,1]){
      const u=d*(6+4*step+2*strike)+(craft?2*strike:0),v=Q(max(0,d*heel)*5+(d>0?3*wind:0));
      if(craft)limb(p,x+d*4,y-13,u,-7-v,6,'m','u','j');
      block(u-3,-11-v,6,6);block(u-4,-5-v,9,5);
    }
    const pair=quake?wind:0,far=x+11+4*step+4*strike-4*flinch;
    if(craft){
      const elbow=x+13-10*strike-2*wind,up=y-17-12*pair-5*hit;
      const fist=x+17-27*strike-2*step,down=up+7-7*pair+back*3;
      limb(p,x+7,y-21,elbow,up,6,'m','u','j');
      limb(p,elbow,up,fist,down,6,'m','u','j');
      block(x+6,y-25-7*pair,10,10);block(fist-4,down-3,9,9);
      if(n===2)raw.stamp(fist-5,down,'rrr....bbb/rrr....bbb/rrr....bbb/rrr....bbb/rrr....bbb/fff....fff/www....www');
      p.stamp(fist-3,down,'m..m..m/m..m..m/m..m..m');
      if(n===4||n===6)for(let d of [-1,1]){
        const stack=x+d*10-3,rim=y-36+(d>0?2:0);
        block(stack,rim,6,13);
        raw.stamp(stack-1,rim-1,'sswwsssf/ffdddfff/..dddf');
        if(n===6)spark(raw,stack+3,rim-1,t+d,1);
      }
    }else{
      block(x+7+hit*3,y-24-7*pair,9,9);block(far,y-15-step-19*pair-7*hit+back*3,8,10);
    }
    block(x-6,y-17,12,8);
    block(x-8,y-25,17,11);
    p.stamp(x-5,y-23,'...mmm/...mcm/..mcccm/.mccmccm/mccmmmccm/.mccmccm/..mcccm/...mcm/...mmm');
    const head=x+3*flinch,top=y-32+back-5*hit+2*settle-wind*2;
    if(craft){
      limb(p,x,y-23,head,top+4,6,'m','u');
      block(head-6,top-2,14,11);
      p.stamp(head-5,top,'aaajjjjjjjju/ajjjjujjjjju/jjuuuuuuuuum/umkkkmmmkkkm');
    }else block(head-4,top,10,9);
    p.stamp(head-2,top+3,'mmmmmmmm/mccmmmcc/mmmccmmm/...cm');
    if(wind>.3||hit>.4)p.stamp(x-2,y-21,'..c/.cwc/cwwwc/.cwc/..c');
    if(!craft&&(n===4||n===6))for(let d of [-1,1]){
      const b=x+d*7-2;
      block(b,y-32,5,11);
      raw.stamp(b-1,y-33,'sssssss/ffdddff');
      if(n===6)spark(raw,b+2,y-33,t+d,1);
    }
    // The fist leads, the middle block catches up, then all three
    // stack again. The magnetic line casts its arm further out.
    const a=x-13+strike*8-4*hit,b=y-24-9*wind+4*settle;
    const fx=Q(x-14+(magnet?38:quake?27:33)*strike-6*wind+7*back-3*step-4*flinch);
    const fy=Q(y-12-(quake?26:14)*wind+(quake?0:alt?-5:-10)*strike+heel-5*hit);
    if(craft){
      const elbow=(a+fx)/2-4*wind-4,up=(b+fy)/2+6-4*wind;
      limb(p,a,b+2,elbow,up,7,'m','u','j');
      limb(p,elbow,up,fx,fy+2,7,'m','u','j');
      block(elbow-4,up-4,8,8);
      block(a-5,b-3,12,12);
      if(n===5||n===6)p.stamp(a-6,b-9,'....j/...jj...u/...uju.jju/.uajju.juu/.jjjjuuuujuu/jujuujjjjuu/juugguuuuuj/juujojujuu');
      if(magnet){
        raw.stamp(fx-8,fy-5,'..WWW......WWW/.ssWW......sWW/.rrrI......bbf/.rrrI......bbf/.rVIH......bif/.rVIH......bif/.rVIH......bif/.rrIH......bbf/.rrrHH....bbbf/..rrrHHHHibbf/..Irrrrrbbbf/...HHHHHHff');
      }else{
        block(fx-6,fy-2,13,11);
        p.stamp(fx-5,fy+1,'ajjmjjjmjjj/ujjmjjjmjjj/.uumuumuum/..m..m..m');
      }
      if(!n)p.stamp(a-4,b-2,'aaaj/.jjja/.jaaj/..jj/..ju');
    }else{
      block(a-4,b-2,10,10);
      block((a+fx)/2-3-3*wind,(b+fy)/2-3*hit-3*wind,7,7);
      block(fx-5,fy-1,11,10);
    }
    if(n===1){
      raw.stamp(a-4,b-6,'..s..ss/.sss.sss/sssssssss/.fssssf');
      raw.stamp(fx-5,fy,'..k..k..k/..k..k..k/..kk.k.kk/..kkkkkkk/....kkk/.....k');
    }
    if(n===2||n===3){
      if(!craft)raw.stamp(fx-6,fy-2,'www.....wwww/fff.....ffff/rrr.....bbbb/rrr.....bbbb/rrr.....bbbb/rrr.....bbbb/rrr.....bbbb/rrr.....bbbb/.rrr...bbbb/.rrrrrbbbbb/..rrrrbbbb');
      if(craft&&n===3){
        raw.stamp(head-10,top-10,'www..............www/www..............www/fff..............fff/rrr..............bbb/rrr..............bbb/rrr..............bbb/rrr..............bbb/.rrr............bbb/.rrr............bbb/..rrrrrrr..bbbbbbb/...rrrrrrrbbbbbbb/....rrrrrrbbbbbb');
      }else if(n===3)raw.stamp(x-7,y-36,'ss........ss/rr........bb/rr........bb/rr........bb/.rr......bb/.rrrrbbbbbb/..rrrbbbb');
    }
    if(n===4)raw.stamp(x-5,y-22,'...ggg/..ggoog/.goooorg/goorrrrog/ggggggggg/ddgddgddg/ddgddgddg');
    if(n>=5){
      raw.stamp(a-4,b-3,'..y/.go..oo/.ogogo/.gggo/..o');
      raw.stamp(fx-4,fy-1,'.y...gg/ggo.ggo/g.ogo/...oo/...gg/....o');
      if(n===6)spark(raw,x,y-33,t,1);
    }
  });



// Fan each feather away from the shoulder along a flexible spar. Valkyries
// hold a high, narrow wing. Harpies spread theirs on the downstroke.
function feathers(p,x,y,angle,scale,rows=5){
  const a=cos(angle)*scale,b=sin(angle)*scale;
  for(let i=rows-1;i>=0;i--){
    const u=x-(14-i*2)*a-i*1.4,v=y+(14-i*2)*b+i*2.3;
    const tx=x-3-i*.4,ty=y+i*.76;
    p.line(tx-1,ty,u,v,'d',3);
    p.line(tx-1,ty,u-1,v-1,i<2?'w':'s',2);
  }
  p.line(x,y,x-6,y-3,'s',4);
  p.stamp(x-6,y-3,'..www/.wwssw/wwssss/.dssd');
}
// The wrist leads the wing stroke. The primary feathers sweep behind
// it and fan apart to brake as the feet curl forward on a catch.
function raptor(p,n,{t,w,step,wind,strike,hit,back,raw,flinch,settle,alt,r}){
  const flap=sin(11*t-step*.2),dive=4*strike-4*wind-2*back;
  const x=Q(3*strike+3*flinch-3*wind),y=Q(-2*flap+dive+hit+2*settle);
  const eagle=n===2||n===3,griffin=n===3,storm=n>=4;
  const far=x+3-4*strike+2*flinch,tip=y-27+4*flap-6*wind+3*settle;
  limb(p,x+2,y-18,far,tip,5,'d','s');
  p.stamp(far-1,tip-4,'..s/.ws/.ws/wws/ssd/ss/d');
  p.stamp(x-15,y-16+step,'........ddddd/....sswwssss/.sswwwssddd/wwwwsddd/.wssd/..dd');
  if(griffin){
    oval(p,x-7,y-14,9,7,'j');oval(p,x-6,y-16,8,5,'g');
    p.line(x-13,y-14,x-20,y-18+flap*3,'j',2);
    p.stamp(x-22,y-20+flap*3,'.am/ammj/jj/.j');
    talon(raw,x-12,y-9);
  }
  for(const j of [-1,1]){
    const lead=j===(alt?-1:1);
    const k=lead?strike:r(.34,.54)-r(.58,.9);
    const fx=x+j*4+(lead?(alt?23:14):6)*k-3*w-3*wind-3*flinch+3*back;
    const fy=y-6-4*wind+j*step-3*hit-2*back-(lead?(alt?4:8):1)*k;
    const knee=x+j*3+2+(lead&&alt?10:3)*k,up=y-9-6*wind+(lead?0:1)*k;
    limb(p,x+j*2,y-13,knee,up,4,'d','s','w');
    limb(raw,knee,up,fx,fy,3,'j','g');
    if(lead&&k>.55)raw.stamp(fx-2,fy-4,'.....www/....yg..w/..ggg/gggj/..gggg/.....yw/......ww/......w');
    else raw.stamp(fx-2,fy-1,n===1||griffin?'ggggggg/jyyjg.y/wy.w..w/w..w..w/..w..w':'ggggg/jygyg/w.w.w/w..w');
  }
  p.stamp(x-7,y-22,'....mmmaaaaa/...maaaaaggaa/..maayaaagaaa/.mmayaaaaggggg/mmmwwwaaaaoog/mmwwwsswwwooo/.mswwwssssww/.mdsswwsssss/..ddsssssdd/...dddssd/...ssddd');
  const hx=x+2*strike+3*flinch,hy=y-29+back+settle+2*strike;
  if(eagle)raw.stamp(hx-2,hy-2,'......wwww/...wwwwwwww/.wwwwwLLwwwww/..swwwLLwwwww/.wwwwwwwwwwww/wwsswwwkkkwwk/.wsswwwwkkgkk/.sswwwwwwkgsggg/..sswwwwwgyyygg/.sswwwwwwg...gj/..swwwwsw....j/..wws..s');
  else{
    p.stamp(hx-2,hy,'.....mmmaaa/...mmmaaaaaa/..mmmaayyyyaa/.mmmmaaayyyyaa/mmmaaaaakkkkaa/mmaaaayyykkyaa/..mmaayyykkkka/.mmmmaayyyygggg/..mmmmaaygggggj/..mmmmaaamy..g/...mmmaamm');
    if(hit>.5)p.stamp(hx+6,hy+5,'aaa/kkk');
  }
  if(storm)raw.stamp(hx-2,hy-5,n===4?'w.....w/ww...ww/.ww.wwc/.wccwwc/..ccccc':'...y......y/..gyg....yg/..ygy..yg/.gyyygygg/.ygggggg/.gggwggg');
  const trailing=painted?sin(11*t-step*.2-.57):flap;
  const pitch=trailing*.7*(1-strike)-.22-.82*strike+.62*back-.45*hit+.37*settle;
  const len=(n===6?1.2:n===5?1.1:eagle ? .95 : .8)+.27*back+.14*wind+.16*w;
  const wrist=x-9-3*wind,level=y-22+4*flap-4*wind;
  for(let j=storm?5:4;j>=0;j--){
    const a=pitch+j*((n===6 ? .16 : n===5 ? .14 : .11)+(painted?.08*back+.04*(flap-trailing):0)),span=(18-1.6*j)*len;
    const u=wrist-cos(a)*span-j*.7,v=level+sin(a)*span+2.6*j;
    limb(p,wrist+.6*j,level+1.5*j,u,v,4,'d',j>3?'d':'s',j%2?'s':'w');
    p.line(u,v,u+3,v+1,'d',2);
    if(n===6&&j%2===0)raw.stamp(u-4,v-1,'...c/.ww/.cc/b');
  }
  limb(p,x-1,y-17,wrist,level,7,'d','s','w');
  p.stamp(wrist-4,level-2,'..www/wwwwssww/.wswwssss/.sswsswwss/..ssssdsss/..dddsddds/....ddddd');
  if(n===1)raw.stamp(x-9,y-17,'g..g/gggg/.gy');
  if(n===5){
    raw.stamp(hx-6,hy-6,'c....c/.c....c/.cc...cc/..ww..cw/.cwwwwwcc/..ccccccc');
    raw.stamp(x-21,y-15+step,'cwwwwwwwww/..cwwcc/....cc');
  }
  if(n===5||n===6)raw.stamp(x-10,y-20,'...g/..gyy/gyy/.yg/.y');
}

family('harpy harpy_snatcher harpy_roc harpy_griffin harpy_gale harpy_storm harpy_tempest',
  craft?[32,33,36,37,34,36,38]:[22,23,25,26,25,25,27],'dswmag',['','Gmhyog','ujymaw','jgyjgg','ebcbsw','dfscyg','pvwbwc'],
  craft?raptor:(p,n,{t,w,step,wind,strike,hit,back,raw,flinch,settle,alt})=>{
    const flap=sin(11*t-step*.2),dive=3*strike-4*wind-2*back;
    const x=Q(4*strike+flinch*2-3*wind),y=Q(-1.8*flap+dive+hit+2*settle);
    const far=x+7-4*strike+2*flinch,tip=y-18+4*flap-6*wind+4*settle;
    p.line(x+1,y-13,far,tip,'d',3);
    p.stamp(far-1,tip-1,'.ss/.ss/wsw/sw/s');
    p.stamp(x-10,y-10+step,'.....ddddd/..sswssss/.swswddd/wws.dd/s..dd');
    for(let i of [1,-1]){
      const rake=i===(alt?-1:1);
      const fx=x+3*i+(rake?10:6)*strike-3*w-3*wind-3*flinch+3*back;
      const fy=y-4-4*wind+i*step-3*hit-2*back-(rake?4*strike:0);
      p.line(x+2*i,y-9,fx,fy,'g',2);
      raw.stamp(fx-1,fy,n===1||n===3?'gggggg/yy.yy.g/w..w..y/w.....w':'gggg/y..y/w');
    }
    p.stamp(x-5,y-15,'...mmmaaa/..maaaaaga/.mmaaagggg/mmmwwwaggg/mmmwswwoo/.mmswwww/..mdsss/...ddd');
    if(n===3){
      p.stamp(x-11,y-11,'.ggggggaa/ggayggaaa/gaayggaaa/aaajjaa/.ajjj');
      p.line(x-10,y-9,x-15,y-13+flap*2,'j',2);
      p.stamp(x-17,y-14+flap*2,'jj./jjj/.j');
      talon(raw,x-10,y-5);
    }
    const hx=x-1+2*strike+2*flinch,hy=y-20+back+settle;
    p.stamp(hx,hy,'...mmmaa/..maaaaaa/.maggggaa/maaakkkka/maagykgakk/.maygagygg/.maagkggoo/.mammg');
    if(n===2||n===3){
      raw.stamp(hx,hy-2,'...www/.wwwww/wwwwwww/.wwwwwwww/.wswwwkkw/.wsswkgggg/.wwsswggggg/.wssww.y..g');
    }
    if(n>=4)raw.stamp(x-2,hy-4,n===4?'w...ww/.ww..ww/.wcwwwww/..ccccc':'..y....y/.gy..yg/gyyggy/.ygggg/..yyy');
    // Wings sweep up to expose the talons, then brake wide on the catch.
    const pitch=flap*.7*(1-strike)-.16-.84*strike+.67*back-.55*hit+.45*settle;
    feathers(p,x-2,y-13,pitch,(n>=2?1.15:.79)+.25*back+.29*wind+.16*w,n>=4?6:4);
    if(n===1)raw.stamp(x-8,y-12,'g..g/gggg/.gy');
    if(n===5||n===6)raw.stamp(x-9,y-14,'..g/gyy/g.y/.yg/.y');
    if(n===6)raw.stamp(x-7,y-10+flap,'...ww/.wcw/ccw/cc/c');
  });
// A load-bearing wing has a bent wrist. Guarding feathers hang beneath it.
// Diving feathers tuck up towards the elbow, then open to arrest the fall.
function choosingWing(p,n,x,y,flap,wind,dive,raise,back,hit,settle,t){
  const fold=n===1,dart=n===4,reap=n===5,royal=n===3;
  const wrist=x-(fold?10:dart?8:reap?13:11)-3*wind-3*raise;
  const high=y-(fold?20:dart?27:reap?22:24)+4*flap-4*wind+2*hit-4*raise;
  const reach=fold?14:royal?21:dart?19:reap?23:16;
  const pitch=(fold?.42:dart?-.69:reap?-.12:n===2?-1:-.6)+
    .37*(painted?sin(8*t-.63):flap)+(dart?1.03:.44)*dive-(reap?.7:.34)*wind+.54*settle-.35*hit-.7*raise;
  const count=royal?8:dart?5:6;
  for(let i=count-1;i>=0;i--){
    const f=i/(count-1),a=pitch+f*(dart?.97:reap?.76:.98);
    const span=reach-7*f+4*back+2*wind+4*raise;
    const px=Q(wrist-span*cos(a)+4*f),py=Q(high+span*sin(a)+10*f);
    const elbow=Q(wrist+4*f),low=Q(high+7*f);
    limb(p,elbow,low,px,py,4,'d',i>2?'s':'w',i%2?'s':'w');
    p.line(px-1,py,px-3,py+Q(2*sin(a)),i>2?'s':'w',2);
    p.line(px-2,py+2,elbow,low+2,'d');
  }
  limb(p,x-2,y-16,wrist,high,7,'d','s','w');
  p.stamp(wrist-6,high-3,'....wwwwww/...wwwwwwww/.wwwsssswwws/wwwsswwwsssss/sswwwwwwssssd/.sswwwwwssdd/..sssssssdd/....dddddd');
  p.stamp(x-8,y-21,'..yyyyyy/.yywwwyyg/gyywwwygg/ggyyyyggg/jgggggggj/.jjggggj');
}
function chooser(p,n,{t,step,w,hit,wind,strike,back,raw,settle,flinch,s,alt}){
  const flap=sin(8*t),attack=n>=4?6:3,maiden=n>0&&n<4;
  const raise=s.casting?strike:0,dive=strike-raise;
  const fresh=window.FO.flags.redraw,guard=fresh&&n===1,dart=fresh&&n===4,reap=fresh&&n===5;
  const x=Q((dart?7:reap?6:4)*dive-3*wind+flinch*2);
  const y=Q(sin(t*6)*1.3-attack*wind+attack*.55*dive-3*raise+settle*2-(dart?6:reap?3:0));
  limb(p,x+2,y-20,x+6,y-26+4*flap,5,'d','s','w');
  p.stamp(x+5,y-33+4*flap,'...w/..ww/..ww/.wws/.wss/wwws/wssd/ssdd');
  for(const d of [-1,1]){
    const fx=x+d*4-3*w-2+2*step*d-(d===1?1:7)*dive+3*hit,fy=y-5-abs(step)*1.6-4*wind-2*hit;
    const knee=fx+3+2*dive;
    if(fresh){
      const far=d<0,slip=(far?7:3)*dive,span=dart?8:reap?6:guard?-2:2;
      const ax=Q(fx-span-slip+3*back+(guard?d*2:0));
      const ay=Q(fy-(far?4:1)-(dart?4:0)*dive-2*raise+2*back);
      const kx=Q(x+d*3+3+(far?-3:1)*span*.55-2*slip+5*wind);
      const ky=Q(y-(far?9:7)-4*wind+(guard?1:-1)*dive+2*step*d);
      limb(p,x+2*d,y-12,kx,ky,5,'d','s','w');
      limb(p,kx,ky,ax,ay,4,'d','g','y');
      p.stamp(kx-2,ky-2,'..wwy/.wwys/sssgg/.dgg');
      p.stamp(ax-2,ay-1,'sygg/.sgg/.dgggg/..dyggg/..ddggg');
      continue;
    }
    limb(p,x+d*2,y-12,knee,fy-4,4,'d','s','w');
    limb(p,knee,fy-4,fx,fy,4,'d','g','y');
    p.stamp(fx-2,fy-1,'.yggg/.dggg/.ddggg/..dgygg/..ddggg');
  }
  if(fresh){
    const locks=Q(x-10-2*w-4*dive-2*back),high=Q(y-22+2*flap+hit-2*wind);
    limb(raw,x,y-24,locks,high,6,'M','j',reap?'r':'a');
    raw.stamp(locks-3,high-2,reap?'...Jrrr/..Jrrrn/.Jrrrn/rrrnn/rrn/r':'..yygg/.ywygj/yyyggj/.ygjj/..gj/..j');
  }
  p.stamp(x-7,y-22,'..rrrggrrrr/.rrrghhhgrrr/.rrrggyygggrr/rrrbbgggggbrr/rrbbwbgwwbbbr/rbbwbygwybwbb/rdbwwygwwbbb/.dbbbgygbbbd/..dbbgggbbd/..ddbbgbbdd/..dggyygggd/.dbbrbgrrbbd/.dbrrbgbrrbbd/dbrrnbgbrrrbbd/brrnrbbbrrrnrbb/rnnrbb..bbrrnnr');
  p.stamp(x-14-2*step,y-11+flap-3*dive,'........bbbrrr/.....bbrrrnnrr/..bbrrrrnnnrr/bbrrnnrrr/rnn...r');
  const hx=x+Q(3*dive+2*flinch+(dart?3:reap?2:0)),hy=y-31-Q(strike)+settle+(dart?2*dive:0);
  raw.stamp(hx-6,hy+4,'..hhhhhhhhh/.hqqqqqqqqqh/xhhqqqqqqqqhh/xhhhqqkkhhkkh/xxhhqqkkhhkkh/.xhhhhhhhhhh/.xxhhhhnnhh/..xxxhhhhh/...xxxxhh');
  p.stamp(hx-8,hy,'.....gggggg/...gyyyyyygg/..gyywyyggggg/.gyywygjjggggg/.gyygyggggggggg/.ggggggyyyyyyyy/.ggjjjgddgg..g/.ggjd..g/..gdd');
  raw.stamp(hx-10,hy-2,'w/ww/wwww/.swww/.swwww/.sswwww/..sgwww/..sgss/...gg');
  if(fresh&&hit>.4)raw.stamp(hx,hy+7,'hhh.hh/kkk.kk');
  if(n===1)raw.stamp(hx-4,hy,'..ss/..sws/..ssff/.ssfff');
  if(n===2)raw.stamp(hx-5,hy-5,'..c...c/..ww.ww/.ccwwwcc/..wcgcw/..ccgcc/..cgggc');
  if(n===3)raw.stamp(hx-6,hy-6,'g.....y.....g/gg...gyg...gg/.gg.gwgwg.gg/.ggggggggggg/..gggyyyggg/..gggwywggg');
  if(n===5)raw.stamp(hx-4,hy-4,'....r/...rr/..rro/.rro/.rr/rr/');
  if(n===6){
    for(let i=0;i<7;i++){
      const a=i*.38-1.15;
      raw.line(hx-2,hy+1,hx-2+sin(a)*12,hy+1-cos(a)*12,'g',2);
    }
    raw.stamp(hx-6,hy-3,'...yyy/..yywyy/.yywwwyy/yywwwwwyy/gyyyyyyyg');
  }
  if(fresh){
    if(guard)raw.stamp(hx-12,hy-5,'ww/wwwww/.swwwwwww/.swwwwwssww/..swwsssssff/..sssssff/....sff');
    if(dart)raw.stamp(hx-10,hy-7,'........ro/......rooy/....rrrogg/..rrroogg/.rroojj/rn');
    if(reap){
      const end=Q(hx-19-7*dive-4*w+2*flinch),top=Q(hy-3+2*flap-3*wind+back);
      limb(raw,hx,hy-2,end,top,5,'H','r','J');
      raw.stamp(end-6,top-2,'....Joorrr/...Jrrrnn/.Jrrnnn/Jrnn/rn');
      raw.stamp(hx-8,hy-2,'......ssss/...sswwwwwss/.swwwwwwsssssf/.ssssffssssfff/ssffssrrrrrrrf/.ffrrrrrrrrrr');
    }
    choosingWing(p,n,x,y,flap,wind,dive,raise,back,hit,settle,t);
  }else feathers(p,x-4,y-17,-.59+.48*flap+.55*dive-.4*wind-.46*hit+.59*settle,(n===3?1.45:1.21)+.31*wind+.21*back+.3*raise,6);
  const tipX=Q(x+16+14*dive-8*wind+3*back-4*flinch-5*raise+
    (guard?-6+5*dive:dart?5-4*dive:reap?6-5*dive:0));
  const tipY=Q(y-23+(n>=4?15:alt?5:11)*dive-8*wind+step+5*back-8*hit-12*raise+(guard?-10+10*dive:dart?12-7*dive:reap?4-6*wind+(alt?-7:1)*dive+6*back:0));
  const end=x-8+(guard?6:0),low=y-6-4*dive-(dart?18+8*dive:reap?11:0);
  raw.line(end,low,tipX,tipY,'j',2);p.line(end,low,tipX,tipY,'y');
  if(dart){
    raw.stamp(tipX-5,tipY-5,'gg..w/.ggyws/.ggwwss/.aggwwwss/..gggwwwsss/...ggggwwssss/.....ggggwwwws/........gggggg');
    raw.stamp(tipX-9,tipY-1,'rrrgg/..rrg/.rrn/rnn');
  }else if(reap){
    raw.stamp(tipX-3,tipY-7,'....w/...ws/...wwss/..swwwwss/..sswwwwws/.ssffsswwws/ffrrnf.swws/rrronf..sws/.rrrnf..ssw/..ffsf..ssf/....f..ssf/......ssf/.....ssf/....sf');
  }else if(dive>.5)raw.stamp(tipX-3,tipY-2,'...s/..sswwww/yggggwwwww/..ssffff/...s');
  else raw.stamp(tipX-3,tipY-5,'.......w/.....www/....sww/..sswwf/..swwf/.ggsf/gggg');
  if(n>=4&&!dart&&!reap)raw.stamp(tipX-3,tipY-3,n===5?'r....s/.r..ss/.rssss/..s..s/.....s':'y....y/.yyyy/..ggg/.yyyy/y....y');
  const fist=Q(end+.62*(tipX-end)),up=Q(low+.62*(tipY-low));
  const elbow=x+5+2*dive,lift=y-12-2*dive;
  limb(p,x+3,y-17,elbow,lift,4,'d','b','s');
  limb(raw,elbow,lift,fist,up,4,'m','x','h');
  raw.stamp(fist-2,up-2,'.Mqqh/Mhqhx/.hxxM/.MM');
  if(dart||reap){
    const hand=Q(end+.32*(tipX-end)),high=Q(low+.32*(tipY-low));
    limb(p,x-4,y-18,hand,high,4,'d','s','w');
    raw.stamp(hand-2,high-2,'..qx/.qqhh/mhhxm/.MM');
  }
  if(guard){
    // Carry the shield well out from the wing. On the raising gesture
    // it folds inward, leaving the other hand clear to lift its spear.
    const sx=x+Q(10+6*dive-4*wind+4*flinch+2*settle-7*raise),sy=y-12-Q(4*hit+2*wind+4*raise);
    limb(raw,x-4,y-17,sx-4,sy,5,'d','i','s');
    raw.stamp(sx-9,sy-10,'.......yyyy/....yyggwwggyy/..yyggiiiibiggyy/.gggiiiibbbbbbgsg/gyyiiiiiibbbbbssgg/gyiwwiiibbbbbsbbgg/ggiiwwibbbbbssbbjg/ggibwwwssssssbbbjj/ggibbswwwgwsbbbbjj/ggibbswgyygwbbbbjj/.gibbbbwyywbbbbjj/.ggbbbbgwwgbbbjjj/..ggibbbwwbbbbjj/..ggyibbwwbbbjgg/...ggyibbwbbjgg/....ggyibbjjgg/.....ggyibjgg/......ggyygg/.......gggg/........jj');
    if(raise>.1)raw.stamp(sx-3,sy-4,'...w/..www/.wwwww/wwwwwww/.wwwww/..www/...w');
  }else if(maiden){
    const u=x-3+3*dive+6*hit+3*settle,v=y-12-4*hit-2*wind;
    oval(p,u,v,8,8,'d');oval(p,u,v-1,7,7,'g');oval(p,u,v-1,6,6,'b');
    p.stamp(u-4,v-5,'....y/...yyy/..yygyy/.yygggyy/yyygwgyyy/.yygggyy/..yygyy/...yyy/....y');
  }
  return {x:tipX+(dart||reap?7:3),y:tipY};
}

family('valkyrie valk_maiden valk_chooser valk_queen valk_diver valk_reaver valk_sun',
  craft?[34,35,37,38,35,36,42]:[26,27,29,30,26,27,29],'dswgybr',['','fbwgsic','ibcwygb','jgyywbn','nbsgari','Gfrswnr','nogywry'],
  craft?chooser:(p,n,{t,step,w,hit,wind,strike,back,raw,settle,flinch,s,alt})=>{
    const flap=sin(8*t),attack=n>=4?6:3;
    const raise=s.casting?strike:0,dive=strike-raise;
    const x=Q(4*dive-3*wind+flinch*2),y=Q(sin(t*6)*1.3-attack*wind+attack*.55*dive-3*raise+settle*2);
    p.line(x+2,y-16,x+6,y-21+flap*4,'s',3);
    for(let d of [-1,1]){
      const a=x+d*3-3*w-2+2*step*d-(d===1?1:5)*dive+3*hit,b=y-4-abs(step)*1.6-4*wind-2*hit;
      p.line(x+d*2,y-10,a,b,'s',2);
      p.stamp(a-1,b,'ddd/.dg/.gg/.yyy');
    }
    p.stamp(x-6,y-20,'...ggggrrr/..grrrrhhh/.grrhhhhhh/.grhhkkhhk/.grhhhhhhh/gggrhhhnn/ggbsyhhrrb/.gbbgyyyggb/.bbbgwwwgbs/..bbbgsgbb/..dbbbgbbd/..dgggggggd/.dbbbrbrbbd/bbbrrrbrrbbr/rrrnrnrnrrnn');
    const crown=y-24-strike;
    p.stamp(x-6,crown,'....gggg/...gyyyygg/..gyyyggggg/..gyggggggg/.gggkgyyyyyy/.ggy.kg..g');
    raw.stamp(x-6,crown-1,'w/ww/www/.sww/.ssw/..sg');
    if(n===2||n===3||n===6)raw.stamp(x-5,crown-4,'g....g....g/.g..gyg..g/.ggwgygwgg/..ggggggg/..g..g..g');
    if(n===3)raw.stamp(x-7,crown-6,'...y..y..y/...ggggggg/.g.gg.w.gg.g/.gg..www..gg');
    feathers(p,x-3,y-15,-.59+.48*flap+.55*dive-.4*wind-.46*hit+.59*settle,(n===3?1.2:.95)+.31*wind+.21*back+.3*raise);
    const tipX=Q(x+11+12*dive-8*wind+3*back-4*flinch-5*raise);
    const tipY=Q(y-18+(n>=4?14:alt?5:11)*dive-8*wind+step+5*back-8*hit-12*raise);
    p.line(x-5,y-5,tipX,tipY,'j',2);p.line(x-5,y-5,tipX,tipY,'y');
    p.stamp(tipX-2,tipY-3,'......w/....ww/..wwwg/.swggg/gggg');
    if(n>=4)raw.stamp(tipX-1,tipY-3,n===5?'r....s/.r..ss/.rssss/..s..s/.....s':'y....y/.yyyy/..ggg/.yyyy/y....y');
    const grip=max(strike,wind,hit,back);
    raw.line(x-2,y-13,x+2+(tipX-x-10)*grip*.4,y-11+(.41*(tipY-y+5)+6)*grip,'h',2);
    if(n>0&&n<4){
      const u=x-2+3*dive+6*hit+3*settle,v=y-10-4*hit-2*wind;
      oval(p,u,v,6,6,'g');oval(p,u,v,5,5,'b');
      p.stamp(u-4,v-4,'....y/...yyy/..yygyy/.yygggyy/yyygggyyy/.yygggyy/..yygyy/...yyy/....y');
    }
    return {x:tipX+2,y:tipY};
  });

// Long locks against a raised fish tail, perched on low river rock.
// A fixed perch and a counter-swinging fluke keep her rooted while the
// chest rises into a verse. The two wrists open at different times.
// The Muse plants the lyre against her hip. The supporting hand travels
// with the frame, while the other wrist sweeps over the strings in a verse.
function playLyre(p,{t,raw,hit,flinch,settle,wind,back,r}){
  const verse=r(.28,.45)-r(.8,.99),pluck=r(.35,.47)-r(.61,.9);
  const sway=sin(4.9*t),x=Q(2*sway-2*wind+3*flinch),y=Q(-3*verse+hit+2*settle-sin(4*t));
  p.stamp(-15,-6,'......sssssssss....sssss/...ssssfffffffssssfffffff/..sfffffdfddffffddddfffffs/.sfffdddfdddfdddddddddfffdf/ffffffdddddddddffdddddddddd/dddddddddddddddddddddddddddd');
  // A long violet fluke coils up behind the gold braid.
  const tail=Q(-22+2*sin(3*t)+flinch*4-2*verse),fin=Q(-15+4*sin(5*t)-5*verse-3*wind+3*hit);
  limb(p,-5,-8,-17,-5,8,'e','b','t');
  limb(p,-17,-5,tail,fin,6,'e','t','c');
  p.stamp(tail-9,fin-12,'...c/..cc/..ctc.......cc/.cctc.....ccc/.ctttc...ctcc/cccttc..cttc/.ctttt.ctttc/.ctbbtttttc/..ctbbtttc/...ctbbtc/....ctbtc/.....cttt/......cttt/.......bbtt/.........eb');
  const braid=Q(x-11-2*verse+2*wind),end=Q(y-13+3*sway+2*hit);
  limb(raw,x-2,y-26,braid,end,8,'j','g','y');
  for(let j=0;j<3;j++)raw.stamp(braid-5+2*j,end+2-j*4,'...yyyy/..ywyygg/.yyygggj/ggyggjj/gggjj/.jj');
  raw.stamp(x-6,y-23,'...xxhhhhhhx/..xhhqqqqqhh/.xxhhqqhqqhx/.ttccchchccc/ettcccctcccc/ettctttttctt/.etgttcttgt/.egggtctggg/..ttgggggt/..tettttet/..ceettttc/.cctttcttt');
  const hx=x+Q(3*verse+2*flinch),hy=y-33+Q(hit-2*wind);
  raw.stamp(hx-6,hy+3,'....jjhhhhh/...jhqqqqqqhh/..jhqqqqqqqqh/.jhhhqqqqqqqqh/jjhhqqqkkhhkkh/jjxhqqqkkhhkk/.jjxhhhhhhhhh/..jjxhhhhrrh/...jjxxhhhh/.....xxxhh');
  raw.stamp(hx-9,hy,'......yyyyyy/....yywwwwwyyg/...yywyyyyyygggg/..gyywwyygggggggg/.gywwyggggg....gj/.yywygjjg.......g/yyyggjj/yygjjg/yggjyg/gjjhyg/ggj.gg/jjj..j');
  raw.stamp(hx-12,hy-4,'...ggggg/..gyyygyg/.gywyygygg/gywyggyygj/gygggwyggj/gyywyygggj/.ggyyyyggj/..jjgggj');
  raw.stamp(hx-8,hy+1,'..w...ww/...w.wcc/..cwggc/wwgwwg/.cgwwgw/..cggccw/..w..c');
  if(verse>.25)raw.stamp(hx+1,hy+7,'qqq.hhh/kkk.kk/....../..nkk/..nkk/..xn');
  if(hit>.43)raw.stamp(hx+1,hy+7,'qqq.hhh/kkk.kk');
  limb(p,x,y-13,3,-10,7,'e','t','c');
  p.stamp(-12,-12,'........cccccc/.....cccttccccctt/...cttccctttcctttt/..ctctttcctttttttb/ctttctttcttttttttb/bbttttcttttcttttbb/.bbttcttttttttbbb/...bbbbttttbbbb/.....eeeeeeee');
  const u=x+Q(14+4*verse-2*wind+2*back),v=y-14+Q(-2*sway-3*verse+3*hit);
  limb(raw,x+4,y-20,u-1,v+1,4,'m','x','q');
  raw.stamp(u-7,v-10,'..ggg.....ggg/.gyyyg...gyyyg/gyggyg...gyggy/gyg.j.....j.gy/gyygggggggggyg/gjjywyywyywyjj/.jjw..w..w.jj/.gjw..w..w.jg/.gjw..w..w.jg/.gyw..w..w.yg/.gyw..w..w.yg/..gyyyyyyyyg/..gyggggggyg/...ggyyyygg/....jggggj/.....jjjj');
  raw.stamp(u+4,v-1,'hhhhh/.hqqx/.hxx/..x');
  const wrist=u-4+Q(6*pluck+2*sin(t*11)*verse),high=v-1+Q(3*sway-4*wind+2*back);
  limb(raw,x-4,y-19,x-5,y-14,4,'m','x','h');
  limb(raw,x-5,y-14,wrist,high,4,'m','x','h');
  raw.stamp(wrist-3,high-3,'..g..qqq/.gyqqqh/ggqhhhh/.gxhhqhh/..xxx');
  if(verse>.35)raw.stamp(u+4,v-15-3*pluck,'..w/..w/.wyw/..w');
}
function singer(p,n,{t,hit,strike,raw,flinch,settle,wind,back,r}){
  const fresh=window.FO.flags.redraw,finish=painted&&fresh&&window.FO.flags.finish;
  if(fresh&&n===4)return playLyre(p,{t,raw,hit,flinch,settle,wind,back,r});
  const lore=fresh&&n===1,sea=fresh&&n===2,war=fresh&&n===5,diva=fresh&&n===6;
  const note=r(.31,.45)-r(.84,1),hold=r(.3,.45)-r(.78,.96);
  const choir=n>=4,wave=sin(4.6*t);
  const x=Q(.8*sin(2*t)+3*flinch+strike-2*wind+(sea?4:war?-2:0));
  const y=Q(-wave+hit-3*note+settle+(sea?3:diva?-3:0));
  raw.stamp(-13,-7,'.....sssssssss..ssssss/...ssffffffsssssfffffff/..sfffffffddddffddfffffs/.sfffdddddfdddfddddffffd/fffdffdddddffdddffddffddd/ffdddddffdddddddffddddddd/dddddddddddddddddddddddd');
  const finX=Q(-19+sin(t*4)-3*wind-(sea||diva?5:0));
  const finY=Q(-11+2*sin(t*4+1)-4*wind-4*hit+2*back-3*note-(lore?5:sea?8:0));
  if(sea){
    p.stamp(finX-5,finY+1,'...c/..ctt/.ctbt/cttbbt/.ctbbt/..ctbt/...cttt/....ctbbb/....ctttbb/.....cttttt/.....ctttttt');
    raw.stamp(-21,-8,'..w.................w....ww/.wwc....ww.........wc..wwcc/wwcc..wwwcc......wwccwwccc/.cccwwwccccwwwwwcccccc/..ccccccccccccccccccc');
  }
  if(finish){
    // Uncoil in a continuous arc as the note rises, with a thin rim on the flukes.
    const bend=finX+5,base=-7-Q(2*hold+wave);
    limb(p,-5,-7,bend,base,7,'e','b','t');
    limb(p,bend,base,finX,finY,5,'e','t','c');
    p.stamp(bend-2,base-3,'...cccttt/..cttbbctt/.cttbbttt/ttbbtttb/bbbbbb/..ee');
    p.stamp(finX-11,finY-10,hold>.4?
      '..c...........c/..cc.........cc/..ctcc......ctc/...cttcc...cttc/...ctttc..ctttb/....cttbcctttb/.....cttbbctb/......cttbtb/.......btttb/.........ttb':
      '.............cc/...........cctc/..........ctttb/..........cttb/.........cttb/.ccccc...cttb/..ctttcc.cttb/...cttttcbttb/....bttttttb/......bbtttb/........bbbb');
  }else{
    limb(p,-6,-7,finX,-6,5,'e','b','t');
    limb(p,finX+2,-6,finX,finY,4,'e','t','c');
    p.stamp(finX-8,finY-8,'.........cc/.........cc/cc...c..ccc/.ccc.cc.ccc/.cctcctccc/..cttttcc/...bcttc/.....bttt/.......tb');
  }
  if(diva){
    for(const d of [-1,1]){
      const edge=Q(x+d*(20+7*note)),peak=Q(y-21+wave*2-5*hold+d*4);
      limb(raw,x+d*3,y-18,edge,peak,5,'p','v','w');
      raw.stamp(edge-4,peak-5,'...w....w/.w.ww.ww/.wwwwwww/wwvvwwvww/.wvvvvvvw/..wvvvvw/...vvvv/....vv');
    }
  }
  const hair=Q(-10-2*note+2*flinch+sin(4*t)*1.5);
  limb(p,x-1,y-26,hair,y-20,8,'n','r','o');
  p.stamp(hair-6,y-23,'.........rrroo/.....oorrrrrooo/...oooorrrrnnnr/..oorrnnnrrrnnn/..orrnnrrrnnnn/.rrnnoorrrnnnn/rrnnoorrrnnnnn/rnnoorrrrnnnn/.nrrrnnnnnnn/..rn....nn/.......nn');
  p.stamp(x-5,y-22,'..nnxxxxxxx/..nxxhhhhhxx/.nnhqqhqhhhx/nnhtccttccct/nntcccttccct/..ebcttctcte/..neehhhete/..nxhhqqhxe/...xhhhhxx/..ecttttte/.eccttttttb');
  const hx=x+Q(flinch+note),hy=y-32+Q(1.4*hit-1.5*wind);
  raw.stamp(hx-5,hy+3,finish?
    '...xxxhhhhhh/..xxhhqqqqqqh/..xhhqqxxhqxh/hhxhhqkkkhqkk/.gxhhqqwkhhwk/.yxxhhhhhhqqhh/..gmxxhhhnrr/...mmxxhhhqh/......mxxxx':
    '...xhhhhhhhh/..xhhqqqqqqhh/..xhhqqqqqqhh/hhxhhqqkkhqkk/.xhhhqqkkhhkk/..xxhhhhhhhhh/...xhhhhhhrh/....xxhhhhhh/......xxxhh');
  p.stamp(hx-7,hy,'.....ooooooo/...oooggoorrr/..ooggooooorrro/.oorrooorrrrroo/.orrroorrn....r/orrroorrn/orrorrn/rrroorn/nrrorn/nrrn/nnn');
  if(note>.4)raw.stamp(hx+4,hy+9,'nkk/nkk/.n');
  if(note>.5||hit>.5)raw.stamp(hx+2,hy+6,'qqq.hh/kkk.kk');
  if(lore){
    raw.stamp(hx-12,hy-5,'.....ww/..ww.wwww/.wVwwVVVww/wwVVVwwVVw/wVVwygywww/.wwggggVVww/..wwyggVVww/..wVVwwwww/..VwwwV/..ww..V');
    raw.stamp(hx-12,hy+3,'..Joo/.Jroog/Jrrrog/rrnoog/rnrog/nnrr/.n');
  }else if(n===1)raw.stamp(hx-8,hy-3,'..w/wwyww/.ygy/.w.w/..r/..rr');
  if(sea)raw.stamp(hx-17,hy-2,'......c..........c/..c...cc.......cc/..cc..cttc....cct/..cctctttc..tcctt/...ctttbbttttttt/c..ctbbbbbttttc/.ccctbbtbtbbbc/..cttbbtbtbb/....ttbbttt');
  if(n===2)raw.stamp(hx-8,hy-1,'c.c../cc.cc/.icccic/..tiiccc/...ttt');
  if(n===3||n===6)raw.stamp(hx-7,hy-6,n===3?'.....c/c...cw....c/.c..cwc..cw/.wcwcwcwcw/..wcccccw/..cwwwwwc/..ccccccc':'..w/..ww/.www.....w/wwcw..c.ww/.wwccwcww/.ccwccwc/.wcwcwc');
  if(n===5){
    raw.stamp(hx-12,hy-6,'...wwwwww/..wwsssswwww/.wwsssssffssww/wssffsssssssss/ss....fffffff/s.....ffff');
  }
  if(n===5)raw.stamp(hx-7,hy-3,'...sssss/..swwwssssf/.swsfffsfffs/fsffffggfffff/ffffggyyggfff/.ggyyyyyyggg/..sgg....gg');
  if(n===6){
    raw.stamp(finX-11,finY-12,'w.......w/ww....cw/ww...ccw/ww..ccww/.wwccwww/..wccwww/...wcwcw/....ccc');
  }
  if(n===6)raw.stamp(x-6,y-22,'w.........w/ww.......ww/vww.....wwv/.vwwwwwwwv/..vvvvvvv');
  const reach=x+12+6*note-2*wind-2*back+flinch+(lore?-1+3*note:sea?7:0);
  const lift=y-17-1.5*wave-7*note-3*back+4*hit+(lore?-3+2*note:sea?6:diva?-3:0);
  if(war){
    raw.stamp(hx-15,hy-8,'....nrroooooo/..nroggggggggo/.nroggggggggggg/nrrogggoooooorrr/nrogoorrrrrr/rrrorrr/nnrr/.nn');
    raw.stamp(x-10,y-22,'..gyyyyyyg/.gyyyyyyygg/gyyssssssggg/ggssffffgggg/gffffffgggjj/jjffffgggjj/.jgggggjj');
  }
  limb(raw,x+4,y-19,x+8+2*note,y-14-1.5*note,4,'m','x','h');
  limb(raw,x+8+2*note,y-14-1.5*note,reach,lift,3,'x','h');
  if(n===3){
    raw.line(reach,lift-9,reach,lift+10,'j',2);
    raw.line(reach,lift-9,reach,lift+10,'g',1);
    raw.stamp(reach-3,lift-14,'...y/g..y..g/g..g..g/gg.g.gg/.ggggg/..jgj/...g');
  }
  raw.stamp(reach-1,lift-3,note>.5&&n!==3?'..q..q/q.q.qq/.qqqh/.hhx':'..hhh/.qqhh/..hh/.xh');
  const u=x-7-(choir?13:6)*hold+2*back,v=y-13-(choir?10:5)*hold-2*wind+3*hit;
  limb(raw,x-3,y-19,x-6-(choir?8:3)*hold,y-14,4,'m','x','q');
  limb(raw,x-6-(choir?8:3)*hold,y-14,u,v,3,'x','h');
  raw.stamp(u-3,v-3,hold>.4?'q.q..q/qqh.q/.hhh/.xhh':'.hhhhh/hhhh/.xhh');
  if(choir){
    raw.stamp(x-3,y-18,'g...g/.ggg/..y');
    raw.stamp(u-1,v,'gyg/jgj');
    raw.stamp(x-12+4*hold,y-18,'y.....y/gg...gg/jy.g.yj/jygygyj/.gyyyg/..jgj/...j');
  }
  limb(p,x,y-13,3,-10,7,'e','t','c');
  p.stamp(-10,-12,'.........tttttt/......cccccctttt/....ccccttccttttb/..cttttcttttttttb/tcttcctttcttctttb/bttttttcttttcttbb/.bbttttttttttbbb/...bbbtttbbbbb/......eeeeeee');
  if(n===2||n===3){tide(raw,5,-3,t);tide(raw,-9,-4,t+1)}
}

family('siren siren_lorelei siren_drowner siren_tide siren_muse siren_war siren_diva',
  craft?[33,34,36,40,34,35,38]:[25,26,27,29,26,27,30],'bcetron',['','pvzprhn','cbefbci','tcbiswc','pvztgyj','nrndroz','svzpbvi'],
  craft?singer:(p,n,{t,hit,strike,raw,flinch,settle,wind,back,r})=>{
    // The song timer supplies a sustained pose. Open the chest to inhale,
    // reach out through the verse and close the fingers in a beckon.
    const sing=r(.31,.45)-r(.84,1);
    const song=sin(t*4.6),x=Q(1.3*sin(t*2)+3*flinch+strike-2*wind),y=Q(-song+hit-2*sing+settle);
    raw.stamp(-10,-6,'....sssssssssssss/..ssssfsssssfffffff/.ssfffffffffffffffdf/sffffdffffffddfffddd/ffffdddfffdddddddddd/ddddddddddddddddddd');
    p.stamp(x-10,y-23+sin(t*4),'.......ooooo/....oooorrrrr/...oorrrrrnnnr/..oorrrnnnnnr/.oorrrnnnnnrr/rrrnnnnrrrnnn/.nnnrrrnnnrr/.nnrrnnnnrr/rrrnnnnnnr/rrrnnnnrrn/nnnrrrnnn/nnnnnnnn/..nnnnn');
    p.stamp(x-3,y-24,'...oooooo/..oorrorro/.orrhhhhrr/.orrhhhhhh/.nrhhkkhhk/.nrhhhhhhh/.nrhhhhnn/..nhhhhhh/...hhhh/..rttthtth/.rttcccttt/rnttcttte/.nnhhhht/..nhhhht/...ntttt');
    if(sing>.5)raw.stamp(x+3,y-18,'kkn/kkk/nkk');
    else if(song>.05&&!hit)raw.stamp(x+3,y-18,'kk/kk');
    const u=x+8+sin(t*4)+5*sing-4*wind-4*back+flinch,v=y-12-2*song-4*sing-4*back+3*hit;
    raw.line(x+3,y-14,u,v,'h',2);raw.box(u+1,v-1,2,1,'h');
    if(sing>.6)raw.stamp(u,v-3,'h.h/hh./hh');
    const fin=-11+Q(1.3*sin(t*4+1.3)-6*wind-4*hit+4*back-3*sing);
    p.line(x,y-10,4,-7,'t',5);
    p.line(1,-6,-9,fin,'b',4);
    p.stamp(-15,fin-7,'c......c/cc....cc/ccc..ccc/cccccccc/.cttttc/..cttt/...bt');
    p.stamp(-6,-11,'....tttttttt/..ttccctttttt/.ttccccccccttb/bttttttttttttb/bttccttccttcbb/.bbttttttttbb/..bbbbbbbbbe/....eeeee');
    if(n===1)raw.stamp(x-6,y-25,'...w/.rwrr/wwyrrw/.wrrw/..w');
    if(n===2||n===3){tide(raw,3,-5,t);tide(raw,-10,-6,t+1)}
    if(n===3||n===6)raw.stamp(x-5,y-29,'c....w....c/.c..cwc..c/.wcwcwcwcw/..wcccccw/..wwwwwww');
    if(n===3) {
      const crest=11+6*strike+flinch*3,lift=-23-6*sing+3*hit;
      raw.line(u,v,crest,lift,'g',2);
      raw.stamp(crest-3,lift-4,'g..g..g/g..g..g/g..g..g/.ggggg/..ggg');
    }
    if(n>=4){
      raw.stamp(-6,y-14,'g...g/g.g.g/ggggg/gygyg/gygyg/.ggg/..j');
      if(n===5)raw.stamp(x-4,y-26,'...ssss/.ssfffffs/ffffggffff/gggggggggg/.ss.sss.s');
      if(n===6)raw.stamp(x-5,y-16,'w........w/ww......ww/vww....wwv/.vwwwwwwv/..vvvvvv');
    }
  });

// Root toes fold on each lift. The trunk leans into the blow while the
// leaves lag, with a separate crown, canopy and two shoulder boughs.
function woodland(p,n,{t,w,step,heel,wind,strike,back,hit,raw,settle,flinch,alt,r}){
  const oak=n===3,briar=n===1,spore=n===5,bloom=n===4||n===6;
  const swing=r(.32,.455)-r(.55,.85),sway=sin(t*3);
  const x=Q(step-3*wind+(oak?5:3)*strike+3*flinch),y=Q(-2.2*abs(step)+2*wind+hit+settle+back);
  const neck=y-(oak?25:17),hx=x+Q(sway+2*flinch-2*back),hy=neck-Q((oak?4:2)+wind*2+hit*3);
  const leaf=(u,v,big)=>{
    if(big)p.stamp(u-8,v-6,'.....DDDD...D/...DlllDDCDDDD/..DllllDDDlDDDD/.DllDlDDDllDDDDC/DDlDDDllDDCDDDCDC/DlllDDDDCDDDCCCCC/.DDDCCCCCDCDCBBBC/.DCCDDCCCCBBBCBB/..CCCCCBCBBBCBB/....BBBBB..BB');
    else p.stamp(u-5,v-4,'...DDDD/.DlllDDDD/DllDDDlDDC/DDDDDDDDCC/.DCDCDCCCC/.CCCCCBCB/..BB..BB');
  };
  for(const side of [-1,1]){
    const foot=side*((oak?7:4)+(oak?5:4)*step+2*wind+strike+settle);
    const lift=max(0,side*heel),ankle=Q(-4-lift*(oak?5:4));
    const knee=foot*.58+x*.46+3*lift+side*(oak?2:1),high=y-(oak?10:7)-lift*4;
    limb(raw,x+side*2,y-(oak?15:11),knee,high,oak?7:4,'M','N','4');
    limb(raw,knee,high,foot,ankle,oak?6:3,'M','N','4');
    if(oak)raw.stamp(foot-6,ankle-2,'.....4NM/....4NNMN/...4NMNMNN/..4NNM4MMNN/.NNM.NMM.4NM/MM..MM....MMM');
    else raw.stamp(foot-3,ankle,'..4N/...NNN/.4NM.MN/M..M..M');
  }
  // One hand rises from the far side of the crown. The near hand
  // sweeps through low on alternate strokes, leaving the face clear.
  let tip;
  function bough(side){
    const front=side===1,lead=front!==!!alt;
    const reach=lead?swing:0,size=oak?1.48:1;
    const elbowX=x+side*(oak?13:9)-2*wind+3*step+reach*(front?4:11);
    const elbowY=neck+7-5*wind+3*back+reach*(oak?3:-6);
    const handX=x+side*(oak?18:11)+1.6*sway-3*flinch-3*wind+reach*(front?9:29)*size;
    const handY=neck+(oak?1:0)+sin(t*4+side)-10*wind+6*back-4*hit+reach*(oak?15:alt?6:-5);
    const width=oak?6:3;
    limb(raw,x+side*(oak?6:4),neck+3,elbowX,elbowY,width,'M','N','4');
    limb(raw,elbowX,elbowY,handX,handY,width,'M','N','4');
    if(oak){
      raw.stamp(elbowX-3,elbowY-1,'..44.../4N4NM/.NNM/..M');
      raw.stamp(handX-5,handY-8,'4....4....N/N4...4...N/.N...N...4/..4.MN..M4/..N.NM.4N/..4NNM4NM/.44N4NNM/.4NNNNMM/..NNNMM/..MMNM');
      p.stamp(handX-4,handY-3,'llD/.DCDC/..CBCC/..B.B');
    }else{
      raw.stamp(handX-3,handY-5,'4..4...N/N..N..4/.NNMN4/..NNM/..4N');
      if(front&&reach<.8&&!bloom)p.stamp(handX,handY-7,spore?"..ww/.wrrr/rrrrH/.j":"....lDD/.DDllDC/lDDCCC/.CBB");
      if(briar)raw.stamp(elbowX-2,elbowY-2,'..r...r/.r...r/r...r');
      if(bloom)raw.stamp(handX-3,handY-8,'..w.w/.wwVww/..ryr/..Vr');
    }
    if(lead)tip={x:handX+2,y:handY-(oak?6:8)};
  }
  bough(1);
  if(oak){
    raw.stamp(x-9,y-27,'..NNNNNNNNNNNNNN/.N4N4MM4NNNNNNMMM/.44NNN4NNMMMNMMMM/..4NNN4NM4MMMMMM/.NNMN4NM4NNMMMMM/NN4MMN4MMM4MNNMNMM/4N4MN4NNMM4MNMNNM/4NNMN4NMNNNMN4MMM/NNMN4NNNNMMNM4MMM/.NN4NMNMM4NNNMMN/.4N4MNMNN4NMMNMN/.4NNNMMNMNNMNMN/.4MNNMMNNNMNNM/.4MNMMNN4NNNMMM/MN4NMNNNM4MNMNNM/MNNMMN4MMNMMNMNM');
    p.stamp(x-8,y-19,'...CDDDC/DDCDlDDCC..C/.DCCDlDDDCCC/.CCCDDDCCBCC/..C.CCDBB.B/...B..C');
  }else{
    p.stamp(x-6,y-18,'..CCDBBCCC/.CDDDllDDCB/CDllDDlDCDC/BDDlDDDDCCB/.CCCBBCCCB/..BCCCCCB/...DDBDDD/..CDDDllDC/.DDlDCCDDDC/.lDDCCCBBCC/DCCBBDCCBBC/CBB.CCCBBB.B/B...BB..B');
    raw.stamp(x-3,y-14,'a.....a/.aj..a/..agg/...w');
  }
  bough(-1);
  const shift=Q(-3*strike+2*wind-2*w+2*flinch),c=hy-(oak?8:7);
  // Forked antlers support separate offset leaf clusters.
  for(const side of [-1,1]){
    const u=hx+side*(oak?13:8)+shift,v=c+2+side*2+sin(t*3+side);
    if(!spore)leaf(u,v+(n===4?4:n===6?-3:0),oak||n===2);
    if(briar||n===2||oak){
      raw.line(hx+side*3,hy-2,u,v-2,'M',3);
      raw.line(hx+side*3,hy-2,u,v-2,'4');
      raw.stamp(u-3,v-8,'...N...M/4..4..N/N..N..N/.4.M.N/.NNNN/..NMN/..NM/..NM');
      if(n===2||oak)p.stamp(u-5,v-10,'.....DlDD/llD..DCC/..CD');
    }
  }
  if(!spore){
    leaf(hx+shift+1,c-(n===1?5:n===4?1:3)+sin(t*3+.9),true);
    if(oak||n===2||n===6)leaf(hx+shift-6,c-6+sin(t*3+2),oak);
  }
  if(oak){
    raw.stamp(hx-9,hy-6,'..NN4...44NNNNNNN/.4NN4NNN4NN4NMMNNM/4NNM4NNNNNNNNNMMNM/NN4MNNNN4MMNMNNNNM/M4NNNNNM4MMNMMMNNM/MNMM4455NNM5554NNM/MMM55555NMN555555M/MNNM5lE5NN4M5El5MM/.NNM555N4N4NM55MM/.MNNMN4N4NN4NNMMM/..MM4NNNMMMNNNNM/...NNM5555555MM/...MNMNMNNMNMM/....MMNMMNMM');
    p.stamp(hx-8,hy+5,'CD.........DC/.CDDlDDDDCDDC/.CCDDCDDDCCB/..CBCDDCCBC/...BC.CBBC/......CB');
  }else{
    p.stamp(hx-6,hy-7,'...CDDDDDD/..CDllDDDDD/.CDDDllDDDDC/CDDllyyyyDll/CCDllyyyyyyl/BCDllkkkklyk/.CCllykkyyyk/.CCllyyyyyyy/..CCllyyymyy/...CCllyyyy/....CCDllC');
    if(hit>.5)raw.stamp(hx-1,hy-2,'yyyyyyy/kkkyykk');
  }
  if(bloom)for(const side of [-1,0,1]){
    const a=hx+side*6+shift,b=c+abs(side)*3-5;
    raw.stamp(a-3,b-3,'..ww.w/w.VwVww/wVVVVVw/.Vygyr./wwVgVVw/.Vrrrw/..Vr');
  }
  if(spore)raw.stamp(hx-11,c-7,'.........WWW/......ooWWWooo/....oJJJJJJJJJoo/...oJJJJJJJJJJJJJ/..JJWWJJJJJJWWJJrr/.JJWWJJJJJJJWWWJJrr/JJJJJJJJJJJJJJJJJrrr/JJJJJJJrrrrrrrrrrrnn/.HrrHHHHHHHHHHHHHHH/..aaaaaaaajjjjjjj');
  if(n===6)raw.stamp(hx-5,c-11,'g....g....g/gg..gyg..gg/.ggggggggg/.gcrgygrcg');
  return tip;
}

family('dryad dryad_briar dryad_grove dryad_treant dryad_blossom dryad_spore dryad_may',
  craft?[32,34,36,47,33,34,36]:[23,26,27,35,25,27,29],'lDCBjm',['','golCrm','FEDCjm','EDCBjm','wrHnau','yrConj','yICBgj'],
  craft?woodland:(p,n,{t,step,heel,wind,strike,back,hit,raw,settle,flinch})=>{
    const trunk=n===3, x=Q(step+4*strike-3*wind+2*flinch),y=Q(-1.7*abs(step)+sin(t*3)*.55+hit+settle);
    const h=trunk?22:14;
    let tip;
    // Root feet flex up, then spread as each one takes weight.
    for(let d of [-1,1]){
      const u=d*((trunk?7:3)+3*step+2*wind+strike+settle),v=-3-4*max(0,d*heel);
      p.line(x+d-2,y-h+2,u-1,v,'m',trunk?5:3);
      p.line(x+d-1,y-h+2,u,v,'j',trunk?2:1);
      p.stamp(u-3,v,'..jjmj/.jjmjmj/j..m..m');
    }
    for(let d of [-1,1]){
      const hand=x+d*((trunk?14:7)+strike*(d>0?8:1)-wind*2)-3*flinch-step;
      const up=y-h-2+sin(t*4+d)-(trunk?12:8)*wind+back*6-5*hit+(d===1&&trunk?14*strike:0);
      if(d>0)tip={x:hand,y:up-4};
      p.line(x,y-h+3,hand,up,'m',trunk?4:2);
      p.line(x,y-h+3,hand,up,'j',trunk?2:1);
      p.stamp(hand-2,up-4,'j..j..j/j..j.j/.jmjj/..mj/..jj');
      if(n===1)p.stamp(hand-2,up-6,'r.r...r/rr.r.rr/.r.r.r');
      if(d===1&&n!==3&&strike<.5)oval(p,hand,up-4,2,2,'l');
    }
    if(trunk) {
      p.stamp(x-6,y-23,'...jjjjmmm/..jajajmmmm/.mjaajmjjmmj/mmjajmmjjmmm/mmjajmmjjmmm/mjjajmmjmmjm/majajmmjmmjm/.jjajmjmmjj/.jmjmjjmmjm/.mmjmjjmmjm/mjmjmjjmmjmm/mjmjmjjmmjjjm/jmmjmjjmmjmjj');
      p.stamp(x-4,y-19,'..l./llD.Dl/lDDDDC/DCCDCC/CCBCBC/BC.B.C/.C');
    }
    if(!trunk)p.stamp(x-5,y-14,'..CBBCBC/..lllDDC/.CDDDCBC/..BCDBB/...CBBC/..DCCCD/.lDDCCDC/lDCDCBBCB/CCBDBCCCB/B.BDB..BB/...C');
    const hx=x+sin(t*3)*.55,hy=y-h;
    const crown=(n===2||n===6)?5:trunk?7:4;
    for(let i=-2;i<=2;i++){
      const u=hx+i*(crown*.78+wind*.8)+3*flinch-2*step;
      const v=hy-crown*.95-(2-abs(i))*1.5+sin(t*3+i)*.68-abs(i)*hit*2+settle*2+strike*i;
      oval(p,u,v,crown,crown*.86,'B');oval(p,u-1,v-1,crown-1,crown*.7,'D');
      p.stamp(u-2,v-3,'..l/.ll/lD');
    }
    p.stamp(hx-4,hy-6,'..CDDDCC/.CDlyyllC/.Cllyyyll/Clykklykk/Bllylllyl/BCClyyll/..CClll/..BCCB');
    if(n===1||n===2)for(let j of [-1,1]){
      p.line(hx+4*j,hy-5,hx+j*8,hy-11,'m',2);
      p.stamp(hx+8*j-2,hy-12,'..m..m/j.m..j/.jjjj/..mj');
    }
    if(n===4||n===6)for(let i=-1;i<=1;i++){
      raw.stamp(hx-2+i*5,hy-10-2*!i,'.w.w/wwrww/.ryr/.wrw');
    }
    if(n===5) {
      raw.stamp(hx-7,hy-13,'......wwww/....oooowwoo/..owwooooooor/.oowwoowwoorr/oooooowwoorrr/rrrrrrrrrrrrrr/.yggygyggygyg');
    }
    if(n===6)raw.stamp(hx-4,hy-15,'g...g...g/gg.gyg.gg/.ggggggg/.gcyyycg');
    return tip;
  });


// The masked copy appears only during deployment. Multiple masks hint at
// the Double and the Changeling. An ally-copy carries the second face close.
family('doppelganger dop_mirror dop_double dop_legion dop_under dop_stand dop_body',
  craft?[28,31,30,33,30,30,32]:[22,23,24,26,23,24,24],'dfsvi',['','bgsyc','dbscb','zgyvc','ztwgc','efsgc','ecytg'],
  (p,n,{t,step,heel,wind,strike,hit,raw,settle,flinch})=>{
    const x=Q(step+strike*3-wind+2*flinch),y=Q(-abs(step)+hit+sin(t*3)*.75);
    const drift=Q(2*sin(t*1.7)+4*hit+3*settle+3*wind);
    const mask=(u,v)=>{
      if(craft)p.stamp(u-7,v-7,'....ffsssss/...ffsswwwww/..ffsfswwwwww/.ffffdswwwwwss/ffdfddswwwwwws/ffddddswwwwwws/ffdddsswkkkwws/ffvvvdswwkkkws/.fvdddsswwwwss/.ffdddswwwwwws/..fdddswwwwss/..fdddswwwwss/...ddkskkkks/....ddsswws/.....ddsss/......ds');
      else p.stamp(u-5,v-5,'..ffssss/.fffsswws/fffdsswwws/ffddsswwww/ffddddwwww/ffvvdskkkw/.fddswwkww/.fddswwwws/..ddswwws/..dkskkks/...dswws');
    };
    if(n===2||n===3||n===6){
      mask(x-(craft?9:6)-drift,y-(craft?17:14)+sin(t*4)+settle*2);
      p.stamp(x-10,y-9,'fffffd/fddddd/dd..dd');
      if(n===3)mask(x+(craft?9:6)+drift,y-(craft?17:14)-sin(t*4)-settle*2);
    }
    for(let d of [-1,1]){
      const fx=d*((craft?4:3)+2*step),fy=-3-2*max(0,d*heel);
      p.line(x-2+d,y-7,fx-1,fy,d===1?'f':'d',3);
      p.stamp(fx-1,fy,'dd/ddd/dddd');
    }
    p.stamp(x-5,y-12,'..sfffffs/.sfddfffss/sffddffvffs/sffddfvfvfs/ff.ddfvfv.f/dd.dffvvv.ff/..dddffvff..d/..dddfffff/..dd..f.ff');
    if(craft){
      for(const side of [-1,1]){
        const hand=x+side*(8+5*wind)+strike*(side>0?8:3),v=y-8+side*step-7*strike-3*hit;
        const elbow=x+side*7+4*strike,lift=y-10+side*3*step;
        limb(p,x+side*3,y-14,elbow,lift,4,'d','f','s');
        limb(p,elbow,lift,hand,v,4,'d','f','s');
        p.stamp(hand-2,v-2,side<0?'s...s/.s.sf/.sssff/.ffdf/..dd':'f...s/ff.ss/ffsss/.dff/..dd');
      }
      p.stamp(x-7,y-16,'sff........sff/.sff......ssf/.ssfs....ssff/.dfsff..ssfdf/..dfffvvfffd/..dddfvvidd/..ddfivvidd/..ddfiividd/..dfiiiifdd/..dfffffddd/.dfff..fddds/dff......dds');
    }
    const maskY=y-(craft?22:17)-3*hit+settle;
    mask(x+2*flinch,maskY);
    if(sin(t*3)>.93)p.box(x+2*flinch+1,maskY,3,1,'v');
    if(craft&&n===1){
      const h=x-11+5*strike,u=y-14-3*strike+step;
      raw.line(h,u,h+2,u+7,'j',2);
      raw.stamp(h-4,u-8,'...gggg/..gywsgg/.gwccwwgg/.gcswwccg/.gcwwcccg/.gwcccccg/.ggcccbgj/..gggggj/...jjjj');
    }
    if(n===1){
      raw.stamp(x-1,craft?maskY-7:y-22,'gggg/.scssg/.scccs/..swcs/.kkkks/.kwcks/..kksg/.scsg/.ssg/.gg');
    }else if(n===2||n===3){
      raw.stamp(x-4,craft?maskY-9:y-22,'w...ww/.ww..ww/.sw..sw/..s..s');
      if(craft&&n===3)raw.stamp(x-7,maskY-10,'...g..w...g/.g.gygyggyg.g/.ggggyygggyg/..jjgyygjjj');
      else if(n===3)raw.stamp(x-5,y-26,'g....g...g/gg..gyg.gg/.gggggggg/.yggggggy/..gggggg');
    }else if(n>=4){
      p.stamp(x-7,y-13,'ss.........ss/.ss.......ss/..ss.....ss/...ssvvvss/....svvvs/.....svs');
      if(craft&&n===4)for(const d of [-1,1]){
        const edge=x+d*10;
        p.line(x+d*4,y-12,edge,y-18,'d',3);
        p.line(x+d*5,y-12,edge,y-20,'s',2);
      }
      if(n>=5){
        p.stamp(x+(craft?5:2)+strike*4,y-13,'....s/.sssssff/ssfvvvff/sffvvvff/sffvvvff/sffvvvff/.sfvvvf/.sfvvvf/..sfvf/...sf');
        if(n===6)raw.stamp(x+(craft?6+strike*4:3),y-12,'..y/..g/yygyy/..g/..g');
      }
    }
  });

family('crypt crypt_ossuary crypt_catacomb crypt_mausoleum crypt_vault crypt_pit crypt_charnel',
  craft?[31,34,32,37,28,26,34]:[28,29,32,35,29,30,34],'sfdbc',['','wyfdl','sjmbg','ygjcr','wibdc','DCeol','ajmrl'],
  (p,n,{t,hit,raw,r,flinch,settle})=>{
    const open=r(.02,.42)-r(.54,.96);
    const y=Q(2*hit-2*open+settle),shake=Q(hit*sin(27*t)*2+flinch*2);
    const X=shake;
    // Footings stay fixed. Successive courses move with the lintel on impact.
    p.box(-15,-3,30,3,'d');p.box(-14,-4,28,2,'f');
    const arch=(x,y,width,height)=>{
      p.box(x-width,y+2,width*2, height-2,'d');p.box(x-width+1,y,width*2-2,height,'f');
      p.box(x-width+2,y+1,2,height-1,'s');
      p.box(x-width,y+3,width*2,1,'d');
      p.box(x-width-1,y,width*2+2,2,'s');
    };
    if(n===2||n===3||n===6) {
      for(let d of [-1,1]){
        const tx=16*d+Q(d*(open*2+hit)-flinch);
        arch(tx,-22+y,4,21);
        p.box(tx-2,-16+y,4,9,'k');p.box(tx-1,-15+y,2,6,'c');
        p.stamp(tx-4,-29+y,'....b/...bbb/..bbbdb/.bbbbbdb/bbbbbbbdd/fffffffff/sssssssss');
        if(n===6)spark(raw,tx,-27+y,t,1);
      }
    }
    arch(X,-20+y,12,17);
    if(craft&&(n===4||n===5)){
      // The vault sits under a thick slab. The pit's lintel has sunk
      // in the middle and its broken ends no longer meet.
      for(const d of [-1,1]){
        const u=X+(d<0?-15:0),top=y-(n===4?24:23)+(n===5&&d===1?2:0);
        p.box(u,top,15,5,'d');p.box(u+1,top,13,3,'f');p.box(u+1,top,13,1,'s');
        if(n===4)p.stamp(u+3,top-2,'..sssssss/.sswwssssf/ffddfffddf');
        else raw.stamp(u+3,top-3,'...D...C/..DD..CD/.CllCDCCl/BDDDDBBBB/BBk....k/..kk..k/..k...k');
      }
    }else{
      for(let i=0;i<9;i++)p.box(X-13+i,-20-i+y,26-2*i,1,'d');
      for(let i=0;i<9;i++)p.box(X-13+i,-21-i+y,26-2*i,1,'b');
      p.line(X-14,-21+y,X-6,-29+y,'s',2);
      p.line(X-5,-29+y,X+4,-29+y,'s',2);
      p.line(X+4,-29+y,X+12,-21+y,'f',2);
    }
    if(craft){
      for(const d of [-1,1]){
        const side=X+d*11;
        p.box(side-1,y-18,2,14,'d');
        p.box(side-1,y-17,1,12,'s');
        p.stamp(side-3,y-6,'..ff/.ffff/ssssss/ffddff');
        if(n===1){
          raw.line(X+d*5,y-31,side+d*3,y-25,'s',3);
          raw.line(X+d*5,y-32,side+d*3,y-26,'w',2);
          raw.line(side+d*3,y-25,side+d*4,y-9,'s',3);
          raw.line(side+d*3,y-25,side+d*4,y-9,'w',2);
          for(let j=0;j<3;j++)raw.stamp(side+d*2-2,y-20+4*j,'..ww/.wwww/swwwss/..ss');
        }
      }
      if(n===2)p.stamp(X-6,y-27,'...ssssss/..sffffffs/.sfddddddfs/sfdkkkkkkdfs/sfdkkkkkkdfs/ssfffffffsss');
      if(n===3)raw.stamp(X-8,y-37,'........y/.......gyg/......gggyg/....ggyggyygg/...gyygggggyyg/..ggygjgggjgygg/.jgygygjgjgygygj/ggggggggggggggggg/..jjjjjjjjjjjjj');
      if(n===6)for(const d of [-1,1])skull(raw,X+d*9,y-15);
    }
    if(painted){
      // Recess the doorway behind the lit lintel. The right face stays
      // in shade as the lid heaves up, with a step fixed at ground level.
      p.stamp(X-8,y-17,'....ssssssss/...sfffffffff/..sfdddddddddf/.sfdd........df/sfdd..........df');
      p.box(X+12,y-20,3,16,'d');
      for(let j=0;j<4;j++)p.box(X+12,y-19+j*4,2,1,'f');
      p.box(-8,-3,16,2,'f');p.box(-7,-3,12,1,'s');
    }
    p.box(X-6,y-14,12,12,'k');p.box(X-4,y-16,8,2,'k');
    for(let j=0;j<5;j++)for(let d of [-1,1])p.box(X+d*9-2,-16+j*3+y,4,1,'d');
    if(n===1||n===2||n===3){for(let d of [-1,1])skull(raw,X+d*9,y-14)}
    if(!craft&&n===3)raw.stamp(X-6,y-35,'g.....y.....g/g....gyg....g/gg.g.gyg.g.gg/.ggggggggggg/.ggrgyyygrgg/..ggggggggg');
    if(!craft||n!==4&&n!==5)skull(raw,X,y-23);
    if(n===4){
      p.stamp(X-7,-17+y,'....ssssss/..ssfsssfsss/.ssfssssssfs/.sfsfffssssfs/ssfsssffssfss/ssfssffsssfss/ssfssffsssfss/ssfssffsssfss/ssfsssffssfss/ssfssffsssfss/ssfssffsssfss/ssfssffsssfss/ssfssffsssfss');
      if(craft){
        raw.line(X-12,y-11,X+12,y-11,'j',3);
        raw.line(X-12,y-11,X+12,y-11,'g');
        raw.stamp(X-5,y-17-4*open,'...gggg/..gyyyyg/.gg....gg/.gg....gg/gyyyyyyyyg/gyyggggggg/gyggkkgggj/gggkkkkggj/ggggkkgggj/jjggkkggj/.jjjjjjj');
      }else raw.stamp(X-5,-13+y,'gggggggggg/gggggggggg/...gyyg/...gkkg/...gyyg/...gggg');
    }else{
      if(sin(t*4)<.91){p.box(X-4,-11+y,3,2,'c');p.box(X+1,-11+y,3,2,'c')}
      const h=sin(t*5)*1.2;
      p.stamp(X-4,-6+h,'..s.s/s.s.s.s/sssssss/.sssss');
    }
    if(n>=5){
      raw.stamp(X-9,-6,'..l............l/.Dl....D......lD/llDDD.DllD.DDDllDl/BDDDDDDDDDDDDDDDDDB');
      raw.stamp(X-3,craft&&n===5?y-20:-26,'..CC../.CCCDDC/.BkkDCk/.BkCDCC/..CCBCC/..BB.B');
    }
    if(open>.06){
      // Light rises up the arch. Fingers clear the sill before the
      // summoned fighter steps onto the field.
      const h=Q(open*10),gap=Q(open*4);
      p.box(X-gap,y-4-h,gap*2,h,'b');
      p.box(X-gap,y-5-h,1,h,'c');p.box(X+gap,y-5-h,1,h,'c');
      if(open>.5)skull(raw,X,y-h-1);
      for(const d of [-1,1])raw.stamp(X+d*5-2,-4-h*.49,'w.w.w/w.w.w/sssss/.sss');
    }
    if(hit>.15||settle>.3)for(const d of [-1,1]){
      p.box(X+d*(12+4*settle),y-21+9*settle,2,2,'s');
      p.box(X+d*(11+5*hit),y-16+10*settle,2,3,'f');
    }
  });

// A torn sleeve and the color of the scarf tie the two sides of each werewolf
// together. The human pose walks upright. The changed one bounds on all fours.
const villagers='werewolf wolf_howler wolf_alpha wolf_moonmad wolf_scent wolf_maneater wolf_lycan';
const wolfColors=['','bcihd','fsyfd','bwscd','rnfhd','rjfma','nzpgy'];
const wildblood=craft&&window.FO.flags.redraw;
// Keep the same fur trim, pendant and headdress on both sides of
// the transformation. The throat of a howler stays in the light.
function packMark(p,n,x,y,wind){
  if(n===1)p.stamp(x-10,y-3,'...w/..ws....w/.wws..wwww/swwwwwwwwssss/sswwwwssssssff/.sswssfffffff/...sfffd');
  if(n===2||n===3){
    p.stamp(x-9,y-4,'w................w/ww.......w......ww/wss.....wyw....ssw/.wss...wygyw..ssw/.swwssswgggwsssws/.ssfffgggygggfffs/..ffssfgwggfssff/...fffffgggffff');
    if(n===3)p.stamp(x-1,y-9,'...ccc/..cww/.cww/cww....c/cww...cc/.cwwwcc/..cccc');
  }
  if(n===6){
    p.stamp(x-10,y-5,'......zzzzzz/....zzppppppzz/...zpvvvvvvpppz/..zpvppppppppppz/.zpvvppppppppppz/ppvvppppppppppppp/pppppzzzzzzzzzppp/pppzz...........pp/ppp..............p');
    p.stamp(x-13-Q(wind*3),y-5,'...ppzzzzz/..pppppzz/..zzpzz/.zppz/zppz/zz');
  }
}
function moonfolk(p,n,{t,w,step,heel,wind,strike,hit,raw,settle,flinch,back,alt}){
  const call=n===1||n===3,big=n===5,low=n===4,lord=n===2,mage=n===6;
  const rise=call?2:big?0:low?-2:lord?1:0,spread=big?7:lord||low?6:5;
  const x=Q(step+3*flinch+(low?6:3)*strike-3*wind+back);
  const y=Q(-2*abs(step)+1.4*hit+(big?3:2)*wind+settle+back-.6*sin(t*3));
  const chest=min(-16,y-19-rise),hx=x+Q((low?5:big?3:1)+2*strike+2*flinch-2*wind),hy=chest-15+Q((call?-2:2)*wind+hit+strike);
  for(const j of [1,-1]){
    const lifted=max(0,j*heel);
    const sole=-4-Q(4*lifted+(j===1?wind*(low?4:2):0));
    const foot=Q(j*(spread+4*step)+(j===1?4*strike:-2*settle));
    const knee=Q((foot+x)*.5+3*lifted+wind+j),joint=sole-4;
    limb(raw,x+j*3,y-11,knee,joint,6,'G','M','N');
    limb(raw,knee,joint,foot,sole+1,4,'G','M');
    raw.stamp(foot-2,sole,lifted>.6?'NNM/NNMM/.MMNM/.GGGG':'NNM/.MNNN/MMNNNM/GGGGGGG');
  }
  const sash=x-13-Q(4*w+3*strike+3*flinch);
  const knot=chest+Q(1.6*sin(t*5)-3*strike-3*back+(low?4:0));
  limb(p,x-3,chest,sash,knot,big?6:4,'b','r');
  p.stamp(sash-6,knot-2,call?'..rrrrrrr/.rrbbbbbb/rbb....rr/.....rrrb/..rrrbb/rrrb':'...rrrrrr/.rrrbbbr/rbb...b/b');
  function fist(near){
    const jab=(near===!!alt)?strike:0;
    const edge=near?-1:1;
    const hand=Q(x+(near?-6:12)+jab*(near?24:8)+edge*3*step-wind*4+(big?edge*3:0));
    const level=min(-5,chest+Q((near?9:6)-(near?5:0)*jab+(call?-5:low?3:0)-2*wind-4*hit+2*back+step*edge));
    const ex=Q(x+edge*(big?12:9)+jab*(near?15:2)-2*wind),ey=chest+Q(8-3*jab-2*wind+(call?-3:0));
    limb(p,x+edge*4,chest+1,ex,ey,big?8:5,'M','j','a');
    limb(raw,ex,ey,hand,level,big?6:4,'m','x','h');
    if(lord)raw.stamp(ex-3,ey-2,'.sssss/sswwsss/ffsssff/.dfffd');
    raw.stamp(hand-2,level-2,big?'..qqhhh/.qqhhhxx/hhhxhxhx/hhhxxxmm/.hhxxxx/..mmmm':mage?'...hh.h/hhxhxh/.hhhhx/..xxx':'.qhhh/qqhhx/hhxhx/.xxm');
  }
  fist(false);
  if(big||lord){
    oval(p,x,chest+3,11,7,'M');
    oval(p,x-1,chest+2,10,6,'j');
    p.stamp(x+5,chest-2,'..aaa/.aajj/aaajjj/aajjjj/jjjjjM/jjjMM');
  }
  p.stamp(x-6,chest,'..MjjjjjjjjM/.Mjjjjjaaaaj/MjaajjjaaajjM/MjaajMjjjaajM/MjjjMMjjjjajM/MjjMMjjjjjajM/.jMMjjjjjjjj/..MMjjjjjjj/..MMjjjjjjj/..GGGGggGGG/..MMMgggMMM/.MjjjjjjjjjM/MjjjMMjjjjjjM/MjM....MM..jj');
  if(call||lord)raw.stamp(x-12,chest-8,'s....s...ss/.ss..sw.sww/.swwswwwwww/.swwwwwsswws/sswswwwsswss/.ssswssssss/..ffsssssf/...fffffff/....ssfff');
  if(mage)p.stamp(x-8,y-14,'rrrrrrbb/rrrbbbb/bbbrrrb/rrrbbb/rrrrbb/rrrb/rrrb/rrb/rb/r');
  // Side-lit ear, projecting nose and beard line leave the mouth visible.
  raw.stamp(hx-7,hy,
    '.....MMMMMM/...MN4444NNNM/..M444444NNNNM/.M4NNNNN4NNNNNM/MNNNNNNhhqqhNNM/MNNMNNhhqqqqhhM/MMMMNhMMMhhMMMM/xhMMNhhhhhhwKK/xxMMNhqhhhhwKKhh/.xMMNhhhhhxqhhh/.MMNNhhhNNNNMM/.MMNNNNNNhhhM/..MMNNNhhhhM/...MMNNNNNNM/.....MMMMMM');
  raw.stamp(hx+2,hy+6,'MMMMM/hwkk/hwkkh');
  if(call)raw.stamp(hx+1,hy+9,'hqqhhh/.NNNNNN/.Gwwwww/.Grrrn/..NNNN');
  if(hit>.35)raw.stamp(hx+3,hy+7,'MMMMM/hqhq');
  if(low)raw.stamp(hx+4,hy+8,'..hh/.hqx/..x/..r');
  if(big)raw.stamp(hx-5,hy+9,'MNNNNhqqqqhh/MnnNNNNNNNNNNN/MNNNNNNwwwwwNN/.MNNNhhhhhNNN/.MMNNNNNNNNNM/..MMMMMMMMMM');
  packMark(raw,n,hx,hy,wind);
  p.stamp(x-6,chest+1,'rr..rrrr..rr/rrrrrrrrrrrrr/.brrrrrrrbbb/..bbbbbbbb');
  if(n>=5)raw.stamp(x-2,chest+3,'w..w..w.ww/wwwwwwwwww/.ssrs..ss/..rr');
  if(call)raw.stamp(x+4,chest+3,'..y/.yw/.yw/.ywy/.yyy');
  fist(true);
}
// Scarf and headgear carry through the transformation. The maneater's
// squared jaw and the Howler's high ruff read in both silhouettes.
function wolfCrest(raw,n,x,y){
  if(n===2||n===3){
    raw.stamp(x-7,y-2,'s............s/swsssssssssssw/swwwsfgfswwwws/.fffgwywgffff/..fffgwgfff/...fffgfff');
    if(n===3)raw.stamp(x-4,y-5,'..cc/.cww/cc...c/c...cc/.cccc');
  }
  if(n===6)raw.stamp(x-8,y-4,'....zzzzzzz/...zppvvvpppz/..zpvvpppppppz/.zpppppppppppp/zppvvvvvvvvpppp/ppp..p...p..ppp/pp..........p');
}
function townsfolk(p,n,{t,w,step,heel,wind,strike,hit,raw,settle,flinch,back,alt}){
  const low=n===4,heavy=n===5,howl=n===1||n===3;
  const x=Q(step-2*wind+4*strike+3*flinch),y=Q(-1.2*abs(step)+.5*sin(3*t)+hit+2*wind+settle+(low?1:0));
  for(const d of [1,-1]){
    const fx=d*(4+4*step+2*strike),fy=-3-max(0,d*heel)*4,knee=.5*(x+fx)+1+2*w;
    limb(raw,x+d*2,y-9,knee,y-6,5,'G','M','N');
    limb(raw,knee,y-6,fx,fy,4,'G','M');
    raw.stamp(fx-2,fy,'MNNM/GMMNM/GGGGGG');
  }
  function sleeve(u,v,hand,lift,near){
    limb(p,x+(near?-4:4),y-16,u,v,5,'M','j','a');
    limb(raw,u,v,hand,lift,4,'m','x','h');
    raw.stamp(hand-2,lift-2,heavy?'.hhhh/.qqhh/qqhhhh/xhhxxx/.xxxx':'.hhh/qqhhh/xhhxh/.xxmm');
  }
  const jab=alt?0:strike;
  sleeve(x+7+3*jab,y-9-5*jab,x+12+6*jab+2*step-2*wind,y-13-2*wind-(low?0:2)*jab-2*hit+(alt?3:0)*strike,false);
  p.stamp(x-6,y-19,'..MjjjjjjjjM/.Mjjjjjaaaaj/MjaajjjaaajjM/MjaajMjjjaajM/MjjjMMjjjjajM/MjjMMjjjjjajM/.jMMjjjjjjjj/..MMjjjjjjj/..MMjjjjjjj/..GGGGggGGG/..MMMgggMMM/.MjjjjjjjjjM/MjjjMMjjjjjjM/MjM....MM..jj');
  const hx=x+Q(2*flinch+3*strike+(low?4:1)),hy=y-31+Q((low?1:0)+2*hit+strike);
  raw.stamp(hx-7,hy,'.....MMMMMM/...MNN444NNNM/..MN44NNN4NNMM/.MN44NNMNhNNNNM/MNNNNNNhhqqhhNM/MNNMNNhhhqqhhM/MMMMNhMMMhhMMM/xhMMNhhkkhhkkh/xxMMNhhkkhqqhh/.xMMNhhhhhxqh/.MMNNhhMMNNMM/.MMNNNNNMhhNM/..MMNNNhhhhM/...MMNNNNNNM/.....MMMMMM');
  if(low)raw.stamp(hx+4,hy+8,'..hh/.hqx/..x/..r');
  if(heavy)raw.stamp(hx-5,hy+10,'MnnNNNNNNNNNN/MNNNNNNhhhhNN/.MNNNhhhhhNNN/.MMNNNNNNNNNM/..MMMMMMMMMM');
  if(howl)raw.stamp(hx-11,hy+6,'s....s/.ss..sw/.swwsww/.swwwwws/sswswwwss/.ssswssss/..ffsssff/...fff');
  wolfCrest(raw,n,hx,hy);
  const turn=x-12-3*w-2*strike,up=y-17+sin(t*5)-3*back-3*strike;
  limb(p,x-3,y-16,turn,up,4,'b','r');
  p.stamp(turn-5,up-2,'...rrrrrr/.rrrbbbr/rbb...b/b');
  p.stamp(x-6,y-16,'rr..rrrr..rr/rrrrrrrrrrrrr/.brrrrrrrbbb/..bbbbbbbb');
  if(n>=5)raw.stamp(x,y-17,'w..w/wwww/.sr/..r');
  if(howl)raw.stamp(x+1,y-16,'..y/.yw/.yw/.ywy/.yyy');
  const punch=alt?strike:0;
  sleeve(x-9+12*punch-2*wind,y-10-3*punch-2*wind,x-6-3*step+22*punch-4*wind,y-8-8*punch-5*wind-3*hit-4*back,true);
}

family(villagers,wildblood?[32,36,36,40,32,34,36]:craft?[29,30,32,33,30,31,32]:[22,22,24,25,23,23,24],'rbjfG',wolfColors,
  wildblood?moonfolk:craft?townsfolk:(p,n,{t,step,heel,wind,strike,hit,raw,settle,flinch,back,alt})=>{
    const x=Q(1.25*step-2*wind+3*strike+3*flinch),y=Q(-1.6*abs(step)+.6*sin(3*t)+hit+2*wind+settle);
    for(let d of [-1,1]){
      const u=d*(3+3*step+2*strike),v=-3-max(0,d*heel)*3;
      p.line(x+d-2,y-8,u-1,v,'m',3);p.stamp(u-1,v,'mm/GGG/GGGG');
    }
    p.stamp(x-5,y-14,'..mmmmmmm/.jjjjjjjjj/.jyjjjjjjjj/jajjjjjjjjj/jjjjjjjjjjj/.jjjjjjjjj/...jjjjjj/..GGggGGG/..jjjjjjj/.jjj..jjjj');
    p.stamp(x-5,y-22,'...GGGGG/.GGmmmmmm/GGmmjjmmmm/Gmmyhhhjjm/Gmmhhkkhhk/hmmhhkkhhk/.mmhhhahhh/.Gmhmmmmmm/..Gmmmmhh/....mmmmm');
    const arm=x+6+strike*(alt?2:6)-3*step-3*wind-2*flinch,up=y-8-7*wind-5*strike-4*hit;
    p.line(x+4,y-12,arm,up,'j',2);
    p.stamp(arm,up-1,'hh/.hhh/.aa');
    const fist=x-6-3*step+strike*(alt?16:1)-4*wind,elbow=y-7-7*hit-4*wind-6*strike-3*back;
    p.line(x-5,y-12,fist,elbow,'m',3);
    p.stamp(fist,elbow,'hhh/hha');
    p.stamp(x-8-3*strike+2*flinch,y-15+sin(t*6)-3*back,'...rrrrrrrrr/.rrbrrrrrrrrb/rrrb..rrrb/rb.....rb');
    if(n===1||n===3)raw.stamp(x-3,y-13,'..y/.yw/.yw/.ywy/.yyy');
    if(n===2||n===3){
      raw.stamp(x-6,y-24,'s.........s/swwwwwwwwss/sfffgfffsfs/fffgwgfffff/.fffgfffff');
      if(n===3)raw.stamp(x-6,y-25,'..cc/.cww/cc...c/c...cc/.cccc');
    }
    if(n===4)raw.stamp(x+2,y-15,'rrro/.nrrn/..nn/..r');
    if(n>=5){
      raw.stamp(x-3,y-12,'wwwwww/wwrrww/wsnrws/wwwwww/.ssss');
      if(n===6)raw.stamp(x-6,y-24,'...zzzzzz/..zppppppz/.pvvppvvppp/vvpppppppppp/pppppppppppp/p..p.....ppp');
    }
  });
function changeling(p,n,{t,w,step,heel,wind,strike,back,hit,raw,settle,flinch,alt}){
  const low=n===4,heavy=n===5,howl=n===1||n===3;
  const x=Q(5*strike-4*wind+step+3*flinch),y=Q(-4*max(0,step)+hit+3*wind-2*strike+2*settle);
  const tipY=y-15+sin(5*t)*2-2*w+4*wind-3*strike+3*back;
  limb(p,x-8,y-12,x-17,tipY,6,'d','f','s');
  p.stamp(x-24,tipY-7,'s/sf/sff..f/.ssfff/.ssfffff/..sffffff/...sfffffd/...dffffffd/.....ddd');
  for(let d of [1,-1]){
    const fx=d*(4+4*step+strike)-2*strike-8,fy=-4-max(0,d*heel)*4-2*strike;
    limb(p,x-7,y-11,fx+1,fy-5,6,'d','f','s');
    limb(p,fx+1,fy-5,fx-2,fy,4,'k','d','f');
    talon(raw,fx-4,fy);
  }
  limb(p,x-8,y-14,x+2,y-18,11,'d','f','s');
  p.stamp(x-10,y-23,'..........fff/.......fffffff/.....ffssssfffdd/..ffffssffsfdfddd/.fffssffffffdfddd/.fsfffffffddffddd/fffdffffffddfffdd/fffdffffddddffdd/ffddddddddddddd/.ddd....dddddd/........ddddd');
  if(howl||n===2||n===6)p.stamp(x-10,y-27,'...f....f/.f.ff.sff/..fsffffd/.fsffssffff/ssffddfffff/..ddfffdf/...ddf');
  const far=x+11-3*step-5*strike,fy=y-5-3*wind-3*max(0,heel);
  limb(p,x+4,y-15,far,fy,5,'k','d');
  talon(raw,far-3,fy+1);
  const hx=Q(x+6+7*strike+3*flinch+(low?3:0)),hy=Q(y-31+(alt?-1:2)*strike+wind-2*hit+3*back+(low?3:0));
  limb(p,x+2,y-18,hx,hy+8,9,'d','f','s');
  if(howl)raw.stamp(x-7,y-23,'s....s/.ss..sw/.swwsww/.swwwwws/sswswwwss/.ssswssss/..ffsssff/...fff');
  const open=Q(2*wind+2*strike+2*hit+(heavy?1:0));
  p.stamp(hx+1,hy+13+open,heavy?'dkkkGkkkwwk/ffGrrrGfffs/ssffssfffs/.sddfffff/..ddffff/....ddd':'dkkkGkkwwk/sssssfffff/.sffffff/..ddddd');
  p.stamp(hx-7,hy,'f..........f/sff.......ff/sfff.....fsf/fsdff.fffsdf/.fsdffssffff/.fffffssssff/.fffffddfffdf/fffdfffkkkfff/ffddffkkgkkfdff/.dddfffkgyfsssffkkk/.ddfffssssswwwsskkk/ddffsswwwsssssffkk/.dffskkwkkkkkkwwd/..fs...w......w');
  if(low)raw.stamp(hx+8,hy+10,'..kkk/..kkk/..rr/..r');
  if(n>=5)raw.stamp(hx+3,hy+12,'nnr..r/.nr..r/..r');
  wolfCrest(raw,n,hx,hy+2);
  p.stamp(x-6,y-18,'rr..........rr/.rrrrrrrrrrrrr/.bbbrrrrrrrbb/rb..bbbbbbbb/r');
  if(n>=5)raw.stamp(x-4,y-19,'ww.ww.ww/wwwwwwww/..sss./..nrn');
  const arm=x+3+strike*(low?11:16)-4*step-5*wind-3*flinch+4*back;
  const claw=y-5-(low?0:alt?5:1)*strike-7*wind-5*hit-2*max(0,-heel)+back;
  const elbow=x-3+11*strike-4*wind,up=y-10-4*wind+(alt?-1:2)*strike;
  limb(p,x,y-15,elbow,up,7,'k','d','f');
  limb(p,elbow,up,arm,claw,6,'k','d','f');
  if(strike>.4)raw.stamp(arm-2,claw-2,'...ssww/.ssssssww/ssssswww.w/sssssssw/.ffsswww/.......ww');
  else talon(raw,arm-2,claw+1);
}

// Each branch changes the angle of the spine between the planted hocks
// and the moving shoulders. The hunting branch follows its nose. The
// other branch lifts the throat and braces the wrists to call the pack.
function nightPack(p,n,{t,w,step,heel,wind,strike,back,hit,raw,settle,flinch,alt,r}){
  const scent=n===4,big=n===5,howl=n===1||n===3,alpha=n===2,curse=n===6;
  const pounce=r(.24,.42)-r(.44,.67),pant=sin(t*5);
  const arch=howl?8:curse?6:alpha?4:scent?-4:big?1:0;
  const coil=Q((scent?6:3)*strike+3*flinch-3*wind+2*step);
  const rise=Q(-3*max(0,step)+2*hit+2*wind-2*pounce+back);
  const hip=coil-9-Q(3*pounce+2*step),backY=min(-11,rise-13-Q(2*step));
  const chest=coil+2+Q(4*strike+step+2*flinch),neck=min(-12,rise-18-arch+Q(arch*strike+3*wind+1.5*pant));
  const ex=hip-11+Q(2.5*sin(t*4)-2*strike-3*step);
  const ey=min(-6,backY+Q(3*sin(t*5)-5*wind-5*hit-4*back+(alpha?-6:howl?6:big?2:0)));
  limb(p,hip,backY+1,ex,ey,6,'d','f','s');
  if(alpha||curse)p.stamp(ex-7,ey-12,
    '....s/....ss/.s..ssf/sfs.sssf/sffsffff/sffsssfff/.sfffsfffd/.sffffffffd/..sfffffddd/...sffffdddd/....ffddddd/....ddd');
  else p.stamp(ex-6,ey-7,big?'sf/ssf./.sfffs/.sfffffff/..sffffffdd/..dfffffffdd/....ddffffdd/.....dddddd':
    's/sf/sff..f/.ssfff/.ssfffff/..sffffff/...sfffffd/...dffffffd/.....ddd');
  function hind(near){
    const j=near?-1:1,lift=max(0,-heel*j);
    const foot=-9+j*(5+Q(5*step))+Q(-3*pounce+2*settle);
    const toe=-5-Q(4*lift+2*pounce),knee=hip+Q(j*4+4+2*lift);
    const hock=foot-3,high=toe-3-Q(lift*2);
    limb(p,hip+j*3,backY,knee,backY+4,big?9:7,'d','f','s');
    limb(p,knee,backY+4,hock,high,5,'k','d','f');
    limb(p,hock,high,foot,toe,4,'k','d','f');
    raw.stamp(foot-2,toe,near?'.ffs/.fsssff/ffssssss/ffswssww/.fw..w.w':'.ddff/.fffff/dffffsf/ddffsfs/.dd.s.s');
  }
  hind(false);
  limb(p,hip,backY,chest,neck,big?15:11,'d','f','s');
  oval(p,chest-1,neck,big?11:alpha?10:7,big?10:8,'d');
  oval(p,chest-3,neck-2,big?9:alpha?8:6,big?8:6,'f');
  p.stamp(hip-4,backY-7,'....ssfff/..ssfffsf/.ssffffff/sfffsffffd/sfffffffdd/ffffffddd/ffffddd/ffddd');
  hind(true);
  if(alpha||big||curse)p.stamp(chest-15,neck-11,
    '..s..s..s..s/..ss.sffss..ss/...sssfsssffssf/.s.sfffsfffffffd/..ssssfffffffdfffd/ssfffsfffddddddd/.fffffffddfddd/..ffffddddd/..d..dddd');
  if(big){
    p.stamp(chest-11,neck-6,'ssff..ff/.ssfff/..ssffff/.s.sfff/..s.sff/.....ff');
    raw.stamp(chest-8,neck-7,'..n...n/.nr..n/.r..nr/r..n');
  }
  function wrist(near){
    const j=near?-1:1,lead=near!==!!alt;
    const slash=lead?strike:0,load=lead?wind:0;
    const lift=max(0,j*heel);
    const foot=Q(7+5*j+5*step*j+4*strike+19*slash+3*flinch-4*load+4*back);
    const paw=-5-Q(4*lift+(curse?5:0)+(big?6:9)*load+(alt?6:scent?0:big?2:3)*slash+5*hit+2*pounce);
    const root=chest+(near?-3:3);
    const elbow=Q((root+foot)*.5-3-3*load+3*slash),bend=Q((neck+paw)*.5+2+back);
    const lit=near?'f':'d',rim=near?'s':'f',shade=near?'d':'k';
    limb(p,root,neck,elbow,bend,big?9:7,shade,lit,rim);
    limb(p,elbow,bend,foot,paw,big?8:6,shade,lit,rim);
    if(big||alpha)raw.stamp(elbow-4,bend-1,big?'..NNMM/.NMmmNM/MMnnnnMM/.NMMNNM':'..sswws/.wwsssssf/ssfffdddf/.dddddd');
    if(slash>.32||curse){
      raw.stamp(foot-2,paw-2,'...ssww/.ssssssww/ssssswww.w/sssssssw/.ffsswww/.......ww');
    }else raw.stamp(foot-2,paw,near?'..fffss/.fssssss/ffsswwss/fswwssww/.w..w..w':'..dfff/.dfffsf/dfffssfs/ddfsfsfs/.ds..s.s');
  }
  wrist(false);
  const call=howl?max(wind,(1-strike)*(.55+.4*sin(t*3))):0;
  const hx=chest+Q((scent?10:howl?3:6)+5*strike+2*flinch-3*call);
  const hy=min(-22,neck-13+Q(3*back-2*hit+(scent?7:0)+(alt?-2:-1)*strike-3*call));
  limb(p,chest,neck,hx,hy+8,big?13:10,'d','f','s');
  if(howl){
    raw.stamp(hx-10,hy+6,
      's.....s/.ss..wws/.wws.wwss/..wwwwwsss/.swwwwwwssss/sswwwwwwwwss/.sssswwwssws/..ssssswwssw/..fssssswwws/....ffsswwwws/.....fs.swwws/......s..sws/..........ss/...........s');
  }
  p.stamp(chest-7,neck+1,'rr..........rr/.rrrrrrrrrrrrr/.bbbrrrrrrrbb/rb..bbbbbbbb/r');
  if(n>=5)raw.stamp(chest-5,neck+2,'ww.ww.ww/wwwwwwww/..sss./..nrn');
  const gap=Q(2*wind+2*hit+2*strike+call*2);
  if(call>.62){
    p.stamp(hx-6,hy,
      'f..........s/sf.......fss/sff....fffss/fsdf..ffsff.......kk/fsffsssssff.....sskkk/.ffffdddfff...wwsskkk/.fffddkkkffsswwwsskk/.fffdfkywsswwwsssk/.fffdffkkfssswwk/.ddffsswwwwwkkw/ddffsswwwwkkGH/.dfsswwkkkGrrH/..ffsskGHrrHH/....ssGGHrrrG/......GHHGkkw/......ssfffww/.......sffff/........dd');
    raw.stamp(hx+5,hy+13,'....w/.w..w/swsss/fffs');
  }else if(big){
    p.stamp(hx-9,hy-2,
      'ff............f/sff.......f..ff/sfff....ffsfff/.fsffffffssffff/.sfffsssssfffffd/..sffddfffffffddd/.sffffdddddffddddd/.ffddddffffddfffddd/ffddfffsffkkkffddddd/ddfffffffkgWkkffddddd/ddfssffffkkgkkfssfffd/.dfffsssssfffsssssskkk/.dffsssswwwwwwwwssskkk/ddffsswwwwwwwwsssskkk/..ffskwkkwwkkkkkkwwk/..df..w...w......w');
    raw.stamp(hx-1,hy+12,'GwwGHGwwwGHww/GrwHHrrrrrHw/GrrHHrrrrrH/GHIrrIIIIHH');
    p.stamp(hx,hy+13+gap,'w..kkGrrGkkk.w/wwkkkrrrkkkkww/swwwwsssswwwww/ssfffsfffssfff/ffffffffffdd/.fdddddddd/..ddddddd');
  }else{
    p.stamp(hx+1,hy+13+gap,'dkkkGkkwwk/sssssfffff/.sffffff/..ddddd');
    p.stamp(hx-7,hy,'f..........f/sff.......ff/sfff.....fsf/fsdff.fffsdf/.fsdffssffff/.fffffssssff/.fffffddfffdf/fffdfffkkkfff/ffddffkkgkkfdff/.dddfffkgyfsssffkkk/.ddfffssssswwwsskkk/ddffsswwwsssssffkk/.dffskkwkkkkkkwwd/..fs...w......w');
    if(gap>0)raw.stamp(hx+3,hy+13,'HGrrGW/.rnrG');
  }
  if(scent)raw.stamp(hx+8,hy+10,'..kkk/..kkk/..rr/..r');
  if(n>=5)raw.stamp(hx+3,hy+13+gap,'nnr..r/.nr..r/..r');
  if(hit>.35)raw.stamp(hx,hy+8,'kkkkk/fffff');
  packMark(raw,n,hx,hy+2,wind);
  wrist(true);
  if(howl)raw.stamp(chest-10,neck-6,'...w/.swws/wwwssww/.ssswwws/..fswwsws/...fsswws/....fsswws/......s.ss/.........s');
  if(n===1||n===3||big)p.stamp(chest-5,neck+1,'rr..rr/rrrrrrr/.bbrrbb/..bbbb');
}
family(villagers.split(' ').map(name=>name+'_beast').join(' '),
  wildblood?[31,40,36,42,29,35,37]:craft?[30,31,32,33,30,31,32]:[26,27,28,28,26,28,29],'rbjfG',wolfColors,
  wildblood?nightPack:craft?changeling:(p,n,{t,w,step,heel,wind,strike,back,hit,raw,settle,flinch,alt})=>{
    const x=Q(5*strike-4*wind+step+3*flinch),y=Q(-4*max(0,step)+hit+3*wind-3*strike+2*settle);
    p.stamp(x-17,y-14+sin(5*t)*1.5-2*w+4*wind-4*strike+3*back,'f......./.ff..f/.ssfff/..ssfff/...sdfffd/....ddfffd/......ddff');
    for(let d of [-1,1]){
      const fx=d*(5+5*step+2*strike)-3*strike,fy=-3-max(0,d*heel)*3-2*strike;
      p.line(x-3+d*5,y-10,fx-2,fy-3,'d',4);
      p.line(fx-1,fy-4,fx,fy,'f',2);
      talon(raw,fx-2,fy-1);
    }
    p.stamp(x-10,y-19,'..........fff/.......fffffff/.....ffssssfffdd/..ffffssffsfdfddd/.fffssffffffdfddd/.fsfffffffddffddd/fffdffffffddfffdd/fffdffffddddffdd/ffddddddddddddd/.ddd....dddddd/........ddddd');
    if(n===2||n===3||n===6)p.stamp(x-9,y-23,'...f....f/.f.ff.sff/..fsffffd/.fsffssffff/ssffddfffff/..ddfffdf/...ddf');
    const hx=x+3+6*strike+2*flinch,hy=y-25+(alt?-2:3)*strike+wind-2*hit+3*back;
    p.stamp(hx-4,hy,'f.......f/ff.....ff/fdf...fdf/ffdfdfdff/fffffssfff/ddffffddff/.ddffkkgkf/.dddfffddffs/.ddffsssssskk/.ddfsswwssssk/.dffskkkkkk/...sswwww');
    p.stamp(hx,hy+11+3*wind+strike+2*hit,'dkkwwk/sssff/..ff');
    if(n===1||n===3)raw.stamp(hx-3,hy+4,'..w/.ww/.w..w/.www');
    if(n===3)raw.stamp(hx-2,hy-3,'w....w/.w..w/.wwww/.cccc');
    p.stamp(x-4,y-15,'rr........rr/.rrrrrrrrrr/.bbrrrrrrb/rb..bbbb/r');
    if(n>=4)raw.stamp(hx+2,hy+10,'nnr..r/.nr..r/..r');
    if(n>=5)raw.stamp(x-6,y-18,'ww.ww.ww/wwwwwwww/..sss./..nrn');
    if(n===6)raw.stamp(hx-3,hy-3,'v....v....v/.v..vvv..v/.vvvvvvvvv/...pppp');
    const arm=x+6+strike*10-4*step-6*wind-3*flinch+4*back;
    const claw=y-7-(alt?9:2)*strike-8*wind-5*hit-2*max(0,-heel)+back;
    p.line(x-2,y-12,arm,claw,'d',4);
    talon(raw,arm-2,claw+2);
  });

// Perched gargoyles have folded wings and sit on a stone plinth. On waking
// each keeps its own masonry, opening the same wings into a broad arch.
// The Vigil's folded ribs enclose its ward. They open into swept wings as
// its feet tuck back. The Waterspout instead sits lengthwise on the ledge.
function rainCarving(p,n,awake,{t,step,wind,strike,w,hit,s,flinch,settle,back,raw}){
  const vigil=n===4,jet=s.breath||0,fly=awake?sin(10*t):0;
  // On the perch the first movement opens the wings and the stone eyelids.
  // Keep both sets of claws anchored until the airborne form takes over.
  const thrust=awake?max(strike,jet):.68*strike,pull=wind;
  const x=Q(awake?2*step+4*thrust+3*flinch-3*pull:flinch+thrust);
  const y=Q(awake?2*fly-3*pull+thrust+hit+settle:hit*.6);
  if(!awake){
    p.stamp(-15,-7,'..sswwwwwwwwwwwwwwwwwwwwwwssss/sswwssssssssssssssssssssssssssf/sfffffssffffffssffffffssfffffff/dffdffddffdfffddffdfffddffdffdd/.dfdffddffdfffddffddffddffdfdd/.dddddddddddddddddddddddddddd/ffssssssssssssswwssssssssssssff');
    if(vigil){
      p.stamp(-6,-9,'..sswwwwss/.sfwwsswwfs/ffwsfssfswff/dfsfwwwwfsfd/.dfswwwwsfd/..dffffffd/...dddddd');
    }else{
      p.stamp(-19,-10,'......wwwwwwwwww/....wwsssssssssf/..ssfffdddfffffd/sffffffdfddfddd/ddffddddddddd/..ddfffdddd/....dddd/.sssssf/ffffff');
    }
  }
  // Separate the arch, mantle and hooked tips. Stagger the two wings when
  // the body turns into its side-on water jet.
  function arch(side){
    const lead=side>0;
    const root=x+(vigil?side*4:lead?2:-7),base=y-17;
    const u=Q(root+(vigil?side:1)*(awake?(vigil?10+5*pull:lead?-9:-15):(vigil?7:lead?-3:-6)));
    const v=Q(y-(vigil?26:23)+fly*7-3*pull+2*thrust-3*hit+settle*4);
    const lift=awake?fly*6-2*pull+7*thrust:0;
    for(let i=3;i>=0;i--){
      const wing=vigil?side:awake?-1:1;
      const reach=awake?(vigil?18:14)-3*i+3*back:
        vigil?5-i+thrust*7:-6+2*i-8*thrust;
      const tip=Q(u+wing*reach),high=Q(v+(awake?4+3*i+lift:13+i));
      limb(p,u,v,tip,high,5,'d','f','s');
      p.line(tip,high,tip+wing*3,high+2,'d',2);
      p.line(tip,high-1,tip+wing*3,high+1,'s');
      if(!vigil)p.line(u,v,tip,high,i%2?'f':'w');
    }
    limb(p,root,base,u,v,6,'d','f','s');
    if(vigil){
      p.stamp(u-4,v-9,'....w/...wws/..wwss/..wsssf/.ssffssf/sffddffs/sfdddfsf/ssffsssf/.sswwssf/..swwsf/..sfff');
      p.line(u,v,root,base,'w');
    }else{
      p.stamp(u-7,v-7,'ww/ssws/.swws/.sswwss/..ssffss/..sffffss/...sffffsf/....ddfff');
      p.line(u,v,root,base,'s');
      p.line(u-1,v+1,root-1,base+1,'f');
      raw.stamp(u-2,v-1,'..c/.ci/ib');
    }
  }
  arch(1);
  if(vigil)arch(-1);
  for(const d of [-1,1]){
    const foot=x+(vigil?d*6:d*9-2)+(awake?4*thrust-5*w-3*pull:0);
    const up=y-(awake?6+3*w+3*pull+3*hit+(d>0?2*thrust:0):10);
    limb(p,x+d*3,y-14,foot,up,6,'d','f','s');
    p.stamp(foot-3,up,'.ssssff/ssffsfss/wwfwwfww/w..w..w');
  }
  if(vigil){
    p.stamp(x-9,y-23,'....wwwsssss/..wwsffssffssww/.wsffdssssffdsww/sffddsswwssddfffs/sfddsswwwwssddffs/ssffswwsswwsfffss/ssffswsssswsfffss/.sssffwsswfffsss/..ssffwsswffss/..dssffwwffssd/...dssffffssd/....dssssssd/.....dffffd/......dddd');
    const hx=x+Q(2*thrust+2*flinch),hy=y-32+Q(settle*2-hit);
    p.stamp(hx-10,hy,'w..................w/ww................ww/.wws....wwww....sww/.wwss..wssssw..ssww/..sswwwwswwswwwwss/..swwwsswwwwsswwws/...ssffsswwssffss/...sfkffssssffkfs/...sfkkkffffkkkfs/...ssfkkfssfkksff/....ssffssssfsss/....ffsswwwwssff/.....ffwwsswwff/......ffswwsff/.......ddffdd');
    raw.stamp(hx-7,hy+6,'vssffffssffffv/ffkkffffffkkff/.dkkkdssddkkd/.fdkkfssfkkdf/..ffssssssff/..fsswwwssff/...sfkkkff/....fwwff');
    if(awake||hit>.2||thrust>.1)raw.stamp(hx-5,hy+8,'cc......cc/.ww....ww');
    raw.stamp(x-5,y-18,'v........v/.fswwwwsf/.dfwwwwfd/..ffccff/..vccwcv/...cwcc/...vccv/....vv');
    p.stamp(hx-3,hy-5,'...w/..wcw/.wwcww/wwcccww/.wcccw/..wcw/...w');
    for(const d of [-1,1]){
      const u=x+d*(awake?11:4)+(awake?6*thrust:0),v=y-11-4*pull-5*hit+(d>0?2:-4)*thrust;
      limb(raw,x+d*7,y-17,u,v,5,'d','v','w');
      p.stamp(u-3,v-2,'..www/.swsss/sffsssf/ffssfdf/wwfwwfw/w..w..w');
    }
    return {x:hx+5,y:hy+12};
  }
  // A stone throat runs all the way through the muzzle. Its bearing
  // travels with the shoulders so the stream leaves the open lip.
  oval(p,x-2,y-15,13,7,'d');oval(p,x-3,y-16,11,6,'f');
  p.stamp(x-9,y-22,'...wwwwsssss/..wssssssswwss/ssffssffssswwss/sffssfffffsffssf/ffffsffddfffffsff/fddffddssffdddd');
  arch(-1);
  const hx=x+Q(6+5*thrust-2*pull+2*flinch),hy=y-27+Q(2*settle-2*jet-3*hit);
  p.stamp(hx-11,hy-4,'ww.........sssss/ssww......sswsss/sswww...ssswsssf/.sswwwwwsswwssff/..sswwwwwwssfffss/..sswwssssssffsss/..swwwssffffsssss/..swssffkkkkffsss/..sssfffkkkkffddss/..sffsssffffddffff/.sffffssssffffdddd/..ssffffddddddd/...dddffffffff/....dddddddd');
  if(awake||hit>.18||thrust>.1)p.stamp(hx-3,hy+4,'ccc/wwc');
  p.stamp(hx,hy+5,'...wwwwwwwwwww/..wsssssssssswws/.ssssfffffssswsss/ssffddfffffffwssff/sffddddddfffsfkkkd/sffssssssfffsfkkkd/ffssfffffffssfkkkd/ffdddddddffssfkksf/.ffssssssssswwssf/..ffffffffffssss/.....ddddddddd');
  if(jet>.1)p.stamp(hx+14,hy+10,'ccc/wwcc/cccc');
  else p.stamp(hx+13,hy+13,'.cc/.wc/..c');
  const claw=x+2+Q(4*thrust),up=y-10-Q(5*hit+2*pull);
  limb(p,x-3,y-16,claw,up,6,'d','f','s');
  p.stamp(claw-3,up-2,'..sssss/.sswwssf/ssfsffssf/ffdfffdff/ww.ww.ww');
  return {x:hx+17,y:hy+11};
}

const stoneNames='gargoyle garg_grotesque garg_maker garg_cathedral garg_vigil garg_spout garg_storm';
for(const awake of [false,true]){
  const ids=awake?stoneNames.split(' ').map(s=>s+'_awake').join(' '):stoneNames;
  // Fold the same wing ribs against the plinth or let them fan out
  // on waking. The muzzle is also the origin of the water jet.
  function carved(p,n,{t,step,wind,strike,hit,w,raw,s,flinch,settle,back}){
    if(window.FO.flags.redraw&&(n===4||n===5))return rainCarving(p,n,awake,{t,step,wind,strike,w,hit,s,flinch,settle,back,raw});
    const beat=awake?sin(t*9):0,y=awake?Q(1.8*beat+2*strike-3*wind+hit+settle):Q(hit);
    const x=awake?Q(step+4*strike+2*flinch-2*wind):Q(flinch*2);
    const brute=n===1,spout=n>=5;
    if(!awake){
      p.stamp(-13,-6,'.sssssssssssssssssssssssss/sswwssssssssssswssssssssssf/ffffffffffffffffffffffffffd/..ddffddffddffddffddffddd/..fdfffdfffdfffdfffdfffdd/ffssssssssssssssssssssffff/fffffffffffffffffffffffffff');
    }
    for(const d of [1,-1]){
      const wx=x+d*(awake?15+4*wind+4*back-4*strike:11+2*hit);
      const wy=y-26+8*beat-6*wind+4*strike-4*hit+3*settle;
      limb(p,x,y-15,wx,wy,5,'d','f','s');
      for(let i=2;i>=0;i--){
        const u=wx+d*(awake?9-4*i:4-2*i),v=wy+(awake?10+i*3+7*beat:14+2*i);
        limb(p,wx,wy,u,v,4,'d','f','s');
        p.line(u-d,v,u+2*d,v+2,'d',2);
      }
      p.stamp(wx-3,wy-5,'...s/..ssf/..swf/.ssffs/ssfsfff/sfffffd');
      if(n===3)p.stamp(wx-4,wy-7,'...g/..gyg/..gyg/.ggggg/sswwwss/fgggggf/fgfdggf');
      const ty=awake?y-4-2*w-3*wind-3*hit-(d>0?3*strike:0):y-9;
      const foot=x+d*6+(awake?7*strike-3*w:0);
      limb(p,x+d*3,y-14,foot,ty,6,'d','f','s');
      p.stamp(foot-3,ty,'..ssff/.ssfffss/wwfwwfwf/w..w..w');
    }
    p.stamp(x-8,y-22,'....ffffff/...ffssssfff/..ffsssfsssfff/.ffssffsfssfffd/ffssfffffsfffffd/ffsfsssssfssfffd/fffsfffffsfffdff/.fffddfsfddfffd/..dffffsffffdd/...ddfsfsffdd/..ddfsfffssfd/..ddffffffddd/.ffsfdddddfffd/fffd.......fffd');
    const hx=Q(x+1+4*strike+2*flinch),hy=Q(y-31+wind-strike+2*settle);
    p.stamp(hx-8,hy,'s..............s/ss............ss/ssf....ss....ffs/.sfsssssffssssf/.fsswwssssfffff/..fsssssfsfffsf/..fffsfffsfffff/..fddkkkffkkkdf/..ffdkkkffkkkff/..fffssfsffffsf/..fssffsssssssf/..dffwwkkkkkww/..ddffwfffffwf/...dfssssffsf/....ddffffff/.....ddddd');
    if(n===2)raw.stamp(hx-11,hy-5,'..g..........g/..gg........gg/..gyg......gyg/.ggygg....ggygg/gjjjjjg..gjjjjjg/.gjggggjjggggjg/..jjjjssssjjjj');
    if(brute)p.stamp(hx-10,hy+1,'ss....ssssss....ss/.ssssswssffssssss/.ssswssssssssssss/..sfffffssssfffff/...ddffffssffffd/....dddfffffddd/......ddfffd');
    if(awake||hit>.18||settle>.3)p.stamp(hx-3,hy+8,'cc...cc');
    if(!awake&&(hit>.18||settle>.3))p.stamp(x-2,y-14,'k/.k/.k/k/.k/..k');
    if(spout){
      p.stamp(hx+2,hy+8,'...sssssssss/.sswwwssssssf/ssfffsffsssssd/fffffddkkkkkkd/ffsfddkkkkkkkd/fssffffssssssd/.ddfffffffffd/...ddddddddd');
      if(n===6)raw.stamp(hx-6,hy-4,'...yy...yy/...gyy.yy/..gyyyyyy/.gggggyy/....gyy/...gy');
    }else if(awake&&(strike>.25||s.breath))
      p.stamp(hx-2,hy+10,'sswwwwwss/wwkkkkkww/dwkkkkkkw/dkkkkkkkd/.sswwwss/..fffff');
    if(n===3)p.stamp(hx-5,hy-4,'....g/...gyg/..ggggg/.sswwwss/sfffffffs');
    if(n===4)p.stamp(hx-10,hy-2,'w.................w/.ws.............sw/..ws...........sw/..wwsssssssssssww/...ssffffcffffss/......ffcccff/........fcf');
    for(const d of [1,-1]){
      const fist=x+d*(brute?13:8)+(awake?strike*(d<0?9:5):0),up=awake?y-12-4*wind+(spout?3:d<0?-2:0)*strike:y-10;
      limb(p,x+d*6,y-17,fist+d*2,up-2,brute?7:5,'d','f','s');
      p.stamp(fist-(brute?5:3),up-2,brute?'..sssssss/.sswwwssssf/ssffssfsfffd/sffdsffdsffd/fffdfffdfddd/wwd.wwd.wwd':'..ssfff/.ssfffsf/sffsfssf/ffdfdffd/ww.w.ww');
      if(n===2)p.stamp(x+6*d-3,y-18,'...s/..sss/.sssss/ssfsssf/ffgggff');
    }
    return {x:hx+(spout?15:7),y:hy+12};
  }

  family(ids,craft?[32,33,34,37,33,34,37]:[23,24,25,28,25,25,27],'dfswc',['','dfsyg','mbjys','dgswy','evywc','ebicw','dbscy'],
    craft?carved:(p,n,{t,step,wind,strike,hit,w,raw,s,flinch,settle,back})=>{
      const beat=awake?sin(t*9):0,y=awake?Q(1.8*beat+2*strike-3*wind+hit+settle):Q(hit);
      const x=awake?Q(step+4*strike+2*flinch-2*wind):Q(flinch*2);
      if(!awake){
        p.stamp(-10,-5,'ssssssssssssssssssss/ffffffffffffffffffff/.ddffddffddffddffdd/.ddffddffddffddffdd/ffffffffffffffffffff');
      }
      for(let d of [1,-1]){
        const wx=x+d*(awake?12+4*wind+4*back-4*strike:9+2*hit),wy=y-19+6*beat-6*wind+5*strike-4*hit+3*settle;
        p.line(x,y-13,wx,wy,'f',3);
        p.stamp(wx-(d<0?4:3),wy-3,awake?
          '...s/..ssf/.ssfff/.sfffdd/sffdfdd/sffdfdd/sdfd.dd/sdd..d./sd...d/d':
          '...s/..sf/..sf/.ssf/.sfdd/.sfdd/sfddd/sfddd/fddd/fdd/dd/d');
        if(n===3) {
          p.stamp(wx-3,wy-6,'..g/.ggg/.ggg/ggggg/sssss/fgggf/fgggf');
          if(awake)p.stamp(wx-7,wy,'sssssffff/fffffdddd/ffddf..dd/fd..d/d');
        }
        const ty=awake?y-3-2*w-3*wind-3*hit-(d>0?3*strike:0):y-7;
        const foot=x+d*5+(awake?6*strike-3*w:0);
        p.line(x+d*3,y-10,foot,ty,'d',3);
        p.stamp(foot-2,ty,'fff/sssfs/w.w.w');
      }
      p.stamp(x-6,y-15,'..ffffff/.ffssssfff/ffssssfssfff/ffssfsfsfff/.fssfffffd/.dfffsfffd/..ddfffdd/..dfsfdfd/..dfffffd/.ddffdfddd/ddfd..dfdd');
      const hx=x+4*strike+2*flinch,hy=y-22+wind-strike+2*settle;
      p.stamp(hx-6,hy,'s..........s/sf........fs/sfffffff.ff/.fsssssssff/.fffsfsffsf/..dkkffkkff/..dkkffkkff/..fssffsssf/..fwwkkkkww/..fdwffffwf/...dffffff/....ddddd');
      if(awake){
        p.stamp(hx-3,hy+6,'cc...cc');
        if(strike>.25||s.breath)p.stamp(hx,hy+8,'wwwwwfw/dkkkkkk/dkkkkkk/..www');
      }else if(hit>.18||settle>.3){
        p.stamp(hx-3,hy+6,'cc...cc');
        p.stamp(x-2,y-12,'k/.k/.k/k/.k/..k');
      }
      if(n===1||n===2)for(let d of [-1,1]){
        p.stamp(x+d*6-3,y-15,n===1?'..ss/.ssss/ssffsf/fffdfdd/.ddddd':'ss..s/.ssss/ssffs/ssfssf/.ffff');
      }
      if(n===3||n===4)p.stamp(x-4,hy-3,'s...s...s/.s.sss.s/.ssfffss/..syyss');
      if(n>=5){
        p.stamp(hx+1,hy+7,'ssssssss/fffssffd/fffssffd/..dfffdd');
        if(n===6)raw.stamp(hx-5,hy-4,'.yy...yy/..yy.yy/.yyyyyy/....gy/..ygy');
      }
      return {x:hx+9,y:hy+9};
    });
}


// The three wardens breathe and bite on different offsets. The rear head
// watches the flank, while the foremost jaw supplies the breath origin.
// Three staggered sighthound necks, each with its own shoulder and eye
// line. One shared barrel carries their weight between the four paws.
// The baying guardian lowers its haunches to take a breath. The three
// throats sound in succession, the nose at the front making contact first.
function bayHound(p,{t,w,step,s,hit,strike,wind,raw,settle,flinch,back,r}){
  const howl=max(s.casting?1:0,r(.32,.5)-r(.7,.96));
  const x=Q(4*strike-4*wind+step+3*flinch),y=Q(-3*max(0,step)+3*wind+2*settle);
  const tip=Q(y-16+4*sin(t*4)+5*wind-4*strike+3*hit);
  limb(p,x-10,y-14,x-22,y-9,5,'k','d','f');
  limb(p,x-22,y-9,x-27,tip,4,'k','d','f');
  p.stamp(x-30,tip-7,'....r/...rG/..rGG/.rGGf/rGGff/rGff/Gff/.ff');
  // High front wrists, low folding rear hocks.
  for(const side of [-1,1])for(const j of [-1,1]){
    const phase=(s.stride||0)+side*.7,lift=max(0,w*j*cos(phase));
    const foot=Q(side*13+j*5+j*6*w*sin(phase)+side*4*strike-3*lift);
    const v=Q(-4-6*lift-2*max(0,step)-(side>0?3*wind:4*strike)),u=x+(side<0?-11:7)+j*3;
    const knee=Q((u+foot)/2+(side<0?5:-3)+lift*2),shade=j>0?'f':'d';
    limb(p,u,y-(side<0?14:19),knee,v-7,8,'k','d',shade);
    limb(p,knee,v-7,foot-3,v-3,5,'k','d',shade);
    limb(p,foot-3,v-3,foot,v,5,'k','d',shade);
    if(j>0)raw.stamp(foot-5,v-5,'ssfff/.ssfff/..gggg');
    p.stamp(foot-3,v,j>0?'..ffffd/.fffGfffd/dddGddfdd/ks.ks.ks':'..dddd/.dddddd/ddkddkd/ks.ks.s');
  }
  oval(p,x-8,y-15,10,7,'d');
  p.stamp(x-16,y-20,'...ffGGGG/..ffGfffff/.fGfffdddf/ffffdddddd/ffdddddddd/fddddk');
  limb(p,x-7,y-14,x+4,y-20,12,'k','d','f');
  const chest=y-20+Q(2*wind-2*howl+sin(t*3));
  oval(p,x+4,chest,10,10,'d');
  const hx=x+Q(19+10*strike-6*wind+4*flinch),hy=chest+Q(-3+2*strike+sin(t*5)-4*wind-5*hit);
  const lx=x+Q(-13-6*back+2*flinch),ly=chest+Q(-9-4*back+sin(t*4));
  const ax=x+Q(4-4*howl+3*flinch),ay=chest+Q(-16-3*howl+3*wind+3*hit+sin(t*4+2));
  limb(p,x+1,chest,lx+1,ly+3,9,'k','d','f');
  const gape=Q(3+4*max(back,howl*.7));
  p.stamp(lx-8,ly+gape,'wwkkkkkkff/.GrrGGGddf/..ddddddd');
  p.stamp(lx-9,ly-7,'...........s/..........sG/....ddffffGd/...dffGGffdd/...fGffffddd/..ffkddffddd/.ddkyokddddff/kkfGggffdddff/kkGrrGffdddd/..dddddkkdd/..w...w');
  p.stamp(lx,ly-10,'....s/...rG/..rGG/.GGff/GGffd/fffd');
  raw.stamp(lx-4,ly-6,'...ssss/..swwsff/.ssfffd/fgggj');
  limb(p,x+4,chest,hx-4,hy+2,10,'k','d','f');
  const bite=Q(3+5*wind+3*howl-3*strike);
  p.stamp(hx-4,hy+1+bite,'fkkkkkkkkwwk/dfGGrrrrGdd/.ddddddddd/..kkkkkk');
  p.stamp(hx-8,hy-8,'s......f/sG....ff/.sGfffffd/.fffGGfffd/.dffGGfffdd/.fffddkkdddf/.ffdddkkIkkff/ffdddddkooyffkkk/ffdddddGrrGrrkkk/fdddddfffffffddk/.dddkddkkkddddd/....w...w...ww/........w');
  raw.stamp(hx-6,hy-7,'...sssss/..swwwssf/.swsfffff/ssfgggjj/sfgg');
  // Upper jaw points skywards. The lower jaw rolls out, exposing
  // a deep throat as the ribs rise.
  limb(p,x+2,chest,ax,ay+4,11,'k','d','f');
  const roll=Q(3*howl+2*wind);
  limb(p,ax+2,ay+4,ax+8+roll,ay-4+roll,5,'k','d','f');
  limb(raw,ax+2,ay+3,ax+7+roll,ay-5+roll,3,'k','n','r');
  raw.stamp(ax+6+roll,ay-7+roll,'w..d/.wwd/..sd/..sd');
  p.stamp(ax-12,ay-5,'s/.rf/.rGff/..Gfff/..fffd/..dfffd');
  p.stamp(ax-8,ay-10,'...........kkk/..........fkkk/.........frGdk/........dGrrdw/.......dGrrdw/......ffGffd/.....fffdddkw/.f..fffkyodk/.Gfffffkkddkw/.fGffdddffdk/.ffGfddddfdd/ffGfdfdddffd/fGffddfffdd/ffddfffddd/fddfffddd/ddffdddd');
  raw.stamp(ax-8,ay-5,'....sssf/...swwsf/..swwsf/.ssffs/ssffs/sffgg/ffgg');
  p.stamp(x-7,chest-5,'GGG...........GGG/.fGGff......fGGG/.ffGGfffffffGGff/..dffGfffffGGfd/...dfffGGGfffd/....ddfffffdd/.....ddddddd/.......ddd');
  for(let i=-2;i<=2;i++){
    const h=x+3+i*4,u=chest+6-i*i+Q(back+step);
    raw.stamp(h-2,u-1,i%2?'gggyg/gdddg/jgggj':'.yyy/gggjj');
  }
  skull(raw,x+3+Q(2*step+2*back),chest+8+Q(back+step));
  return {x:hx+8,y:hy+2+bite};
}

function hellhound(p,n,{t,w,step,heel,s,hit,strike,wind,raw,settle,flinch,back,r,alt}){
  if(n===5&&window.FO.flags.redraw)return bayHound(p,{t,w,step,s,hit,strike,wind,raw,settle,flinch,back,r});
  const x=Q(-5*wind+5*strike+step+3*flinch),y=Q(-3*max(0,step)+2*wind+hit+settle);
  const armored=n>=4,flame=n===2||n===3,aggressive=n>0&&n<4;
  const wag=Q(3*sin(t*5)-4*wind+6*strike+4*hit);
  const plume=x-23-4*strike;
  limb(p,x-11,y-15,plume+1,y-12+wag*.6,4,'k','d','f');
  limb(p,plume,y-12+wag*.6,plume-4,y-18+wag,3,'k','d');
  if(flame)spark(raw,plume-3,y-18+wag,t,1);
  else p.stamp(plume-7,y-23+wag,'...I/..rrr/.rIr/rIG/Irr/rG/G');
  // A low dropped hock behind, a bent wrist in front. The far paws
  // lift between the planted near feet instead of sliding in parallel.
  for(const side of [-1,1])for(const j of [-1,1]){
    const stride=w*sin(s.stride+j*.78),lift=max(0,side*w*cos(s.stride+j*.78));
    const foot=Q(x*.5+side*10+side*j*4+side*(5*stride+6*strike)-2*lift);
    const v=Q(-4-5*lift-3*max(0,step)-(side>0?4*wind:3*strike));
    const hock=foot-2-2*lift+(side<0?-2:1),knee=Q((x+side*9+foot)*.5+3+2*lift);
    const light=j>0?'f':'d';
    limb(p,x+7*side,y-16,knee,v-6,7,'k','d',light);
    limb(p,knee,v-6,hock,v-3,5,'k','d',light);
    limb(p,hock,v-3,foot,v,4,'k','d',light);
    p.stamp(foot-3,v,j>0?'..fffdd/.ffdddfdd/dddkddkdd/kks.ks.ks':'..dddd/.dddddd/dkddkdd/ks.ks.s');
  }
  oval(p,x-3,y-16,14,7,'k');oval(p,x-4,y-17,13,6,'d');
  p.stamp(x-15,y-20,'...fffff/..ffdffdd/.ffffddddd/.ffddddddd/fddddddddd/dddddkkddd/dddkkk');
  const late=r(.37,.56)-r(.62,.86),breath=s.breath||0;
  let mouth;
  for(let i=0;i<3;i++){
    const main=i===1,lead=i===2,look=i===0;
    const snap=look?back:main===!!alt?strike:late;
    const h=Q(x+(look?-16:main?1:19)+(look?-5:main?11:10)*snap+(lead?-4:-2)*wind+(main?2:4)*flinch);
    const u=Q(y+(look?-28:main?(n===4?-33:n===6?-40:-37):-24)-(main?5:3)*wind+(main?4:lead?5:0)*snap+sin(t*4+i*2.12)*1.4-4*hit+2*settle);
    const jaw=Q(2+4*max(wind,snap*.6)+breath*2+(n===5?2:0));
    const root=x+(look?-7:main?1:6),bend=Q((h+root)/2-(look?-2:4)),rise=Q(.59*(u+y-13));
    limb(p,root,y-16,bend,rise,10,'k','d','f');
    limb(p,bend,rise,h-1,u+5,7,'k','d','f');
    p.stamp(h-5,u+5,'..gg.g.gg/gygggggng/.ggnnggg/..nnnnn');
    // Ear points and lower jaw swap sides on the rear lookout.
    const stamp=(a,b,s)=>p.stamp(h+a,u+b,s);
    if(look){
      stamp(-7,4+jaw,'kwwkkkkkkk/.krrrGdkd/..dddddd/....kkk');
      stamp(-10,-7,'.......d......s/.......ff....ff/......ddfd..fff/.....dddfffffdf/....ddfffffdddf/....fddfffffddddd/....fdkkdddddddk/..dddkkIkkdddffk/.kkffrgrkdddddf/kkkssssfffffddd/kkkffdddfffdddk/.dfddddffddddd/..wwkkkkwwkd/..w......w');
    }else{
      stamp(-2,4+jaw,'kkkkkkkkwwk/ddGrrrrGdk/.dddddddd/..kkkkk');
      stamp(-7,-7,'s.......d/ff.....ff/fffd..dfd/dddffffdddd/.dffffffdddf/.dfdddddffdd/.ddddddkkdddk/.fddddkkIkkdddk/.fddddkgrrffkkk/.fddffffsssskkk/.dddddffffddkkk/..dddddffddfdd/...dkkwkkkkww/......w....w');
    }
    const eye=n===3?'clo'[i]:n===6?'c':'o';
    raw.box(h+(look?-5:1),u+1,2,1,eye);
    raw.box(h+(look?-6:3),u+1,1,1,'y');
    if(n===1||n===2)stamp(-6,-12,'w..........w/ww........ww/.ws......sw/.ss......ss/..ss....ss/..ff....ff');
    if(n===2&&lead)spark(raw,h,u-3,t);
    if(n===3){
      if(lead)spark(raw,h+1,u-4,t,1);
      else if(look)raw.stamp(h-6,u-9,'c.....w...c/cc..c.ww.cc/.ic.wwwwcci/.cccccccci');
      else raw.stamp(h-4,u-10,'..l...l/.lll..ll/lllCCCCl/.CCCCCC');
    }
    if(armored){
      raw.stamp(h-6,u-6,'...sssss/..swwsfff/.ssfsfffff/.fffgjjfd/...jjj');
      if(n===4)raw.stamp(h-6,u-9,'..f......f/.ssf....ssf/.wwwsffssww/..ffssffssf/..ffffssfff');
      if(n===6)raw.stamp(h-8,u-9,'g.........g/gg..y....gg/.gggyyggggg/.ggygygggg/..jjggggjj');
      if(n===4)raw.stamp(h-5,u-4,'...fff/.ssfffdd/sfffgjjjd/ff..g..ff');
      if(n===5)raw.stamp(h+(look?-3:-6),u-2,'w..s/ws.s/.ss/..w');
      if(n===6&&main)raw.stamp(h-5,u-12,'g....g....g/.g..gcg..g/.ggygggygg/..ggggggg/..g..g..g');
    }
    if(lead)mouth={x:h+8,y:u+4+jaw};
  }
  const lx=x+2,ly=y-20;
  p.stamp(lx-7,ly-3,'ff...........ff/dfffd......fffd/.dffffd..ffffd/..dffffffffdd/..dddfdfdfdd/....ddfddd/....kdkkk');
  if(armored){
    for(let i=-2;i<=2;i++){
      const h=Q(lx+5*i),u=Q(ly+9-i*i+sin(t*5+i)*w*.7+back);
      raw.stamp(h-3,u-1,i%2?'..gggg/.gyddjg/..gggg':'...y/.ggggg/..jjj');
    }
    if(n===4){
      raw.stamp(x-13,y-26,'w..w...w...w/sw.ws..ws..sw/sswssswssswssw/fffffffffffff/ffgfffgfffgff/ddddddddddddd');
    }
    if(n===4)raw.stamp(lx-3,ly+7,'..g.g/.ys.sg/ggggggg/gwjjjgj/gjgkggj/.jgjgj');
    else skull(raw,lx,ly+7);
  }else raw.stamp(lx-3,ly+1,aggressive?'..o/.ggo/googo/.orr/..r':'..y/.ggy/gjjgg/.jgj');
  return mouth;
}

family('cerberus cerb_hound cerb_fire cerb_three cerb_gate cerb_bay cerb_warden',
  craft?[43,45,46,48,45,44,47]:[36,36,38,40,37,39,41],'dfGIr',['','zHGor','Hnrgo','dfrgo','fdsvg','dzpsv','btwcy'],
  craft?hellhound:(p,n,{t,w,step,heel,s,hit,strike,wind,raw,settle,flinch,back,r})=>{
    const x=Q(-4*wind+5*strike+step+3*flinch),y=Q(-3*max(0,step)+2*wind+hit+settle);
    const tail=x-15,tip=y-17+sin(t*5)*2+5*wind-6*strike+6*hit;
    p.line(x-9,y-14,tail-6,tip,'k',4);p.line(x-9,y-14,tail-6,tip,'d',2);
    p.stamp(tail-7,tip-6,'...I/..rrr/.rIr/rIG/Irr/rG/G');
    for(let i of [1,-1])for(let j of [1,-1]){
      const a=x*.4+i*8+j*3+i*6*sin((s.stride||0)+j*.65)*w+i*4*strike;
      const b=-3-4*max(0,i*heel)-max(0,step)*2-(i>0?3*wind:3*strike);
      p.line(x+i*7-3,y-13,a-2,b-3,j>0?'k':'d',4);
      p.stamp(a-2,b,'dddd/.fffdd/.ss.s.s');
    }
    oval(p,x-3,y-14,14,8,'k');oval(p,x-4,y-15,13,7,'d');
    p.stamp(x-14,y-18,'...ffff/..ff..ff/fdd...d/ff..fd');
    if(n>=4){
      p.stamp(x-15,y-17,'fffgfff/ffgdgff/fgdddgf/fgdddgf/.fgdgf/..fgf');
      raw.stamp(x-16,y-10,'jj..jj/.jjjj/...jjjj/.....jjjjj');
    }
    let mouth;
    for(let i=0;i<3;i++){
      const lift=Q(sin(t*4+i*2.12)*1.35);
      // Rear lookout snaps back, central head lunges a beat after the
      // forward one. Swap the two on the next attack.
      const late=r(.4,.59)-r(.62,.87);
      const bite=i===0?back:((i===1)===!!s.alt?strike:late);
      const a=x+(i===0?-12:i===1?0:11)+(i===0?-6:9)*bite+(i===2?-4:0)*wind+(i===1?2:4)*flinch;
      const b=y+(i===1?-32:-22)-(i===1?7:3)*wind+(i===2?5:2)*bite+lift-3*hit+2*settle;
      const jaw=Q(1+3*max(wind,bite*.6)+(s.breath||0)+(n===5?1:0));
      p.line(x-4,y-15,a-3,b+3,'k',8);
      p.line(x-1,y-14,a-1,b+4,'d',5);
      if(n===1||n===2||n===6){
        p.stamp(a-6,b-4,'w..........w/.w........w/.ws......sw/..s......s');
      }
      if(n===3){
        if(i===2)spark(raw,a,b-2,t,1);
        else if(i===0)raw.stamp(a-6,b-3,'c.....w...c/cc..c.ww.cc/.ic.wwwwcci/.cccccccci');
        else raw.stamp(a-4,b-5,'..l...l/.lll..ll/lllCCCCl/.CCCCCC');
      }
      const fire=n===3?'clo'[i]:n===6?'c':'o';
      p.box(a-3,b+4,7,8,'k');
      if(i===0){
        p.stamp(a-9,b-3,'.......d......f/.......dd....ff/.......dfd..fff/.....ddfffffddf/....ddddfffffd/....dddddddffd/..kddkkkdddkdd/.kkfdkykkddddf/kkkfffdddddddf/kkkddffffddddd/.dddddddddddf/..wkkkkkwkkd');
        p.stamp(a-8,b+7+jaw,'kwwkkkkkkk/.drnnnnrd/..dddddd');
        raw.box(a-3,b+4,2,1,fire);
      }else{
        p.stamp(a-6,b-3,'f......d/ff....dd/fffd..df/dddffffddd/.dfffffdddd/.dfdddddddd/.ddkdkkkdddkk/.fdddkkydffkkk/.fddddddfffkkkd/.dddffffdddkkk/..fdddddddddd/...dkkwkkkkkw');
        p.stamp(a-2,b+7+jaw,'kkkkkkkwwk/.drnnnnrd/..dddddd');
        raw.box(a,b+4,2,1,fire);
      }
      p.stamp(a-5,b+10+jaw,'gddgddgddgg/.ggggggggg');
      if(n===5||n===6)skull(raw,a,b+13+jaw);
      if(n===2&&i===2)spark(raw,a,b-2,t);
      if(n===6&&i===1)raw.stamp(a-5,b-7,'g....g....g/.g..gcg..g/.ggygggygg/..ggggggg/..g..g..g');
      if(i===2)mouth={x:a+7,y:b+8+jaw};
    }
    return mouth;
  });

// A low tail and a fan of independent necks. A new head takes a real place in
// the fan. When the fan fills, two staggered rows leave room for all twelve.
family('hydraling hydra hydra_great hydra_undying hydra_venom hydra_fire hydra_hell',
  craft?[34,41,48,54,42,45,46]:[34,41,46,47,42,45,46],'ABCDEF',['','ABCDlF','Aetcli','dbicsw','zpvDlF','nHrJog','GHIJoy'],
  (p,n,{t,w,step,heel,hit,wind,strike,s,raw,flinch,settle,r,back})=>{
    const initial=[2,3,5,5,3,4,4][n],count=s.unit?.ts?.heads||initial;
    const x=Q(step+3*strike-2*wind+flinch*3),y=Q(-2*abs(step)+hit+.8*sin(t*3)+settle);
    const height=[31,36,40,40,36,38,39][n];
    // Crooked tail, with a lighter ridge along its upper edge.
    let tailX=x-8,tailY=y-9;
    for(let j=1;j<=8;j++){
      const u=x-8-j*2.5,v=y-8+.24*j+(j*.7)*sin(t*4+j*.67)-j*(.85*strike+.6*hit-.23*back);
      const r=Q(5-j*.5);
      p.line(tailX-r,tailY-r,u-r,v-r,'B',r*2);
      p.line(tailX,tailY-r,u,v-r,'D',2);
      tailX=u;tailY=v;
    }
    for(const side of [-1,1]){
      const a=side*(9+step*5+3*strike),b=-4-max(0,side*heel)*3;
      p.line(x+side*4-2,y-10,a-3,b,'B',5);
      p.stamp(a-4,b,'..CDEDC/.CCCCCC/CCFBCFBCF/BBFBBFBBF');
    }
    if(craft)for(const d of [-1,1]){
      const fx=d*(9+step*5+3*strike),fy=-5-max(0,d*heel)*3;
      limb(p,x+d*9,y-9,fx-2,fy-1,7,'A','B','C');
      p.stamp(fx-5,fy-2,'...DDD/..CDDCC/.CCDCCCC/BBCDDCCCC/BBFBCFBCF');
    }
    oval(p,x-2,y-11,15,8,'A');oval(p,x-3,y-13,14,7,'C');
    p.stamp(x-13,y-17,'...EEE...D/..DDCDD.DDD/..CCDDDCDD/.CCCDDD/.DCD/..............DDCC/............DDDDCC/...........EEEEDCC/.........DDDDDCC');
    let mouth;
    const heads=[];
    // The leading head is drawn last so its bite stays clear of the other muzzles.
    for(let j=0;j<count;j++){
      const ratio=j/max(1,count-1),u=ratio-.5,wide=count>5;
      const rear=craft&&count>=5&&(count-j)%2===0;
      const span=craft?min(62,15+count*7):wide?56:16+count*6;
      // Send a wave down the necks. Reversing the order changes which
      // side of the fan folds first without shifting the impact frame.
      const delay=(s.alt&&j<count-1?.3+ratio*.7:1-ratio)*.24;
      const thrust=r(.29+delay,.45+delay)-r(.49+delay,.73+delay);
      const flick=(j%2?1:-1)*(hit*4-3*settle);
      const cx=Q(x+span*u+2*sin(t*3+j*1.4)+(10+ratio*5)*thrust-5*wind+flinch*4+flick);
      const stagger=craft&&count>=5?(rear?-8:5)+(n===3?-4:0):wide?10*(j%2):0;
      const cy=min(-11,Q(y-height+u*u*(wide?16:29)+sin(t*4.3+j)*1.3+stagger+thrust*(8+6*ratio)-wind*(4+ratio*4)+flick-3*hit));
      const bend=Q(x+u*span*.8+3*sin(t*2.7-j)-5*wind+2*thrust-4*back),mid=Q(.51*cy-6);
      const v=x+14*u;
      for(const [off,ink] of [[3,'A'],[2,'C'],[1,'D']]){
        const d=off*2+1;
        if(rear&&off===1)continue;
        p.line(v-off,y-13-off,bend-off,mid-off,ink,d);
        p.line(bend-off,mid-off,cx-off,cy+4-off,ink,d);
      }
      if(n===4||n===6)p.stamp(bend-4,mid-1,'E/.DE/..CD');
      heads.push({cx,cy,thrust,j,rear});
    }
    if(craft&&count>=5)heads.sort((a,b)=>b.rear-a.rear);
    for(const {cx,cy,thrust,j,rear} of heads){
      const gap=Q(wind*3+thrust*1.5+(s.breath||0)+hit+(craft&&!rear?1:0));
      if(n===2||n===3)p.stamp(cx-5,cy-4,'E.....F/EE...EF/.EE.EEF/.CDEED');
      if(n===4)p.stamp(cx-6,cy-2,'EE/.EEEEE/.DDDDEE/..CCCDE');
      if(n===6||n===5&&j===count-1)spark(raw,cx,cy-1,t+j,1);
      if(craft){
        p.stamp(cx-6,cy-3,rear?
          'C...CC/.CCCDDDDD/..CDEEDDCC/.BCCCDkkDC/.BAAAkkgkkCCC/.ABBBACCCCkkk/.ABCCCCCCCAkk/..ABCwkkwkkw/..AAAw.....w':
          'D...DD/.CDDDEEDD/..DEEFEEED/.CDEEkkkEED/.BCCCAkgkDDEDC/.BCCDAEDDDDDkk/.ACCDDDDDDDDAk/..ABCwkkwkkkw/..AAAw......w');
        raw.stamp(cx,cy+1,'gy');
      }else p.stamp(cx-5,cy-2,'C...DD/.CDDDEDD/..DEEEEED/.CDDDkkyDE/.BCCCAkkDDDDB/.BCCDDDDDDkAk/.ABCDwkkwkkk/..ABAk');
      p.stamp(cx-1,cy+5+gap,rear?'Akwkkkwk/BCCCCCCC/.BBBB':'Akwkkkwk/BEEDDDDD/.CCCC');
      if(craft&&n===3){
        if(j===2)raw.stamp(cx-6,cy-10,'w.....y.....w/gw...gyg...wg/.gg.ggwgg.gg/.gggggwggggg/..yyyywyyyy/..ggggggggg');
        else raw.stamp(cx-10,cy-6,'c...c/cc..cc/.cwcwcw/..cwcwcw/..cwwwww/..ccwwcw/...cccc');
      }else if(n===3&&j===2)raw.stamp(cx-4,cy-5,'g...g...g/.g.gyg.g/.gggyggg/..yyyyy');
      if(n===4)raw.stamp(cx+4,cy+6+gap,'..l/..l/.l');
      mouth={x:cx+8,y:cy+5+gap};
    }
    return mouth;
  });

// Segments follow the jaw with a delay, revealing more of the belly as the
// attacker rears up. The game scales the whole rig for the breach itself.
family('grub grub_borer grub_dune worm grub_leech grub_lamprey grub_maw',
  [23,33,38,44,31,37,43],'mujay',['','Gmuhy','muoay','dmgaw','zpnrv','dzinv','Gnrhw'],
  (p,n,{t,wind,strike,step,hit,raw,s,r,flinch,settle,back})=>{
    const size=[5,8,10,12,7,9,11][n],alt=n>=4;
    const travel=[14,21,24,28,20,24,27][n];
    let x,y;
    for(let j=0;j<=6;j++){
      const u=j/6;
      const delay=(1-u)*.18,lash=r(.29+delay,.45+delay)-r(.54+delay,.74+delay);
      x=Q((lash*size*.9-6*wind+6*flinch+4)*u-(6+3*back)*sin(u*PI)+u*2*sin(t*3+u*2));
      y=Q(-4-u*(travel-6*lash+5*wind+step*2+sin(t*4)-4*hit+3*settle));
      // Let the contraction travel down the body after the head snaps.
      const fold=painted?r(.42+delay,.54+delay)-r(.63+delay,.79+delay):0;
      if(painted){
        x+=Q((1-u)*(2*step-3*fold+2*settle));
        y-=Q((1-u)*(size*.28+2*fold));
      }
      const rad=size*(1.15-u*.47+.16*fold);
      oval(p,x,y,rad,rad*.58,'m');
      oval(p,x,y-1,rad-1,rad*.47,'u');
      oval(p,x+1,y-2,rad*.74,rad*.31,'j');
      p.box(x+Q(rad*(painted?-.52:.22)),y-3,max(2,rad*.31),2,'a');
      if(painted&&rad>5)p.line(x+rad*.46,y-2,x+rad*.83,y,'u',2);
      if(craft&&j%2===1){
        p.stamp(x-Q(rad)+1,y-3,'..a/.aj/jj/um');
        if(alt)p.stamp(x-Q(rad)-2,y-4,'a/.j/.ju/..mm');
      }
      if(j>1&&n>=2&&!alt)p.stamp(x-Q(rad)-2,y-3,'a/ay/.yjj/..jm');
    }
    if(n===0){
      p.stamp(x-7,y-8,'a..........a/.a........a/.jj......jj/..juuuuuuj/.uaaaaaaaaau/ujayyyyyyyauj/jayykkyyykkyj/jayykkyyykkaj/.ujayayayayj/..ujjjjjjju/...ummmmmu');
      if(craft)p.stamp(x-8,y-10,'a............a/.aa........aa/..j........j');
      if(wind>.35||strike>.4)p.stamp(x-2,y,'ykyky/kGGGk/.yyy');
      return;
    }
    const R=size+2,open=Q(max(1,size*.49+3*strike+2*wind-3*back-3*hit)),cy=y-1;
    oval(p,x,cy,R+1,R,'m');oval(p,x,cy,R,R-1,'j');
    oval(p,x+1,cy+1,R-1,open+2,'u');oval(raw,x+1,cy+1,R-2,open,'k');
    if(craft){
      p.stamp(x-size+1,cy-3,'y/ya/.a/..j');
      p.stamp(x+size-1,cy-2,'..a/.ja/..j');
    }
    if(alt){
      oval(raw,x+1,cy+1,R*.48,open*.55,'n');
      oval(raw,x+1,cy+1,R*.31,open*.38,'k');
    }
    const N=8+size;
    for(let i=0;i<N;i++){
      const angle=2*PI*i/N+(alt?-1:1)*(.4*wind-.6*strike+.42*settle),a=cos(angle),b=sin(angle);
      const px=x+1+(R-1)*a,py=cy+(open+2)*b;
      raw.line(px,py,px-2*a,py-2*b,i%2?'y':'w',2);
      if(alt&&i%2===1)raw.box(x+1+R*.5*a,cy+1+open*.47*b,1,1,'a');
    }
    if(n===1||n===2){
      p.stamp(x-8,cy-10,'a...........a/.a.........a/.yyy.....yyy/.jujjjjjjjuj/..muukkkuum');
    }
    if(n===3||n===6){
      for(let d of [-1,1]) {
        const side=x+d*(15+5*wind+2*strike-3*back);
        raw.line(x+d*10,cy+4,side,cy-7,'j',3);
        raw.line(side,cy-8,x+d*(12+7*wind-6*strike),cy-14+2*hit,'y',2);
      }
    }
    if(n>=5) {
      p.stamp(x-5,cy-R,'..mmm..mmm/.mkggmmggkm/.mmmmmmmmmm');
      raw.stamp(x+5,cy+open,'.r/rr/.r');
    }
  });

})();
