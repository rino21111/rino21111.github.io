// Rider and horse share one battlefield footprint. The saddle follows the
// barrel, while the hocks, reins and pennon trail the previous part of a stride.
(function(FO){
'use strict';
const F=FO.fine;
if(!F||!FO.flags.craft)return;
const {sin,cos,round:Q,max,min,abs}=Math;
const painted=FO.flags.painted&&FO.flags.redraw;
const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
const patterns=new Map();
function dye(pat,colors){
  let variants=patterns.get(pat);
  if(!variants)patterns.set(pat,variants=new Map());
  if(!variants.has(colors))variants.set(colors,pat.replace(/[XYZQ]/g,c=>colors['XYZQ'.indexOf(c)]));
  return variants.get(colors)
}
function ride(p,id,s){
  const {box:B,stamp:A,line:L}=p;
  const {stride:g,walk:w,swing:a,hit,time:t}=s;
  const pic=id==='lancer_picador',gold=id==='lancer_champion';
  const royal=gold&&FO.flags.redraw;
  const charge=s.drive||0,flinch=(s.backhit?-1:1)*(hit-.6*(s.recoil||0));
  const beat=(lo,at,hi)=>ease((a-lo)/(at-lo))-ease((a-at)/(hi-at));
  const rear=beat(0,.255,.425),thrust=beat(.26,.45,.75),drag=beat(.46,.67,1);
  const wave=w*sin(g),rise=w*cos(2*g-.4),rest=sin(t*3.2)*(1-w);
  const x=Q(3*thrust-3*flinch-2*rear),y=painted?
    Q(-20+1.4*rise+wave*charge+2*thrust-2*rear-hit+.6*rest):
    Q(-18-1.6*rise+1.4*wave+2*thrust-2*rear-hit+.6*rest);
  const hide=pic?'Kdf8s':gold?'df8sw':'MNNOP';
  const [dark,low,mid,body,hi]=hide;
  const cloth=pic?'HnrJ':gold?'uOjg':'dfbi';
  function oval(u,v,r,h,c){
    for(let i=-h;i<=h;i++){
      const dx=Q(r*Math.sqrt(1-i*i/((h+.28)*(h+.28))));
      B(u-dx,v+i,dx*2+1,1,c)
    }
  }
  function bone(u,v,r,xx,yy,rr,c){
    const n=max(1,Q(Math.hypot(xx-u,yy-v)/1.5));
    for(let i=0;i<=n;i++){
      const b=i/n,rad=Q(r+b*(rr-r));
      oval(u+b*(xx-u),v+b*(yy-v),rad,rad,c)
    }
  }
  // Diagonal support at the trot. At speed the hindquarters push off
  // together, then the leading foreleg reaches for its landing.
  function stride(far,fore){
    const phase=g+(fore?0:Math.PI-.25)+(far?Math.PI-1.98*charge:0)+
      (fore?0:charge*.45)
    const push=w*cos(phase),fold=w*max(0,-sin(phase))
    const reach=fore?6*thrust+4*rear:-5*thrust
    const stride=push*(7+3*charge)
    const hip=x+(fore?10:-11)+(far?1:-1),top=y+(fore?-2*rear:0)
    const stance=(fore?1:-1)*(far?(-5+6*w):4)
    const toe=Q(hip+stance+reach+stride-3*fold)
    const floor=-(far?1:0)-Q((fore?6*rear+hit*3:0)+fold*(6+2*charge))
    const joint=Q(hip+(fore?3:-5)+3*push+(fore?5:-2)*fold+.55*reach)
    const level=Q(top+10-(fore?6:3)*fold-(fore?3*rear:0))
    const ankle=toe-1,at=floor-5
    const shade=far?(pic?'A':gold?'d':'K'):low
    const light=far?(gold?'f':mid):body
    // Short cannon, tapered to a pale sock just above the hoof.
    bone(joint,level,2,ankle,at,1,shade)
    L(joint-1,level,ankle-1,at,light)
    if(fore){
      bone(hip,top,4,joint,level,2,shade)
      bone(hip-1,top,3,joint-1,level-1,1,light)
    }else{
      const stifle=Q(hip+2+3*push+2*fold),kY=Q(top+6-2*fold)
      bone(hip,top-1,6,stifle,kY,3,shade)
      bone(stifle,kY,3,joint,level,2,shade)
      bone(hip-1,top-1,5,stifle-1,kY,2,light)
      bone(stifle,kY-1,2,joint,level-1,1,light)
    }
    if(!far){
      L(joint-1,level-1,ankle-1,at,hi)
      A(ankle-2,at-1,'.wws/swss/.ssf')
    }
    A(toe-3,floor-4,far?'.ddd/.KddK/KKKKKK/kkkkkk':'.8ssf/.ffddd/fdddddK/dKKKKKK')
  }
  // Forefeet fold under the knee. The hock opens backwards before
  // pushing off. Offset the far pair instead of sliding two feet together.
  function legs(far){
    for(const fore of [false,true]){
      if(painted){stride(far,fore);continue}
      const phase=g+(fore?0:3.45)+(far?1.52:0),step=cos(phase)*w,lift=max(0,sin(phase))*w;
      const hip=x+(fore?9:-11)+(far?-2:0),hipY=y+1-(fore?2*rear:0);
      const reach=fore?5*thrust+5*rear:-6*thrust;
      const knee=hip+(fore?3+6*rear:-2)+5*step+(fore?4:-1)*lift+.5*reach;
      const ky=hipY+8-4*lift;
      const toe=hip+(far?-3:2)+Q(9*step-2*lift+reach)-(fore?0:2)+(fore?1:-1)*(far?-1:1)*(1-w)*2;
      const floor=-3-8*lift-(fore?5*rear+hit*3:2*thrust)-(far?1:0);
      const ankle=toe+(fore?-1:1),ay=floor-2;
      bone(hip,hipY,4,knee,ky,2,dark);
      bone(knee,ky,2,ankle,ay,1,far?'K':low);
      if(!far){
        bone(hip-1,hipY-1,3,knee-1,ky,1,body);
        L(knee-1,ky,ankle-1,ay,hi);
        A(ankle-2,ay-1,'wws/sss/sff')
      }
      A(toe-2,floor,far?'KKK/KKKK/kkkkk':'fff/KddK/kkkkk')
    }
  }
  legs(true);
  if(painted){
    // The longest lock follows the lifted tail root a fraction later.
    for(let j=2;j>=0;j--){
      let u=x-13,v=y-3
      for(let i=1;i<=11;i++){
        const f=i/11,drop=sin(t*4+j*.45-4*f)*f
        const xx=x-13-(19+5*w+3*thrust)*f+j*f*1.4
        const yy=y-3+f*(13-10*w-8*thrust+2*j)+drop*3-4*sin(f*4.1)+f*wave*2
        const tint=j===0?(pic?'d':gold?'f':'M'):'K'
        if(i<10)bone(u,v,i<7?2:1,xx,yy,i<6?2:1,tint)
        else L(u,v,xx,yy,tint)
        u=xx;v=yy
      }
    }
  }else for(let j=0;j<3;j++){
    let tx=x-13,ty=y-3;
    for(let i=1;i<=9;i++){
      const u=i/9,xx=x-13-u*(14+j+4*w+4*thrust),yy=y-3+u*(14-11*w-8*thrust-j*3)+
        sin(2.2*t+j*.63-5*u)*u*3-4*sin(u*3)+wave*2;
      bone(tx,ty,2,xx,yy,i<7?2:0,j===1?dark:'K');
      tx=xx;ty=yy
    }
  }
  legs(false);
  // Bay, iron grey, and white. Save the brightest band for the near hip.
  oval(x-2,y,17,8,dark);
  oval(x-3,y-1,16,7,mid);
  oval(x-11,y-1,8,7,body);
  oval(x-12,y-3,5,4,hi);
  oval(x-10,y,6,5,body);
  oval(x+8,y-1,7,8,low);
  oval(x+9,y-2,6,7,body);
  oval(x+10,y-4,4,4,hi);
  if(painted){
    A(x-19,y-7,dye('....ZZZZZZ/...ZQQQQZZZ/..ZQQQZZZZZY/.ZQQZZZZZZZY/.ZQZZZZZZYY/ZZZZZZZYYY/YZZZZZYYYY/YYZZZYYYYX/.YYZZZYYYX/..XYZYYXX',low+mid+body+hi))
    A(x+8,y-7,dye('..QQQ/.QQQQQ/.QZZZQQ/QQZZZZZ/QZZZZZZ/ZZZZZZY/ZZZZZYY/YZZZYYY/YYZZYY/.YYYX/..XX',low+mid+body+hi))
  }
  const hx=x+Q((painted?19:17)+2*charge+3*thrust-3*rear-2*flinch),hy=y-Q(12+(royal?2+1.8*rear-charge:0)+wave+3*rear-4*thrust-3*charge+2*hit);
  bone(x+6,y-4,7,hx-3,hy+1,5,'K');
  for(let j=0;j<4;j++)A(hx-12-j*2-w*2,hy-3+j*3,'.....KKKKK/..KKddKKKK/KKKddKKKKK/.KKKKKKK');
  bone(x+9,y-2,6,hx-1,hy+2,4,low);
  bone(x+9,y-3,5,hx-1,hy+1,4,body);
  bone(x+10,y-5,2,hx-2,hy+2,3,hi);
  if(painted){
    A(hx-6,hy-10,dye('X.......X/XY.....XY/XYZ...XQY/.XYZ.YZQY/.XZZZZQQQ/.YZZQQQQQQ/.YZQQQQZZQQ/XYZZZZZZZZZQ/XYZQQZZZZZZQ/YZQQZZZkkkZZQ/YZZZZZZZkWZZZQ/.ZZZZZZZZZZZZQ/.YZZZZZZZYZZZZQ/..YYYZZZYYZZZZZQ/...XYYYYY..YffYY/....XXXX....fdfK/............fddK/.............dd',dark+low+body+hi))
    A(hx-11,hy-7,'......KKKKK/.....KKKKKKK/...KKKKKKKK/..KKddKKK/KKKddKKK/..KKKKK')
  }else A(hx-5,hy-9,dye('X.....X/XY...XY/XYZ..XZ/XZZYXYZZ/.XZZZZZZQ/.YZZZQQQQQ/XYZZQQQZZQ/XZZQQQZZZZZ/YZQQZZkkZZZ/YZZZZZkWZZZQ/.ZZZZZZZZZQQQ/.YZZZZZZZZZQQQ/..YYZZZZZKZZZZZ/...YYZZZKYZZXZZ/...XYZZKKZZZZYX/....XYKKXYYYXX/.....XX..XXXX',hide));
  if(royal){
    // Barding follows the raised poll. Three overlapping gilt plates swing
    // away from the neck as the horse lowers its head into a gallop.
    for(let i=2;i>=0;i--){
      const u=hx-10-i*2,v=hy+1+i*4+Q(1.5*rear-i*wave)
      A(u,v,'....gggg/...gyyggj/..gyggjjN/.gggjjjN/ggjjjNN/jjjNN')
    }
    A(hx-9,hy-10+rest,'.r/.ro.r/..roor/..rrrrr/..nnrrr/..nrggg/...ggygj/...jggj')
  }
  if(hit>.48)A(hx+1,hy,painted?'KKKK':'KKK');
  if(!painted)A(hx+6,hy+2,'..K/..K/.Kss/Ksff/.KK');
  L(hx-3,hy-5,hx+1,hy+6,'K',2);
  L(hx,hy+4,hx+5,hy+6,'K',2);
  A(hx-2,hy+3,'.g./gyg/.j.');
  const seat=x-3,sy=y-7;
  // A line of gold at the scalloped edge of the caparison.
  A(seat-10,sy+2,dye('...XXXXXXXXXXXXXX/..XYYYYYYYYYYYYYYX/.XZZZZZZZZZZZZZZZYX/XZQQQQQQQQQQQQQZZYX/XZQQZZZZZZZZZZZZZYX/XZZZZZZZZZZZZZZZZYX/XZZZYZZZYZZZYZZZZYX/XZZYYZZYYZZYYZZZYYX/XZYgYZYgYZYgYZZgYYX/XgYgYgggYgggYgggYgX/.XgggggggggggggggX/..XXggXXXggXXXggX/...XX....XX...XX',cloth));
  A(seat-8,sy-2,'MMMMMMMMMMMMMMMM/NNNNNNNNNNNNNNNM/MMMMMMMMMMMMMMMM');
  const ux=Q(seat+1+(royal?2*thrust-2*rear:0)-2*rear+4*thrust+charge-2*flinch+(painted?1+wave:0)),uy=Q(sy-5-(royal?3-2*thrust:0)+wave-1.4*rise-2*rear+drag+hit-(painted?2:0));
  // Tucked leg, toe and stirrup.
  L(seat-2,sy-1,seat+3,sy+1,'K',5);
  L(seat+2,sy+1,seat+1,sy+7,'d',4);
  A(seat,sy+4,'ssf/sff/ffd/dddd/KKKKKK/gggggg');
  L(ux-4,uy+3,seat-3,sy-1,cloth[0],8);
  A(ux-7,uy-7,dye('...ssssss/.swsssssfff/swssssffdddd/ssffffddfffd/ffdYYZZYYYff/ddYZZQQQZZYY/XYZZZZZZZZZX/XXYZZZZZZYXX/.XXYYggYYXX/...XggggX',cloth));
  if(painted){
    const knee=seat+5+Q(wave+2*thrust),foot=seat+2+Q(wave-charge-thrust)
    const fall=sy+7-Q(rise+rear)
    L(seat-2,sy-2,knee-2,sy+1,'d',5)
    L(seat-1,sy-2,knee-1,sy+1,'f',3)
    L(knee-2,sy+1,foot-2,fall,'d',4)
    L(knee-2,sy+1,foot-2,fall,'f',2)
    A(knee-3,sy,'.wwss/sssssf/ff88ff/ddfff')
    A(foot-2,fall-2,'ssff/ffddd/fdddddd/dKKKKKK/.ggggg')
  }
  if(royal){
    for(let i=0;i<30;i++){
      const fold=sin(t*6-i*.32),drop=Q(3*drag+i*(.39-.47*w-.25*thrust-.24*charge)+fold*i*.13)
      const u=ux-3-i,v=uy-5+drop,n=Q(12-i*.27+2*fold)
      B(u,v,1,n,'H');B(u,v,1,n-3,'r');B(u,v,1,1,'o');B(u,v+n-1,1,1,'g')
    }
  }else for(let j=0;j<12;j++){
    const drop=Q((1-w)*j*.45+sin(t*5-j*.48)*(j*.13)+hit*j*.24);
    const u=ux-4-j*1.37,v=uy-5+drop;
    B(u,v,3,9-j*.55,cloth[0]);B(u,v,3,5-j*.34,cloth[2]);B(u,v,3,1,cloth[3])
  }
  const helmetX=ux+Q(2*charge+2*thrust-2*hit),helmetY=uy-13+Q(2*charge+thrust-hit);
  if(pic){
    A(helmetX-9,helmetY-1,'....KKKKKKKKKK/...KddKKKKKKKKK/...KddKKKKKKKKK/...KrrrrrrrrrrK/...KggggggggggK/KKKddddddddddddKKKKK/.KKKKKKKKKKKKKKKKKK/....MNhhhhhhhh/....KMqqKKqqKK/....KMqhqKqhqK/....KMxqqqqqhh/.....KNNMMhMM/......KMhhhhh/.......MKKKM');
  }else{
    A(helmetX-11,helmetY-4,dye('....ZZZZZZZZZZ/...ZQQQQQQZZZZZ/..ZQQZZZZZYYZZZ/.ZZZZZYY..YYZZZ/ZZZYY.....YYZZY/ZY.........YYY/X',gold?'njgy':'HnrJ'));
    if(painted){
      A(helmetX-7,helmetY,dye('.....ZZZZZZ/...ZQQQQQZZZY/..ZQQQQZZZZZYY/.ZQQZZZZZZZYYY/.ZQZZZZZZYYYYY/ZZZZZZYYZZZZZZY/YZZZQQQQQZZZZZZZY/YZZZYYYYXXXXXXXX/YYYZYkkkkkkkkkkY/XYYZZYkkkkkkkkkY/.XYYZZYkkkkkkkY/.XXYYZZYkkkkkY/..XXXYYZZYkkY/....XXYYYZZY/......XXXYY',gold?'Mogy':'dfsW'))
      if(hit<.6)A(helmetX+1,helmetY+8,gold?'wyyy/.yy':'Wccc/.cc')
    }else A(helmetX-7,helmetY,dye('.....XXXXXX/...XQQQQQZZZX/..XQQQZZZZZZYX/.XQQZZZZZZZYYX/XQQZZZZZZYYYYX/XZZZZZZZZYYYYXX/XYZZZQQQQQQZZZZX/XYZZZXXXXXXXXXXX/XYYYYXkkcckkcckX/XXYYYXXXXXXXXXX/.XYYYZZZZZYYXYX/.XXYYYZXYXYXYX/..XXYYZXYXYXYX/...XXXYYYYYYYX/.....XXXXXXXX',gold?'Mogy':'dfsW'));
    if(royal){
      A(helmetX-7,helmetY-8,'......w/.....gyg/..g..gyg..g/g.gg.gwg.gg.g/ggggggggggggg/gygggyyygggyg/.ggggrrrgggg/.yyyygggyyyy/.jjjgggggjjj')
    }else if(gold)A(helmetX-5,helmetY-3,'y.....y.....y/gg...gyg...gg/ggg.ggygg.ggg/ggggggggggggg/ojjggrrrggjjj')
  }
  // Reins bend with the neck, and the shaft pivots in the far hand.
  const lower=max(thrust,charge);
  const hand=ux+6+3*thrust-3*rear,level=uy+3-2*rear+7*lower;
  L(ux+1,uy+1,hand,level,'d',4);
  L(ux+1,uy,hand,level-1,'s',2);
  L(hand,level,hx-3,hy+7,'K');L(hx-3,hy+7,hx+1,hy+5,'K');
  const angle=-.97-.13*rear+1.01*lower+.19*drag+.12*flinch;
  const dx=cos(angle),dy=sin(angle);
  const rod=(from,to,offset,color,size=1)=>L(hand+dx*from-dy*offset,level+dy*from+dx*offset,
    hand+dx*to-dy*offset,level+dy*to+dx*offset,color,size);
  rod(-8,31,0,'K',3);rod(-8,29,0,'j',2);rod(1,28,0,'y');
  rod(3,5,-2,'M',5);rod(3,5,-2,'g',4);rod(3,5,-2,'w',1);
  for(let i=0;i<12;i++){
    const n=min(i+1,Q((12-i)*.29));
    for(let j=-n;j<=n;j++)rod(24+i,25+i,j,j===-n?'W':j<0?'s':j===0?'8':j===n?'d':'f')
  }
  if(gold||pic){
    for(let i=0;i<12;i++){
      const dxp=hand+dx*24-i,dyp=level+dy*24+Q(1+i*(.36-.28*w)+sin(i*.61+t*4));
      B(dxp,dyp,1,i>6?10-i*.6:7,'H');B(dxp,dyp,1,i>6?2:5,'r');
      B(dxp,dyp,1,1,gold?'g':'J')
    }
  }
  A(hand-2,level-2,'..kkk/.ssssf/ssfffd/ffdddk/.kkk');
  // The near arm braces the escutcheon against the breastplate.
  const sx=ux-9+Q(thrust*5-2*rear),sh=uy-4+Q(2*drag-2*hit);
  if(painted)A(sx-1,sh,dye('....WWsss/..WWsssssff/.WsZZZZZZsf/WsZZZQgQZZsf/sZZZQgggQZYf/sZZZggwggZYf/fYZZZgggZYXd/fYYZZZgZZYXd/.fYYZZZZYXd/.ffYYYYYXd/..ffYYYXd/...ffXXd/.....dd',cloth))
  else A(sx,sh,dye('....kkkkk/..kkWWssskk/kkWWZZZZZssk/kWZZZQgQZZsk/ksZZQgggQZfk/ksZZggwggZfk/kfZZZgggZYfk/kfYZZZgZZYfk/.kfYZZZZYYdk/.kffYYYYYdk/..kkfYYYdk/...kkffdk/.....kkk',cloth))
}
for(const id of ['lancer','lancer_picador','lancer_champion']){
  const rig=F.registry.get(id);
  rig.master=47;rig.draw=ride
}
})(window.FO);
