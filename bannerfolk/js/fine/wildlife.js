// Wildlife. Painted at battle resolution with a shared ground line.
;(function(F){
'use strict';
if(!F?.redraw)return;
const painted=window.FO.flags.painted;
function contour(p,knots,...layers){F.sweep(p,F.ridge(knots),layers)}
const {round:Q,sin,cos,min,max,abs}=Math;
const smooth=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
function arc(t,a,b,c){return smooth((t-a)/(b-a))-smooth((t-b)/(c-b))}
// The blow bends a neck before the hindquarters take a recovery step.
// Keep impacts from behind distinct even in a busy crowd.
function flinch(s){
  return (s.backhit?1:-1)*((s.hit||0)-.45*(s.recoil||0))
}

// The wrists lift first, the trailing tips catching up later. Each pair
// of finger bones changes its spread as the membrane takes the air.
F.redraw('mouse_vampbat',(p,s,m)=>{
    const {stamp:S}=p,{wind:w,strike:k,returning:r,hurt:h}=m;
    const t=s.time||0,a=s.swing||0,alt=s.alt?1:0;
    const beat=t*18,bank=sin(beat),flare=arc(a,.22,.34,.46);
    const tuck=arc(a,.30,.44,.63);
    const x=Q(-w+3*flinch(s)+r+1.3*m.step),y=Q(-3+2*k-3*w-2*r-1.6*h-(1-tuck)*bank);
    const narrow=tuck>.5;
    const up=bank*(1-tuck)+w+.5*flare-.72*r+1.3*h+.3*m.step;
    const far=up+(painted ? .46 : .24)*cos(beat)*(1-tuck)-alt*.85*k-.52*m.step;
    // Opposite wing shows through above the far ear on a steep bank.
    if(narrow&&!alt){
      S(x,y-17,
        '...s/..ffs/.ffndd/.fdHnd/.dnHHd/.dnG.d/dnG/ddd');
    }else if(far>.84){
      S(x+2,y-23-Q(w),
        '......sw/.....fsf/....sffdd/....fdnrd/...sfnnrdd/...fdnIHdd/..ffnIIHd/..fdnIHd/.sfdnIHd/.fdnHHHdd/ffdrHHddd/fdnHHdd.d/dnHHGd/dHG');
    }else if(far>.34){
      S(x+1,y-20,
        '.........sw/.......ssff/......sfffd/.....ffdnndd/....ffdHInnd/...ffdHHIHHnd/..ffdHnHIIHHd/..fdnHnnHIHdd/.fdnHIHnHHddd/fdnHIIHHd..dd/dnHHGGdd....d/dHGG..d/..G');
    }else if(far<-.84){
      S(x+3,min(-14,y-12),
        '...ssf/..ffddf/.fdnnndff/ffdnHnnnd/dfnHHInnnd/dnnHIIHndd/.dnHHIIHnd/.....HIIHdd/.....dHHHnd/.....d.dHnd/.......d..d/..........d');
    }else if(far<-.34){
      S(x+4,y-13,
        '...ssff/..sfddff/.sfdnndff/ffdHHnndf/dfnHIHnndd/dnnHIIHndd/..dnHIIHnd/.....dnHdd/......dH.d/.........d');
    }else{
      S(x+3,y-17+Q(-far*3),
        '.......sw/......sff/....sfdfdd/...ffdnndd/..ffdHnnHdd/.ffdHInnddd/ffdHrInHdddf/fdnrInHHd..d/dHInHG..d/dnH..G');
    }
    if(narrow){
      S(x-14-alt,y-17-2*alt,
        '......sw/.....sff/...ssfdfd/..ffnnHdd/.fdnnIHHdd/fdnrrIIHdd/.dnnnrrIndd/...dHnHnHdd/....H..HnHdd/.......G.GGdd/.........dfddd');
    }else if(up>.84){
      S(x-12-Q(2*flare),y-24-Q(2*w),
        '.......w/.....ssf/....sfff/..sfdddf/.sfdnHdf/.fdnrHdf/fdnrrHdf/dnIrnHnd/dnInHnnd/dH.HnHnd/.d.dnHHdf/....dHIndd/....dHHIndd/....d..HHddf/........Gddd/.........Gdd');
    }else if(up>.34){
      S(x-14,y-20,
        '.....sw/....sfdd/...sffddd/..sfddnndd/.sfdnHnnHdd/.fdnrInHHnfd/fdnrrInHIIHfd/fdnrrIHnHIHndf/dd..nHnHnHIHHdf/d....d..HnHIHdd/.....d..d.HGGdd/..........d.HGG/............d');
    }else if(up<-.84){
      S(x-14,min(-16,y-12),
        '.........sww/.......sffddf/.....sffdnndff/....ffdnHInndd/...ffdnHIIHnHd/..fdnrnHIIHHGG/.fdnrrIHGGH.dd/.fdnrIHd..d..d/fdnrIHHd/fdnIHd.d/dnIHd/dHH.d/d.d/d');
    }else if(up<-.34){
      S(x-15,y-13,
        '........sww/......ssfddff/....sffdnnddff/..sffdnHIInnddd/.ffdnHrHIInHGGd/.fdnrrHHHnHHGGd/fdnrIHdd..dHGGd/fdnIHd....d..dd/dnIHdd/ddd..d/d');
    }else{
      S(x-14-Q(flare),y-17-Q(3*up),
        '....w/...sf/..sffddd/.sfdnHffddd/.fdnHHnnfffdd/fdnrnnHInndffdd/fdrrnnHIInHHddf/fdnrnnHnIInHHdd/dd....HnnnIHGGd/d.....d..HnHGGd/.........d..HGG/.........d....G');
    }
    if(painted){
      // The ribs lead the bank, the pelvis and folded toes trail it.
      const dx=x-Q(2+3*k+2*flare),dy=y-6-Q(1.3*bank+2*tuck);
      contour(p,[[x,y-11,3],[dx,dy,2],[dx-1,dy+2,1]],
        ['G',0,0,0],['d',-1,-1,1],['f',-2,-2,2]);
      const foot=Q(dx-3*k-2*h);
      p.line(dx,dy+1,foot,dy+3,'d');
      S(foot-1,dy+3,'ff.d/f..f');
    }else if(narrow||r>.35){
      S(x-9+Q(2*r),y-10-Q(alt*2*k),
        '....ffdddddd/..ffdddddGGG/ffdddGGGGGGG/.ddGGGkkGGG/...kddd...dd/..ff......fff');
    }else{
      S(x-4-Q(w+2*flare),y-10,
        '...ddddd/..ffdddkk/.dddddGkk/dddddGGGd/..KKGGGd/..dKKGd/..dk.kk/.ff..f');
    }
    const u=x-2+Q(3*k+flare+2*w-2*h+m.lift),v=y-15+Q((alt?-1:1)*k+2*flare+r+h-m.other);
    if(narrow||flare>.35){
      S(u,v,
        'd......d/.fd...df/.fnffdfd/.dHfffdd/..dddfddk/.dfkkkdddk/.ddWr6knffkk/..ddnnwwwkk/..Gkwwkkw/..GkwHHk/..GkrIIrkk/...Gkwwww/....ddddd');
    }else{
      S(u,v,
        'd........d/fd......df/frddd..dfd/dnHffffdnk/.ddssffdd/.dfddddddk/.dfkkkddkk/..dfW6kdrk/..ddnnffnkk/...dffwGwk/....dkwGw/.....dk');
      if(w>.4||r>.25)S(u+4,v+8,'nnffnkk/dfwwkw/kkwGrw/.GrII/.dww');
    }
    if(h>.28||cos(beat*.28+1.55)>.992)S(u+3,v+6,'ddddd/fkkkddk/ddnnffn');
  });

F.redraw('mouse_capybara',(p,s,m)=>{
    const {stamp:S,poly:P}=p,{step,lift,other,wind:w,strike:k,returning:r,hurt:h,breath}=m;
    const t=s.time||0,a=s.swing||0,alt=s.alt?1:0;
    const jolt=flinch(s),haul=arc(a,.20,.42,.8),land=arc(a,.52,.69,.95);
    const bx=Q(-2*w+2*jolt+r),by=Q(w+k+land+h-abs(step)-.6*breath);
    // Distant pair swing out of phase with the sunlit feet.
    function distant(front){
      const u=front?11:-6,f=front?other:lift;
      const foot=Q(u+(front?-4:4)*step+(front?3:-7)*haul);
      const v=-2-Q(3*f+(front?0:2.5*haul*(1-(s.walk||0))));
      const elbow=Q(u+bx+(front?-1:1)*f-3*haul),hip=u+bx;
      P('M',[hip-2,-13+by],[hip+4,-13+by],[elbow+4,-8],[foot+4,v],[foot,v],[elbow-1,-6]);
      P('N',[hip,-12+by],[hip+3,-12+by],[elbow+3,-8],[foot+2,v-2],[foot,v-2],[elbow,-7]);
      S(foot,v-2,f>.55?'MMNN/.MMN4/..MMMM':'MNMM/MMMNN/.MMMMMM');
    }
    distant(false);distant(true);
    if(haul>.54){
      S(bx-18,by-23,
        '...........aaaaa/.......aaaaaaajjjjj/......aSSSSaaajjjjjjj/....aSSaaaajjjjjjjjjjjj/...aSaaajjjjjjjjjjjjNNNN/..aSaaajjjjjjjNNNNNNNNNNN/'+
        '.aSaajjjjjjjjNNNNjjjjjNNN/.aaajjjjjjjjNNNNNjjjjjNNN/aaajjjjjjjjjNNNNjjjjjNNNM/aaajjjjjjjjjNNNjjjjjjNNNM/ajjjjjjjjjjNNNjjjjjjjjNNM/jjjjjjjjjjjNNNjjjjjjjNNNM/'+
        'jjjjjjjjjjNNNNjjjjjjjNNM/jNNjjjjjjNNNNNjjjjjjNNNM/NNNNjjjNNNNNNMNNjjjNNMM/.NNNNNNNNMMMMMNNNNNMMM/..NNNNNMMM....MNNNMM');
    }else{
      S(bx-18,by-23,
        '.........aaaa/.......aaSSSSaaajjj/.....aaSSaaaaajjjjjjj/....aSaaajjjjjjjjjjjjj/...aSaaajjjjjjjjjjjjjjjN/..aSaajjjjjjjjjjjjjjjjNNN/'+
        '.aSaajjjjjjjjjjjjjjNNNNNN/.aaajjjjjjjjjjjjjjNNNNNNNN/aaajjjjjjjjjjjjjNNNNNNNNNN/aaajjjjjjjjjjjjNNNNNjjjNNN/aajjjjjjjjjjjjNNNNjjjjjjNN/ajjjjjjjjjjjjjNNNjjjjjjjNN/'+
        'jjjjjjjjjjjjjNNNjjjjjjjNNN/jjjjjjjjjjjjNNNNjjjjjjjNNN/NjjjjjjjjjNNNNNNjjjjjjNNNM/NNjjjjjjNNNNNNNNNjjjjNNNMM/.NNNNNNNNNMMMMMMNNNNNNNNM/..MNNNNNMMM.....MNNNNNMM');
    }
    // Broad haunch and narrow wrists. Leave the weight on one foot as
    // the stomach dips between them and the chin comes down.
    function close(front){
      const f=front?lift:other,z=front?1:-1;
      const foot=Q((front?3:-14)+4*step*z+(front?1:-5)*haul-z*2*h);
      const toe=-2-Q(3*f+(front?3*w:0)+2*land*(front?1:0));
      const u=bx+Q((front?4:-12)+2*step*z-2*haul),v=by-(front?15:14)-Q(f);
      const knee=Q((foot+u)*.5-z*(1+2*f)),ankle=toe-3;
      if(painted){
        const load=Q(land+haul*(front?1:-1)-f);
        contour(p,[[u,v+5,3],[knee+1,v+7+load,3],[foot+1,ankle,2],[foot+2,toe-1,1]],
          ['M',0,0,0],['N',-1,0,1],['4',-2,-1,2]);
      }else{
        P('M',[u-3,v+3],[u+4,v+4],[knee+4,v+8],[foot+4,ankle],[foot+4,toe],[foot,toe],[knee-1,v+8]);
        P('N',[u-2,v+4],[u+3,v+4],[knee+3,v+8],[foot+3,ankle],[foot+2,toe-1],[foot,toe-1],[knee,v+8]);
      }
      if(front)S(u-5,v,'.....aaaj/....aajjjj/...aaajjjjN/..aajjjjjjN/.ajjjjjjjNN/.jjjjjjjjNN/.NjjjjjjNNN/..NjjjjNNM/...NjjjNNM/....NjjNN');
      else S(u-5,v,'...aaaaj/..aajjjjj/..ajjjjjjN/.ajjjjjjjN/.jjjjjjjjN/.NjjjjjjNN/..NjjjjNNN/..NNjjjNN/..MNNNNM');
      S(foot,toe-2,f>.48?'NNNM/MN44NM/.MM4MM':'NNNNM/N44N4NN/MMMMMMM');
    }
    close(false);close(true);
    const x=2+bx+Q(4*k+step-2*w+jolt),y=-24+by+Q((alt?-1:2)*k-3*w-2*h+step+land);
    p.stamp(x+7,y-1,'..MM/.MNNM/.N44M/.jNNN');
    p.stamp(x-2,y,
      '.......aaaj/....aaaSSaaaaa/...aaSSaaaaaaaj/...aSSaaaajjjjja/..aaaajjjjjjjjjja/.aaajjyyaaaaaajjj/.aajjjaaaaaaaajjjj/aajjjjjjaaaaajjjjj/'+
      'ajjjjjjjaaaajNNNNNN/jjjjjjjaaaajNNMMMMM/jjjjjjjjaajNNNMMMMM/NjjjjjjjaajNNNNNMMM/NNjjjjjjjajNNNNNNMM/.NNNjjjjjja444NNMM/..NNNNjjjja44444N/...MNNNNNNNNNNNN');
    S(x-Q(h+w),y-2+Q(2*h+max(0,sin(t*7)-.84)*6),
      h>.5?'...NN/.a444M/a4MNNM/j4NNN/.j4N/.jj':'..NNN/.Naj4M/a4MNNM/ajMNNM/j4NNN/.j4N/.jj');
    S(x+8,y+5,h>.5?'..jjjj/jjKKKK/..NNNN':w>.55?'..jjjj/jaWKKj/..NNNN':'..jjjj/jKKKKK/..jjNN');
    S(x+13,y+8,'.N444M/N4NMMK/.NNNNM/NNNNNM/MNNNNM');
    const bite=arc(a,.25,.405,.59),chew=max(0,sin(t*6))*(1-k);
    if(bite>.46){
      S(x+10,y+12,'MMMMMMMM/N44MVVVM/.4NxVVV/..NNNx');
    }else{
      S(x+10+Q(chew),y+12+Q(chew),'NNMMMMMM/.N444NN/.NNNN');
    }
    // A mandarin briefly loses contact with the cap as the shoulders stop.
    const bob=arc(a,.31,.5,.71)+.39*arc(a,.71,.82,.95);
    S(x+2-Q(9*bob+3*step+3*jolt),y-5-Q((alt?7:5)*bob+7*h+1.6*abs(step)),
      bob>.55||h>.35?'..EDC/...DCC/..oJoB/.ogygoo/oggyyooo/ogoooouu/.ooooou/.uuuuu':
      '.....CDE/....CDD/..oJoB/.ogygoo/oggyyooo/ogoooouu/.ooooou/.uuuuu');
  });

F.redraw('mouse_ratking',(p,s,m)=>{
    const {stamp:S,poly:P}=p,{step,lift,other,wind:w,strike:k,returning:r,hurt:h,breath}=m;
    const t=s.time||0,a=s.swing||0,alt=s.alt?1:0,jolt=flinch(s);
    const rally=arc(a,.1,.32,.57),call=arc(a,.30,.53,.79);
    const x=Q(k-2*w+2*jolt),y=-11+Q(w-k-1.4*abs(step)+r+h);
    // The delayed turn of the knot reveals both loops as the group rushes forward.
    const tx=Q(sin(t*7)*1.45+2*step+2*jolt-2*r);
    if(painted){
      // The tails cross behind the knot. Their loops lag the body by
      // different amounts and tighten on contact with the target.
      const sway=Q(2*sin(6*t-1)+2*step-2*call);
      const ring=tx-16-Q(3*r+step),bottom=-3-Q(2*h+lift);
      contour(p,[[x-6,y+5,1],[ring-2,bottom,0],[ring-5,bottom-4,0],[ring-1,bottom-8+sway,0],
        [ring+2,bottom-4,0],[ring-2,bottom,0]],['7',0,1,0],['x',0,0,0]);
      contour(p,[[x-7,y+4,1],[ring+3,bottom-2,0],[ring,bottom-6,0],
        [ring+2,bottom-9-sway,0],[x-9,y+5,0]],['x',0,1,0],['h',0,0,0]);
    }else if(k+r>.5){
      S(tx-23,-13-Q(lift+2*h),
        '........xxhhx/.......xhh..xh/....hhhx..hxxh/..hhh....xhh..x/.xh.....xh...hh/xx.....hh...hh/h......hh..hh/.h......xhxh/.hh......hh/..hhhhhhh');
    }else{
      S(tx-20,-11-Q(other+2*h),
        '...xxx.....xx/..xh.hh...xhh/.xh...hh.xh..h/.h.....hhh.xhh/.h...hxxhhh/.xh.xh....hh/..hhx....xh/..xh....xh/.xh.hhhxh/h....xx');
    }
    function leg(front,far){
      const z=front?1:-1,dir=far?-z:z;
      const f=dir>0?lift:other;
      const u=x+z*(far?6:9),v=y+(far?2:3);
      const reach=front&&far===!!alt?arc(a,.26,.46,.75):0;
      const foot=Q(z*(far?7:11)+dir*4*step+7*reach+z*2*k+z*h);
      const toe=-2-Q(f*3+(front?2*w:z*jolt-2*h)+3*reach);
      const base=min(-2,toe),elbow=Q((u+foot)*.5-1.4*z);
      if(painted){
        contour(p,[[u,v,3],[elbow-z*reach,v+2-2*f,2],[foot,base-1,1]],
          ['M',0,0,0],[far?'N':front?'j':'4',-1,-1,1]);
      }else{
        P('M',[u-3,v-2],[u+2,v-2],[elbow+2,v+1],[foot+2,base-2],[foot+1,base],[elbow-2,v+4]);
        P(far?'N':front?'j':'4',[u-2,v-2],[u+2,v-2],[elbow+1,v+1],[foot+1,base-2],[foot-1,base-1],[elbow-1,v+3]);
      }
      if(!far)S(u-3,v-2,front?'aajjja/jjjajj/jjjjjN/.jjjjN':'..4444/.4ajjj/44jjjN/4jjNNN/NNNNM');
      S(foot-2,base-1,painted&&far?'N7777/Nx7x7':reach>.4?'axxhhx/xhxhhxx':f>.4?'xx7x/.hhxh':'7xxhxh/xxhhxh');
    }
    leg(false,true);leg(true,true);
    p.oval(x,y,12,7,'M');
    p.oval(x-1,y-2,10,6,'N');
    p.oval(x+5,y+1,8,5,'N');
    S(x-9,y-5,
      '....44aa444/...4a444NNN/..444NNNNN/.44NNNN.MMM/44NNNNNMM/.NNNNNMM/..NNNMM/...NMM');
    S(x+2,y-2,'..44jj/..4jjja/.4jjaaaa/4jjjjaaa/4jjjjaaaj/j4jNNjaaa/.NNNNjja/..MMNNN');
    // The rear sentry turns out over an arched shoulder. An open notch
    // separates his chin from the tail loop and his ears from the crown.
    const rearX=Q(x*.6-2*k-2*call-step+.9*sin(t*5));
    const rearY=Q(-3*call-1.25*breath+1.4*step+2*w-2*h);
    const shout=call>.37||s.backhit&&h>.2;
    if(shout){
      S(-12+Q(rearX*.5),-21+Q(.6*rearY),
        '....44NNN/...44jNNNN/..44ajNNNN/..4ajNNNNMM/.44jj4NNNNM/.4jj4NNNNNM/.4jjNNNNNNM/4jjNNNNNMM/4jNNNNNMM/4NNNNNMM/4NNNMM/NMMM');
      S(-22+rearX,-28+rearY,
        '............444/...........jaaa4/..........jySxxh4/.......jN.jaVVxx4/.....4jj44j7Vxx4N/....aaajjjj4hh4N/..SyyaWkkajj44NNN/KqyyhhkkajjNNNNNM/VxayyyaajjNNNNNM/.w.MMMGNNNNNNMM/.w.HHHG.MMNNNM/..Vxxhh...NN');
    }else{
      S(-12+Q(rearX*.5),-21+Q(.6*rearY),
        '..4jj44N/.44jjNNNN/4jjjNNNNNN/4jjjNNNNNM/4jjNNNNNM/4jNNNNNM/N4NNNNM/NNNNMM/NNNM/NMM');
      S(-22+rearX,-28+rearY,
        '...........444/..........jyaa4/.........jaSVxh4/......jj.4aVVxh4/.....jaa44jxVh4N/....aajjjj44h4N/...aaayKkjj4NNN/.qyyyWKkajNNNNN/VxayyyajjNNNNMM/.hqqaajNNNNNMM/..w..MMNNNNNM/...w...MMNNM');
    }
    if(sin(5*t+2)>.993||h>.6)S(-16+rearX,-22+rearY,'aaaj/kkkj');
    S(-15+Q(.6*rearX),-15+Q(rearY*.6-lift),shout?'....N44/..NN44N/.x44NNM/xxhhMM/7h.h':'.NN44N/.j44NM/xh4NM/xxh./7.h');
    leg(false,false);
    S(x-10,y-5,'MNNN/MNMM/NM/M');
    // The smaller sentry recoils under the chin then darts out past the paws.
    const sx=x-5+Q(3*r-2*w+2*step+3*k*alt),sy=min(-12,y-2+Q(k+breath-other));
    S(sx,sy,
      '..MM/.MNNM/MNVVNMMN/MNxV4NNNM/.MMN44jjNN/.M4jjWkkjNN/..M4jhkkajjja/..MNjjaajayyxV/...MMaaajaaaj/....MMMN.jww/.....MMM');
    if(r>.45||alt&&k>.4)S(sx+8,sy+8,'MMwGw/.rrr/.aahh');
    const u=x+4+Q(3*k-1.4*w+2*jolt+step),v=y-12+Q((alt?-1:2)*k-2*w+step-2*h-.7*breath);
    // A separate leading shoulder allows the crowned head to snap forward.
    P('j',[x+1,y-6],[u+4,v+6],[u+6,v+12],[x+8,y+3]);
    S(u-4,v,
      '...jjj......NN/.jaaajN....N44N/jaSShhN...N4x4N/ja7VVx4aaaa4hNN/4jVxxx4Saaaaa4N/Nj4jjjjaaaaajjj/N4N44jaaaaaaajjN/.N4jjaajNNNNjjjjN/'+
      '..4jjjjawWkkjjjjjj/...jjjjjakkjjjjaayyh/...NjjjjjjjjjaayyyyxV/...NNjjjjjjjaayyyaxx/....MNNNNjjjaayyyaa/.....MNNNNjjaahhww/.......MNNNNjja.ww');
    if(h>.25||cos(t*4+.35)>.991)S(u+4,v+8,'jjjjjj/jkkkkk/jjjjjj');
    const bite=arc(a,.23,.40,.57);
    if(bite>.52)S(u+7,v+11,'MMHwwHww/..krIIr/..nrrr/..ahhw');
    else if(bite>.15||r>.4)S(u+7,v+11,'MMHwwHww/.Hrrrh/.aahw');
    const bounce=arc(a,.32,.55,.78)+.34*arc(a,.76,.87,1);
    S(u-1+Q(-2*bounce+3*jolt-step),v-6-Q(2*bounce+4*h+lift),rally>.28||k>.48||h>.3?
      'W.....w....g/yg...gy...gg/ygg.gyyg.ggg/.gggyyyyyyg/.ogyyrgyggg/.oggrWrggg/..oogrgooo':
      'g.....W.....g/yg...gyg...gy/ygg.gyyyg.ggy/ggggggggggggg/.gyyyrrryggg/.gggrWrrgggg/.ooogrgoooo');
    leg(true,false);
  });

// Nemean. The head rides inside a separate ruff. Scapula, elbow,
// wrist and toes pass in front of the lowest locks during the reach.
// Paw travels in an arc, first folded to the chest and then out through
// the opponent's guard. The trailing toes land ahead of the shoulder and
// drag back. Columns are elbow reach, elbow lift, wrist reach, wrist lift.
const rake=[
  [0,0,0,0], [-1,0,-2,1], [-4,1,-8,4], [-5,2,-11,6],
  [-3,4,-8,10], [0,5,-1,11], [4,3,6,8], [5,1,7,4],
  [2,-1,4,0], [0,0,1,0], [-1,0,-1,1], [0,0,0,0]
]
function nemean(p,s,m){
  const {stamp:S,poly:P,line:L}=p;
  const {wind:w,hurt:h,breath}=m;
  const t=s.time||0,a=s.swing||0,jolt=flinch(s),alt=!!s.alt;
  const roar=max(0,s.beastCue||0),leap=max(0,-s.beastCue||0);
  const spring=max(arc(a,.28,.45,.63),leap),land=arc(a,.46,.65,.90);
  const gather=arc(a,.02,.28,.43),swipe=arc(a,.22,.45,.72),drag=arc(a,.35,.57,.86);
  const walk=(s.walk||0)*(1-max(spring,gather,land)),phase=s.stride||0;
  function pawCycle(front,near){
    if(window.FO.flags.frames)return F.pawStep(s,front,!near,1.28,walk);
    const angle=phase+(front?0:1.28)+(near?0:Math.PI);
    return [sin(angle)*walk,max(0,cos(angle))*walk]
  }
  const [roll,lift]=pawCycle(true,true),[trail,raise]=pawCycle(true,false);
  const [shift]=pawCycle(false,true);
  // The hip follows the shoulder out of the crouch. Keep the spine
  // short and show the reach with the unfolding hind legs instead.
  const hip=-15+Q((window.FO.flags.frames?2:-3)*spring-2*gather+2*jolt+shift+land);
  const back=-22+Q(4*gather+3*land+2*spring-2*abs(shift)+2*h-2*leap);
  const shoulder=Q(5*spring-4*w+2*land+2*jolt+2*roll);
  const chest=-22+Q(4*gather+4*land+3*spring-3*roar+2*h-1.7*abs(roll)-2*leap-.65*breath);

  // Velocity reaches the switch several beats after the tail root.
  const tipX=hip-20+Q(2*sin(3*t)-3*drag-3*h+2*shift);
  const tipY=back-1+Q(3*cos(3.3*t)-10*gather+10*drag-5*h+2*shift);
  const bend=back+9+Q(sin(t*3+1)-3*w-2*shift);
  const tail=[[hip-4,back-2,2],[hip-10,bend-3,2],[tipX+5,bend,1],[tipX,bend-1,1],
    [tipX-3,Q((bend+tipY)/2),1],[tipX,tipY,1]];
  limb(tail,['N',0,1,0],['g',0,0,0],['y',0,-1,1]);
  S(tipX-2,tipY-5,drag>.34?
    '.....yyg/...yygoo/..gyooou/.guouuH/ooouuH/.uuH':
    '...gyy/..gygygo/.gooooggo/.uoouuuoo/.uHHmmmuu/.HGGH..u/.mmH');

  function limb(knots,...planes){F.sweep(p,F.ridge(knots),planes)}
  function rear(near){
    const [stride,up]=pawCycle(false,near);
    const knee=hip+(near?2:6)+Q(3*stride-3*spring+4*up);
    const ky=back+7-Q(2*up+spring);
    const ankle=(near?-24:-8)+Q((near?6:-6)*walk+8*stride-(window.FO.flags.frames?5:9)*spring-2*land+3*jolt);
    const ay=-9-Q(4*up+spring+2*leap-2*gather);
    const paw=ankle+(near?0:3)+Q(3*up+2*gather);
    const toe=-6-Q(5*up+(near?1:3)*spring+2*leap);
    const rump=hip+(near?0:4);
    if(near){
      // A convex thigh flows straight into the projecting heel. Avoid
      // the pinched joint that a round hip on a thin shank would make.
      limb([[rump,back,5],[knee-2,ky-3,5],[ankle+2,ay-2,3],[ankle,ay,2],[paw,toe+2,2]],
        ['j',0,0,0],['g',-1,-1,1]);
      limb([[rump+2,back-3,3],[rump-3,back-2,3],[knee-5,ky-3,3],[ankle-1,ay-2,1]],
        ['y',0,0,0],['w',-1,-2,2]);
      L(knee+1,ky-4,knee,ky-1,'P');
      S(paw-2,toe,'yyggj/gygggyyyg/ggggwygygy/gyygyPgygg/ggygjggPgj/jjjjNjjNjj');
    }else{
      limb([[rump,back,5],[knee,ky,4],[ankle,ay,2],[paw,toe+2,2]],
        ['M',0,0,0],['N',-1,0,1]);
      S(paw-2,toe+1,'NNjjjj/.jPjjjjj/.NjjNjNj/..MNNNN');
    }
  }
  rear(false);
  const far=6+Q(8*trail+5*land+7*spring+jolt),fy=-5-Q(5*raise+3*leap);
  const elbow=shoulder+7-Q(2*roll+2*raise),ey=chest+8-Q(4*raise);
  limb([[shoulder+7,chest,5],[elbow,ey,3],[far,fy,2]],['M',0,0,0],['N',1,-1,1]);
  S(far-2,fy-2,'NNjNj/NNjjjjjj/NNjaajjjj/NjjNjNjNj/MNNNNNNN');
  // The tucked waist stays high when the forequarters drop.
  const middle=Q((hip+shoulder)/2),tuck=Q((back+chest)/2)-1;
  limb([[hip,back,7],[middle,tuck,6],[shoulder,chest,9]],
    ['N',0,0,0],['P',0,-1,1],['g',0,-2,2],['y',0,-4,4]);
  limb([[hip-5,back-4,1],[hip,back-6,1],[middle,tuck-5,1],[shoulder,chest-8,1]],
    ['w',0,0,0]);
  rear(true);
  const mane = '.........wyyywwwwwy/' +
    '........wwyyyyyywwwwwy/' +
    '.......yyygyyyyyyygwwyy/' +
    '.....wwyygggyyyyyggyyyyyg/' +
    '....owwwwowggggyygoyyyyyyg/' +
    '....wwwwwwwwwygggooyyyyyggG/' +
    '....wwwwwwwyyyyyooyyyyygggg/' +
    '...wwwwwyyyyyyyyyyyyyygggggG/' +
    '...wywyyyyygyywyyyyyggggggoJ/' +
    '...yyyygggggwwyygggggggggooJG/' +
    '...wygggoowwygyggooggooooooJH/' +
    '..yygoooggoyggooooggooooJJJuu/' +
    '.ygoogJoooyggooJuggooooJJuuuuG/' +
    'gJugggouuygoooJuuoooooJJJuuuuG/' +
    '..gggguuggoooJuuooooJJJJuuHGHH/' +
    '..gggougoouoJJuHJJJJJJJuuuHGHG/' +
    '..gggygouumoJJoggJJJuuuuuHHGHG/' +
    '..ggggouuGuoooggJJJuuuHHHHGGG/' +
    '..oogoououooooogJJJuuuHHGGGGG/' +
    '..oggooooomJoogguJuuuHHGGGGGG/' +
    '...ooJJooouuouuuJJuuHHHGGGGG/' +
    '...oJJuoooJuuuumJJuuHHGGGGGG/' +
    '...oJJoJgoJJummmJuuHHGGGGGG/' +
    '...oJJJoooJuHHooJuuHHGuGGGG/' +
    '.....JJJJJuuHoJJJuuHGuHGGG/' +
    '......uuuuHHGJJuuuHHGHGGG/' +
    '.......uuHGGuuuuHHHGGGG/' +
    '.........HuuuuHHHuHGG/' +
    '..........JGHHGGuuH/' +
    '.................uH/' +
    '..................J';
  const head = '..............gyg/' +
    '.....yyyyyy..gyoug/' +
    '...yyyyyyyyyygummg/' +
    '..yyyyyyyywwwyygOo/' +
    '.yyyyyyyyyyyyggy/' +
    '.yyyyygggyyyyyyggg/' +
    'yyyyyyooggggyyygug/' +
    'yyyyyygoMMuooyygGH/' +
    'yyyyyggggMkGogyyoK/' +
    'yyygggggygwkgoyygy/' +
    'ggggggoggugggyyyygy/' +
    'gggggagggyyywwyjjmMG/' +
    'aaaaaagywwwwwwGkkkGj/' +
    '.aaaaagwwwwwwwyGkGjj/' +
    '.jPPPPgywwwwwwwykwj/' +
    '..jPPPogywSwwwwwwy/' +
    '....jjjjjjjjNm/' +
    '......NjjNNm';
  const mx=shoulder+14+Q(-roll+2*roar+2*jolt+drag);
  const my=chest-6+Q(-roar-gather-(alt?3:1)*spring-2*h-.55*breath);
  const x=mx+Q(3*spring-2*w+2*jolt-2*roar+land);
  const y=my+Q(-(alt?2:1)*spring-3*roar-2*h+land+roll);
  const lag=Q(-3*spring+2*land-2*jolt-roll);
  S(mx-22,my-14,mane);
  P('g',[mx-14,my-10],[mx-19,my-7],[mx-24+lag,my-7+2*w],[mx-18,my-4]);
  P('y',[mx-14,my-10],[mx-21+lag,my-8],[mx-18,my-7]);
  P('o',[mx-13,my+1],[mx-22+lag,my+8-5*spring],[mx-15,my+6]);
  P('u',[mx-10,my+5],[mx-13+lag,my+14-3*spring],[mx-9,my+10]);

  // During the rake the elbow rises first and the wrist opens last.
  const reach=arc(a,.32,.46,.72);
  const hand=window.FO.flags.frames&&rake[F.strokeFrame(s)];
  const armX=shoulder+4+Q(4*roll-4*walk+(hand?hand[0]:-5*gather+3*swipe+land));
  const armY=chest+8-Q(4*lift+(hand?hand[1]:3*gather+(alt?2:-1)*swipe));
  const wrist=18+Q(9*roll-10*walk+6*leap+2*jolt+(hand?hand[2]:-12*gather+13*reach-4*land));
  const wristY=-5-Q(6*lift+3*leap+3*h+(hand?hand[3]+(alt?2*swipe:0):4*swipe+(alt?4:0)*swipe+land));
  limb([[shoulder-1,chest+1,5],[armX,armY,4],[wrist-5,wristY+Q(3*spring-2),3],[wrist,wristY,3]],
    ['N',0,0,0],['P',0,-1,1],['g',-1,-2,2],['y',0,-3,3]);
  S(shoulder-5,chest-2,'..yyy/..wwyy/.wwwwyy/.wwyyyy/..yyy');
  S(wrist-5,wristY-4+Q(2*spring),'wwy/.wyy/..yy');
  S(wrist-1,wristY-2,swipe>.44||leap>.4?
    '..ywwyygggg/.yyggyyygggy/gyywwgyyyggy/gygyygwwwgyww/gjggygwwggg.w/.jjgyygwww/.Njjyygg.w':
    '.yyggjj/yygggyyyyg/gggyywwwyyy/.gyyyygyyggg/.ggggPggPggy/.aggjaggjaga/..jjNjjNjj');
  S(x-8,y-9,head);
  S(x-9-Q(2*spring),y-9+Q(spring+2*h),h>.22||swipe>.6?
    'yyggo/gguuoog/.guGmug/..oougg/....ggg':
    '..gayy/gyyyggg/gyommuog/ygumGMug/ogumGmog/.goouog/..oggg');
  if(h>.38||cos(t*3+2.1)>.99)S(x+1,y-1,'Moog/gMMG/gggg');
  const snarl=max(roar,arc(a,.12,.41,.6),.35*h);
  S(x-1,y+7,snarl>.59?
    'oywwkGGGGGw/ogywwGkkkww/uoywkkkkkw/uogwGkHnnG/.ugGnnrrrn/.ugGrrVVrn/.ugGyyywy/.ugoyygg/..uoggo':
    snarl>.16?'oywwkGGGGGw/ogywwknnnw/uoywrrVVr/.ugyyyyy/.ugoyyg':
    '.oyyyjNGGNM/.uogyyyyyya/..uoyyyyyg/...uogggj');
  return {x:x+10,y:y+6}
}

F.redraw('lion_nemean',painted?nemean:(p,s,m)=>{
    const {stamp:S,poly:P,oval:O,line:L}=p;
    const {step,lift,other,wind:w,strike:k,returning:r,hurt:h,breath}=m;
    const a=s.swing||0,t=s.time||0,jolt=flinch(s),alt=!!s.alt;
    const roar=max(0,s.beastCue||0),leap=max(0,-s.beastCue||0);
    const bound=max(arc(a,.295,.445,.6),leap);
    const gather=arc(a,.03,.29,.425),land=arc(a,.50,.68,.94);
    const hip=-10+Q(-2*bound-3*w+2*jolt-2*step+2*r);
    const spine=-24+Q(3*k+4*gather+3*land-1.6*abs(step)-3*leap+1.3*h);
    const shoulder=6+Q(5*k-4*w+2*step+3*jolt+3*r);
    // The tuft trails the change of direction at the tail root.
    const sweep=arc(a,.34,.55,.81);
    const tx=hip-16+Q(2*sin(t*4)-3*sweep+3*w-4*r+3*h-step);
    const ty=spine-6+Q(3*sin(4*t)-9*gather-7*h-2*roar-4*bound+2*lift);
    const knee=hip-9+Q(-4*k+step),base=spine+6+Q(1.6*sin(t*4+1));
    const bendX=tx+Q(1+4*sweep+2*lift),bendY=Q((ty+base)/2)+1;
    P('o',[hip-4,spine+3],[knee,base-1],[bendX,bendY],[tx-1,ty],[tx+1,ty],[bendX+3,bendY],[knee+1,base+3],[hip-4,spine+6]);
    L(hip-6,spine+3,knee,base,'g',2);
    L(knee,base,bendX,bendY,'g',2);
    L(bendX,bendY,tx,ty,'g',2);
    L(knee,base,knee+2,base,'y');
    S(tx-3,ty-4,sweep>.24||h>.2?'...gyyw/..gwwy/.gyyyo/ggyygg/oggggo/..ooo':
      '...g/..gy/.gyyy/ogywwg/ogyygg/.gggggo/..ooo');

    // Stifle travels forward. Hock folds the other way as the foot gathers.
    function hind(far){
      const z=far?1:-1,move=step*z,f=far?lift:other;
      const u=hip+(far?4:-1);
      const paw=(far?-7:-16)+Q(5*move+(far?1:-1)*6*bound+2*r-2*h);
      const toe=-2-Q(4*f+bound+(far?3*bound:0)+2*leap);
      const stifle=u+Q(3+2*move+2*f+w),sy=spine+Q(7-2*f-2*w);
      const heel=Q(paw-1.5-f-2*bound),hy=toe-6-Q(2*f+2*w+2*bound);
      P(far?'N':'j',[u-6,spine+1],[u+4,spine+1],[stifle+2,sy],[heel+3,hy+1],[paw+4,toe-2],[paw,toe],[heel-2,hy],[u-6,spine+6]);
      P(far?'j':'g',[u-5,spine],[u+3,spine+2],[stifle,sy],[heel+2,hy],[paw+2,toe-3],[paw,toe-3],[heel-1,hy],[u-5,spine+5]);
      if(!far){
        P('y',[u-6,spine+1],[u,spine+3],[stifle-3,sy-1],[heel,hy],[u-6,spine+4]);
        L(heel+1,hy,paw+1,toe-3,'y');
      }
      S(paw,toe-5,far?'jjjj/jjjj/jjjjj/jaajjjj/.jjajjjj/.NNNNNNN':
        f>.5?'gyg/gyyyy/gywwwgy/.yygygy/.ggyjgj/.jjj':'gyg/gyyygg/gywwwwy/.yyyygyy/.gygygyg/.jgjgjjj');
    }
    // Short leading paw curves upward on the draw. The other attack
    // changes the lead, cutting down as the shoulder travels past it.
    function fore(far){
      const lead=far===alt,stepX=step*(far?-1:1),f=far?other:lift;
      const slash=lead?arc(a,.255,.46,.745):0;
      const plant=lead?arc(a,.48,.645,.94):0;
      const u=shoulder+(far?3:-1),v=spine+Q(w+3*land-2*roar);
      const paw=(far?9:5)+Q(6*stepX+(lead?20:12)*k+3*r+6*plant+4*leap+3*h+(lead?5:-3)*w);
      const tip=-2-Q(4*f+3*bound+(alt?6:5)*slash+3*leap+(lead?6:1)*gather);
      const elbow=u+Q(-3+3*stepX+8*k+3*leap+2*r-2*gather);
      const ey=Q(v*.54+tip*.46-2*f+3*k),wy=tip-4;
      P(far?'N':'j',[u-5,v-1],[u+5,v+1],[elbow+4,ey-3],[paw+4,wy-2],[paw+4,tip-1],[paw,tip-1],[elbow-2,ey+3],[u-4,v+6]);
      P(far?'j':'g',[u-4,v],[u+4,v+1],[elbow+4,ey-3],[paw+4,wy-2],[paw+4,tip-2],[paw+1,tip-2],[elbow-1,ey+2],[u-3,v+6]);
      if(!far){
        P('y',[u-2,v],[u+4,v+1],[elbow+3,ey-3],[paw+4,wy-2],[paw+2,wy+1],[elbow,ey+1],[u-3,v+5]);
        L(elbow+1,ey-1,paw+1,wy,'w');
      }
      if(slash>.35||leap>.55){
        S(paw,tip-6,far?'..aajjjj/.aayyyaaj/ajjajjaajj/jjjajjjaayw/jNjNjNNjjaaw/NNNNNNNNjaay/.NNN....y':
          '..yyyyyy/.ywwwwwgg/ywwwyygygg/yygyyggywwW/gjgjgggyywwW/jgjgjjjgyyyw/.jjj....w');
      }else if(lead&&gather>.38||f>.6){
        S(paw,tip-5,far?'jjjj/jjjjaa/jaajajj/jjajjNN/.jNNN/.NN':'gyyy/gywwyy/gyywygy/.ygygygw/.ggjjgw/..jj');
      }else{
        S(paw,tip-5,far?'jjj/jjjj/jjjaaj/jjajajja/.jjjjjjj/.NNNNNNN':'gyy/gyyygg/gywwwyy/.yyyygyy/.gygygyg/.jgjgjjj');
      }
    }
    hind(true);fore(true);
    // Underbelly narrows between the croup and the barrel of the chest.
    P('j',[hip-7,spine-3],[hip-2,spine-6],[shoulder+3,spine-7],[shoulder+5,spine+8],[shoulder-3,spine+10],[hip+4,spine+5],[hip-7,spine+3]);
    P('g',[hip-7,spine-2],[hip-3,spine-6],[shoulder+3,spine-6],[shoulder+3,spine+7],[shoulder-4,spine+8],[hip+4,spine+4],[hip-7,spine+2]);
    P('y',[hip-6,spine-3],[hip-2,spine-6],[shoulder,spine-6],[shoulder,spine-1],[hip+5,spine+1],[hip-4,spine-1]);
    L(hip-3,spine-6,shoulder-6,spine-6,'W');
    L(hip+3,spine+4,shoulder-1,spine+7,'w',2);
    O(hip,spine,8,8,'g');
    O(hip-1,spine-1,7,7,'y');
    S(hip-7,spine-7,'....www/..wwwwww/.wwwww/.ww/ww/w');
    S(hip+1,spine-2,'....g/....g/...g/.ggg/ggg/.gg');
    hind(false);fore(false);
    // Locks sweep away from the cheek and hang over a darker inner ruff.
    const mx=shoulder-3+Q(-1.4*w+2*jolt-step),my=spine-8+Q(2*gather+1.5*land-3*roar-1.2*breath);
    const stream=Q(3*k+2*step+3*r+4*roar+2*h);
    if(stream>1){
      S(mx-10-stream,my-6,'...gyygggggg/.....yyggggggg/...gyyyyygggg/ggyygggg/.oggooog/..oogo/oogo');
      S(mx-8-stream,my+3,'....gooogo/...googgo/.ogggouu/gg.oou/..oou');
    }
    S(mx-12,my-10,
      '..............g/..........gyyggg....gg/.......oyyyygggggggog/.....gwwwwyygggggyygy/..gggyyyyygggggyyyggygg/....gyyygggggggywwwyggygg/...yyygggooooggyyygggggggg/'+
      '..gygggoggggooooogggggggg/.ggggoogggooooooooggogggg/.gggoogygooouuuoooggooog/oogoogyygoouuuuuuuoogooog/.ooogygoooouuuuuuuuoooooo/.oogygoooouuuuNuuuuuuooooo/'+
      '.ooggooggouuNNNNNNNuuoooo/ooggoggoouuNNNNNNNNNuuooo/oo.ooogoouuNNNNNNNNNuuooo/o..oogoouuuNNNNNNNNNuuooo/..oogoouuouuNNNNNNNuoooo/...oouuugoouuNNNNNuooooo/'+
      '..oo.ouugoouuuuNuugyggg/.....ouugogoouuuogyygo/....ou..oogggooooyygoo/...uu...uoogyggggggou/........uuooggyyggou/.........u.oogyggou/............ooggoou/.............oogoo/..............ooou/..............uoo/...............u');
    if(stream>1)S(mx-11-stream,my-11,'..gyygggggg/....yyggggggg/..gyyyyygggg/ggyygggg');
    S(mx-3-Q(k+roar),my-13-Q(roar),w>.45||h>.4?
      'y.....W/..y..W..W/.ywwww.W/..ywwwwy/gyyywwyg/..ggyyg':
      '..y..W/...y.W..W/...www.W/.yywwwwy/gyyywwyg/..ggyyg');
    const x=mx+Q(2*bound-2*w+2*jolt+roar),y=my+Q(-2*k+2*r+2*h-3*roar+step);
    // Rounded ear rim, heavy brow, single amber iris, square whisker pads.
    S(x-3-Q(h+k),y-6+Q(h+w+k+max(0,sin(t*8)-.84)*6),
      h>.35||k>.5?'..gggg/gyyyyggg/gyyoouog/gyouuuug/goouNuugg/.uNuuugg':'..gggg/.gywyygg/gyyoouog/gyouuuug/goouNuugg/.uNuuugg');
    S(x+2,y-5,
      '.....gggg/..ggggygggg/.gyyywwwyyyg/ggyywwwwwwyyg/ggyyyyyyyyyygga/oyyyyggggyyyyg/ogyggggNNNNgggg/ogggoookkkkkyyg/'+
      'oogggooywkkkgyy/..ooogyggggyyyyykk/.oogyyyywwwwwwyKKK/..ogyyywWWWWwwwKK/.oogywwwwjwwwwwK/..ogywjjwwwkwww/..ooywwwwwwww/....ooyyyy');
    S(x+7,y+1,'NNNNNN/..MKKKKg/..Wykkgg/..gkkggg/.ggggyyy');
    if(h>.4||cos(t*3+2.1)>.988)S(x+7,y+1,'ggggy/NNNNgg/.MKKKKgg/..ggggg/.gggyyy');
    const snarl=max(roar,arc(a,.17,.42,.65));
    if(roar>.23){
      S(x+7,y+7,'GGGwwGGGww/GrGGwGGGw/GrIGwGGG/GIHGGGGG/GIHHHHHH/GrIIrIIH/yGIIwGww/.gywwwww/..ggyyyg');
      S(x+7,y+7,'ywwwwwwwww/.ww...ww/.ww...w/..w');
    }else if(snarl>.56){
      S(x+7,y+8,'GGGwwGGGww/GrGGwGGGw/GrIGGGGG/GrrrIHHH/GIrrrIIH/yGIIwGww/.gywwwww/..ggyyyg');
      S(x+7,y+7,'ywwwwwwwww/.ww...ww/.ww...w/..w');
    }else if(snarl>.14||h>.4)S(x+6,y+8,'wwwwwKKKww/.wGwwGGGw/.wGwrIIw/..gwwwy/..ggyy');
    else S(x+6,y+8,'wwwwwKKKww/.wwwkkkww/..wyyww/..gyyyg/..gggg');
    S(x-6,y-4,'yggo/gygoo/.gygoo/.gygo/..goo/..oou');
  });

F.redraw('lizard_komodo',(p,s,m)=>{
    const {step,lift,other,wind:w,strike:k,returning:r,hurt:h,breath}=m;
    const t=s.time||0,a=s.swing||0,alt=s.alt?1:0,jolt=flinch(s);
    const whip=arc(a,.26,.48,.79),reach=arc(a,.28,.44,.75),settle=arc(a,.49,.63,.87);
    const {stamp:S,line:L,oval:O,poly:P}=p;
    const x=-1+Q(4*k-2*w+2*jolt+r+step),y=-17+Q(2*k+2*w+1.6*h+r-.8*breath-abs(step));
    // Splayed feet on the far side. As the near hand lifts into the
    // strike the opposite foot pushes the whole animal forward.
    function farLeg(front){
      const f=front?other:lift,z=front?-1:1,u=x+(front?11:-8),v=y+2;
      const knee=u+Q((front?-2:3)+2*step*z-5*reach),bend=Q(v+6-3*f);
      const foot=(front?15:-7)+Q(5*step*z-(front?2:17)*reach+2*jolt);
      const toe=-2-Q(3*f+(front?0:4)*reach*(1-(s.walk||0)));
      P('A',[u-4,v-1],[u+4,v],[knee+2,bend-2],[foot+3,toe-2],[foot+4,toe],[foot,toe],[knee-3,bend+2],[u-4,v+2]);
      P('e',[u-3,v-2],[u+2,v],[knee+1,bend-1],[foot+2,toe-2],[foot,toe-2],[knee-2,bend+1]);
      S(foot-1,toe-2,front?'.Beeg/eBeey/AAAy':'Beee/eeeeey/AAAyy');
    }
    farLeg(false);farLeg(true);
    // The tail starts low, whips up with a small delay, then follows
    // the weight settling over the elbows. Broken bands catch the light.
    const tx=-32+Q(1.8*sin(t*3)-3*whip+2*w-2*step-3*h);
    const ty=-19+Q(2.4*sin(t*4)-14*whip+5*w-4*step-5*h+3*r);
    const bx=tx+5+Q(sin(t*3+1)),by=Q(-14+2*sin(t*4+.4)-11*whip+4*w-2*step-3*h);
    const cx=Q((bx+x-8)*.5),cy=Q(y+3-8*whip-2*step);
    if(painted){
      contour(p,[[tx,ty,0],[bx,by+2,2],[cx,cy+3,3],[x-8,y+2,5]],
        ['A',0,0,0],['B',0,-1,1],['C',0,-2,2]);
    }else{
      P('A',[tx,ty],[bx,by],[cx,cy],[x-8,y-3],[x-5,y+7],[cx,cy+6],[bx,by+4]);
      P('B',[tx,ty],[bx,by],[cx,cy],[x-8,y-3],[x-5,y+5],[cx,cy+4],[bx+1,by+3]);
      P('C',[tx+1,ty+1],[bx,by],[cx,cy],[x-8,y-3],[x-10,y],[cx,cy+1],[bx,by+1]);
    }
    L(bx,by,bx+1,by+2,'U');L(cx,cy,cx+3,cy+4,'B',2);
    L(cx-2,cy,cx,cy+1,'D');
    if(whip>.33)L(tx+3,ty+3,bx,by+1,'D');
    O(x-1,y,16,8,'A');
    O(x-1,y-1,16,8,'B');
    // Long broken belly stripe and the near edge of the back.
    P('1',[x-9,y+1],[x+12,y],[x+8,y+5],[x,y+7],[x-9,y+5]);
    P('0',[x-8,y+2],[x+11,y],[x+4,y+5],[x-3,y+6],[x-8,y+5]);
    L(x-6,y+3,x+7,y+2,'a',2);
    P('C',[x-15,y-5],[x-9,y-9],[x+5,y-9],[x+11,y-6],[x+6,y-3],[x-9,y-1]);
    S(x-12,y-10,
      '.....CDDDDDDDCC/...CDDEDDDCCCCDCCDDCC/..CDEEEDDDCCDDCUDDEDD/..DDDDCCCCCCCCCCCCDCC/...CCCCUUBBBBCCCUBBCC/.....BBUUDDDUBB..CCU/.....B..BCCCBBB......C/.....U..B...B');
    S(x-5,y-3,'BUU..B...B/..B..CBDCC/.BCB.CCCB/...BBB..B');
    // Heavy folded hock behind a much lighter set of outstretched toes.
    const hipX=x-13+Q(-2*k-2*step+r),hipY=y-2-Q(other);
    O(hipX+3,hipY,7,6,'A');
    O(hipX+2,hipY-1,7,5,'B');
    O(hipX+1,hipY-2,5,4,'C');
    S(hipX-3,hipY-5,'..DDDEDD/.DEEDCC/CDDCCC/C.CC..C/....BB');
    const foot=-20+Q(-5*step-4*reach-3*h),toe=-6-Q(3*other);
    const knee=hipX+Q(4+3*reach-2*step),bend=hipY+Q(7-2*other);
    const ankle=foot+2,heel=toe-2;
    P('A',[hipX-2,hipY],[knee+2,bend-1],[knee+1,bend+3],[ankle+4,heel+3],[ankle+3,toe+3],[foot,toe+2],[foot-1,heel],[hipX-4,hipY+5]);
    P('B',[hipX-2,hipY],[knee+1,bend],[knee-1,bend+2],[ankle+2,heel+2],[foot+2,toe+2],[foot,toe],[foot,heel]);
    P('C',[hipX-2,hipY],[knee,bend],[ankle,heel],[hipX-2,hipY+6]);
    L(ankle,heel,knee-3,bend+1,reach>.5?'D':'U');
    S(foot,toe,reach>.5||other>.41?'BBCCC/BUUDCB/ABBUBB.A/aAA.AAy.y/y....yy':
      'CCCBBB/BBCCBBC/.BUBBBBA/.AABBABAy/..Ay.y.y.y');
    // Two neck hinges. The throat bunches at rest and stretches smooth
    // as the head snaps down, then sweeps low while the jaws shut.
    const q=x+10+Q(6*k-4*w+4*jolt+2*step+4*settle);
    const b=min(-20,y-20+Q((alt?7:11)*k-5*w-2*h+5*settle+step));
    P('A',[x+2,y-1],[x+1,y-7],[q+2,b+6],[q+13,b+9],[q+8,b+14],[x+11,y+5],[x+5,y+5]);
    P('B',[x+2,y-3],[x+1,y-7],[q+2,b+5],[q+12,b+8],[q+7,b+14],[x+10,y+4],[x+7,y+4]);
    P('C',[x,y-8],[q+2,b+5],[q+6,b+7],[x+6,y-3]);
    P('1',[x+9,y+1],[q+7,b+9],[q+12,b+9],[q+7,b+13],[x+11,y+4]);
    P('a',[x+11,y+1],[q+9,b+9],[q+11,b+9],[q+7,b+13],[x+11,y+3]);
    if(k<.62){
      S(q,b+10,'CCC..BB/...BBBCC/...B..CC./.....BB..1/.....BBC.1...1/........B..11');
      L(q+7,b+16,q+5,b+15,'B');L(q+7,b+19,q+5,b+18,'B');
      L(x+4,y-9,q-1,b+6,'D',2);
    }
    // Fold the elbow back, then throw the wrist out past the jaw hinge.
    const u=x+6+Q(2*step),v=y-1-Q(lift);
    const ex=u-3+Q(9*reach+3*step-w),ey=v+Q(7-2*reach-2*lift);
    const hand=6+Q(6*step+(alt?10:18)*reach+2*h+3*settle);
    const fingers=reach>.45||w>.65;
    const wrist=-6-max(fingers?2:0,Q(3*lift+4*w+3*reach));
    if(painted){
      contour(p,[[u,v,5],[ex,ey+settle,4],[hand+2,wrist+1,3]],
        ['A',0,0,0],['B',-1,-1,1],['C',-2,-2,2]);
    }else{
      P('A',[u-4,v],[u+3,v-1],[ex+3,ey-2],[hand+3,wrist-1],[hand+5,wrist+3],[hand,wrist+4],[ex-3,ey+2],[ex-3,ey-3]);
      P('B',[u-3,v],[u+3,v],[ex+2,ey-2],[hand+3,wrist],[hand+3,wrist+2],[hand,wrist+3],[ex-2,ey+1],[ex-2,ey-3]);
      P('C',[u-3,v],[u+1,v],[ex,ey-2],[hand+1,wrist],[hand,wrist+1],[ex,ey],[ex-2,ey-2]);
    }
    L(ex+2,ey,hand+1,wrist+1,reach>.5?'C':'U');
    S(hand,wrist,fingers?'CCDDD/BBCCCCBA/BUBBCCCAy/AAUBBB.AAy/.AAABB..Ay/...AABAy/.....yy':
      'CCDCBB/.BBCCBBB/.ABUCBBAAAy/..AABABA.Ay/....y.y.y');
    O(u,v,6,5,'B');O(u-1,v-2,5,4,'C');
    S(u-5,v-6,'..DDDDE/.DDEEDD/DDDDCC/D.CC/.....C/..BB..C');
    // Above the jaws sit a broad temple, a hooded eye and paired nostrils.
    const headX=q-2+Q(2*k),headY=b;
    S(headX,headY,
      '.....CCCCCCC/...CDDDDDEDDD/..CDDEEDDCCDDC/.CDDDCCCCDDDCCC/.CCCCBBBBAAAAAAC/UCCCBBBBAgWggkCCCCC/UCCBeeCBAgykkkCCDDDDC/BCCBBBCBBAAAABCCCCCkCC/'+
      'BBCCCCCBBCCCCCCCCCCCCC/BBUUBBUBBBBAAAAAAAAAAA/..BBBBB');
    if(h>.52||sin(4*t)>.99)S(headX+8,b+5,'BBCCCCB/BBAAAAC/BBCCCC');
    const snap=arc(a,.13,.36,.56);
    const venom=Q(2*sin(t*6)+2);
    if(snap>.78){
      S(headX+7,b+10,'GwwGGwGGwGGwGG/GwGHHHHHGGG/HGIIHHHH/.GrrrrHH/..1aarrrrooo/..B1aaayyyaa/...BB111111');
    }else if(snap>.27){
      S(headX+7,headY+10,'GwwGGwGGwGGwGG/GwGHHHHHGGG/HIIIIIHrIIIrrr/.1aarrrroooo/..1aaayyyaa/..BB111111');
    }else{
      S(headX+7,headY+10,'B00aaayayaaaa1/.B11111111111/.BBUUU1111/.BBB');
    }
    // Forked tongue tastes the air in pairs of quick flicks. One
    // poison drop stays on the upper tooth while the chin moves.
    const tongue=max(reach,smooth((sin(t*4+.8)-.4)*2)*smooth((cos(t*15)+1)*.6));
    if(tongue>.1&&w<.45){
      const tx=headX+20+Q(6*tongue),ty=b+9+Q(3*reach+sin(t*12));
      L(headX+16,b+9+Q(3*reach),tx-1,ty,'r');
      S(tx-2,ty-1,reach>.4?'..rr/rrr/..rr/...r':'..r/rr/.rr');
    }
    S(headX+18,b+10,'..l/.lll/..ll');
    p.box(headX+20,b+12,1,venom+1,'D');
    if(venom>1)S(headX+19,b+11+venom,'.l/DE');
  });
})(window.FO.fine);
