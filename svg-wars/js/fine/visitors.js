// The modern visitors need enough room for their expressions. Use the
// original costumes as a guide and keep shoulders, elbows and hands separate.
(function(FO){
'use strict';
const F=FO.fine;if(!FO.flags.craft||!F)return;
const painted=FO.flags.painted&&FO.flags.redraw;
// Lit edge, sleeve, underside. Suited visitors have a cuff at the wrist.
const fabric={D:'ElC',f:'8fd',d:'fdk',s:'wsf',x:'qhx',p:'vpz',v:'Wvp',r:'Vrn',t:'cte'};
const {sin,cos,abs,max,min,round:Q}=Math;
function ease(x){x=min(1,max(0,x));return x*x*(3-2*x)}
function draw(p,id,s){
  const {time:t,stride:g,swing:a,walk:w,hit}=s;
  const beat=(l,m,r)=>ease((a-l)/(m-l))-ease((a-m)/(r-m));
  const wind=beat(0,.26,.44),strike=beat(.27,.45,.71),follow=beat(.47,.66,1);
  const hand=s.alt?-1:1,sway=cos(g)*w,lift=sin(g)*w,settle=s.recoil||0;
  const back=(s.backhit?-1:1)*(hit-.55*settle),idle=sin(t*3.4)*(1-w);
  const blink=hit>.54||t>0&&t%4.8<.11;
  const bry=id==='bryan',florida=id==='floridaman',loud=id==='karen',phone=id==='influencer';
  const founder=id==='founder',boss=id==='manager',grey=id==='investor',lag=id==='lagger',shades=id==='baldy2';
  const legend=shades && FO.flags.redraw;
  const stumble=bry?beat(.35,.53,.78):0;
  const turn=painted?Q(1.3*sway-wind+(lag?1:2)*strike-back):0;
  const dx=Q(-2*wind+3*strike+3*stumble+1.3*sway-4*back);
  const dy=Q(-4+.85*idle-2.5*abs(lift)+1.65*wind+2*follow-1.8*hit+settle-2*strike);
  const A=(u,v,pat)=>p.stamp(dx+u,dy+v,pat);
  const L=(u,v,b,h,c,n)=>p.line(dx+u,dy+v,dx+b,dy+h,c,n);
  const B=(u,v,b,h,c)=>p.box(dx+u,dy+v,b,h,c);
  const shoe=bry?'..rrr/.rJJrr/rrrWWrr/WWWWWWW/kkkkkkk':phone?'..ppp/.ppvp/ppvvpp/WWWWWWW/kkkkkkk':'..ddd/.fdddk/ddddKKK/KKKKKKK/kkkkkkk';
  // The hips check back on a hit, but one foot stays planted.
  if(painted){
    // A far foot is one pixel upstage. Keep the toes still as the weight
    // shifts between the hips and the shoulders turn the opposite way.
    const spread=legend?8:loud||phone?5.5:bry?7:6.5;
    const span=(spread+wind)*(1-w)+(spread+1.5)*sway;
    for(const j of [1,-1]){
      const near=j<0,up=max(0,-lift*j),trip=near?stumble:0;
      const catchStep=(s.backhit?!near:near)?j*3*settle:0;
      const toe=Q(j*span+(near?-wind:6*strike+3*follow)-3*up-3*trip+catchStep);
      const floor=-Q(5*up+6*trip+(near?0:1));
      const hip=dx-turn+j*3,ankle=toe-Q(up+trip);
      const knee=Q((hip+ankle)*.5+1.5+up*4+2*wind+(near?0:1+strike));
      const ky=min(floor-7,Q((dy-15+floor)*.5+follow));
      const jeans=bry?(near?'ibd':'bbd'):phone||lag?(near?'fpz':'dzd'):(near?'8fd':'fdd');
      const leg=florida||loud?(near?'qhx':'hxN'):jeans;
      p.line(hip-3,dy-11,knee-3,ky-3,jeans[2],6);
      p.line(hip-2,dy-11,knee-3,ky-3,jeans[1],4);
      if(near)p.line(hip-2,dy-11,knee-3,ky-3,jeans[0]);
      p.line(knee-2,ky-2,ankle-2,floor-5,leg[2],5);
      p.line(knee-2,ky-2,ankle-2,floor-5,leg[1],3);
      if(near)p.line(knee-2,ky-2,ankle-2,floor-5,leg[0]);
      p.box(knee-1,ky-2,3,2,leg[1]);
      p.box(knee-2,ky-1,3,1,leg[0]);
      const sneaker=bry?(near?'.rrrn/rJJrrn/rrWWrrrn/WWWWWWWW/dddddddd':'.nrnn/nrrrnn/nrssrrnn/ssssssss/KKKKKKKK'):
        phone?'.pppz/pvvpzz/ppvvpppz/WWWWWWWW/dddddddd':near?'.fffd/ffddd/f8ffddd/dddddddd/KKKKKKKK':'.ddd/ddddd/dddddKK/dKKKKKKK/KKKKKKKK';
      p.stamp(ankle-2,floor-5,sneaker)
    }
  }else for(const j of [-1,1]){
    const curl=max(0,-lift*j),trail=j<0?stumble:0;
    const toe=Q(j*(5-3*w+6*sway+wind+(legend?3-2*w:0))+(j>0?5*strike+4*follow:0)-4*curl-3*trail-3*back);
    const h=Q(-5-4*curl-5*trail);
    const knee=Q((toe+dx)/2+1+j+curl*3+2*wind),ky=h-4;
    p.line(dx+j*3-2,dy-10,knee-2,ky,'K',5);
    p.line(knee-2,ky,toe-2,h,'K',5);
    const color=florida||loud?'h':bry?'b':'f';
    p.line(dx+j*3-1,dy-9,knee-1,ky,color,3);
    p.line(knee-2,ky,toe-2,h,color,3);
    p.stamp(toe-2,h,shoe)
  }
  function arm(near,u,v,elbow,knee,sleeve,skin='q'){
    if(painted){
      // Roll the upper arm into the light, with a lower, bent elbow
      // under each carried object. Its hand remains at the prop bearing.
      const [rim,cloth,fold]=fabric[sleeve];
      const shoulder=(near?-7:5)+(near?turn:-turn),level=-14+Q((near?1:-1)*(sway-wind));
      const ex=Q(elbow+(near?-1:0)+turn+(near?1:-1)*follow);
      const ey=Q(knee+2-2*strike+follow-hit);
      L(shoulder-3,level-3,ex-3,ey-3,fold,6);
      L(shoulder-2,level-3,ex-2,ey-3,cloth,4);
      L(shoulder-2,level-3,ex-2,ey-3,rim);
      B(shoulder-2,level-3,4,2,rim);
      const long=boss||grey||founder||lag;
      L(ex-2,ey-2,u-2,v-2,long?fold:'x',5);
      L(ex-2,ey-2,u-2,v-2,long?cloth:'h',4);
      L(ex-1,ey-2,u-1,v-2,long?rim:skin,2);
      if(boss||grey)B(u-3,v-1,4,3,'s');
      if(shades||id==='baldy')A(u-3,v-3,near?'..Lqq/.Lqqqh/Lqqqqhh/qhhxhhx/hqqhxhh/xhhhxx/.xxxx':'.qqhh/qhhhhh/hhhxhx/xqhhxx/xhhxx/.xx');
      else A(u-2,v-2,near?'.Lqqh/Lqqqqh/qqhhhx/hhhxx/.xx':'.qqhh/qhhhhh/hhhhx/hhxxx/.xx');
      return
    }
    const shoulder=near?-7:5;
    L(shoulder-2,-16,elbow-2,knee-2,'K',6);
    L(shoulder-2,-16,elbow-2,knee-2,sleeve,5);
    L(elbow-2,knee-2,u-2,v-2,'x',5);
    L(elbow-2,knee-2,u-2,v-2,skin,4);
    A(u-3,v-3,skin==='q'?'.hqqh/hqLqqx/xqqqqh/xhqqhx/.hxxh':'..PP/PRRRP/NPRRPN/NPPPN/.NNN')
  }
  // Tie and sleeves follow the torso. The head follows a beat later.
  const hx=Q(strike-2*back+.7*sway-wind+stumble),hy=Q(hit*-2+follow-.65*idle+.6*lift);
  const H=(u,v,pat)=>A(u+hx,v+hy,pat);
  if(bry){
    const u=Q(14+3*strike-2*wind-2*sway-3*back+turn);
    const v=Q(-12+2*sway-8*wind+(hand*3-2)*strike-3*hit+3*follow);
    arm(false,u,v,9+2*strike,-10+2*sway-4*wind,'D');
    if(painted){
      A(-9+turn,-18,'....DEEEllllll/...DEllllllDDDC/..DElllCCCClllDC/.DElllDCTTTCDllC/DElllllDDDDllllC/ElllllllDDlllllC/lDDDllllllllllDC/DCCDlllElllllDDC/..CDllEllllllDC/..CDllllllDDDCC/..CDlllDDDDDCC/..CDDDCCCCCCC');
      A(-7-turn,-9,'...DDDDDDDDCCC/.DlllDDDDDCCC/llDDDCCCCCCC/DDCCCCCTTTT');
    }else A(-9,-18,'.....CCCCCCCC/...DEEEllllllCC/..DEElllCCCCllDC/.DEllllllDDlllld/DEllllllllllDDDC/ElDllllllllllDDC/llCDlllllDDlllDC/DCCDlllDDlllllDC/..CDDDllllllllDC/..CDllEllllllDC/..CDDDDDDDDDDC/..TCCCCCCCCCCCT');
    // The backwards cap follows the brow. The tongue swings opposite
    // the direction of his late, off-balance step.
    H(-10,-31,'.....MNNNNNNNNNN/...MNOOhhhhhhhhhN/..MNOhhqqqqqqqqqh/.MNNhhqqqqqqqqqqqh/.MNNhhqqqqqqqqqqqqh/MNMNhqqqqqqqqqqqqqh/MMMNhqqqqqqqqqqqqqqh/MhMNhqqqqqqqqqqqqqqh/hqhNhqqqqqqqqqqqqqqh/qxxhhqqqqqqqqqqqqqqx/hhhxhqqqqqqqqqqqqqhx/.xxhxhqqqqqqqqqqqqx/....xxhqqqqqqqqqqhx/.....xxhhhhhhhhhhx/.......xxxxxxxxxx');
    H(-14,-38,'..............yyg/..........rrrrrrrrrr/.........rrJJJJJrrrrr/........rJooooJrJrrrrr/.......rJoJJJJJrJrrrrrn/......rJJJJJJJrrJrrrn/......rJJrrrrrrnnnnnnnnn/....rrrJrrnnnHHHHHHHHHHH/..rJJrrrrnHHOOOOOOOOOOO/rrrrrrrnnHMM/nnnnnnHH');
    H(-5,-28,blink?'.......MMM/.MMMM.M...M/M....M':'.KKKK....KKKK/KLWWWK..KWKKWK/KWWWWK..KWKKWK/KWKKWWK.KWWWWK/KWKKWWK..KKKK/.KWWWK/..KKK');
    H(1,-22,'....hq/..hhxx');
    H(-1,-20,'K........K/.KKKKKKKK/..KHHHHK/...KKKK');
    if(!blink)H(4-sway,-18,'.VVV/VV3V/.33');
    const handX=Q((painted?-13:-10)+4*wind-4*strike-4*sway),handY=Q(-10-4*wind-5*hit-2*strike+2*sway);
    arm(true,handX,handY,-9-3*sway-2*strike,-11-4*hit,'D');
    A(-10+turn,-16,'.Ell/ElD/llC/CC');
    // Pink rubber strip. The tip is still curled on wind-up, flicks
    // out at contact, then folds back into a hook on the follow-through.
    let px=u,py=v;
    for(let j=1;j<=13;j++){
      const f=j/13,whip=beat(.24+.10*f,.425+.035*f,.64+.1*f);
      const ux=Q(u+f*(1+14*whip+6*follow)+1.55*sin(j*.43+t*3-2*f*wind));
      const uy=Q(v-f*(13-14*whip-16*follow+3*wind)+sin(6*f+t*3)*1.2+f*f*hand*strike*3);
      L(px,py,ux,uy,'3',3);L(px,py,ux,uy,'V',2);
      if(j<8)L(px,py,ux,uy,'q');
      px=ux;py=uy
    }
    A(u-2,v-2,'qhhq/Lqqqh/qqhhx/hhhx');
    return {x:dx+px+1,y:dy+py+1}
  }
  const hiker=!lag&&!loud&&!phone&&!florida&&!boss&&!grey&&!founder;
  const tone=lag?'p':florida?'t':phone?'v':loud?'r':hiker&&!shades?'s':'d';
  const bag=Q((painted?-12:-10)-3*sway-4*strike+2*back+2*wind),low=Q(-10+2*sway-5*wind-3*hit-3*strike-(grey?3:0));
  const u=Q((painted&&!founder?13:11)+7*strike-4*wind-2*sway-3*back+(founder?4+wind+hit:0)),v=Q(-11+2*sway-5*hit-5*wind-2*strike+4*follow+hand*strike+(founder?1:0));
  if(phone){
    L(hx-5,hy-27,-11-4*w-4*strike,-12+2*lift,'M',8);
    A(-14-4*w-4*strike,-15+2*lift,'N4NNM/NNNMM/MNNM/NNM/NM');
  }
  if(loud)H(-12,-28,'..ayyyyyy/.ayyygggga/ayggggaaaa/aygggaajjj/aygggajjjj/ygggajjjaa/ygggajjjja/ygggajjjja/gggajjjja/ggajjjjj/agjjjjj/ajjjjj/ajjj/ajj/aj');
  if(legend)arm(false,u+2+2*strike,v-3-3*wind,11+3*strike,-10+2*sway-4*wind,tone);
  else arm(false,u,v,10+2*strike,-10+2*sway-3*wind,tone);
  if(grey||boss||founder){
    A(-9+turn,-18,founder?
      '...ffffffffff/..fsssssssssff/.fssfffffffffff/fssffffhhfffffff/fsffsfddddfsffff/fffsfWddddWfssfff/fffffWddddWffffff/dffffWddddWfffffd/ddfffWddddWffffdd/dddffffddfffffddd/.ddddddddddddddd/.ddddddddddddddd':
      '....ffffffffff/...ffdddddfffff/..ffddWWWWWWddff/.ffdsdWWWWWWdsdff/ffddsdWWWWWWdsddf/fdddffdWWWWdffddd/fddddddWWWWdddddd/dddddffdWWdffdddd/ddddddddWWddddddd/ddddddddWWddddddd/.dddddddgWdddddd/.dKKKdddddddKKKd/.KKKKKKKKKKKKKKK');
    if(!founder)A(-1+turn,-16,grey?'gggg/.gg/.gg/.gg/jggj/.jj':'nrrn/.rr/.rn/.rr/.rr/rrrn/.nn');
  }else if(phone||lag){
    A(-9+turn,-17,lag?
      '..ppppppppppp/.ppvvvvvvvvppp/ppvvpppkppppppp/ppppppcpcppppppp/ppppdpcccpcppppp/zzpppcppcccppppp/zzppppcccpppppzz/.zzppppppppppzz/.zzppppppppppzz/.zzzzzzzzzzzzzz':
      '..vvvvvvvvvvv/.vWWvvvvvvvvvv/vvWvvvhqhvvvvvv/vvvvpvhhhvpvvvvv/vvvpppvvvpppvvvv/ppppppvgvppppppp/.ppppppppppppppp/.pppppppppppppp/.zzpppppppppppz/.zzzzzzzzzzzzzz');
  }else if(loud){
    A(-9,-17,'...33333333333/..3VVVVVVVV3333/.3VVVVVWWWWVV333/3VVVVrVVWWVVrV333/3VVVrVVVWWVVVr333/r33rrVrrggVrrr33r/.rrr33rrWWrrr33r/.rrr33rrWWrrr33r/..rr3rrrWWrrr3r/..rrrnnnggnnnrr/.rr3rrrrWWrrr3rr/.rrrrrrrWWrrrrrr/nnnnnnnnnnnnnnnnn')
  }else if(florida){
    A(-9,-17,'...tttttttttt/..tccccctttttt/.tccttNNNhhttct/tcctttOhhhhttttt/tcyyytOqhhttyttt/tgygyttOhhtyyytt/ttyttttOhttygttt/ttttyttehtttttte/ettyyytehttyytte/.etygttettygytte/.etttttetteyttee/.eeeeeeeeeeeeeee');
  }else{
    A(-9+turn,-16,shades?
      '...dddddddddd/.ddffddddddddd/.dffffffddddddd/fffddddddgdddgdd/ffddkddgddgggddd/ddddkdddgdygdddd/ddddkdddddgddddd/KKKKddddddddddKK/.KKKdddddddddKK/.KKKKKKKKKKKKKK':
      '...ssssssssss/..ssWWWWssssss/.ssssshhhhssssss/ssssffhhhffssssf/ssfsssfffssssssf/fffsssssffssssff/.fffsssffssssff/.fffffssssfffff/.dffffffffffffd/.dddddddddddddd');
  }
  if(painted){
    if(boss||grey){
      A(-6+turn,-14,'sff/.sff/..ff/..dff/..df/..f/..d');
      A(-7-turn,-8,'..fddddddddd/.fdddddKKKddd/ddddKKKggKKKKK/.KKKKKKKKKKKK');
    }else if(!loud&&!florida){
      const hem=phone||lag?'pppppppzzzzz/.ppppzzzzzzzz/..zzzzzzzzzzz':shades?'fffddddddddd/.ddddddkkkkkk/..kkkkkkkkkkk':'fffffddddddd/.ffdddddddddd/..ddddddddddd';
      A(-7-turn,-9,hem);
    }
  }
  // A few asymmetries survive at field size. A separate cheek plane lets
  // the eyes and jaw move without taking the hairline with them.
  H(-9,-30,'.....xxxxxxxx/...hhqqqqqqqqhx/..hhqLLLLqqqqqqx/.hhqLLqqqqqqqqqqx/xhhqqqqqqqqqqqqqh/xhhqqqqqqqqqqqqqh/xhhqqqqqqqqqqqqqh/hhhqqqqqqqqqqqqqh/qqhqqqqqqqqqqqqqh/qqxhqqqqqqqqqqqqhh/qxhxhqqqqqqqqqqqhx/hhhxhqqqqqqqqqqqhx/.xxxhhqqqqqqqqqqh/....xhhqqqqqqqqhx/.....xhhhqqqqqhx/......xxxxxxxxx');
  H(-3,-25,'..KKK....KKK/KK..........K');
  if(painted)H(-7,-22,'hhh/.hh/.xhh/.xxhh/..xxhhh/...xxhhhh/.....xxxx');
  H(-1,-22,blink?'KKK...KKK':'WK....WK/KK....KK/KK....KK');
  H(2,-20,'..h/.hx');
  H(1,-18,'KKKKK');
  if(loud){
    H(-11,-36,'...y....y/..yy.gg.yy..gy/..gyaaaaayygy/...ayyyyyyyggg/..ayyyLLyyyyyygg/.ayyyLLyyyyyggggg/.yyyLyyyyyygggggga/gyyyyyyyyygggggaaa/gyyyyyygggggajjjjaa/gyyyyygggaajhhh..ja/gyyygggaajj/gyygggajjj/gygggajj/gggggaj/ggggaaj/ggaajjj/gaajj.j/ajjjj.g/ajj...y');
    H(-5,-25,'..KKK......KK/...KKK....KK/KKKKKKKKKKKKKK/.Kd8dKKKKd8dKK/.KfdKKK.KfdKKK/..KKKK...KKKK');
    H(1,-19,strike>.05?'.rrrr/rWWWWr/nKKKKn/nKVVKn/.nnnn':'.nnn/nrrrn/.nnn');
    arm(true,bag,low,-10-3*sway,-11-2*wind,'r');
    A(bag-6,low-1,'....MM.MM/...M.....M/..M.......M/.nrrrrrrrrrn/nrJJJJJrrrrn/nrJrrrrrrrnn/nrnnnnggnnnn/nrrrrgygrrrn/nrrrrrggrrnn/nnrrrrrrnnnn/.nnnnnnnnnn');
    const pointing=Q(11+8*strike+3*wind),up=Q(-13-5*strike-11*wind-3*hit+3*follow);
    L(u-2,v-1,pointing-2,up,'x',5);L(u-2,v-1,pointing-2,up,'q',4);
    A(pointing-2,up-2,wind>.4?'..qq/..qh/..qh/.hhhq/hqqqqq/xhhhqx/.xxxx':'.qqqqqqqq/qhqqhhhhx/hqqqqx/xhhqhx/.xxxx');
    return
  }
  if(phone){
    H(-5,-39,'...NNNN/..NO4NNN/.NO4NNNNN/NO4NNNNNM/NNNNNNNMM/.MNNNMMM/..ppppp');
    H(-10,-34,'......MMMMMMMM/....MN444NNNNNM/...MN44NNNNNNNMM/..MN44NNNNNNNNNNM/.MNNNNNNNNMMMMNNNM/MNNNNNNNMMqqqqMMNM/MNNNNNMMqqqqqqqqMM/MNNNMMqqqqqqqqqqMM/MNNMMqqqqqqqqqqqqM/MMMqqqqqqqqqqqqqqM/MMqqqqqqqqqqqqqqqM/MMqqqqqqqqqqqqqqqM/MNMM');
    H(-4,-24,'K......K......K/.KKKK...KKKK.K/KKsKKK.KKsKKK/.KWWKK.KKWWK/.KWWKK..KWWK/.KKKK...KKK');
    H(-4,-19,'VVV.......VVV/..V..r.r..V/.....rrr/......r');
    arm(true,-9+4*wind-3*sway,-11-4*wind-3*hit,-10-2*sway,-10,'p');
    L(u,v,u+1,v-6,'K',2);L(u,v,u,v-6,'s');
    A(u-4,v-17,'.kkkkkkk/kvpppppvk/kpkkkkkpk/kpcccccvk/kp3c3c3vk/kp33333pk/kpc333cpk/kpcc3ccpk/kpcccccpk/kpkkkkkpk/kvppWppvk/.kkkkkkk');
    if(strike>.5)A(u+4,v-21,'...W/..WWW/.WWWwW/WWWWWWW/..WWW/...W');
    return {x:dx+u+1,y:dy+v-12}
  }
  if(hiker){
    H(-9,-35,'......qqqqqq/....qLLLLqqqqq/...qLWWWLqqqqqq/..qLWWLLqqqqqqqq/.hqLLLqqqqqqqqqqh/.hqqqqqqqqqqqqqqh/xhqqqqqqqqqqqqqqh/xhqqqqqqqqqqqqqqh/xhqqqqqqqqqqqqqqh/xhqqqqqqqqqqqqqqh');
    if(shades){
      H(-4,-21,'qqqqqqqqqqqq/qqqqqqqqqqqq');
      H(-6,-25,'kkkkkkkkkkkkkkk/.k88ddkkk88ddkk/.kd8dkk.kd8dkk/.kddkk..kddkk/..kkk....kkk');
      H(-1,-18,'......K/K...KK/.KKK');
      H(-5,-17,'4..4......4/.4..4...4')
    }else{
      H(-10,-29,'M.................N/MN................N/MNM...............N/MNNM..............M/.MNN..............M/.MNNM/..MNM/..MNM');
      H(-2,-24,'...NN...NN./NNN.......NN');
      H(1,-18,'.KKKK/K....K')
    }
    const glint=sin(t*4)+strike;
    H(-6+2*glint,-36,glint>.3?'..W/..W/WWWWW/..W/..W':'..W/..W/.W');
    if(legend){
      const flex=beat(.18,.39,.74)
      arm(true,bag-2+8*strike,low-7*wind-5*flex,-14+5*strike,-10-6*wind,'x');
    }else arm(true,bag+10*strike,low-4*wind,-9+7*strike,-12-4*wind,'x');
    if(shades)A(-4,-15,'g......g/.g....g/..gggg/...gyg/....g');
    return
  }
  if(florida){
    H(-13,-38,'........jjj....jjj/.......jRRjjjjjRRjj/......jRajjRRRjjjjj/......jRjjjjjjjjjjj/.....jRajjjjjjjjjjjj/.....jaajjjjjjjjjjjj/.....nrrrrrrrrrrrnnn/....Hrrnnnrrrrrnnnnn/..jjRRRRRRRRRRRaaaaajjj/jjaaaaaaajjjjjjjjjjjjjj/MMMMMMMMMMMMMMMMMMMMMMMM');
    H(-5,-25,'KKKKKKKKKKKKKKK/K88dkkKKK88dkkK/.KdkkkK.Kdkkkk/..KKKK...KKKK');
    H(-4,-19,'..MNNNNNNNNNN/..N4NKKKKNNNM/..NN..qqq..MM/..MN.......MM');
    const px=u-5*wind+3*strike,py=v-5*wind-3*strike;
    L(u-1,v-1,px,py,'h',3);
    if(a<.45||a>.89)A(px-3,py-11,'....rr/...r/..sssff/sWWWrrrf/sWWrrWWf/sWrrWWrf/srrWWrrf/srWWrrrf/sWWrrrnf/.sssssff');
    arm(true,bag,low,-9-2*sway,-10,'t');
    return {x:dx+px,y:dy+py-7}
  }
  if(lag){
    H(-11,-36,'......dddddddd/....dffppppppdd/...dfppvvvvvppdd/..dfpppzzzzzzppdd/.dfppzzddfdddzzpdd/dfppzddffdddddzzpd/dfpzzdfdddddddzzpd/dfpzdddddddddddzpp/ddpzdddfffffdddzpp/ddpzddfbbbbbbbdzpp/dpzzffbbccccccbbpd/dpz.....dddddddzpd/dpzz..........zzpd/ddpz..........zppd/.dpz..........ppd');
    H(-8,-24,'...kkkkkkkkkkkkkk/..kcccbbkkkkccbbk/..kwwccbbbccbbbdk/..kbbbbbkkbbbbbdk/..kkkkkk..kkkkkk');
    H(-10,-25,'..pvvpp/.pvvvppz/pvzzzzzpk/pvzccczzk/pvzcttzzk/pvzzzzzpk/.pppppzz/..zzzz');
    H(-6,-19,'d/d......d/.ddddddd');
    const cx=Q(3+7*strike-3*wind),cy=Q(-12+wind*3-strike*3);
    arm(true,cx-6,cy,-8+4*strike,-9,'p');
    A(cx-8,cy-4,'...dddd.....ddd/..dfsssdddddfffd/.dfddfffffffddddd/dfdWdddddddddrddd/dfWWWddccddigyddd/dfdWddkkkkkdbdddd/dddddk.....kddddd/dddkk.......kkddd/kk.............kk');
    return
  }
  if(grey){
    H(-10,-33,'........WWWWWWW/....WWWsssWsssss/...WWssssssssssss/..WWssffsffssffs/.WWssffssffssff/Wssffssssssff/sssffssfffss/ssfffsf.......hh/sfffsf..hhhhhh/ffsff/ffsf/fff/ff');
    H(3,-24,'..gggg/.gywwyg/gyWsssyg/gWscfscg/gWsfsccg/.gccctg/..ggggg/......g/......g/......g');
    arm(true,bag+11*strike,low,-9+7*strike,-11,'d');
    A(bag+11*strike-7,low,'.....jjjjj/....jMMMMMj/....j.....j/MMMMMMMMMMMMMMM/MjjjjjjjjjjjjjM/MjNNNNNNNNNNNNM/MjjjjjjjjjjjjjM/MMMMMMgygMMMMMM/MNNNNNgggNNNNNM/MNNNNNNNNNNNNNM/MNNNNNNNNNNNNNM/MMMMMMMMMMMMMMM')
  }else if(founder){
    H(-10,-34,'....MNNN..NNNN/...NO4NNNNN4NNNM/..N44NNN444NNNNNM/.NN4NNNNNNNNNNNNNM/MNNNNNNNNNNMNNNNNM/MNNNNMMNNMMqqMMNNM/MNNNMqqMMqqqqqqMM/MNNMqqqqqqqqqqqqqM/MNMqqqqqqqqqqqqqqM/MNMqqqqqqqqqqqqqqM/MNM/..M');
    H(-5,-24,'kkkkkkk.kkkkkk/kWWLsskksWWLsk/kWLKKsk.kLKKsk/kLLKKsk.kLKKsk/.kkkkk...kkkk');
    H(1,-18,'kkkkkk/.kWWk/..kk');
    arm(true,5+7*strike,-10-4*strike,-5+4*strike,-8,'f');
    A(u-10,v-11,'.....kkkkkkkkkkkk/.....ksssssssss8k/.....ks88888888fk/.....ks888WW888fk/.....ks88WWW888fk/.....ks888WW888fk/.....ks88888888fk/.....k8ffffffffdk/sssssssssssssssf/ddffffffffffffd');
    return {x:dx+u+6,y:dy+v-7}
  }else{
    H(-10,-35,'........MM..MMMM/.....MMMNNMMN44NNM/...MMNNNNNMMN4444NN/..MN444NNNNMMNN444NM/.M44NNNNNNNNMMNNNNNM/MNNNNNNMMMMMMqMMNNNM/MNNMMMMqqqqqqqqqMMM/MNN4MqqqqqqqqqqqqM/N44MqqqqqqqqqqqqqM/4s4MqqqqqqqqqqqqqM/s4M/4M');
    H(-11,-30,'...d/..df/.df/.dd/.dd/.dd/..d/.dddk/dfffd/df8sd/df8sd/.dfd/..dd/....dd/......ddd');
    H(-4,-17,'ddd');
    H(-1,-25,'NN.....NN/.NN...NN');
    A(-6,-12,'ssss/siis/sWWs/sffs');
    H(-2,-19,'..MNNMMNNN/.MNNMMhMMNN/.MM......MM');
    arm(true,bag,low,-10-2*sway,-10,'d');
    A(u-4,v-8,'....sss/...sfffs/MMMsssssMMM/MWWWWWWWWWM/MWWfffffWWM/MWWWWWWWWWM/MWWffffWWWM/MWWWWWWWWWM/MWWfffWWWWM/MWWWWWWWWWM/MMMMMMMMMMM')
  }
}
for(const id of 'bryan baldy baldy2 founder investor manager lagger karen influencer floridaman'.split(' ')){
  const rig=F.registry.get(id);rig.master=41;rig.draw=draw
}
})(window.FO);
