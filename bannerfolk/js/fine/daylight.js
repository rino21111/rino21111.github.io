// The far bank and its reflection, the forest margin and the glade all live
// on one sheet. The terrain renderer cuts out the board and paints tiles on
// top. This leaves tree tops, shadows and water unbroken across the edge.
(function(FO){
'use strict';
if(!FO.fine)return;
const {round,floor,abs,min,max,sin,cos,sqrt}=Math;
const W=700,H=440,mx=250,my=160,w=W+2*mx,h=H+2*my;
const sheets=[];
function canvas(x,y){
  const cv=document.createElement('canvas');
  cv.width=x;cv.height=y;return cv
}
function sheet(scene){
  if(sheets[scene])return sheets[scene];
  const full=canvas(w,h),c=full.getContext('2d'), board=canvas(W,H),lights=[];
  const autumn=scene===0,fen=scene===1,ice=scene===2,meadow=scene===3;
  const dir=fen||meadow?-1:1;
  let seed=314257+scene*9181;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const r=n=>floor(n*rand()),pick=a=>a[r(a.length)];
  const clamp=v=>min(1,max(0,v));

  // Integer spans keep the slanted facets crisp at 2x, even in Safari.
  const layer=c.createImageData(w,h),dots=new Uint32Array(layer.data.buffer);
  // Pack RGBA bytes directly into the ImageData buffer.
  const rgb=s=>0xff000000|(parseInt(s.slice(0,2),16))|(parseInt(s.slice(2,4),16)<<8)|(parseInt(s.slice(4),16)<<16);
  const ramp=s=>s.split(' ').map(rgb);
  function box(x,y,b,d,col){
    x=round(x)+mx;y=round(y)+my;
    const l=max(0,x),u=min(w,x+round(b)),v=min(h,y+round(d));
    if(l>=u)return;
    for(let i=max(0,y);i<v;i++)dots.fill(col,i*w+l,i*w+u)
  }
  function line(x,y,a,b,col,n=1){
    const steps=max(1,round(max(abs(a-x),abs(b-y))));
    for(let j=0;j<=steps;j++)box(x+(a-x)*j/steps,y+(b-y)*j/steps,n,n,col)
  }
  function oval(x,y,b,d,col){
    b=round(b);d=max(1,round(d));
    for(let i=-d;i<=d;i++){
      const width=round(b*sqrt(1-i*i/((d+.12)*(d+.12))));
      box(x-width,y+i,2*width+1,1,col)
    }
  }
  function poly(col,...pts){
    let lo=h,hi=-my;
    for(let i=1;i<pts.length;i+=2){
      pts[i]=round(pts[i]);lo=min(lo,pts[i]);hi=max(hi,pts[i])
    }
    const cuts=[];
    for(let y=lo;y<hi;y++){
      cuts.length=0;
      for(let i=1,j=pts.length-1;i<pts.length;j=i,i+=2){
        const a=pts[i],b=pts[j];
        if((a>y)===(b>y))continue;
        const x=pts[i-1],u=pts[j-1];
        const edge=round(x+(u-x)*(y+.5-a)/(b-a));
        let k=cuts.length;
        while(k&&cuts[k-1]>edge){cuts[k]=cuts[k-1];k--}
        cuts[k]=edge
      }
      for(let j=0;j<cuts.length;j+=2)box(cuts[j],y,cuts[j+1]-cuts[j],1,col)
    }
  }
  // Local grid for the hand-drawn pieces, mirrored to face the light.
  function stamp(x,y,s,flip=dir){
    return (col,...v)=>{
      for(let i=0;i<v.length;i+=2){v[i]=x+flip*v[i]*s;v[i+1]=y+v[i+1]*s}
      poly(col,...v)
    }
  }
  const clay=ramp([
    '513440 704144 915145 a56149 b5754e c38152 cd8e55 d89958 dfa666 eab76e f0c579',
    '111930 14243b 172f44 193947 1b414a 214952 29565b 305f5d 376761 427469 4c8272',
    '293558 3d527b 516e96 6284a6 789cb6 8baec3 9ebfcf aacad8 bad8e0 cce6ec e7f4f4',
    '1d3039 263e44 354c49 41584f 546958 607558 6b805c 788960 889566 95a468 a6b377'
  ][scene]);
  const shade=[clay[1],clay[2]];
  const track=ramp('70434a 874e47 985b4b a3684e ab7353 b57e57 bd885d c79163 d49e70 deb17d e7bf89');
  const water=ramp('101832 12213f 14294b 172f52 183b5a 194761 21586e 29697a 367683 448888 5c9a90');
  const groups=[],add=(y,fn)=>groups.push({y,fn});
  const noise=new Float32Array(65536);
  for(let i=0;i<noise.length;i++)noise[i]=rand()*2-1;
  function n(x,y){
    const i=floor(x),j=floor(y),a=x-i,b=y-j,k=(i+j*2413)&65535;
    const p=noise[k],q=noise[(k+2413)&65535];
    return (p+(noise[(k+1)&65535]-p)*a)*(1-b)+(q+(noise[(k+2414)&65535]-q)*a)*b
  }
  const trail=x=>218+sin(x*.012+1)*17+sin(x*.024)*6;
  const tide=x=>146+sin(x*.018+1)*18+sin(x*.040)*10;
  function earth(){
    const path=[],shore=[];
    for(let x=-mx;x<W+mx;x++){
      path[x+mx]=trail(x);shore[x+mx]=tide(x)
    }
    for(let y=-my,i=0;y<H+my;y++){
      const dy=y-220;
      const skip=FO.flags.horizon?0:max(0,floor(w*.5-sqrt(max(0,595**2-(dy*1.49)**2))));
      i+=skip;
      for(let x=skip-mx;x<W+mx-skip;x++,i++){
        const fold=n(x/77,y/47),stroke=n(x/20,y/9),slip=n(x/7,y/3),grain=noise[i&65535];
        const rim=clamp((abs(dy)-113)/128+max(0,(63-min(x,W-x))/130));
        const wash=fold*.96+stroke*.46+slip*.28+grain*.12;
        const sun=n((x-dir*y*.73)/83,y/187)+.29*n((x-dir*y*.71)/25,y/119);
        let v=6.5-4.24*rim+wash+sun*1.74;
        let palette=clay;
        if(autumn){
          const t=abs(y-path[x+mx]),bank=t+fold*14+stroke*9+slip*3+grain*1.4;
          v+=.15;
          if(bank<56){
            palette=track;
            const rut=abs(t-25-3*stroke-fold*5);
            v-=.77+(rut<2.2?1.2:rut<3.2?-.6:0)+(bank>49?.85:0);
          }
        }else if(fen){
          const bank=abs(dy)-shore[x+mx]+fold*31+stroke*15+slip*4;
          v-=.78;
          if(bank>0){
            palette=water;
            v=4.6+wash+n(x/10,y/1.2)*.64-rim*1.5+(bank<2?-2:bank<4?.9:0)
          }
        }else if(ice){
          // A pale wind-scoured shelf and blue ice beneath the packed snow.
          const bank=abs(dy)+fold*38+stroke*12+slip*5;
          v+=bank<114?-1:bank<119?-1.6:1.9;
        }else v-=.88;
        dots[i]=palette[max(0,min(10,round(v)))]
      }
      i+=skip;
    }
  }
  function tint(u,v,t){
    const red=(u&255)*(1-t)+(v&255)*t;
    const green=((u>>8)&255)*(1-t)+((v>>8)&255)*t;
    const blue=((u>>16)&255)*(1-t)+((v>>16)&255)*t;
    return 0xff000000|(red|0)|((green|0)<<8)|((blue|0)<<16)
  }
  function dapple(x,y,s){
    const a=x+dir*19*s,b=y+11*s,brush=stone[0];
    const X=round(a)+mx,Y=round(b)+my;
    const width=round(42*s),height=round(17*s);
    for(let v=-height;v<=height;v++){
      if(Y+v<0||Y+v>=h)continue;
      for(let u=-width;u<=width;u++){
        if(X+u<0||X+u>=w)continue;
        const i=(Y+v)*w+u+X;
        const f=(u/width)**2+(v/height)**2+.26*n(u/7+a,v/4+b)+.13*n(u/2,v/2);
        if(f<1)dots[i]=tint(dots[i],brush,f<.72?.45:.23)
      }
    }
  }
  function shadow(x,y,b,d,fall=0){
    const X=x+fall*dir,Y=y+fall*.58;
    if(fall)poly(shade[1],x-b*.53,y,x+b*.53,y,X+b,Y,X-b,Y);
    oval(X,Y,b,d,shade[1]);
    oval(x,y,b*.72,d*.68,shade[0])
  }
  const stone=ramp([
    '302838 4a3040 633f43 815148 9d6957 b77e62 d39c71 e6b075',
    '0e142a 18213b 202f47 2a4059 35516a 486d7e 638e95 8ab5b3',
    '1a2541 28375b 3b5079 516b8d 6c90b2 91b5d1 c7e4ef f5f8f6',
    '1d2634 293340 394651 4c5960 646e70 808775 a1a383 c3be97'
  ][scene]);
  function crag(x,y,b,d){
    const t=x+dir*b*(rand()*.7-.35),k=t+dir*b*(.24+rand()*.44);
    const l=x-dir*b,u=x+dir*b,a=y-d,e=y-d*.62,o=y+d*.12;
    shadow(x,y,b*1.12,d*.16);
    poly(stone[1],l,y,l+dir*b*.16,e,t-dir*b*.29,a,k,a+2,u,e+2,u,y-1,k,o);
    poly(stone[3],l,y,l+dir*b*.16,e,t-dir*b*.29,a,k,a+2,t,e,t-dir*2,y);
    poly(stone[4],l,y,l+dir*b*.16,e,t-dir*b*.29,a,t,e,l+dir*b*.32,e+3);
    poly(stone[2],t,e,k,a+2,u,e+2,t+dir*3,e+4,t,y);
    line(l+dir*b*.3,e+1,t-dir*3,e-2,stone[5]);
    if(b>11){
      poly(stone[2],x-dir*b*.78,y,t-dir*2,e+4,t-dir*4,y);
      line(t+dir*4,e+4,t+dir*6,y-1,stone[0]);
      line(t+dir*7,y-3,t+dir*10,e+1,stone[2])
    }
    if(ice||fen){
      const cap=ice?stone[6]:clay[5];
      poly(cap,l-2*dir,e,l+dir*b*.34,a+1,k-dir*b*.19,a-2,u,e-2,k,e+2,t,e-1,t-dir*b*.6,e+3);
      line(l+dir*b*.35,a+1,k-dir*b*.19,a-2,ice?stone[7]:clay[7]);
      if(d>13)for(let i=0;i<3;i++)box(t+r(b)-b*.5,e,1+r(2),2+r(d*.35),ice?stone[5]:clay[3])
    }
  }
  const bark=ramp([
    '2a1e32 482634 66323b 81423a a35f42 c28552 e5a558',
    '0b1728 102339 183449 274759 3a6264 55937b 88c586',
    '18273b 243750 324868 506687 7f95b4 aacddc e1f4f6',
    '1c2234 322d39 484041 635140 856c4a a48259 cfa570'
  ][scene]);
  const trees=[
    ['371b30 562034 792532 9f312c c84b29 e5692d f88e37 f9bd59 ffd68a',
     '462338 682d2b 914028 b35623 d37b25 ec9e2d f6c036 ffe566 fff28d',
     '321d32 451e31 642334 82253a a63236 c94534 d85b32 f27d41 ffb757'],
    ['0b1426 0e2035 0f2d44 153b52 185258 1f6662 2f8070 51a580 88c887',
     '0b1427 121c35 1a2747 1b3759 1c4968 255d79 2e7484 4b9591 6eb8ac'],
    ['14223b 182e4c 213e5e 2b4e6e 45688c 6b92b3 96bfd6 c1e5f0 f7faff'],
    ['192630 1a3538 1b4941 226043 37774a 57924e 83ac54 b0c760 d9df7c',
     '172638 19383f 174a4b 185d50 297351 448c5b 6ba65c 8bb464 b6d577',
     '272332 333431 455035 627137 84903d a9ad49 ccc651 e5db71 f6e59b']
  ][scene].map(ramp);
  // A bough is a set of layered, broken planes. The brightest leaves grow
  // in little fans on the windward tips, slightly clear of the main body.
  function bough(x,y,s,p,v){
    const path=stamp(x,y,s),lit=p[v+2];
    path(p[v],-15,-3,-10,-7,2,-9,9,-5,12,-1,15,0,13,2,16,3,10,6,6,6,4,9,-5,8,-9,6,-11,6,-16,2,-13,2);
    path(p[v+1],-16,-2,-14,-4,-8,-6,-8,-9,2,-10,9,-5,8,-2,13,2,4,1,5,4,-4,3,-7,5,-14,2,-12,1);
    path(lit,-16,-4,-10,-7,-8,-10,-3,-9,1,-11,8,-6,5,-6,7,-3,2,-4,-2,-2,-3,-4,-10,-1,-10,-3);
    path(p[v+3],-14,-6,-8,-10,-4,-9,-1,-11,2,-9,-1,-9,-4,-7,-7,-8,-10,-5);
    for(let i=0;i<10*s;i++){
      const dx=r(28)-15,dy=r(14)-8+abs(dx)*.21;
      const a=x+dir*dx*s,b=y+dy*s;
      const k=dy<0?2:dy<4?1:0;
      box(a,b,1+r(s*3),1+r(s*2),p[v+k+r(2)]);
      if(i%4===0)box(a+3,b-2,2,1,p[v+k+1])
    }
  }
  function trunk(x,y,s,lean){
    const path=stamp(x,y,s,lean),p=bark;
    path(p[0],-24,2,-13,-4,-7,-10,-6,-23,-11,-31,-26,-37,-36,-50,-24,-42,-16,-42,-21,-55,-11,-40,-5,-39,-2,-63,3,-66,6,-48,4,-38,13,-41,23,-44,39,-62,33,-46,17,-35,10,-34,2,-24,8,-11,18,-4,30,0,20,2,9,0,2,6,-4,4,-6,1);
    path(p[1],-17,0,-6,-8,-2,-19,-5,-30,-14,-37,-24,-40,-19,-40,-12,-40,-3,-35,1,-47,0,-36,9,-37,23,-42,6,-33,-1,-27,5,-11,11,-5,21,0,9,-2,1,4,-5,-1);
    path(p[2],-17,0,-6,-9,-3,-22,-7,-33,-21,-39,-8,-36,0,-29,-1,-17,-4,-6);
    path(p[3],-20,1,-7,-9,-4,-19,-5,-8,-12,-1);
    path(p[3],0,-21,1,-14,3,-6,12,-1,5,-7);
    path(p[4],-7,-29,-12,-36,-21,-39,-11,-37);
    line(x+lean*s*2,y-9*s,x+lean*s*5,y-3*s,p[4]);
    line(x-lean*s*1,y-30*s,x+lean*s*5,y-35*s,p[3]);
    if(fen){
      for(let j=0;j<8;j++){
        const a=x-13*s+r(28*s),b=y-r(7*s),u=a+(a<x?-1:1)*(8+r(11*s));
        line(a,b,u,b+3,p[1],2);line(u,b+3,u+2,y+3,p[0],2);
        box(u-3,y+4,9,1,water[7])
      }
    }
  }
  function broadleaf(x,y,s,kind,lean){
    const p=trees[kind];
    dapple(x,y,s);
    shadow(x,y,15*s,5*s,5*s);
    trunk(x,y,s,lean);
    // Side, back and forward branches project different distances.
    const arms=[[-26,-49,1.13,1],[4,-60,1.7,0],[25,-49,1.56,0],[38,-56,.83,2],
                [-12,-44,1.16,1],[-8,-59,1.46,2],[10,-66,1.09,2],[23,-58,.97,3],
                [7,-45,.92,2],[-29,-54,.79,3],[-5,-69,.98,4],[15,-54,.81,3]];
    const twist=sin(1.35*x+1.57*y),reach=1+twist*.17;
    for(let i=0;i<arms.length;i++){
      const [a,b,k,l]=arms[i];
      if(i!==0&&i>4&&r(12)===0)continue;
      const X=x+lean*s*(a*reach+r(6)-3),Y=y+s*(b+r(8)-4+twist*a*.18+7);
      bough(X,Y,s*k*(1+twist*.1),p,l);
      if(!fen||i>8)continue;
      for(let j=0;j<6;j++){
        const u=X+r(23*s)-11*s,v=Y+4*s,len=4+r(s*23);
        line(u,v,u,v+len,p[1+r(2)],2);
        line(u+1,v,u+1,v+len*.8,p[3+r(3)]);
        box(u-1,v+len*.45,4,2,p[4]);
        box(u,v+len+3,1,2,p[5])
      }
    }
    // Break the high silhouette with twigs carrying a few isolated leaves.
    if(s>.77&&!fen){
      const save=seed;
      for(let j=0;j<5;j++){
        const side=j%2?lean:-lean,a=x+s*side*(22+r(11))*reach,b=y-s*(39+r(11)-twist*side*4);
        bough(a,b,.35*s,p,2+r(3));
        for(let k=0;k<5;k++){
          const u=a+r(18)-9,v=b+r(10)-5;
          box(u,v,1+r(3),1+r(2),p[3+r(5)])
        }
      }
      seed=save
    }
  }
  function cedar(x,y,s,lean){
    const p=trees[0];
    if(x>-30&&x<730&&y>-26&&y<480)dapple(x,y,s*.61);
    shadow(x,y,11*s,4*s,3*s);
    const path=stamp(x,y,s,lean);
    path(bark[0],-10,1,-4,-4,-1,-56,2,-53,2,-8,8,0,3,-1,2,1,-4,0);
    path(bark[3],-9,1,-4,-4,-1,-40,-1,-6);
    for(let i=0;i<5;i++){
      const X=x+lean*(i*i*.18)*s,Y=y-(10+10*i)*s,S=s*(1-i*.14);
      for(const side of [lean,-lean]){
        const k=S*(.91+rand()*.29),twig=stamp(X,Y,k,side),lit=side===-dir?1:0;
        twig(p[0],-3,-19,7,-13,14,-8,14,-6,23,-1,16,-2,18,1,9,1,3,4,3,2,-3,3);
        twig(p[2],-2,-19,7,-12,12,-9,11,-7,18,-4,21,-1,14,-3,14,-1,6,0,6,-3,0,-1);
        twig(p[5+lit],-3,-21,9,-14,12,-10,17,-7,16,-6,21,-3,12,-3,7,-6,8,-3,3,-1,-1,-4);
        twig(p[6+lit],-1,-21,13,-10,11,-9,17,-6,11,-7,7,-6,3,-8,-2,-5);
        if(lit)twig(p[8],-1,-21,8,-14,12,-10,9,-10,12,-8,5,-10,3,-8,-2,-9);
        twig(p[4+lit],3,-8,7,-5,5,0,3,-2,2,-1);
        if(i===0||i===2){
          twig(p[1],9,-5,16,-1,20,5,12,1,8,3);
          twig(p[5+lit],8,-6,13,-3,17,1,13,0,10,-1,7,1)
        }
        if(r(3)===0)box(X+side*k*9,Y-k*3,1,2+r(4),p[5])
      }
    }
    path(p[6],-4,-55,4,-77,7,-62,11,-55,5,-58,3,-55,2,-59);
    path(p[8],0,-62,4,-78,4,-66,8,-60,4,-62,1,-59)
  }
  const grass=ramp([
    '67313b 8b4332 b55c28 cf782b eb942b ffbb39 ffe387',
    '0b2337 143847 195048 226752 358761 54a478 93c889',
    '3b5375 475b80 58769a 7194b4 90b6cf c3dfed e9f5fa',
    '223e39 304c3c 466341 5a7847 719649 a6bd5e d4df81'
  ][scene]);
  function tuft(x,y,k){
    oval(x,y,k*.7,k*.21,grass[1]);
    for(let j=0;j<7;j++){
      const a=x+r(k)-k*.5,dx=r(k*1.7)-k*.85,dy=-k*.52-r(k*.68);
      line(a,y,a+dx,y+dy,grass[2+r(2)]);
      line(a+dx*.4,y+dy*.4,a+dx,y+dy,grass[3+r(3)]);
      if(j%3===0)box(a+dx,y+dy,1,1,grass[6])
    }
  }
  function leaf(x,y){
    const p=grass[2+r(5)];
    box(x,y,2+r(2),1,p);
    box(x+r(2),y-1,1+r(2),1,p);
    if(r(4)===0)box(x-1,y+1,2,1,grass[1])
  }
  function lily(x,y,s){
    const pad=stamp(x,y,s,1);
    oval(x,y+1,s*5,s*2,water[0]);
    pad(grass[3],-5,0,-3,-2,3,-2,6,0,2,2,-2,2,-4,1,0,0);
    box(x-3*s,y-s*2,s*4,1,grass[5]);
    if(s>1&&r(9)===0){
      pad(rgb('ce82c8'),-3,-2,-4,-6,-1,-5,0,-8,2,-4,4,-6,2,-2,0,-1);
      box(x-2,y-4,4,2,rgb('ffe6be'))
    }
  }
  function split(x,y,l,slope){
    let a=x,b=y;
    for(let i=0;i<l;i++){
      const u=a+3+r(13),v=b+round((u-a)*slope)+r(11)-5;
      line(a,b,u,v,clay[4]);line(a,b+1,u,v+1,clay[7]);
      if(i===2&&l>4)split(u,v,3,-slope*.7-.16);
      if(r(3)===0)line(a-3,b+2,a+3,b+2,clay[6]);
      a=u;b=v
    }
  }
  function floorDetails(){
    for(let i=0;i<2600;i++){
      const x=r(910)-100,y=r(600)-80;
      const edge=max(abs(x-350)/329,abs(y-220)/174),outer=edge>1;
      if(fen&&abs(y-220)>tide(x)+10){
        box(x,y,3+r(16),1,water[2+r(5)]);
        if(r(4)===0)for(let j=0;j<4;j++)lily(x+r(20),y+r(9),.5+rand());
        continue
      }
      if(autumn&&abs(y-trail(x))<56){
        if(r(4))box(x,y,2+r(10),1,track[4+r(4)]);
        if(!r(5))for(let j=0;j<3;j++){
          const a=x+r(9),b=y+r(5);
          box(a,b,1+r(3),1,track[8]);box(a,b+1,2,1,track[3])
        }
        continue
      }
      const clump=n(x/48,y/17);
      if(!outer&&clump<-.3)continue;
      for(let j=0;j<3+(outer?7:0);j++){
        const a=x+r(41)-20,b=y+r(19)-10;
        if(autumn&&r(4)===0){leaf(a,b);continue}
        if(ice){
          box(a,b,2+r(8),1+r(2),clay[(outer?5:4)+r(4)])
        }else{
          const v=(outer?3:4)+r(4);
          box(a,b,2+r(4),1,clay[v]);box(a+2,b-1,1+r(2),1,clay[v+1])
        }
      }
      if(!ice&&edge>(meadow?.96:.82)&&r(3)===0)tuft(x,y,2+r(5));
      if(meadow&&edge>.83&&r(8)===0){
        const col=pick(ramp('e8c566 e1d9b2 aebbaa a79bbc'));
        for(let j=0;j<5;j++){
          const a=x+r(18),b=y+r(8);
          box(a,b,1,3,grass[2]);box(a-1,b,2,1,col)
        }
      }
    }
    if(ice)for(const a of [[32,197,15,.08],[98,299,12,-.2],[215,120,10,.38],[371,137,15,-.26],
                            [259,282,17,.21],[594,259,17,-.45],[543,160,6,.42],[455,344,12,-.5]])split(...a)
  }
  // Past the front row of trees, draw only the crowns visible through
  // the haze. This also keeps the cost of building the thumbnails down.
  function grove(x,y,s,k,lean){
    const d=(x-350)**2+((y-258)*1.49)**2;
    if(d>652*652)return;
    if(ice)cedar(x,y,s,lean);
    else if(d<453*453){
      broadleaf(x,y,s,k,lean)
    }else{
      bough(x,y-41*s,s*1.86,trees[k],0);
      bough(x-19*s,y-42*s,s*1.29,trees[k],1);
      bough(x+6*s,y-56*s,s*1.27,trees[k],2)
    }
  }
  function forest(){
    for(let j=0;j<1000;j++){
      const x=r(w)-mx,y=r(h+35)-my;
      if(x>-20&&x<720&&y>-18&&y<480)continue;
      if(autumn&&abs(y-trail(x))<85)continue;
      if(fen&&x>-10&&x<710&&y>-60&&y<510)continue;
      const s=.53+rand()*.83,k=r(trees.length),lean=r(2)?1:-1;
      add(y,()=>grove(x,y,s,k,lean))
    }
    const stands=[
      [[-3,106,1.37,2],[57,59,1.22,0],[107,89,1.03,1],[166,43,1.6,2],[240,57,.97,0],
       [367,23,1,2],[450,53,1,1],[530,70,1.1,0],[566,21,1.32,2],[633,92,1.42,1],[715,105,1.4,0],
       [23,162,1.24,1],[704,158,1.04,2],[38,395,1.68,0],[80,436,1.31,1],[168,480,1.43,2],
       [293,430,.85,0],[449,472,1.32,1],[533,436,1.14,2],[607,491,1.62,0],[657,380,1.12,1],[705,406,1.6,2]],
      [[-5,124,1.62,1],[88,107,1.23,0],[164,51,1,1],[411,23,1,1],[519,80,1.14,0],[686,139,1.74,0],
       [11,394,1.29,0],[63,468,1.58,1],[220,444,1.05,0],[458,479,1.3,1],[600,456,1.18,0],[721,386,1.65,1]],
      [[-24,143,1.48],[20,173,.98],[71,107,1.18],[39,86,1.05],[92,72,.84],[166,56,1.17],
       [210,71,.72],[384,57,.87],[412,25,1.07],[465,56,.73],[538,68,.99],[639,102,1.43],[665,98,1],[687,152,1.35],
       [21,402,1.63],[44,350,1.16],[105,401,1.22],[183,412,.91],[272,433,.7],[399,436,.82],[418,434,.6],
       [496,436,1.13],[540,469,1.56],[603,406,1],[663,372,1.07],[687,399,1.69]],
      [[11,92,1.05,1],[65,37,1.21,0],[169,16,.72,1],[247,27,1.2,2],[477,18,1.32,0],[592,37,.72,1],[688,87,1.27,2],
       [-9,165,1.24,0],[28,254,1,1],[-7,284,.86,0],[683,203,1.16,0],[701,331,1.27,1],
       [36,423,1.12,2],[98,484,1.35,0],[197,470,.74,1],[382,497,1.35,0],[516,478,.88,2],[622,479,1.15,1],[693,418,1.29,0]]
    ][scene];
    for(const [x,y,s,k] of stands){
      const lean=r(2)?1:-1;
      add(y,()=>ice?cedar(x,y,s,lean):broadleaf(x,y,s,k,lean))
    }
    for(let i=0;i<(ice?175:93);i++){
      const x=r(810)-55,y=r(500)-30;
      const edge=max(abs(x-350)/(meadow?327:282),abs(y-220)/(meadow?200:165));
      if(edge<1||fen&&r(2)||autumn&&abs(y-trail(x))<50)continue;
      const s=4+r(ice?18:12);
      add(y,()=>{
        crag(x,y,s,s*(.5+rand()*.9));
        crag(x+s,y+2,s*.39,s*.42)
      })
    }
    for(let i=0;i<215;i++){
      const x=r(810)-55,y=r(500)-30;
      const edge=max(abs(x-350)/(meadow?331:277),abs(y-220)/(meadow?201:161));
      if(edge<1||autumn&&abs(y-trail(x))<56)continue;
      const s=.27+rand()*.45,p=pick(trees);
      add(y,()=>{
        shadow(x,y,15*s,5*s);
        bough(x,y-5*s,s,p,1);
        bough(x+8*s,y-6*s,s*.7,p,2);
        if(!ice)tuft(x-8*s,y,6)
      })
    }
  }
  // The old trade route. Two weathered fences, discarded wagon sections
  // and a few stretches of flagstone are all that remains along the ruts.
  function rail(x,y,n,dx,dy){
    for(let j=0;j<n;j++){
      const a=x+dx,b=y+dy+r(5)-2;
      const dip=(j===n-1||r(7)===0)?10:1;
      for(let k=6;k<=12;k+=6){
        const h=max(1,k-dip);
        line(x,y-k,a,b-h,bark[0],4);
        line(x,y-k,a,b-h,bark[3],2);
        line(x+1,y-k,a,b-h,bark[5])
      }
      for(const [u,v] of [[x,y],[a,b]]){
        shadow(u,v,4,1,4);
        const z=(v===b?dip:0),p=stamp(u,v,1,1);
        p(bark[0],-3,0,-2,-17+z,3,-17+z,3,0);
        p(bark[2],-2,-1,-2,-17+z,2,-17+z,0,-1);
        box(u-2,v-17+z,5,2,bark[5]);
        box(u-2,v-15+z,1,12-z,bark[4]);
        box(u-1,v-11+z,1,1,bark[6]);
        if(r(3)!==0)tuft(u+2,v+2,4+r(3))
      }
      x=a;y=b
    }
  }
  function wheel(x,y,b){
    const p=bark;
    for(let i=0;i<4;i++){
      const a=i*Math.PI/4+.18;
      line(x+cos(a)*b,y+sin(a)*b,x-cos(a)*b,y-sin(a)*b,p[0],3);
      line(x+cos(a)*b,y+sin(a)*b,x-cos(a)*b,y-sin(a)*b,p[4])
    }
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8,z=a+Math.PI/8;
      const X=x+cos(a)*b,Y=y+sin(a)*b,U=x+cos(z)*b,V=y+sin(z)*b;
      line(X,Y,U,V,p[0],4);line(X,Y,U,V,p[3],2);line(X,Y,U,V,j>8?p[6]:p[4]);
      box(X,Y+1,1,1,stone[2])
    }
    oval(x+1,y+1,3,3,p[0]);oval(x,y,3,2,p[4]);box(x-1,y-1,2,2,p[1])
  }
  function wagon(x,y){
    const p=stamp(x,y,1,1),b=bark;
    oval(x+8,y,47,6,shade[1]);
    p(b[1],-34,-27,5,-31,18,-13,3,-5,-31,-15);
    p(b[2],-32,-23,7,-28,15,-15,-31,-10);
    p(b[0],-35,-23,9,-21,13,-9,0,-4,-33,-12);
    wheel(x+8,y-13,10);
    for(let j=0;j<6;j++){
      const X=x-20+6*j+min(j,2),Y=y-17-r(3);
      line(X,Y,X-9,Y-10,b[1],7);line(X,Y,X-9,Y-10,b[3],5);
      line(X+4,Y,X-5,Y-10,b[4],2)
    }
    for(let j=0;j<3;j++){
      const X=x-26+j*2,Y=y-19+5*j,a=X+41+(j===0?-7:0),d=Y+4;
      line(X,Y,a,d,b[0],6);line(X,Y,a,d,b[3],4);
      line(X,Y,a,d,b[5]);line(X,Y+2,a-5,d+2,b[2])
    }
    line(x-28,y-19,x+12,y-15,b[6]);
    for(const a of [-23,10]){
      line(x+a,y-21,x+a+3,y-6,b[0],5);
      line(x+a,y-21,x+a+3,y-6,b[2],3);
      box(x+a,y-21,3,1,b[5]);box(x+a+2,y-14,2,1,b[6])
    }
    line(x+12,y-7,x+48,y,b[0],4);
    line(x+12,y-7,x+48,y,b[4],2);
    wheel(x-12,y-10,12);
    tuft(x-24,y+4,7);tuft(x+4,y+4,5);
    crag(x+22,y+4,5,4)
  }
  function autumnRoad(){
    for(const [x,y,n,a,b] of [[10,125,3,28,-5],[122,77,4,24,-6],[448,69,4,25,6],[646,124,4,22,2],
                            [75,390,2,24,-4],[334,408,6,25,-6],[589,377,4,21,-3]]){
      add(y+n*b*.5,()=>rail(x,y,n,a,b))
    }
    add(80,()=>wagon(311,80));
    add(373,()=>{wheel(209,370,11);tuft(199,382,8);tuft(217,380,5)});
    // Setts of the old pavement break through in patches on the bends.
    for(let x=-136;x<842;x+=9+r(6))for(const side of [-1,1]){
      const y=trail(x)+side*(46+r(4));
      if(n(x*.014,y*.019)<.26)continue;
      const a=x-6,b=9+r(5),d=3+r(5);
      const p=stamp(a,y,1,1);
      p(track[2],1,1,b-1,-1,b+1,1,b-1,d+1,0,d);
      p(track[5+r(3)],1,0,b-2,-1,b,2,b-1,d-1,0,d-2);
      line(a+1,y,a+b-2,y-1,track[9]);
      if(r(3)===0)line(a+b-6,y,a+b-3,y+3,track[4])
    }
    for(let i=0;i<195;i++){
      const x=r(800)-50,y=trail(x)+(r(2)?1:-1)*(60+r(77));
      if(abs(x-359)<230&&abs(y-220)<121)continue;
      const count=r(6);
      add(y,()=>{
        for(let j=0;j<count;j++){
          const a=x+r(32)-16,b=y+r(7)-3;
          tuft(a,b,3+r(5));
          for(let j=0;j<5;j++)leaf(a+r(28)-14,b+r(9)-4)
        }
      })
    }
  }
  const caps=[ramp('241531 411f52 6d3077 933e91 d563ad f18ec2 ffd9c9'),
              ramp('111932 1f3252 29538a 427acc 62bed3 8af1df e1fff2')];
  function toadstool(x,y,s,k){
    const f=caps[k],p=stamp(x,y,s,1);
    shadow(x,y,9*s,3*s);
    p(f[0],-7,0,-3,-6,-1,-14,4,-12,1,-4,4,1);
    p(f[3],-5,0,-2,-5,0,-14,2,-10,0,-2);
    p(f[5],1,-7,1,-11,3,-11);
    p(f[1],-10,-10,-5,-16,1,-20,5,-19,10,-15,11,-11,7,-9,0,-8,-5,-9);
    p(f[3],-10,-11,-6,-16,0,-19,5,-19,9,-16,11,-12,2,-12,-5,-10);
    p(f[4],-1,-16,3,-20,7,-18,10,-14,5,-15,3,-14);
    p(f[5],-9,-11,-1,-14,7,-13,11,-11,5,-12,0,-12);
    box(x+2*s,y-19*s,3*s,1,f[6]);
    box(x-3*s,y-15*s,2*s,1,f[5]);
    box(x+6*s,y-16*s,2,1,f[6]);
    if(s>.7)lights.push([x,y-11*s,s*14,k?'#64dfdc':'#c45cce'])
  }
  function pier(x,y,h){
    const f=stone;
    shadow(x,y,16,4,10);
    box(x-9,y-h,18,h,f[1]);box(x+3,y-h,6,h,f[3]);
    box(x+8,y-h,1,h,f[5]);box(x-5,y-h,1,h,f[2]);
    box(x-1,y-h,2,h-5,f[0]);box(x+1,y-h,1,h-5,f[3]);
    for(let j=0;j<2;j++){
      const a=j?y-h:y-8;
      box(x-13,a,26,8,f[0]);box(x-12,a,23,6,f[2]);
      box(x+6,a,6,6,f[4]);box(x-11,a,23,1,f[5]);
      box(x-11,a+3,23,1,f[1])
    }
    for(let j=0;j<3;j++)box(x-r(14),y-h+r(4),2+r(3),4+r(11),grass[2+r(3)]);
    if(h>=34){
      const p=stamp(x+4,y-h+17,.66,1);
      p(f[1],-4,0,0,-10,4,0,0,10);
      p(caps[1][5],-2,0,0,-7,2,0,0,7);
      lights.push([x+4,y-h+17,13,'#4cf5ed'])
    }
    tuft(x+7,y+2,6)
  }
  function arch(x,y){
    const f=stone;
    for(let j=0;j<4;j++){
      const a=x-40-5*j,b=y-1+j*4;
      box(a,b,2*(x-a),4,f[1]);box(a,b,2*(x-a),2,f[3]);
      box(a+r(7),b,30+r(20),1,f[5]);box(x+4+r(18),b,12,1,f[5]);
      box(a+r(18)+8,b,2,4,f[0]);box(x+r(19),b,2,4,f[1])
    }
    for(const s of [-1,1]){
      const p=stamp(x,y,1,s);
      p(f[0],-37,-33,-33,-52,-19,-65,-6,-64,-9,-48,-18,-44,-21,-34);
      p(f[2],-37,-36,-33,-52,-20,-64,-7,-62,-9,-53,-23,-47,-24,-34);
      p(f[3],-33,-52,-20,-65,-5,-64,-7,-59,-20,-57,-33,-47);
      p(f[4],-34,-52,-20,-65,-6,-66,-17,-62);
      line(x-27*s,y-56,x-17*s,y-46,f[1],2);
      line(x-35*s,y-48,x-21*s,y-42,f[1]);
      pier(x-28*s,y+1,40);
      for(let k=0;k<5;k++)box(x-25*s+r(12),y-58+r(7),2,3+r(10),grass[2+r(2)])
    }
    const p=stamp(x,y,1,1);
    p(f[0],-11,-60,0,-74,11,-60,0,-42);
    p(f[4],-9,-60,0,-74,10,-60,0,-46);
    p(f[1],-7,-60,0,-70,7,-60,0,-49);
    p(caps[1][5],-4,-60,0,-67,4,-60,0,-53);
    p(caps[1][2],-2,-60,0,-64,2,-60,0,-56);
    lights.push([x,y-60,24,'#44e4eb']);
    for(let i=0;i<12;i++){
      const v=y-43+sin(i*2.46)*(.2+i*.815);
      box(x+r(10)-6,v,1+r(8),1,water[i%4+4])
    }
    crag(x+44,y+9,12,10);crag(x+58,y+13,7,5)
  }
  function sanctuary(){
    add(85,()=>arch(304,85));
    for(const a of [[170,86,40],[414,74,16],[452,88,41],[578,92,27],[631,124,54],
                     [139,409,37],[284,399,24],[358,432,61],[415,435,40],[542,389,46]]){
      add(a[1],()=>pier(...a))
    }
    for(const [x,y] of [[19,112],[69,139],[130,93],[187,98],[242,103],[343,86],[411,103],[501,93],[644,146],
              [30,320],[158,407],[192,387],[256,382],[313,421],[443,408],[565,399],[613,375],[657,329]]){
      const k=r(2);
      for(let j=0;j<5;j++){
        const a=x+r(37)-18,b=y+r(16)-8,s=j===0?1.18:.35+rand()*.55;
        add(b,()=>toadstool(a,b,s,k))
      }
    }
    for(let i=0;i<300;i++){
      const x=r(790)-45,y=r(480)-20;
      if(abs(abs(y-220)-tide(x))>29)continue;
      add(y,()=>{tuft(x,y,3+r(8));tuft(x+5,y+1,3+r(6))})
    }
  }
  const glacier=ramp('213659 244677 275789 2e6c99 3b85af 58afd0 77cfdf a4e2ec d7f4f8 f5ffff');
  function serac(x,y,b,d,lean){
    const p=glacier;
    // A chisel-faced slab of blue ice, cracked on the lee side.
    const a=x+lean,dent=r(7),h=y-d,k=a+b*.32;
    shadow(x,y,b+3,5);
    poly(p[1],x-b,y,a-b,h,a+b,h-3,x+b,y+1,x+3,y+5);
    poly(p[3],x-b,y,a-b,h,k,h-3,x+3,y+3);
    poly(p[4],x-b,y,a-b,h,a-1,h+dent,x-b*.4,y-9);
    poly(p[5],x-b,y,a-b,h,a-b*.6,h+3,x-b*.67,y-5);
    poly(p[2],x+3,y+3,k,h-3,a+b,h+3);
    poly(p[0],x+6,y+2,a+b,h+9,x+b,y-2);
    line(k,h,x+2,y+1,p[5]);
    for(let j=0;j<8;j++){
      const X=a-b*.95+r(b*1.8),Y=h+r(d*.32),len=5+r(d*.55);
      const col=X>k?p[2+r(3)]:p[4+r(3)];
      line(X,Y,X-lean*len/d,Y+len,col)
    }
    line(a-b,h+5,a-b*.41,h+12,p[7]);
    line(a-b*.41,h+12,a-b*.3,h+19,p[6]);
    poly(p[7],a-b-1,h+3,a-b,h-5,a+1,h-9,a+b,h-5,a+b,h+2,k,h+7,a-b*.48,h+4);
    poly(p[9],a-b-1,h+1,a-b,h-5,a+1,h-9,a+b,h-5,a+b,h-2,k,h+3,a-b*.48,h);
    for(let j=0;j<8;j++){
      const X=a-b+r(b*2),Y=h+2,L=r(min(d*.36,13));
      line(X,Y,X,Y+L,p[6+r(2)],2);line(X,Y-2,X,Y+L+2,p[8])
    }
    const s=stamp(x,y,1,1);
    s(p[7],-b-6,0,-b*.5,-2,0,-6,b*.5,0,b,-1,b+5,3,0,5);
    s(p[8],-b-4,0,-b*.6,-2,2,-6,b*.5,0,b,0,0,2)
  }
  function iceCave(x,y){
    const p=glacier,mark=stamp(x,y,1,1);
    // The dark entrance sits behind a shelf of overhanging teeth.
    mark(p[0],-49,0,-33,-56,4,-68,45,-52,42,0);
    mark(stone[0],-41,0,-24,-37,-8,-50,26,-34,38,-6,37,0);
    mark(p[2],-44,-1,-24,-41,-6,-49,-20,-33,-34,0);
    mark(p[2],-40,-42,-33,-56,4,-68,45,-52,35,-29,19,-36,-7,-42);
    mark(p[6],-38,-47,-33,-56,4,-68,45,-52,31,-44,12,-48,-9,-48);
    mark(p[9],-37,-52,-23,-68,12,-70,49,-56,35,-51,12,-57,-4,-54);
    for(let j=0;j<20;j++){
      const a=x-31+r(62),b=y-51+abs(a-x)*.29,L=8+r(18);
      poly(p[3+r(3)],a-3,b,a+3,b,a,b+L);line(a-2,b,a,b+L-2,p[6])
    }
    for(let j=0;j<26;j++){
      const a=x-31+r(59),b=y-r(10);
      box(a,b,2+r(14),1,p[1+r(4)])
    }
    serac(x-38,y+4,15,34,-2);serac(x+38,y,13,37,3);
    crag(x-24,y+7,12,14);crag(x+23,y+3,8,10)
  }
  function crystal(x,y,s){
    const p=glacier;
    for(const [a,b,d] of [[-12,-4,14],[3,1,23],[8,5,11],[-3,-4,9],[3,1,7]]){
      const path=stamp(x,y,s,1);
      path(p[3],b-3,1,a-3,-d+4,a,-d,a+4,-d+3,b+2,0);
      path(p[6],b-3,1,a-3,-d+4,a,-d,b,0);
      path(p[8],a-3,-d+4,a,-d,a+4,-d+3,a,-d+6);
      line(x+(a-1)*s,y-(d-3)*s,x+b*s,y-2,p[7]);
      box(x+a*s,y-d*s,1,1,p[9])
    }
    oval(x,y+1,s*10,1,stone[6]);box(x-s*7,y,4*s,1,stone[7]);
    lights.push([x,y-11*s,15*s,'#5ef6ff'])
  }
  function glacierWall(){
    const faces=[[-7,116,5],[83,55,6],[196,39,5],[360,32,4],[470,48,9],[658,90,5],
      [33,475,6],[222,466,7],[350,482,5],[553,460,7],[708,414,4]];
    for(const [u,v,count] of faces){
      for(let j=0,x=u;j<count;j++){
        const b=10+r(16),d=23+r(39),y=v+r(19)-10-(v<200?1:-1)*r(13),lean=r(17)-8,X=x;
        add(y,()=>serac(X,y,b,d,lean));
        x+=b*1.31
      }
    }
    add(73,()=>iceCave(294,73));
    for(const [x,y,s] of [[18,118,1.5],[74,135,.86],[167,77,1.26],[332,83,.83],[355,69,1.3],[508,65,1.35],
          [585,101,.8],[649,127,1.23],[683,216,.87],[61,367,.8],[173,362,.92],[229,387,1.45],[329,406,.9],
          [445,390,.82],[502,378,1],[607,373,1.2],[666,298,1.37]]){
      add(y,()=>crystal(x,y,s))
    }
    // Paired impressions lead out of the cave and fade on the ice.
    for(let j=0;j<14;j++){
      const x=299+sin(j*.28)*11+j*1.36+(j%2?2:-3),y=75+j*4;
      const col=j<4?clay[4]:clay[6];
      box(x,y,4,2,col);box(x+1,y+2,2,1,col);box(x,y+3,3,1,clay[9])
    }
  }
  function looseWall(x,y,b){
    const p=stone;
    oval(x+b*.5-2,y+2,b*.6,4,shade[1]);
    for(let k=0;k<3;k++){
      let a=x+r(4),v=y-4*k;
      while(a<x+b-6){
        const len=6+r(9),d=3+r(2);
        if(k<2||r(6)){
          box(a,v-d,len,5,p[1]);box(a,v-d,len-1,d,p[2+r(2)]);
          box(a,v-d,len-2,1,p[4+r(2)]);box(a+len-2,v-d,1,d,p[4]);
          if(k===2&&r(2)){
            box(a-2,v-d-1,len+4,2,grass[3]);
            box(a+2,v-d-2,len-1,1,grass[5]);box(a+1,v-d,2,3+r(6),grass[2])
          }
        }
        a+=len
      }
    }
    for(let a=x;a<x+b;a+=7+r(18))tuft(a,y+r(4),4+r(5))
  }
  function mill(x,y){
    const roof=ramp('392836 643338 8f3935 af4e31 da7542 f5a760');
    const p=ramp('332c37 4d3c3a 675246 897055 b69972 cfb389 e3c99b f6ddb1');
    shadow(x,y,24,5,21);
    const path=stamp(x,y,1,1);
    path(p[1],-22,1,-14,-53,15,-53,21,0,-2,4);
    path(p[3],-15,0,-13,-52,15,-52,20,0,0,3);
    path(p[5],-4,1,-5,-52,15,-52,19,-1,3,2);
    path(p[6],9,0,6,-52,14,-52,19,-2);
    for(let j=0;j<54;j++){
      const a=x+r(28)-14,b=y-r(44);
      box(a,b,2+r(5),1,p[a<x-4?2+r(2):4+r(3)])
    }
    // Arched openings, lintels and rough stone footings.
    for(const [a,b,k] of [[x+5,y+2,5],[x-7,y-23,2],[x+12,y-20,2]]){
      oval(a,b-2*k,k+2,k+2,p[2]);box(a-k-2,b-2*k,k*2+5,k*2,p[3]);
      oval(a,b-2*k,k,k,p[0]);box(a-k,b-2*k,k*2+1,k*2,p[0]);
      if(k>2){
        box(a-4,b-8,8,8,bark[2]);box(a-1,b-9,1,9,bark[0]);box(a+2,b-5,1,1,bark[6])
      }else box(a,b-5,1,5,bark[5])
    }
    path(roof[0],-23,-45,-12,-65,2,-76,14,-65,23,-44,0,-41);
    path(roof[2],-22,-47,-12,-64,2,-76,14,-65,22,-47,0,-43);
    path(roof[3],0,-43,2,-76,14,-65,22,-47);
    path(roof[4],14,-46,2,-76,14,-65,21,-48);
    for(let j=0;j<5;j++){
      const b=y-46-4*j,d=20-j*2;
      line(x-d,b,x,b+2,roof[1]);line(x,b+2,x+d,b,roof[2]);
      for(let k=0;k<3;k++)box(x+r(d),b+1,3,1,roof[4+r(2)])
    }
    const X=x+3,Y=y-50;
    for(let j=0;j<4;j++){
      const dx=cos(j*1.5708+.57),dy=sin(j*1.5708+.57);
      const a=(t,s)=>X+dx*t-dy*s,b=(t,s)=>Y+dy*t+dx*s;
      line(X,Y,a(43,0),b(43,0),bark[0],3);
      for(let k=0;k<4;k++){
        if(j===1&&k===3)continue;
        const t=13+k*7,u=t+7;
        poly(p[6],a(t,1),b(t,1),a(u,1),b(u,1),a(u,9),b(u,9),a(t,9),b(t,9));
        line(a(t,1),b(t,1),a(t,9),b(t,9),p[3]);
        line(a(t,9),b(t,9),a(u,9),b(u,9),p[7])
      }
      line(X,Y,a(43,0),b(43,0),bark[4])
    }
    oval(X,Y,5,5,bark[0]);oval(X,Y,4,3,bark[4]);box(X,Y-1,2,2,bark[0]);
    crag(x-15,y+3,11,6);tuft(x-7,y+6,7);tuft(x+16,y+3,6)
  }
  function pasture(){
    add(104,()=>mill(58,104));
    for(const [x,y,b] of [[-32,129,85],[91,47,93],[464,36,62],[583,45,48],[623,77,64],
                 [4,346,51],[76,409,68],[244,443,91],[516,421,109],[641,367,64]]){
      add(y,()=>looseWall(x,y,b))
    }
    for(let j=0;j<30;j++){
      const x=r(700),y=r(2)?396+r(46):12+r(38),p=pick(ramp('fff3bf ffc774 c8adce'));
      add(y,()=>{
        for(let k=0;k<23;k++){
          const a=x+r(33)-16,b=y+r(14)-7;
          line(a,b,a+2,b-4,grass[2+r(3)]);
          box(a+1,b-4,2,2,p);box(a+3,b-5,1,1,p)
        }
      })
    }
  }
  function landmarks(){
    if(autumn)autumnRoad();
    if(fen)sanctuary();
    if(ice)glacierWall();
    if(meadow)pasture()
  }
  // Low-contrast marks through the playable area, on a separate seed so
  // adding a tuft cannot change any of the foreground trees.
  function traces(){
    seed=183293+scene;
    if(fen){
      const p=ramp('15323e 1b3945 20424f 234955 29505b 335e64 3a6869');
      // Patches of worn basalt still exposed between the roots.
      for(let j=0;j<35;j++){
        const y=98+j*8;
        for(let k=-4;k<=4;k++){
          const x=306+k*16+(j%2)*8+sin(j*.25)*5,a=y+r(2);
          const wear=n(x/56,y/37)+rand()*.8;
          if(j>2&&wear<.56+.1*abs(k))continue;
          if(j<=2&&abs(k)>3)continue;
          const len=12+r(4),b=4+r(4),s=r(3),idx=y>123&&y<330?1:0;
          const path=stamp(x,a,1,1);
          path(p[idx],0,2,3,0,len,0,len,b-2,len-s,b,1,b);
          path(p[2+r(3)],0,2,3,0,len,0,len-1,b-2,len-3,b-1,2,b-1);
          box(x+3,a,5+r(5),1,p[5+r(2)]);
          if(r(3)===1)line(x+5,a,x+7,a+2,p[1]);
          if(r(3)===1)box(x+5,a+b-3,len-4,2,clay[4])
        }
      }
      for(let i=0;i<112;i++){
        const x=r(716),y=r(400)+20;
        if(x>136&&x<560&&y>125&&y<320)continue;
        for(let j=0;j<6;j++){
          const u=x+r(20),v=y+r(11);
          box(u,v,4,1,clay[2]);box(u+1,v-1,2,1,clay[6]);
          if(r(2))line(u+1,v,u,v-3,clay[7])
        }
      }
    }
    if(ice){
      // Long, pale seams within the ice. The top lip catches the sun.
      for(let i=0;i<22;i++){
        const x=r(740)-20,y=r(260)+90;
        if(x>162&&x<528&&y>142&&y<274)continue;
        let a=x,b=y;
        for(let j=0;j<9;j++){
          const u=a+r(12),v=b+3-r(10);
          line(a,b,u,v,clay[5]);line(a,b+1,u,v+1,clay[7]);
          if(j===2)line(a,b,u,v+5,clay[5]);
          a=u;b=v
        }
      }
      for(let j=0;j<36;j++){
        const x=r(720),y=r(254)+99;
        if(abs(x-350)<188&&abs(y-220)<88)continue;
        const s=2+r(5),v=clay[8];
        box(x-s*.5,y,s,1,v);box(x,y-s*.5,1,s,v)
      }
    }
    if(meadow){
      // The grain leans in the same direction as the breeze and pollen.
      for(let i=0;i<248;i++){
        const x=r(802)-51,y=r(494)-27;
        if(x>93&&x<605&&y>51&&y<379&&r(3))continue;
        const dense=abs(y-220)>166||abs(x-350)>299;
        const count=dense?18:6;
        for(let j=0;j<count;j++){
          const a=x+r(33),b=y+r(13),top=b-2-r(dense?6:2);
          box(a,b,4,1,clay[3]);line(a,b,a+1,top,grass[dense?3:4]);
          line(a+1,top+1,a+3,top-1,clay[dense?8+r(3):6+r(2)])
        }
      }
    }
    if(autumn){
      for(let i=0;i<147;i++){
        const x=r(930)-115,y=trail(x)+(r(2)?1:-1)*(33+r(23));
        for(let j=0;j<3;j++){
          const a=x+r(8),b=y+r(6);
          box(a,b,3+r(5),1,track[5+r(3)]);
          if(r(3)===0)leaf(a,b)
        }
      }
    }
  }
  earth();
  floorDetails();
  forest();
  landmarks();
  const detailSeed=seed;
  traces();
  seed=detailSeed;
  groups.sort((a,b)=>a.y-b.y).forEach(e=>e.fn());
  c.putImageData(layer,0,0);
  c.translate(mx,my);
  for(const [x,y,r,color] of lights){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color+'70');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  if(FO.flags.horizon){
    board.getContext('2d').drawImage(full,-mx,-my);
    return sheets[scene]={board,full}
  }
  c.save();c.translate(W/2,H/2);c.scale(1,.672);
  const g=c.createRadialGradient(0,0,216,0,0,589);
  g.addColorStop(0,'#0c112000');g.addColorStop(.64,'#0e132453');g.addColorStop(1,'#101323');
  c.fillStyle=g;c.fillRect(-w,-h,2*w,2*h);c.restore();
  board.getContext('2d').drawImage(full,-mx,-my);

  // Keep a faint edge to the editable space. The surrounding forest
  // fades into the vignette beyond it.
  c.fillStyle='#0c122418';c.fillRect(-mx,-my,w,h);
  for(const [x,y,a,b] of [[0,0,-85,0],[W,0,W+85,0],[0,0,0,-72],[0,H,0,H+72]]){
    const f=c.createLinearGradient(x,y,a,b);
    f.addColorStop(0,'#0c122400');f.addColorStop(1,'#0c12244b');
    c.fillStyle=f;c.fillRect(-mx,-my,w,h)
  }
  return sheets[scene]={board,full}
}

// Each eddy has its own speed. Keep airborne details at the ground's pixel
// scale and let them pass behind troops. Reduced-motion is handled in fields.
function weather(c,clock,scene){
  const t=floor(clock*24)/24,fen=scene===1,ice=scene===2,meadow=scene===3;
  c.save();c.scale(FO.W/W,FO.H/H);
  if(fen){
    for(let j=0;j<98;j++){
      const a=t*(.7+j%5*.12)+j*2.51;
      const x=round((j*297.36)%782-41+13*sin(a*.72)),y=round((j*163.19)%487-24+7*cos(a));
      const q=.5+.5*sin(a*2.1);
      if(q<.15)continue;
      const v=q*(x>130&&x<570&&y>105&&y<335?.54:1);
      c.fillStyle='#72fddd';c.globalAlpha=.16*v;
      c.fillRect(x-1,y-1,3,3);
      c.globalAlpha=v;c.fillStyle=j%3?'#c0fb99':'#c6fcff';c.fillRect(x,y,1,1)
    }
    // Thin sheets of luminous mist skim the two banks.
    for(let j=0;j<22;j++){
      const phase=(t*.049+j*.46)%1,Y=j%2?57:389;
      const x=round((j*127.3)%845-125+phase*59),y=round(Y+19*sin(j*5.71+t*.2));
      c.globalAlpha=sin(phase*Math.PI)*.086;c.fillStyle='#66dfda';
      c.fillRect(x,y,72,2);c.fillRect(x-12,y+2,99,3);
      c.fillRect(x-17,y+5,64,2);c.fillRect(x+52,y+5,24,1)
    }
  }else{
    const n=ice?156:meadow?54:90,wind=ice?17:meadow?6:9;
    for(let j=0;j<n;j++){
      const a=t*(.79+(j%6)*.13)+j*1.29,alt=.5+.5*sin(a*2.7);
      const gust=sin(t*.93+j*.071);
      const x=round((j*317.483+t*(wind+j%7)+40)%920-110+7*sin(a)+gust*12);
      const y=round((j*128.88+t*(ice?12+j%13:meadow?3:6+j%6))%574-59+4*cos(a));
      const center=x>128&&x<572&&y>104&&y<336;
      if(ice){
        c.globalAlpha=(center?.46:.87)*(.39+.61*alt);c.fillStyle='#fffaff';
        c.fillRect(x,y,j%4===0?2:1,1);
        if(j%7===0)c.fillRect(x+1,y+1,2,1)
      }else if(meadow){
        if(center)continue;
        c.globalAlpha=.74*alt;c.fillStyle=j%2?'#fff2aa':'#f4f5cc';
        c.fillRect(x,y,1+round(alt),1)
      }else{
        c.globalAlpha=(center?.5:.9)*(.65+.35*alt);
        c.fillStyle=j%3===0?'#eb6326':j%3===1?'#ffad39':'#ffda74';
        c.fillRect(x,y,1+round(alt*2),1);
        if(j%3!==1)c.fillRect(x+(sin(3*a)>0?1:-1),y+1,1+round(alt),1)
      }
    }
  }
  c.restore()
}
// The editable canvas is always one pixel per two world units. Resample
// the margins once on a resized blank field, before extending painted banks.
let border;
function landscape(scene,ground){
  const source=sheet(scene).full;
  const width=ground?.width||W,height=ground?.height||H;
  if(border?.source===source&&border.w===width&&border.h===height)return border;
  const x=round(mx*width/W),y=round(my*height/H);
  let full=source;
  if(width!==W||height!==H){
    full=canvas(width+2*x,height+2*y);
    const c=full.getContext('2d');
    c.imageSmoothingEnabled=false;
    c.drawImage(source,0,0,full.width,full.height)
  }
  return border={source,full,w:width,h:height,x,y}
}
FO.fine.daylight={
  ground(scene){return sheet(scene).board},
  edges(c,Wv,Hv,ground){
    const scene=FO.world.ground?.scene ?? (FO.flags.horizon ? 3 : null);
    if(scene==null||scene<0||scene>=4)return false;
    if(FO.flags.horizon){
      const art=landscape(scene,ground);
      const full=ground?FO.fine.atlas.banks(art,ground,art.x,art.y):art.full;
      FO.fine.horizon.draw(c,Wv,Hv,full,art.x,art.y,art.w,art.h);
      return true
    }
    c.save();
    c.fillStyle='#101323';c.fillRect(-Wv,-Hv,Wv*3,Hv*3);
    c.drawImage(sheet(scene).full,-mx*Wv/W,-my*Hv/H,w*Wv/W,h*Hv/H);
    c.restore();
    return true
  },
  weather
};
})(window.FO);
