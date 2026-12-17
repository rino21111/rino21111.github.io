(function(FO){
'use strict';
if(!FO.flags.fine)return;
// The original Fine masters from lab/concepts/crossing. Keep their native
// pixel heights independent of each fighter's physical radius.
// A second cut of the company. Single pixel highlights live on the outer edges.
// Each hand travels with the object it carries. Attacks land at 45% of the cycle.
function drawCompanyFine(p,type,s){
  const {round,sin,cos,max,min,abs}=Math, t=s.time, a=s.swing, w=s.walk
  const wave=w*cos(s.stride), phase=w*sin(s.stride), hit=s.hit
  function ease(x){x=max(0,min(1,x));return x*x*(3-2*x)}
  const beat=(lo,hi,end)=>ease((a-lo)/(hi-lo))-ease((a-hi)/(end-hi))
  const hold=beat(0,.26,.43), drive=beat(.26,.45,.74), follow=beat(.46,.63,1)
  // Impact arrives at the shoulder first. The displaced heel lands
  // during the much slower second beat, as the arm comes back on line.
  const catchStep=s.recoil||0, turn=s.backhit?-1:1
  const knock=round(turn*(3*hit-1.6*catchStep)), stride=-abs(phase)*1.45, blink=hit>.55||t>0&&(t%3.7)<.11
  const high=s.alt?-1:1, load=beat(.49,.72,.97)
  const guard=s.brace||0
  function step(breadth,pace,hip,toe){
    // Pass the planted leg on the way forward. Lead with the knee, then
    // send the heel out ahead of the body to catch the next stride.
    const reach=type==='ninja'?7:pace+2.5
    for(const side of [-1,1]){
      const up=max(0,-side*phase),plant=type==='archer'?hold+drive:drive*(type==='ninja'?5:3)+follow
      const push=(side>0?plant:0)-(side===-turn?turn*catchStep*3:0)
      const dx=round(side*(breadth*(1-.83*w)+reach*wave+hold+3*guard)+push-up)
      const dy=-round(up*(type==='ninja'?5:3)*(1-.65*guard))
      const knee=round(.52*dx+3*up)+side-1
      p.line(side*2-1,-8,knee,dy-5,hip,3)
      p.line(knee,dy-5,dx-1,dy-3,hip,3)
      p.stamp(dx-2,dy-3,toe)
    }
  }
  if(type==='knight'){
    const x=round(2*drive-hold-knock-guard), y=round(stride+1.5*hold+follow-hit+3*guard)
    step(3,2.5,'d','sssf/.ssss/fffff')
    // Gauntlet and blade. Wind back over the shoulder, heel first on recovery.
    // Alternate the overhand cut with a low return past the buckler.
    const low=s.alt?1-guard:0
    const hx=x+10+round(3*drive-4*guard-2*hit+low*(3*drive-4*hold))
    const hy=y-9-round((8-11*low)*hold+wave+5*guard+3*hit)+round(follow*(1-6*low))
    const angle=.36+.1*wave+(-1.17+2.46*low)*hold+(1.21-.37*low)*drive+(.84-1.28*low)*follow-.72*guard-.44*hit
    const dx=sin(angle),dy=-cos(angle)
    function stroke(u,v,l,m,col,r=1){
      p.line(hx+dx*u+dy*v,hy+dy*u-dx*v,hx+dx*l+dy*m,hy+dy*l-dx*m,col,r)
    }
    stroke(-3,0,11,0,'s',2)
    stroke(3,0,13,0,'w')
    stroke(2,-3,2,3,'g',2)
    p.line(x+3,y-10,hx-1,hy,'f',3)
    p.stamp(hx-1,hy-1,'sssf/ssff/fffd')
    p.stamp(x-6,y-13,'..ddrrnnrrdd/.wsssssswwss/wwsssswwwssss/sffsssssfffff/.dffssssssff/..ddddggddd/..fffsggssf/.ssfffffssff/.ffdddddddff')
    // Swept crest with a free, trailing end
    const px=x-11,py=y-26
    p.stamp(px,py,'.....rrrrrr/...rrrrrrrrrr/..rrrnnnnrrrn/.rrrn....rrnn/.rrn......nnn/rrn.......ggg')
    const tip=px-3-round(w+drive),fall=py+6+round(sin(4*t)-2*w-2*drive+3*hit-2*catchStep)
    p.line(px+1,py+4,tip,fall,'n',3)
    p.line(px+2,py+3,tip,fall,'r',2)
    p.stamp(tip-2,fall,'.rrr/rrnn/.n')
    p.stamp(x-5,y-20,'...wwwwsss/..wwwwssssss/.wwssssswwwss/wwsssssssssff/fsffsssskkkkkk/ffdfkkkkkkkkk/.fdfsssswwssss/.fdfsfswsfsfs/.fffsfswsfsfs/..dffssssssss/...ddfffffff')
    // The off hand sweeps across the chest. Keep the sword behind the
    // visor at full guard, then unwind into the counterstrike.
    const sx=x-10+round(2*drive-1.6*wave+13*guard),sy=y-12+round(wave-6*guard)
    if(guard>.33)p.line(x-5,y-9,sx+2,sy+5,'f',4)
    p.stamp(sx,sy,'...wwwwss/.wwrrrrnss/wsrrrrrrnss/srrwwrrrnss/srrwwrrrnnf/srrrrrrrnnf/.srrrrrnnf/.srrrrrnnf/..srrrnnf/...srrnf/....snf/.....f')
    return {shield:{x:sx+5,y:sy+5}}
  }else if(type==='viking'){
    const x=round(-knock+wave+3*drive-2*hold),y=round(stride+2*hold+2*follow-2*drive)
    step(4.5,2.5,'m','mmm/mmmmm/kkkkk')
    const sweep=s.alt?1:0
    const fx=x+12+round((2+3*sweep)*drive-(3+5*sweep)*hold-2*hit)
    const fy=y-10-round((13-9*sweep)*hold-wave-3*follow+3*hit)
    const angle=.32-(1.45-1.1*sweep)*hold+1.41*drive+(.85-1.12*sweep)*follow-.14*wave-.56*hit+.29*catchStep
    const hx=fx+round(10*sin(angle)),hy=fy-round(10*cos(angle))
    p.line(fx-1,fy+2,hx,hy,'m',2)
    if(angle>1.13){
      p.stamp(hx-4,hy-3,'...ff/...ff/...ss/..sssf/.sssssf/ssssssfw/wwsssww/..www')
    }else if(angle<-.34){
      p.stamp(hx-4,hy-4,'..wwww/wwssssww/wsssssss/.ffsssf/...ssf/...ff')
    }else{
      p.stamp(hx-2,hy-4,'.....w/....ssw/..sssssw/ffsssssw/sssssssw/...sssfw/....sfw/....sw/....w')
    }
    p.line(x+4,y-11,fx-1,fy,'m',4)
    p.stamp(fx-1,fy-2,'hhh/hhhh/hhhh/mmmh')
    p.stamp(x-8,y-14,'..mmmmmmmmmmm/.hhmmmmmmmmmmm/hhhmmmmmmmmmmm/hhhmmmmmmmmmm/.mmmmmmmmmmmm/..mmmmmmmmmmm/..kkkkkkkkkkk/..mmmhhmmmmmm/..mmmmmmmmmmm')
    // Scowling brow, broad forked beard and a separate windblown tip
    p.stamp(x-6,y-18,'uoooooooooooo/uuhhhhhhhhhho/uuukkhhhkkkho/uuhhkhhhhkhho/uuhhhhhhhhhho/uuooohhhhoooo/uooooohhoooooo/uooooooooooooo/uooouummmuuooo/.uoouooooouoo/.uuoooooooou/..uooouoooou/..uuoouooou/...uouuooo')
    p.stamp(x-2-round(w*2+sin(t*4)*.7+drive*3-2*hit),y-5+round(hold-2*drive),'uuooouu/.uoou/..uu')
    // Two separate swept tusks leave daylight on either side of the helmet.
    p.stamp(x-10,y-26,'w...................w/ww.................ww/www...............www/swww....sssss....wwws/.swww.ssswwsss..wwws/..sswssswssssssssss/...fffssssssssssff/....fsssssssssssf/....fffffffffffff/....kkkkkkkkkkkkk')
    p.stamp(x-9-round(2*wave)+round(5*hold-4*drive+3*follow+6*hit),y-12+round(wave-3*hold-4*hit),'..hh/.hhhh/hhhhm/hhhmm/mmmmm/mmmmm/.hhhm/.hhh/.mmm')
  }else if(type==='archer'){
    const pull=ease(a/.36)*(1-ease((a-.45)/.34)), release=beat(.43,.5,.71)
    const x=round(-knock-2*pull-release+.6*wave),y=round(stride-hit)
    step(3,2.5,'e','ttt/eeee/kkkk')
    // Wind catches the cloak at the back of the stride
    p.stamp(x-9,y-12,'.....ttttt/....tttttee/...ttttteee/..tttttette/..ttttteeet/.tttteteeet/.tttee.eett/tttee...ttte/tte/ee')
    p.stamp(x-6,y-11,'..lllllllt/.ttttllllll/.tttttttee/.ttteeette/..eeettte/..ttttttt/..teetttt')
    p.stamp(x-10,y-22,'........lllll/......lllllllt/....llltllllllt/...lltttttlllllt/.llltttttttlllllt/llttttteeeettlllll/tteetttekkkkkkkkkk/ee.etttehhkkhhk/.eeetttehhhkhhk/...eetttehhhhhha/....etteehhhha/.....etttteee/.....lllllllt')
    if(blink)p.box(x+1,y-14,4,1,'h')
    // Arrow stays anchored to the fingertips through the draw.
    const ex=round(10+2*pull-2*release-3*hit-2*load),ey=min(-10,y-10+round(wave+1-pull-2*hit+catchStep))
    // The elbow goes behind the ear on release. The other hand stays
    // outstretched while the string oscillates and the next shaft is nocked.
    const hand=round(x+4-9*pull-3*release-12*load),hy=ey-round(5*load+2*release)
    const set=ease((a-.79)/.14)
    const string=a<.45?hand:round(ex+(hand-ex)*set+sin((a-.45)*55)*release*2)
    p.line(x+1,y-10,ex+3,ey,'e',3)
    for(const side of [-1,1]){
      const bend=round(4*pull+side*(3*load-4*hit))
      p.line(ex-bend,ey+side*8,string,ey+round((hy-ey)*set),'k')
      p.line(ex-1-bend,ey+side*9,ex+3,ey+side*6,'g')
      p.line(ex+3,ey+side*6,ex+5,ey+side*2,'g',2)
    }
    p.box(ex+5,ey-2,2,5,'g')
    const elbow=x-4-round(6*pull+6*load)
    p.line(x-4,y-7,elbow,y-7-round(5*pull),'t',3)
    p.line(elbow,y-7-round(5*pull),hand,hy,'t',3)
    if(load>.35&&a<=.85){
      const turn=ease((a-.65)/.21)
      p.line(hand,hy,hand-3+round(turn*(ex+12-hand)),hy-round(11*load*(1-turn)),'a')
    }
    if(a<.45||a>.85){
      p.line(hand-2,hy,ex+8,ey,'w')
      p.stamp(ex+8,ey-1,'w/ww/w')
    }
    p.box(ex+3,ey,3,2,'h')
    p.stamp(hand-1,hy-1,'hh/hhh/ah')
    return {x:ex+9,y:ey}
  }else if(type==='medic'){
    const lift=beat(.02,.45,.95), gather=beat(0,.25,.425)
    const x=round(lift-knock),y=round(.6*stride-.65+.65*cos(t*3)-2*lift+2*gather+catchStep)
    // Jaw-length veil and floating cassock with a dark fold beneath the hands.
    p.stamp(x-6,y-12,'...wwwwwww/..swwwwwwss/..sswwwwwss/..ttttttttt/..swwwwwwss/.sswwwwwwsss/.swwwwwwwwss/.swwwwwwwwss/sswwwwwwwwsss/swwwswwwwssws/wwwsswwwwsswws/ssswwwwwsssss')
    p.stamp(x-5,y-17,'...wwwww/..wwwwwwww/.wwwsssswww/wwsskkkkkkk/wsskhhhhhha/wskhhkkhhkk/wskhhhhhhhh/wsskhhhhhha/wwsskkhhha/.wwwwsssss')
    // Fold hands to the heart, spread the sleeves, then let the
    // guiding palm linger by itself at the end of the blessing.
    let point
    for(const side of [-1,1]){
      const ex=round(x+(8+4*lift-9*gather-5*hit+side*high*2*follow)*side)
      const ey=round(y-8-9*lift+wave*side+2*gather+3*side*high*follow-3*hit)
      if(side>0)point={x:ex,y:ey-2}
      p.line(x+side*3-2,y-8,ex-1,ey+1,'s',4)
      p.line(x+side*3-2,y-9,ex-1,ey,'w',3)
      p.box(ex-1,ey,3,2,'t')
      p.stamp(ex-1,ey-2,'.hh/hhh')
    }
    p.stamp(x-2,y-8,'..tt/..tt/tttttt/tttttt/..tt/..tt')
    p.stamp(x-6+round(turn*(2*hit-3*catchStep)),y-25-round(4*lift+abs(sin(t*3.6))+2*hit), '..ggggggggg/.gyyyyyyyyyg/gw.........yg/.gwwyyyyyyyg')
    return point
  }else if(type==='ninja'){
    const x=round(3+2*w+4*drive-2*hold-knock),y=round(.65*stride+2*hold+follow-hit)
    step(5,3.5,'d','ddk/dddk/kkkk')
    p.stamp(x-10,y-13,'.......dddd/......ddffdd/....dddddkdd/...dddddkkdd/..ddddkkkdd/.ddddkkkddd/ddddkkddddd/ddkkkdddddd/dkkddddd/..ddd')
    // Two separate ribbon tails, the lower one buffeted a half beat later.
    const sway=sin(t*9)+high*(2*hold-2*drive)+hit,tail=x-17-round(3*w+5*drive-4*hit)
    p.line(x-3,y-12,tail+4,y-8+2*sin(t*9-1),'n',2)
    p.line(x-4,y-13,x-10,y-16+2*sway,'r',3)
    p.line(x-10,y-16+2*sway,tail,y-15-2*sway,'r',3)
    p.stamp(tail-2,y-15-round(2*sway),'rrr/.rr/rrr')
    p.stamp(x-4,y-22,'...ffffdd/..ffdddddd/.fddddddddd/fdddddddddd/ddddddddddd/ddddddddkkkk/ddkkkkkkkkkk/ddkkwwwkkwwk/ddkkkwwkkwkk/ddkkkkkkkkk/.ddkkkkkkk/.rrrrrrrrr/..nnrrrrrr')
    const hx=x+4+round(7*drive-5*hold-4*hit+2*wave)
    const hy=y-7-round(5*drive+wave+high*(7*hold-4*follow)+4*hit+4*hold)
    const tilt=round(-5+(5+5*high)*drive-3*follow-3*hold)
    p.line(x-1,y-10,hx-1,hy,'d',3)
    p.line(hx,hy,hx+7,hy+tilt+1,'s',2)
    p.line(hx,hy,hx+9,hy+tilt,'w')
    if(hold+drive+follow>.15){
      const elbow=x-7-round(7*drive),up=y-10-round(4*hold-2*follow)
      p.line(x-4,y-10,elbow,up,'f',2)
      p.stamp(elbow-2,up-1,'fff/fdd')
    }
    p.line(hx-1,hy-2,hx+2,hy+2,'f')
  }
}

// Each pose is constructed on its own grid. Motion is measured from the
// ground up, with some lag in the loose linen, hood, and banshee's hair.
function drawHauntFine(p,type,s){
  if(type==='troll')return drawTroll(p,s);
  const {stride=0,walk=0,swing=0,hit=0,time=0}=s;
  const {round:q,sin,cos,min,max}=Math;
  const step=sin(stride)*walk,heel=cos(stride)*walk;
  const ramp=(a,b)=>{const u=min(1,max(0,(swing-a)/(b-a)));return u*u*(3-2*u)};
  const wind=ramp(0,.26)-ramp(.3,.44),blow=ramp(.28,.45)-ramp(.49,.83);
  const settle=s.recoil||0,spin=s.alt?-1:1;
  const trailing=ramp(.46,.66)-ramp(.68,1),snap=ramp(.25,.4)-ramp(.42,.56);
  const tile=(x,y,a)=>p.stamp(q(x),q(y),a);
  if(type==='imp'){
    // Two sprung ankles and a lashing flame tip.
    const x=q(3*blow-1.6*wind-2*hit),y=q(-3.1*max(0,step)-.7*sin(time*8)+wind);
    const ty=y-10+sin(time*9)*1.5+wind*4-6*snap+4*trailing-hit*3;
    const tip=x-9-q(3*step+4*blow+2*settle);
    p.line(tip+2,q(ty+3),x-5,y-4,'r',2);
    tile(tip,ty,'..g/.go/goo/grr/.r');
    tile(x-5-2.5*step,y-5-max(0,heel),'rrr/.rn/.rn/.nr/.ooo');
    tile(x+1+2*step,y-5+min(0,heel),'nn/rr/.r/.rr/.oo');
    tile(x-5,y-9,'..rrrrrr/.rroooorr/rrrrooor/rrnrroo/.nnrrrr/.r..nn');
    tile(x-5+blow,y-16+blow,'w........w/ww......ww/.wy.oo..y/.rrorooor/..rooooooo/..rrokkkko/.orrrokyyk/..rrrokggo/..nrrroooo/...nrkwwkw/....rrrrr');
    if(blow>.35)tile(x+1+2*blow,y-7,'wwkww/kkkkk/rrww');
    if(snap>.2)tile(x+3+blow,y-7+snap,'kww/kkk/rrw');
    if(hit>.4)tile(x+1,y-10,'kkk');
    const claw=x-5+q(9*blow-3*wind-2*hit),fist=y-7-q(4*wind+3*trailing+2*hit);
    p.line(x-4,y-7,claw,fist,'r',2);
    tile(claw,fist,'rrr/orrr/.or/.orr');
  }else if(type==='mummy'){
    // The trailing foot drags behind the lurch. Two staggered arms reach out.
    const x=q(step+2*blow-2*wind-hit),y=q(-1.4*max(0,heel)+hit);
    tile(-5+3*step,-8,'jjja/jjjj/aaj/ajj/jjj/jaa/ajjj/jaaa');
    tile(1-3*step,-8-2*max(0,-heel),'aaaj/.jjj/.yaj/.aaj/.jja/.aaj/.yyaa/.ajjjj');
    tile(x-4,y-14,'..jjjja/.jayyyya/jjyaaaaa/aaajjaja/aaajjjjj/jjjjaaaaj/.aaaaajj/.mjjjmmm/.aaaayyy/aaaaaaaj/aa..aajj');
    const ribbon=sin(time*6)+walk*step+2*wind-3*blow+hit;
    if(walk+wind+blow+trailing+hit+settle>.2){
      const rx=x-9-q(6*blow+5*walk+3*hit),ry=y-12+q(4*ribbon+2*settle);
      p.line(x-6,y-13,rx,ry,'j',2);
      p.line(rx,ry,rx-5,ry-q(3*heel+3*blow),'a',2)
    }
    tile(x-10-walk,y-18+ribbon,'.....aaaj/...yaaaa/yaaaj/jj');
    tile(x-9,y-17-ribbon,'....aa/....yj/...ay/..aa/.aj/.a');
    tile(x-4+blow,y-22,'...wwwyy/..yyyaaaj/.aaajjjya/.jjjyaaayj/ayyaaajjjj/jaajkkkkkk/.ajkkggkgk/.ajjkkkkkj/..yayyaaa/..jjjaajj/...aaaaj');
    // One elbow locks as the other drags down. Keep the wrists
    // connected to the shoulders through the recoil.
    const reach=q(3+5*blow-3*wind-3*hit),lift=q(-4*wind+blow+sin(time*4)*.54+4*hit);
    const swingArm=q(spin*(2*blow-4*trailing)+2*step),v=y-13+lift;
    p.line(x+2,y-13,x+2+reach+swingArm,v,'j',2);
    tile(x+2+reach+swingArm,v,'jjajjjaja/mmjjajj.j');
    const u=x-3+reach-swingArm,h=v+3+q(-spin*3*blow+3*trailing-4*hit+2*settle);
    if(u!==x||h!==y-10)p.line(x-3,y-10,u,h,'a',2);
    tile(u,h,'.yyaajayaaaj/aaajjaaajjyaa/.jjayaaj...aj/..jjjj......a');
  }else if(type==='ghost'){
    // Empty cowl above a tapering, constantly drifting wake.
    const x=q(walk+5*blow-2*wind-3*hit),y=q(1.7*sin(time*4)-2*wind+blow);
    const drift=sin(time*6)*1.4+3*wind-2*blow+2*hit;
    // The trailing edge streams back through the cast while the
    // leading wisp hooks forward, then both curl back into the hood.
    const reach=walk+blow+trailing+hit+settle;
    if(reach>.1){
      const tail=x-7-q(5*walk+7*blow+5*hit),h=y-8+q(3*step+4*trailing-5*hit);
      p.line(x-3,y-7,tail,h,'t',3);
      p.line(tail,h,tail-4,h-q(4*reach),'c',2)
    }
    tile(x-12-walk*2,y-9+drift,'c........cc/cc.....cccc/.cccccccccc/..ttccccccc/....tttttt');
    tile(x-7,y-21,'.....wwwww/...wwwwwwwww/..wwwwwwwwwww/.wwwwwcccccwwc/.wwwcckkkkkkcc/.wwcckkkkkkkkc/wwcckkkkkkkkkk/wwckkkkcckkkck/wwckkkkcckkkck/wwckkkkcckkkck/wcckkkkkkkkkkk/wcckkkkkkkkkk/.cccctkkkkktc/..wccctttttc/..cccccccctt/..cttcccctt/..cctttttt/..ccccttt/..ccttt/.cctt/cc');
    const hand=x+1+q(7*blow-3*wind-3*hit),h=y-9+q(drift+spin*4*trailing);
    if(swing>0||hit>0)p.line(x+2,y-7,hand+2,h+3,'c',3);
    tile(hand,h,'.......w/..cc..ww/.cccccwc/cccccct/cttttt');
    if(hit>.5)tile(x-1,y-12,'kkkkkkk/ccccccc/kkkkkkk');
  }else if(type==='banshee'){
    // Her crown rises. Her arms spread as the wail opens, then the dress settles.
    const cry=ramp(.28,.44)-ramp(.7,.95),x=q(3*cry-3*wind-2*hit),y=q(sin(time*4)-2*wind+cry);
    const gale=sin(time*6)-2*wind+2*hit;
    if(cry+trailing+settle>.1)for(const side of [-1,1]){
      const tip=x-8-q(10*cry+3*settle+3*side),h=y-16+q(3*gale+side*4+4*trailing);
      p.line(x-5,y-18,tip+3,h,'p',3);
      p.line(tip+3,h,tip,h-q(3*cry),'v',2)
    }
    tile(x-12-2*cry,y-20+gale,'v.........vv/.vv...vvvvvv/..vvvvvvvvvv/...ppvvvvvpp/.....pppppp/.pppppppppp/ppp..zzpppp/...zzpppppp/..zppppppp/.ppp...pp');
    tile(x-7,y-15,'.....ppppp/....ppppppp/....pvvpppp/...pppvvppp/...zpzvvppp/....pzzvzp/....pzzzzp/....pzzzzp/...ppzzzzpp/...pzvzzzzp/..ppzvzzzzpp/..pzzppzzzzp/.ppzzppzzzzpp/ppzzzppz..zppp/p...ppz.....ppp');
    tile(x-5,y-22,'....vvvvv/..vvvvvvvv/.vvwwwwwwvv/vvwwwwwwwwv/vvwkkkwkkkw/vvwwkwwwkw/vpwwwwwwww/vppvwwkkw/.pppvwww/..ppv');
    if(cry>.26)tile(x-2,y-16,'wwkkww/wkkkkw/wkkkkw/wkkkkw/.wkkw/.www');
    const open=q(7*cry-4*wind-3*hit),lift=q(7*cry-2*wind+4*hit-3*settle);
    if(open||lift)for(const j of [-1,1])p.line(x+3*j,y-9,x+(4+open)*j,y-10-lift,'p',3);
    tile(x-8-open,y-12-lift,'...ppppp/..ppzzp/.ppzp/ppp/ww/w.w');
    tile(x+3+open,y-12-lift,'....w.w/....ww/p..pp/pppp/.zz');
  }
}

// The troll's feet share a floor at y=0. His fist, shoulder and hips take
// separate paths so the weight can come down before his head catches up.
function drawTroll(p,{stride=0,walk=0,swing=0,hit=0,time=0,aimY=0,alt=false,recoil=0,backhit=false},paint=false){
  const {sin,cos,round:q,min,max,abs,sqrt}=Math;
  const step=sin(stride)*walk,pass=cos(stride)*walk;
  const ease=f=>(f=min(1,max(0,f)),f*f*(3-2*f));
  const r=(a,b)=>ease((swing-a)/(b-a));
  const rear=r(0,.26)-r(.27,.43),drive=r(.27,.45)-r(.56,.94);
  const drop=r(.36,.48)-r(.5,.8),rise=r(.52,.76)-r(.78,1);
  // Let the shoulder finish its arc if the other fighter counters immediately.
  hit*=1-.75*drive;
  const breathe=sin(time*2.9),bounce=walk*cos(2*stride+.5);
  const x=q(-4*rear+5*drive-3*hit+step);
  const y=q(.72*breathe-bounce-3*rear+3*drop-1.6*rise-hit);
  const hip=q(x*.45+(painted?1.5*step-drive+recoil:0)),belt=q(y*.6);
  const stamp=(x,y,rows)=>p.stamp(q(x),q(y),rows);
  // Lay down short tapered curves with pixel-aligned edges.
  function tube(ax,ay,bx,by,ra,rb,col){
    const n=max(1,q(max(abs(ax-bx),abs(ay-by))));
    for(let i=0;i<=n;i++){
      const t=i/n,cx=q(ax+(bx-ax)*t),cy=q(ay+(by-ay)*t),radius=q(ra+(rb-ra)*t);
      for(let j=-radius;j<=radius;j++){
        const dx=q(sqrt((radius+.18)**2-j*j));
        p.box(cx-dx,cy+j,2*dx+1,1,col)
      }
    }
  }
  // The trailing foot rolls up onto the toes. The front knee stays bent.
  for(const far of [1,-1]){
    const lift=max(0,far*pass),heel=far<0?-4*recoil*(backhit?-1:1):5*drive-2*rise;
    const fx=q(far*(9+5*step)+drive-1+heel),fy=-q(4*lift+max(0,far)*rear*3);
    const kx=hip+far*6+2+q(far*step*2+lift*2+(painted?3*lift+drive+far:0)),ky=-10+belt-q(2*lift);
    tube(hip+far*5,belt-14,kx,ky,5,4,far>0?'A':'B');
    tube(kx,ky,fx-1,fy-4,4,3,far>0?'A':'B');
    if(far>0){
      stamp(kx-2,ky-4,'ABBBB/.BBBCB/..BBBC/..BBBB/...BB');
      stamp(fx-5,fy-6,'..ABBBBB/..ABBBBBB/.AAABBBCCC/AAABBCCBCBCC/AAABBBBABBABC/AAAAABBAABAAB')
    }else{
      stamp(kx-5,ky-4,'.ABBBBBBBB/ABBBCCCCCC/ABCCCDDDCC/ABCCDDDDD/ABCCCDDDC/.ABCCCDC/..BBBCC');
      stamp(fx-5,fy-6,'..BCCDDC/.BBCCDDC/.BCCCDDDCC/BCCDEEDCDCDC/BCCDDDBCDBCDC/ABBCCCBCCBCCB')
    }
  }
  // Far forearm counterbalances the near one.
  const farX=q(x+22-step*4+rear-8*drive-7*hit+4*recoil),farY=q(y-13+pass-5*rear-2*drive-9*hit+3*recoil);
  tube(x+9,y-26,farX-2,farY-2,6,4,'A');
  tube(x+10,y-26,farX,farY-3,4,3,'B');
  stamp(farX-6,farY-6,'..kkkkkkk/.GmmGGGGGk/.GGGGGGGkk/.kGGGkkkkk/..kkkBBBBB/..BBBBBBBCC/.BBCCCBCBCB/ABBBBBBABAB/AAABBABABAB/.AAABAAABA/..AAAAAAA');
  // Barrel chest, hunched neck and a strip of reflected light under the jaw.
  stamp(x-15,y-39,[
    '..........CCCCCCCC',
    '........CDEEEEEEDDDC',
    '......CDEEDDDDDDDDDDDC',
    '....CDEEDDDDDDDDDDDDDDC',
    '...CDEDDDDDDDDDDDDDDDDCC',
    '..CDDDDDDDDDDDDDDDDDDCCCC',
    '.CCDDDDDDDDDDDDDDDDCCCCCCB',
    '.CCDDDDDDDDDDDDDDCCCCCCBBB',
    'BCCDDDDDDDDDDDDCCCCCCBBBBBB',
    'BCCCCDDDDDDDDCCCCCCBBBBBBBBB',
    'BBCCCCCDDDDDCCCCCCBBBBAAAAAA',
    'BBCCCCCCCCCCCCCCCBBBBAAAAAAA',
    '.BBCCCCCCCCCCCCCCBBBBBAAAAAA',
    '..BBCCCCCCCDDDDDCBBBBAAAAAAA',
    '...BBCCCCCDDDDDDDCCBBBAAAAAB',
    '....BBBCCCDDDDDDDCCCCCBBBBCB',
    '....ABBBCCCCCCCCCCBBBBCCCCCB',
    '....ABBBBBBBBBBBBBBAABBBBBBB',
    '....ABBCCCBCCCCCCCCCCBBBBBB',
    '....ABBBCCCDDDDDDDDDCCCCCB',
    '....ABBBCCCCDDDDDDDDDCCCB',
    '.....ABBCCCCCCDDDDDDCCCB',
    '.....AABBBBBCCCCCCCCBBB',
    '......AAABBBBBBBBBBBBB'
  ].join('/'));
  stamp(hip-12,belt-17,[
    '..kkkkkkkkkkkkkkkkkkk',
    '.kmmGGGGmmmmmmggggggmk',
    '.kGGGGGGGGGGGGgjkkjgGk',
    '.kGGGGGGGGGGGGggggggGk',
    '.kkHHkkkkkkkkkkkkkkkkk',
    '.GHIIHGGHHHHHIIIIIHGGH',
    'GHHIHGGGHIIHIIIIIHHGGHH',
    'GHHHGGGGHIIIJIIIHGHGGGH',
    'GGHG..GGHIIIIIIHH.GH..G',
    'G.....GGHIIHIHHH...G',
    '.......GHIHHHHHG',
    '.......GHHHGHGG',
    '.........HG.GG',
    '.........G'
  ].join('/'));
  // A blunt profile, eye in shadow, and an off-centre underbite.
  const hx=x+q(drive*2-2*hit),hy=y-44+q(1.3*rear+1.3*drop-2*hit+.5*sin(time*2.9-.8));
  stamp(hx-3,hy,[
    '....dd...dd',
    '.....dddddffdddd',
    '..dd..ddfffffddddk',
    '...ddffddddddddddkk',
    '.dddddddddkkkCCCCCC',
    '...ddddkkkCCDEEEEEED',
    '..ddddkkkCDDDEEDDDDDC',
    '.dddkkkkCCDDDDDDDDDDDC',
    '..ddkkkBCCCDDDDDCCCCDC',
    '..dkkkBBBCCDEEEDDDDDDC',
    '...kkkBBBCCCDDDEEEDDDC',
    '...kkABBBCCCBBCCDDEEDC',
    '....AABBBBCCCAkkkBBCDD',
    '....AABBCCCCBAkyygkkDDD',
    '....AABBCCDDDCBkkkkCDEDDC',
    '....AABCCDDDDDDCCBCDDDDDC',
    '.....ABCCCDDDCCCBBBBkBBkB',
    '.....AABBCCCCBBBBBAAAAAB',
    '......ABBBAAAAAAAAAAAAAA',
    '.......ABBCCCCCCCCCCBB',
    '........ABBBBBBBBBBBB',
    '.........AAAAAAAAAAA'
  ].join('/'));
  if(paint){
    // The troll keeps his proportions and gesture. Rough, uneven ridges
    // interrupt the broad forehead and the shoulder catches the top light.
    stamp(hx-2,hy,'.fff...f/..df..ffs/..ff.fssff/.ff..ff');
    stamp(hx+9,hy+6,'..EEFE/..DDDE/....CDC/.D..DEEE/.CC..DDD/..CCC');
    stamp(hx+12,hy+13,'W');
    stamp(hx+15,hy+15,'..EEE/..DDDDC');
    stamp(hip-8,belt-16,'.j....j/gg....gg/j.....j');
    stamp(hip+2,belt-16,'..wyy/.yj/.aggg');
    stamp(hip-1,belt-10,'JJ/.II/..I');
  }
  if(hit>.4||sin(time*2-.75)>.997)stamp(hx+11,hy+13,'kkkkkk/BBBBBC');
  const gap=q(2*rear+3*drive+hit);
  stamp(hx+4,hy+17,'..kkkkkkkkkkkkkkk/.kkkkkkkkkkkkkkkkk/.kkHHHHkkkkkkkkkkk/..kkIIHHHHHHkkkkk/....kkkkkkkkkkkk');
  stamp(hx+4,hy+16+gap,[
    '...w............w',
    '...ww..........ww',
    '...wwy........yww',
    '.CCywyCDDDDDDDyyC',
    '.BCCaCDDDDEEDDDDC',
    '..BCCDDDDDDDDDDC',
    '...BBCCCCCCCCCB',
    '....AABBBBBBBB',
    '......AAAAAA'
  ].join('/'));
  stamp(hx-6,hy+10+q(.6*step),'EEDDDCC/..DEEDDDDC/...CBBCCDDC/....ABBBCCB/.....ABBCCA/......ABBB/.......AA');
  stamp(hx+1,hy+15,'.yg/yg.g/g..j/.gj');
  // Separate keys for the elbow and wrist. The fist rises on a tight path,
  // travels over the head, then opens out to land at swing=.45.
  // Alternate the hammer blow with a low, broad backhand. Its
  // knuckles sweep up to the same contact and carry above the chin.
  const keys=alt?[
    [0,-20+step,-21+pass,-20+5*step,-10+pass-abs(step)],
    [.18,-24,-21,-30,-14],
    [.27,-27,-25,-33,-18],
    [.34,-18,-21,-14,-9],
    [.4,-1,-19,10,-11],
    [.45,10,-21+aimY*.45,25,-19+aimY],
    [.55,9,-27,23,-33+aimY*.6],
    [.68,-1,-27,11,-38],
    [.82,-12,-22,-8,-19],
    [1,-20+step,-21+pass,-20+5*step,-10+pass-abs(step)]
  ]:[
    [0,-20+step,-21+pass,-20+5*step,-10+pass-abs(step)],
    [.16,-21,-27,-23,-22],
    [.26,-21,-36,-17,-49],
    [.31,-16,-39,-9,-51],
    [.37,0,-39,13,-45],
    [.41,7,-30,23,-30],
    [.45,10,-21+aimY*.45,25,-19+aimY],
    [.51,10,-18+aimY*.45,24,-13+aimY],
    [.64,3,-17,15,-10],
    [.82,-12,-18,-3,-8],
    [1,-20+step,-21+pass,-20+5*step,-10+pass-abs(step)]
  ];
  const i=max(1,keys.findIndex(k=>k[0]>=swing)),a=keys[i-1],b=keys[i];
  const t=(swing-a[0])/(b[0]-a[0]),between=j=>q(a[j]+(b[j]-a[j])*t);
  const sx=x-13+q(12*drive-2*rear),sy=y-29+q(step-3*rear+3*drive);
  const ex=x+between(1)-q(3*hit),ey=y+between(2)-q(4*hit),fx=x+between(3)+q(7*hit-3*recoil),fy=min(-7,y+between(4)-q(hit*13));
  tube(sx,sy,ex,ey,7,5,'A');
  tube(sx,sy,ex,ey,6,4,'C');
  tube(sx-1,sy-1,ex-1,ey-1,4,3,'D');
  stamp(sx-9,sy-8,[
    '.......CCCCCC',
    '.....CDEEEEEDCC',
    '...CDEEFFEEEEDDC',
    '..CDEEEEDDDDDDDC',
    '.CDEEDDDDDDDDDDDC',
    '.DEEDDDDDDDDDDDDC',
    'CDEDDDDDDDDDDDDCCB',
    'CDDDDDDDDDDDDDCCCB',
    'CDDDDDDDDDDDCCCCBB',
    'CDDDDDDDDDCCCCBBB',
    'CCDDDDCCCCCCBBBB',
    '.CCDDCCCCBBBBBA',
    '..CCCCCBBBBBA',
    '...CCCBBB'
  ].join('/'));
  if(paint){
    stamp(sx-5,sy-6,'...FFEEE/..EF/EE..CC/E...DDC/..C..DDDC/...C...DC/....C');
    stamp(sx-4,sy+1,'CC..C./..CC');
    stamp(ex-3,ey-4,'..EE/.EDC');
  }
  tube(ex,ey,fx,fy,5,5,'A');
  tube(ex,ey-1,fx,fy-1,5,4,'C');
  tube(ex-1,ey-2,fx-1,fy-2,3,3,'D');
  // The dark cuff turns with the fist.
  const wx=q(ex*.46+fx*.54),wy=q(ey*.46+fy*.54);
  const horizontal=abs(ex-fx)>abs(ey-fy);
  if(horizontal)stamp(wx-3,wy-7,'.kkkkk/kjmmGGk/kjmGGGk/kmGGGGk/kGggGGk/kGjjGGk/kGGGGGk/kGGGGGk/kGGGGGk/kGGGGGk/.kGGGk/.kkkkk');
  else stamp(wx-7,wy-3,'..kkkkkkkkk/.kjjmmmGGGGGkk/kjmmGGGGGGGGGk/kmmGGGggGGGGGk/kGGGGGjjGGGGk/.kkkkkkkkkkk');
  if(fy<ey-4)stamp(fx-6,fy-6,[
    '...CC..CCC',
    '..CEEDCEEECDC',
    '.CDDDDDDDDDDEC',
    'CDDDCDDDCDDDDC',
    'CDDDBCCCBCCCDC',
    'CDCCBBCCBBBCCB',
    'BCCCBABCCCBBB',
    '.BCBBBABBBBCB',
    '.BBCCCBBBBBB',
    '..ABBBCCCBB',
    '...AABBBBA'
  ].join('/'));
  else if(fx>ex+6)stamp(fx-6,fy-6,[
    '...CCCCCC',
    '..CDEEEEDDDC',
    '.CDEDDDDDDDEC',
    '.CCDDDDDDDDDC',
    '.CDDDCCCCBBB',
    '.CDDDDDDDDCDC',
    '.BCCDDDDDDDDC',
    '..BCCCCCBBBB',
    '..BBBCCCCCCC',
    '...ABBBCCBB',
    '.....AAAAA'
  ].join('/'));
  else stamp(fx-6,fy-6,[
    '.....kkkkkk',
    '...kCCCCDDDC',
    '..kCDDEEEEDDC',
    '.kCDEEDDDDDDDC',
    'kCDDDDDDDDDDDDC',
    'kCDDDDDDDDCCCCB',
    'kCDDDDCCCBBBAAB',
    'kCCDCBDEDCDDCBA',
    'kBCCABCDDCDDCBA',
    '.BBBAACCBACCBBA',
    '..AA.ABB.ABBAA',
    '......AA..AA'
  ].join('/'))
  if(paint){
    if(fy<ey-4)stamp(fx-5,fy-4,'.EE..EE..EE/.FF..EE..EE/..DD...D');
    else if(fx>ex+6)stamp(fx-3,fy-4,'.EEEEE...EE/....EE/..CCC');
    else stamp(fx-4,fy-4,'..FFFEEE/.EE...EE/E...D/..DD....CC');
  }
}

// Artwork in native pixels. All poses face right and share a ground anchor.
function drawRecastFine(p,type,s) {
  const {min,max,sin,cos,round:Q,abs,sqrt}=Math
  const t=s.time||0, a=s.swing||0, w=s.walk||0, hit=s.hit||0
  const stride=s.stride||0, step=w*sin(stride), lift=w*cos(stride)
  function ease(f){f=min(1,max(0,f));return f*f*(3-2*f)}
  function arc(l,m,r){return ease((a-l)/(m-l))-ease((a-m)/(r-m))}
  const brace=arc(0,.28,.45),hitPose=arc(.29,.45,.68),follow=arc(.48,.67,1)
  const guard=s.brace||0,settle=s.recoil||0,reverse=s.alt?-1:1
  const stamp=(x,y,art)=>p.stamp(Q(x),Q(y),art)
  const line=(x,y,u,v,col,n=1)=>p.line(Q(x),Q(y),Q(u),Q(v),col,n)
  const box=(x,y,b,h,col)=>p.box(Q(x),Q(y),Q(b),Q(h),col)
  // A pair of feet held in opposite phases. Each toe swings past its planted heel.
  function feet(x,y,gap,reach){
    for(const j of [-1,1]){
      const rise=max(0,lift*j)*(1-.62*guard)
      const base=gap*(1-.65*w)+(reach+2.5)*step+brace
      const u=Q(j*(base*(1-.82*guard)+(gap+3)*guard)+max(0,j)*2*hitPose)
      const v=Q(-3-3*rise),knee=Q((x+u)*.5+3*rise+guard*1.8)
      line(x+j*2-1,y-7,knee,v-2,'d',3)
      line(knee,v-2,u-1,v,'d',3)
      stamp(u-1,v,'ddd/ddkk/kkkkk')
    }
  }
  if(type==='boar'){
    // Flatten the ears and cock the hind legs on the approach. Once
    // the shoulders stop, the head recoils upward independently.
    const charge=s.drive||0,compress=hitPose*charge
    const air=max(0,step)*(1-.64*charge),x=Q(-4*hit-2*brace+4*hitPose-2*compress),y=Q(-3*air+brace-hit+charge)
    // Double suspension gallop. The haunches drive the second half of the stride.
    for(const far of [1,0])for(const j of [-1,1]){
      const a=stride+far*.78+(j<0?3.54:0),reach=w*sin(a),fold=max(0,w*cos(a))
      const knee=x+j*8-2-far*3+Q(3*reach+3*fold*j),bend=y-7-Q(2*fold)
      const toe=x+j*9-2-far*3+Q(7*reach-2*fold+3*hitPose+2*j*charge)
      const h=Q(-3-3*fold-2*air-(j<0?4*compress:0))
      line(x+j*7-1-far*3,y-10,knee,bend,far?'k':'m',4)
      line(knee,bend,toe,h,far?'k':'d',3)
      stamp(toe,h,'ddd/kkk/kkkk')
    }
    stamp(x-19,y-17-step*2,'.dd./dd.d/dd/.ddd/...ddd')
    stamp(x-15,y-19,
      '......mmmmmmmmmm/....mmmmmmmmmmmmmm/..mmuuummmmmmmmmmmmm/.mmuummmmmmmmmmmmmmmm/'+
      '.mmmmmmmmmmmmmmmmmmmmm/mmmmmmmmmmmmmmmmmmmmmm/mmmmmmmmmmmmmmmmmmmmmm/'+
      'mmmmmmmmmmmmmmmmmmmmmm/dmmmmmmmmmmmmmmmmmmmm/.ddmmmmmmmmmmmmmmmmm/.dddmmmmmmmmmmmmmmm/..ddddmmmmmmmmmmmm/...ddd..ddddddddd')
    stamp(x-13-charge*2,y-24+lift+2*charge-3*compress,
      '......dd....d..dd/.dd....ddd..dddddd/..dddddddddddddddddd/...dddddddddddddddddd/'+
      'dddddddddddddddddddddd/.ddddddddddddddddddddd/...dddddkkkdddddddddddd/....ddd...kkkdddddddddd/.........dddddkkkdddddd')
    const u=x+Q(2*hitPose+follow+2*charge-4*compress),v=min(4,y+Q(2*w+3*brace+hitPose-5*follow-2*hit+lift+1.8*charge-3*compress))
    stamp(u-1,v-20,
      '.....ddddddd/...ddddddddddd/..ddddddddddddd/.ddddddddddddddd/ddddddduuummmmmm/'+
      'dddddmmmmkkkmmmmm/dddmmmmmmmkkkmmmm/ddmmmmmmmmwwgkmmmm/ddmmmmmmmmmmmmmmmmm/'+
      '.dmmmmmmmmmmmmmmmmmm/.dmmmmmmmmmmmmmmmmmmm/..dmmmmmmmmmmmmmmmmm/..ddmmmmmmmmmmmmmmm/...ddddmmmmmmmmmm/.....dddddddddd')
    if(charge>.5){
      stamp(u-8,v-19+lift,'.kkk/kkdddddd/.kkhhhmddd/...kmmmmmdd/.....kdddd')
      line(u+9,v-14,u+13,v-13,'k',2)
      stamp(u+10,v-12,'wwg')
    }else stamp(u-4,v-22+lift,'kk/kkdd/.kddddd/.kdhhmdd/..kdmmmdd/...kdmmdd/....kddd/.....kk')
    stamp(u+15,v-12,'.hhhhh/hhhhhh/hhmmhh/hhmmhh/hhhhhh/.mmmm')
    if(charge>.5)stamp(u+5,v-12,'.................w/................ww/..............www/............wwww/.........wwwwww/.....wwwwwwww/.wwwwwwwwww/wwwwwwwww/.sssss')
    else stamp(u+4,v-15,'...........w/...........w/..........ww/..........ww/.........www/........www/.......wwww/.....wwwww/.wwwwwwww/wwwwwww/.wwww')
    return
  }
  if(type==='shielder'){
    const x=Q(step+3*hitPose-3*hit-2*brace-guard),y=Q(-1.8*abs(step)+2*brace+hit+follow+3*guard)
    feet(x,y,4,3)
    for(let i=0;i<11;i++){
      const off=Q(sin(6*t-i*.47)*.7-i*(w+hitPose+guard*.62)*.44)
      box(x-4-i,min(-6,y-14+off+i*.7),2,6-i*.25,'n')
      box(x-4-i,min(-6,y-14+off+i*.7),2,3,'r')
    }
    stamp(x-6,y-16,'...ssssss/..swwwwwss/.sswwsssssf/sssssssffff/sssssffffff/.sffffsfff/.ddddddddd/.ddgggdddd/.fsfffsfff/ssfffsffff/fffddffddd')
    const plum=Q(sin(6*t)*.8-lift-.9*guard)
    stamp(x-12-2*w,y-26+plum,'....rrrrrrr/..rrrrrrrrrr/.rrrrrrrrrrrr/.rrrnnnnnrrr/rrrn.....rrr/rrn/rn')
    box(x-3-2*w,y-22,4,4,'r')
    stamp(x-7-hit,y-21,
      '...sssssss/..sswwwwwss/.sswwwssssss/sswwwssssssss/sswssssssssss/sssssssssssss/'+
      'fssffkkkkkkkk/ffssfkkkkkkk/ffssfffss..s/.fffssfss/.ddffsfss')
    const u=x+Q(2+4*hitPose-brace-2*hit+2*guard),v=min(-15,Q(-15-2*hit-lift-brace-3*guard))
    line(x-3,y-11,u+5,v+4,'f',4)
    if(guard>=2/3){
      // Turn the broad face into the blow and catch it over the elbow.
      stamp(u-2,v,
        '....wwwwwwgggg/..wwwwggggggggg/.wgiiiiiiiiibbbg/wgiiibbbggbbbbbg/gibbbbbggggbbbbg/gibbbbggwwggbbbg/'+
        'gbbbbggwwwwggbbg/gbbbgggwwwwgggbg/gbbbbgggwwgggbbg/.gbbbbggggggbbg/.gbbbbbggggbbbg/..gbbbbbggbbbg/...gbbbbggbbg/....gbbbbbbg/.....gggggg/.......gg')
      return {shield:{x:u+6,y:v+7}}
    }
    stamp(u,v,
      '...gwwwwwggg/.gwwwwwgggggg/gwiiiiiibbbbbg/giibbbggbbbbbg/gibbbggggbbbbg/gbbbggwwggbbbg/'+
      'gbbgggwwgggbbg/gbbbggwwggbbbg/.gbbbggggbbbg/.gbbbbggbbbbg/..gbbbggbbbg/...gbbggbbg/....gbbbbg/.....gggg/......gg')
    return {shield:{x:u+7,y:v+7}}
  }
  if(type==='wizard'){
    const x=Q(step+2*hitPose-2*brace-3*hit),y=Q(-abs(step)-2*brace+follow+hit)
    // The staff traces a tilted figure eight. The loose hand folds
    // up to contain the charge, then opens towards the target.
    const hand=Q(10+3*hitPose-2*brace-2*hit+lift),tip=Q(12+8*hitPose-8*brace-5*hit+4*settle+2*lift)
    const gem=Q(-16-10*brace+reverse*4*hitPose+3*follow+3*hit-3*settle),grip=Q(-9-5*brace-hitPose+hit)
    feet(x,y,3,2)
    for(let i=0;i<9;i++){
      const b=x-3-i-w*3,h=min(-7,y-11+i*.77-1.1*sin(5*t-i*.63)-i*w*.66)
      box(b,h,4,7-.35*i,'z')
      box(b,h,3,3,'p')
    }
    stamp(x-7,y-12,'....pppppp/...pppppppp/...pppppzzpp/..pppzzzzppp/..pppzzzzzppp/.pppzzpzzzppp/.pppzzppzzzppp/pppzzpppzzzppp/ggppppppppppgg/.zzggggggggzz')
    line(x+1,y-10,hand-1,grip,'p',4)
    line(hand-2-5*hitPose+4*brace,-2-5*brace-4*hitPose,tip,gem,'g',2)
    stamp(hand-1,grip,'zzzz/pppp/pppp')
    stamp(tip-3,gem-4,'...cc/..cwwc/.cwwwcc/.cwwccc/..cccc/.g.cc.g/.ggccgg/..gggg')
    stamp(x-5,y-15,'.kkkkkkkkk/kkkkkkkkkk/kkkkcckkcc/zkkkcckkcc/zzkkkkkkkk/.zsswwwww/..swwwww/...swww/....sw/....s')
    stamp(x-9,y-22,
      '....ppppp/...ppppppp/..ppppppppp/.zp..ppppppp/....ppppppppp/....ggggggggg/...pgggggggggp/.ppppppppppppppp/pppppppppppppppppp/.zzzzzzzzzzzzzzzz')
    if(brace+hitPose+follow+hit+settle>.1){
      const u=x-6+Q(10*brace-6*hitPose+6*hit),v=y-10-Q(3*brace+5*hitPose-4*follow)
      line(x-4,y-9,u,v,'z',4);stamp(u-1,v-2,'cc/ccc/ppp/zz')
    }
    if(brace>.15)for(let i=0;i<3;i++){
      const rad=4+6*(1-brace),angle=i*2.095+6*brace*reverse
      box(tip+rad*cos(angle),gem-2+rad*sin(angle),2,2,i?'c':'w')
    }
    return {x:tip,y:gem-2}
  }
  if(type==='snowman'){
    const x=Q(step-3*brace+3*hitPose-2*hit), y=Q(-2*abs(step)-.6*sin(t*4)+hit+follow)
    stamp(-8,-14,
      '.....wwwwww/...wwwwwwwwww/..wwwwwwwwwwww/.wwwwwwwwwwwwww/.wwwwwwwwwwwwww/wwwwwwwwwkkwwwww/'+
      'wwwwwwwwwkkwwwww/wwwwwwwwwwwwwwws/swwwwwwwwwwwwwws/.swwwwwwwwkkwws/.sswwwwwwwkkwss/..sswwwwwwwwss/...ssssssssss/.....ssssss')
    const scoop=arc(.59,.8,1)
    const elbow=x-10-5*hitPose+4*hit,wrist=y-5+step*2-8*brace-6*hit+2*scoop
    line(x-4,y-12,elbow,wrist,'m',2)
    line(elbow,wrist,elbow-3,wrist-1,'m')
    line(elbow,wrist,elbow,wrist-2,'m')
    // Send the throwing hand in an arc clear of the top hat.
    const prep=arc(0,.13,.28),whip=arc(.28,.37,.45)
    const sidearm=s.alt?1:0
    const hand=Q(12-28*brace+5*hitPose-3*scoop+5*sidearm*whip-4*hit)
    const up=Q(-12-9*brace-5*hitPose+3*follow-(14-4*sidearm)*(prep+whip)+7*scoop+6*sidearm*hitPose-3*hit)
    line(x+2,y-11,hand,up,'m',2)
    line(hand,up,hand+2,up-2,'m')
    if(a<.45||a>.82)stamp(hand-2,up-5,'.www/wwwww/wwwww/swwws/.sss')
    else if(scoop>.45)stamp(hand-1,up-2,'ww/wss')
    stamp(x-6,y-20,
      '...wwwwww/.wwwwwwwwww/.wwwwwwwwww/wwwwwkkwwkkw/wwwwwkkwwkkw/wwwwwwwwwwww/swwwwwwwwwww/.swwwwwwwww/..sswwwwws')
    stamp(x+2,y-15,'ooo/oooooo/..ooooo')
    const hx=x-Q(2*hitPose-step+hit)
    stamp(hx-8,y-26-Q(4*hit+2*settle),'..dddddddddd/..ddkkkkkkdd/..dkkkkkkkdd/..dkkkkkkkdd/..rrrrrrrrrr/..rrrrrrrrrr/kkkkkkkkkkkkkkk/kkkkkkkkkkkkkkk')
    for(let i=0;i<12;i++){
      const level=y-13+i*(.17-.62*(w+hitPose+follow))+sin(t*6-i*.62)*1.1
      box(x-5-i,level,2,4,'n')
      box(x-5-i,level,2,i===9?4:2,i===9?'w':'r')
    }
    stamp(x-7,y-13,'.rrrrrrrrrrr/rrrrrrrrrrrrrr/rrrrrrrrrrrrrr/..nnnnnnnnnn')
    return {x:hand,y:up-3}
  }
  if(type==='slime'||type==='slime_s'||type==='slime_m'){
    // The leading edge compresses before liftoff. The crest drags behind the eyes.
    const bob=sin(4*t)*.7,air=max(0,step),z=Q(-5*air)
    const h=Q(23+step*4+bob-6*brace-4*hitPose-6*hit+follow*2)
    const r=Q(15-2*step+2*brace+hit+2*hitPose)
    const lean=Q(4*step-6*brace+8*hitPose+2*follow-5*hit)
    const tip=Q(lean-2-w*4+sin(4*t-.5)*1.4)
    for(let j=0;j<h;j++){
      const f=(j+.5)/h
      // The foot spreads first, then the wave travels up the jelly.
      // Preserve the crest and eye bearings used by the evolved forms.
      const ripple=sin(f*Math.PI)*sin(6*f-4*hit+2*settle+2*hitPose)
      const off=Q(lean*(1-f*f)+(tip-lean)*(1-f)**4+ripple*(hit*4+settle*3+reverse*(2*follow+3*hitPose)))
      const wide=Q(r*sqrt(1-(1-f*1.60)**2)*(.72+.38*f+.12*f**3)-max(0,3+j-h)**2*.76)
      const u=off-wide,v=z-h+j
      const band=j>h-3?'e':j>h-5?'t':'l'
      box(u,v,2*wide,1,band)
      if(j>4&&j<h-5)box(u+2*wide-3,v,3,1,'t')
      if(j>h-7&&j<=h-3)box(u,v,4,1,'t')
    }
    stamp(tip-2,z-h-3,'..ll/.lll/.llll/llllll')
    stamp(tip-5,z-h+2,'...ww/.www/wwww/ww')
    const u=Q(lean*.72+2),v=z-Q(max(11,h*.655))
    const blink=sin(t*2.7)>.991
    if(hit>.43)stamp(u-6,v,'kk.......kk/.kk.....kk/..k.....k/.kk.....kk/kk.......kk')
    else if(blink)stamp(u-6,v+2,'kkkk....kkkk')
    else stamp(u-6,v,'.kk......kk/wkkk....wkkk/kkkk....kkkk/kkkk....kkkk/kkkk....kkkk/.kk......kk')
    if(hitPose>.25)stamp(u-3,v+7,'kkkkkk/.kkkk/..kk')
    else if(brace>.3)stamp(u-2,v+6,'.kk/k..k')
    else stamp(u-2,v+7,'k..k/.kk')
    if(hit+settle>.24)for(const j of [-1,1]){
      const trail=Q((14+5*settle)*j+lean*.8),high=Q(z-h*(.65+.35*hit)-6*settle+j*3)
      stamp(trail,high,'.ll/wll/.t')
    }
    return
  }
}

// New masters use their own grids. The exported haunt and recast painters
// also dress evolved units, whose accessories sit on the original grids.
function fineTools({stamp:S,line:L,box:B},s){
  const {round:Q,sin,cos,abs,sqrt,max,min}=Math;
  const t=s.time||0,w=s.walk||0,step=w*sin(s.stride||0),lift=w*cos(s.stride||0);
  const a=s.swing||0,hit=s.hit||0,rec=s.recoil||0,guard=s.brace||0,alt=s.alt?-1:1;
  const snap=(s.backhit?-1:1)*(hit-.55*rec);
  const ease=f=>(f=min(1,max(0,f)),f*f*(3-2*f));
  const beat=(lo,hi,end)=>ease((a-lo)/(hi-lo))-ease((a-hi)/(end-hi));
  const wind=beat(0,.265,.44),drive=beat(.27,.45,.71),follow=beat(.46,.66,1);
  const blink=hit>.55||t>0&&t%3.7<.11;
  function oval(x,y,rx,ry,key){
    x=Q(x);y=Q(y);rx=Q(rx);ry=Q(ry);
    for(let j=-ry;j<=ry;j++){
      const d=Q(rx*sqrt(1-(j/(ry+.24))**2));
      B(x-d,y+j,2*d+1,1,key);
    }
  }
  function taper(x,y,u,v,r,key,end=0){
    const n=max(1,Q(max(abs(x-u),abs(y-v))));
    for(let j=0;j<=n;j++){
      const f=j/n,d=Q(r+(end-r)*f);
      B(x+(u-x)*f-d,y+(v-y)*f-d,d*2+1,d*2+1,key);
    }
  }
  return {S,B,L,O:oval,T:taper,Q,sin,cos,abs,min,max,t,w,a,step,lift,hit,rec,guard,alt,snap,
    ease,beat,wind,drive,follow,blink};
}

// The shield bearer takes short steps, catches the rim on his forearm
// and steps through the bash. Columns are chest, rim, leading boot,
// back heel and elbow. Each pair is a local pixel offset.
const shieldStroke=[
  [ 0,0,  0, 0, 0,0, 0, 0,0],
  [-1,1, -1, 0, 0,0, 0,-1,1],
  [-3,2, -4,-1, 1,1, 0,-3,1],
  [-3,3, -5,-2, 2,2, 0,-4,1],
  [-1,2, -3,-3, 4,1, 0,-2,0],
  [ 2,1,  2,-4, 6,0, 0, 1,-1],
  [ 5,0, 10,-5, 6,0, 2, 6,-3],
  [ 6,1,  9,-4, 6,0, 2, 5,-2],
  [ 4,2,  5,-2, 6,0, 1, 2,-1],
  [ 2,2,  2,-1, 5,1, 0, 1,0],
  [ 1,1,  1, 0, 3,2, 0, 0,0],
  [ 0,0,  0, 0, 1,1, 0, 0,0]
];
// Heel strike, load, pass, straighten. Rear leg runs half a cycle later.
const shieldWalk=[
  [8,0,6,0],[4,0,5,1],[0,0,3,0],[-4,0,1,-1],
  [-8,0,-3,0],[-7,3,-1,1],[-1,5,5,0],[5,3,7,-1]
];
function drawVanguard(p,id,s){
  const {S,L,B,O,T,Q,sin,cos,min,max,abs,t,w,a,lift,step,hit,rec,guard,alt,snap,ease,beat,wind,drive,follow,blink}=fineTools(p,s);
  const shield=id==='shielder',knight=id==='knight',berserker=id==='viking',shadow=id==='ninja';
  const heavy=shield||knight,hood=id==='archer',stance=shadow?8:berserker?7:6;
  const pull=hood?ease(a/.36)*(1-ease((a-.45)/.34)):0;
  const release=beat(.43,.5,.71),load=beat(.49,.72,.97);
  const brace=painted?(heavy?1:shadow?2:0)+drive-follow+guard:0;
  const bash=shield&&painted&&FO.flags.frames&&(w||a||guard||hit||rec)?shieldStroke[art.strokeFrame(s)]:null;
  const phase=(s.gait||0)>>2,pace=bash?w*(1-.88*guard)*(1-.94*drive):0;
  const x=bash?Q(1+bash[0]-3*snap-guard+pace*step):
    Q((hood?-3*pull-release:shadow?3+2*w+5*drive-3*wind:4*drive-2*wind)-4*snap-2*guard+lift+brace);
  const y=bash?-4+Q(bash[1]+2*guard+rec-hit+pace*shieldWalk[phase][3]):
    Q(-abs(step)*(shadow?2:2.5)+2*wind+follow+4*guard-hit+brace*.6)-(shadow?4:5);
  function feet(){
    if(painted){
      // Shift the hips toward the plant. The loaded leg holds its ground
      // through contact. The other heel turns up as the torso follows.
      const push=beat(.16,.42,.78),catchUp=beat(.52,.76,.96);
      const reach=shadow?8:berserker?6:4;
      const hips=Q(x*.54+step+push-guard);
      for(const side of [1,-1]){
        const far=side===1,up=max(0,-side*step)*(1-.7*guard);
        const spread=stance+(shadow?1:0)+2*guard+wind;
        const swing=side*(spread*(1-w)+lift*(shadow?11:8));
        const advance=far?(hood?2*pull:reach*push+follow):2*catchUp-rec*3;
        const leg=bash&&shieldWalk[(phase+(far?0:4))%8];
        const toe=bash?Q((side*(7+2*guard)+(far?bash[4]:-2*rec))*(1-pace)+pace*leg[0]):Q(swing+advance-up*2+side);
        const heel=far?max(0,wind-.4)*2:drive*(shadow?3:2);
        const sole=-Q(bash?leg[1]*pace+(far?bash[5]:bash[6]):up*(shadow?6:4)+heel)-(far?1:0);
        const knee=bash?Q((1-pace)*((toe+hips)*.5+(far?4:1)+2*guard+push)+leg[2]*pace):Q((toe+hips)*.5+(far?4:1)+3*up+guard*2+push);
        const bend=bash?Q((sole+y)*.48-6-leg[1]*pace*.35+guard):Q((sole+y)*.48-6-1.6*up+guard+wind);
        const dark=heavy?'d':berserker?'M':hood?'A':'k';
        const cloth=heavy?'f':berserker?'N':hood?'e':'d';
        T(hips+3*side,y-9,knee,bend,3,dark,2);
        T(knee,bend,toe,sole-3,2,dark,1);
        T(hips+3*side-1,y-10,knee-1,bend,2,cloth,1);
        L(knee-1,bend,toe-1,sole-3,far?dark:cloth,2);
        if(heavy){
          S(knee-3,bend-2,far?'.s8ff/8s8ffd/8fffdd/.fddd':'.swws/wwsssf/ss88ff/.ffdd');
          S(toe-3,sole-5,far?'.ffff/.f88f/.fffff/.8ffddff/.ddddddd':'.s88f/.s8ff/.ffddf/swss88ff/fffddddd');
        }else if(berserker){
          S(knee-2,bend-2,far?'.NN4/NNNN/NMMM':'.4aa/j444N/N4NNM/.NMM');
          S(toe-3,sole-5,'.NNNN/.MjjN/MNNNM/N44NNNN/MMMMMMMM');
        }else if(hood){
          S(knee-2,bend-2,far?'.eee/eeeee/eAAAA':'.DUt/UUtte/tteeA/.eAA');
          S(toe-2,sole-4,far?'eeee/AeeeA/AAAAAA/kkAAAAk':'Utte/teeAA/eeAAAAA/AAAAAkk');
        }else{
          S(knee-3,bend-2,'.ffff/ffdddk/ddddk/.kkk');
          S(toe-2,sole-4,'ffdd/ddddk/dkkdddk/kkkkkkk');
        }
      }
      return;
    }
    for(const side of [1,-1]){
      const up=max(0,-side*step)*(1-.65*guard);
      const push=side>0?(hood?pull:drive*(shadow?8:4)+follow):-(s.backhit?-1:1)*rec*4;
      const toe=Q(side*(stance*(1-.77*w)+(shadow?10:8)*lift+wind+3*guard)+push-up);
      const sole=-Q(up*(shadow?6:4));
      const knee=Q((toe+x)*.5+4*up+side*3+(side>0?2:0)),bend=Q((sole+y)*.6-6);
      const low=berserker?'M':hood?'A':'k',high=heavy?'f':berserker?'N':hood?'e':'d';
      T(x+side*3,y-10,knee,bend,3,low,2);
      T(knee,bend,toe-1,sole-3,2,low,2);
      L(knee-1,bend,toe-2,sole-4,high,2);
      T(x+side*3,y-9,knee,bend,2,high,1);
      S(knee-2,bend-2,heavy?'.ssss/swwsf/fssff/.fdd':berserker?'N4NNN/NNNNM/Mjjjj/MMM':hood?'tteee/teeee/eAAee/AAA':'ffffd/fdddk/dddkk/ddk');
      S(toe-3,sole-4,heavy?'dffffd/fsfffdd/sssfsfff/dddffddd':berserker?'MNNNN/N444NN/NNMNNNN/MMMMMMM':hood?'AteeA/eeeeAA/eeAAAAA/kkkkkkk':'kffdd/dddddk/ddkkddk/kkkkkkk');
    }
  }
  // A tucked elbow and the near edge of the wrist move with the grip.
  function arm(u,v,h,k,dark,cloth,edge,size=2){
    if(painted){
      T(u,v,h,k,size,dark,2);
      T(u-1,v-1,h-1,k-1,size-1,cloth,1);
      O(u-1,v-1,size,size-1,cloth);
      L(u-2,v-size,(u+h)*.5-1,(v+k)*.5-size,edge);
      O(h-1,k,1,1,cloth);
      return;
    }
    T(u,v,h,k,size,dark,size);
    T(u,v-1,h,k-1,size-1,cloth,size-1);
    L(u-1,v-2,(u+h)/2-1,(v+k)/2-2,edge);
  }
  if(id==='medic'){
    const reach=beat(.02,.45,.95),gather=beat(0,.25,.425);
    const u=Q(reach-4*snap),v=Q(-abs(step)-1+cos(t*3)-3*reach+3*gather+rec);
    const fall=Q(v-25-6*reach-2*hit);
    S(u-10,v-18,
      '........ssssss/......sswwwwwwss/.....sswwWWWWwwss/.....swwwwwwwwwss/....sswwwtccctwwss/....swwwwteetwwwss/'+
      '....swwwwttttwwwws/...sswwwwwttwwwwwss/...swwwwwwttwwwwwss/...swwwsssttsswwwwss/..sswwwsswttwsswwwss/..swwwwswwttwwsswwws/'+
      '..swwwsswwttwwwswwwss/.sswwsswwwttwwwsswwws/.swwwsswwwttwwwwswwws/swwwwswwwwttwwwwsswwws/swwwsswwwwttwwwwwswwws/.ssssswwwwttwwwwsssss');
    S(u-8,v-27,
      '.....ssssssss/...sswwwwwwwwss/..swwWWWWWWwwwss/.swwWWwwwwwwwwss/.swwwwss8888sswws/swwws8KKKKKKK8sws/swws8KqqqqqqqqKss/'+
      'swwsKxqqLLqqqqKss/sww8KxqKKqqqKKK8s/sww8KxqqKqqqqKK8s/sww8KxxqqqqqqqK8s/swws8KxVqqqqqVKss/swwws8KxxqqqxKssw/.swwws8KKxxxKssw/.sswwwss88sswwws/..sswwwwwwwwwws');
    S(u-7,v-23,'..WWWW/.Www/WWw/Ww.s/Ww.s/Ww.s/ww.s/ws.s/s..s');
    S(u-1,v-19,'W....W/.K....K');
    if(blink)B(u-1,v-18,7,1,'q');
    let point;
    for(const j of [-1,1]){
      const lead=painted?(j===1?2:-1):0;
      const h=u+Q((11+6*reach-10*gather-5*hit+3*j*alt*follow)*j+lead*(1+reach));
      const k=v+Q(-10-12*reach+j*lift+gather+4*j*alt*follow-3*hit-lead*(1+reach));
      if(painted){
        const ex=Q((u+h)*.5+j*(3+2*reach)),ey=Q((v-11+k)*.5+4-2*gather);
        T(u+5*j,v-12,ex,ey,2,'8',3);
        T(u+5*j,v-13,ex,ey-1,2,'w',2);
        T(ex,ey,h,k+1,3,'s',2);
        T(ex,ey-1,h,k,2,'w',1);
        L(ex-1,ey-3,h-1,k-2,'W');
        S(ex-2,ey,'.wsw/wwws/.ss8');
      }else{
        T(u+5*j,v-12,h,k+2,3,'8',3);
        T(u+5*j,v-13,h,k+1,2,'w',3);
        L(u+4*j,v-15,h,k-1,'W');
      }
      if(reach>.3){
        T(u+5*j,v-9,h-j*3,k+6,2,'s',1);
        L(u+5*j,v-10,h-j*3,k+5,'w',2);
      }
      S(h-3,k-2,'.teeeet/ctttttc/ctttttc/.teeeet');
      S(h-2,k-5,reach>.25?'q.q.q/qqqqq/xqqqq/.xxq':'.qqq/qqqqq/.xxxq/.xxx');
      if(j>0)point={x:h,y:k-4};
    }
    S(u-4,v-12,'...ttt/...tct/.tttcttt/ttccccctt/ttttctttt/...tct/...ttt/...eee');
    S(u-9,fall-10,'....ggggggggggg/..gyyyyyyyyyyyyyg/.gywww........yyyg/gyw.............yg/.gyyyyyyyyyyyyyyg/...gggggggggggg');
    return point;
  }
  feet();
  if(heavy){
    if(shield){
      for(let i=0;i<16;i++){
        const h=x-6-i,b=Q(y-19+sin(t*6-i*.38)+i*(.58-.64*w-.6*drive-.43*guard));
        B(h,b,2,8-i*.28,'H');B(h,b,2,5-i*.17,'I');B(h,b,2,2,'r');
      }
    }else{
      const low=s.alt?1-guard:0;
      const h=x+Q(16+4*drive-6*guard-3*hit+low*(4*drive-5*wind));
      const k=y-12-Q((12-16*low)*wind+lift+7*guard+4*hit)+Q(follow*(1-8*low));
      const angle=.36+.1*lift+(-1.17+2.46*low)*wind+(1.21-.37*low)*drive+(.84-1.28*low)*follow-.72*guard-.44*hit;
      const dx=sin(angle),dy=-cos(angle);
      const elbow=x+9+Q(3*drive-4*guard),bend=y-8-Q(8*wind+3*drive-2*follow);
      arm(x+5,y-14,elbow,bend,'d','f','s',3);
      arm(elbow,bend,h,k,'d','f','s',2);
      function edge(u,v,l,m,key,r=1){L(h+dx*u+dy*v,k+dy*u-dx*v,h+dx*l+dy*m,k+dy*l-dx*m,key,r)}
      edge(-4,0,4,0,'M',2);edge(3,0,15,0,'f',3);
      edge(4,0,17,0,'s',2);edge(4,1,18,0,'W');
      edge(3,-4,3,4,'j',2);edge(3,-4,3,4,'g');
      edge(3,1,3,2,'w');edge(-4,0,-4,0,'g',2);
      S(h-2,k-2,'.ssss/wwssff/sfsfsf/ffdfdd/.dddd');
    }
    S(x-9,y-18,
      '....dffrrrrnffdd/..ffsswwwwwwsssff/.fsswwwssssssssfff/fsswwsssffsssfffdd/ssssssffddfffdddd/.fffddfffffssssff/..ddffffffssssffd/'+
      '..dfffffffssffffd/..ddMMMMgggMMMMdd/..fffsssgaasssfff/.sssffffddddffsss/.ffdddddddddddfff');
    const tip=x-18-Q(2*w+3*drive),tipY=y-28+Q(2*sin(t*5)-4*w-3*drive+4*hit-3*rec+(painted?4*follow-3*wind-2*step:0));
    T(x-2,y-32,x-9,y-32,2,'H',3);
    T(x-9,y-32,tip,tipY,3,'H',1);
    T(x-1,y-33,x-10,y-33,2,'r',2);
    T(x-10,y-33,tip,tipY-1,2,'r',1);
    L(x-10,y-35,x-5,y-35,'J');L(x-10,y-35,tip,tipY-2,'J');
    S(tip-3,tipY-2,'..Jrr/.rrrI/rrrH/.HI');
    S(x-4,y-32,'.ggg/gyyyg/jgggj/MMMMM');
    const u=x+2-Q(2*hit)+(painted?Q(1+drive-2*wind+guard):0),v=y-30;
    if(painted){
      S(u-10,v,'.......wwwww/.....wwWWwwsss/....swWWwwssssff/...swwwwssss888ff/..swwwssss888fffff/.swwwssss888fffffd/.sssss8888ffffdddd/ss88ffsswwwwwwssssf/888fdddfffffffffdddf/fffdkkkkkkkkkkkkkkk/fffdkkyykkkkkkkyykk/fffdffssssswwwwsssf/.ffdd8s8sfsswss8fff/.dfdd8sdfsdfsdf8fff/..fdd8sdfsdfsdf8ffd/..ddd8ss8s8sss8ffd/....dff8888ffffdd/......ddffffffdd/.........dddd');
      S(x-11,y-15,'....swwwws/..swwwwssssf/.swwss8888fff/sss888ffffddf/8fffffdddddd/.ddddddfffff/..ff8888ff');
      S(u,v+9,'kkkkkkkkk/.wwkkkkyy');
    }else S(u-9,v,
      '......ssssssss/....sswwwwwwsss/...swwWWwwwwssssf/..swwWWwwwsssssssf/.swwwssssssssssfff/.swwsssffssssssffff/'+
      'ssssfffffssssssssss/fffffddfffffddddddd/fffdfkkkkkkkkkkkkkk/fffdffkkkkkkkkkkkkk/dffdfsssssswwwssssf/dffdfsssffsssssfffs/'+
      '.dfdfssfdfsfwfsfsfs/.dfdfssfdfsfwfsfsfs/..fdfssfdfsfwfsfsfs/..ddffssssssssssss/....ddffffffffff/.......ddddddd');
    S(u-7,v+8,'.ss/.gf/.jf/.df/.df');
    if(!shield){
      const h=x-16+Q(3*drive-2*lift+19*guard),k=y-17+Q(lift-8*guard);
      if(guard>.2)arm(x-6,y-12,h+4,k+7,'d','f','s');
      S(h,k,
        '....wwwwwwss/..wwssssssssff/.wssrrrrrrnnssf/wssrrJJrrrrnnssf/wsrrJJrrrrrnnnsf/ssrryyyyyyyynnsf/srrrggyyggggnnsf/srrrrryyrrrnnnsf/'+
        'srrrrryyrrrnnnsf/.srrrrggrrrnnsf/.srrrrggrrrnnsf/..srrrrrrrnnss/..fsrrrrrnnssf/...fsrrrnnssf/....fsnnnssf/.....fssssf/......fff');
      return {shield:{x:h+7,y:k+7}};
    }
    // Plant the lower point and turn the face outwards to receive a blow.
    const h=bash?Q(8+bash[2]+guard-5*snap+lift):x+Q(5+4*drive-2*wind-2*hit-guard+(painted?2+guard:0));
    const k=bash?min(-23,Q(-24+bash[3]-4*guard-hit+rec-pace*step)):min(-23,Q(-24-3*hit-lift-2*wind-6*guard+(painted?2*guard:0)));
    if(painted){
      const elbow=x-3+(bash?bash[7]:Q(3*drive)),low=y-7-Q(3*guard+2*wind)+(bash?bash[8]:0);
      arm(x-5,y-12,elbow,low,'d','f','s',3);
      arm(elbow,low,h+6,k+10,'d','f','s',2);
      S(elbow-3,low-3,'..www/.wsss8/ss88ff/8fffd/.ddd');
    }else arm(x-5,y-13,h+7,k+8,'d','f','s',3);
    const wide=!bash&&guard>2/3?2:0;
    for(let j=0;j<22;j++){
      const half=Q(9+wide-(j<2?2-j:j<10?0:(j-10)**1.55*.19));
      const l=h+9-half,r=h+9+half;
      B(l,k+j,2*half+1,1,j<2?'y':'j');
      B(l,k+j,2,1,j<6?'w':'g');
      if(j<2||half<3)continue;
      B(l+2,k+j,2*half-3,1,j>14?'A':'b');
      B(l+2,k+j,2,1,j>10?'b':'i');
      B(r-3,k+j,2,1,'A');
      if(j===3||j===10)B(l,k+j,1,1,'w');
    }
    S(h+3,k+3,
      '......y/.....gyg/....ggggg/...gggyggg/..gggywyggg/.ggyywwwyygg/gyyywwwwwyyyg/.gggywwwyggg/..gggywyggg/...gggyggg/....ggggg/.....ggg/......g/......j');
    return {shield:{x:h+9,y:k+10}};
  }
  if(berserker){
    const sweep=s.alt?1:0;
    const u=x+Q(18+(3+4*sweep)*drive-(4+7*sweep)*wind-3*hit);
    const v=y-14-Q((17-12*sweep)*wind-lift-4*follow+4*hit);
    const angle=.32-(1.45-1.1*sweep)*wind+1.41*drive+(.85-1.12*sweep)*follow-.14*lift-.56*hit+.29*rec;
    const h=u+Q(14*sin(angle)),k=v-Q(14*cos(angle));
    const fore=x+12+Q(3*drive-4*wind),bend=y-9-Q(10*wind+5*drive);
    arm(x+6,y-15,fore,bend,'M','O','h',3);
    arm(fore,bend,u,v,'M','O','h',2);
    L(u-1,v+2,h,k,'M',3);L(u-1,v+2,h,k,'j');
    if(angle>1.13)S(h-6,k-4,
      '....fff/....fsf/....fsf/....fsf/...fsssf/..fswsssf/.fswwssssff/.fsssssffff/ssssffffffss/wsssssssssw/.wwwwwwwww/...wwwww');
    else if(angle<-.34)S(h-6,k-5,
      '...wwwwwww/.wwwwsssswww/wswwwsssssssw/ssssssfffffss/.fffffffffff/...fffffff/....ffssf/.....fsf/.....fsf');
    else S(h-4,k-6,
      '.......w/......ssw/.....sssw/....sfsssw/..ssfffssw/ffssffffsw/fssfffffsw/fffffffssw/....ffsssw/.....fssw/......ssw/.......w');
    S(u-2,v-3,'.qqqq/hhhhhh/hxhxhx/OhOhOh/mmOOOm/MMmmmM');
    S(x-10,y-21,
      '....jjaaaajjjjjjaaa/..jjayyaajajjjjaaaa/.jaayyyajjjjjjaayaaj/aaayaaajjNNNjaaajjjjj/ajajjjjjNNNNNNjjjajjjj/'+
      'ajjjjNNNNNNNNNNNjjjaa/jjNNMNNNNNNMNNNNNNjjj/.jMMMNNNNNNMNNNNNNN/.MMNNNNNNNNMNNNNNNN/..MMNNNNNNNNNNNNNNN/..KMMMMMMgyggMMMMMK/..KMMMMMMgjjgMMMMMK/.NNNNNNNNMMMMNNNNNNN/.MMNNNNNMMMMMMNNNNMM');
    S(x-6,y-25,
      'uOOOOOOOOOOOOOOOO/uuOxxxxhhhhhhhhOO/uuuxkkkhhhkkkkxOO/uujxxkkxhxkkxxhOO/uuOxxwwkhhwkwhhOo/uIOxxhhxhqxxxhhoo/uuOohhhxhqxxhoooo/uuJoooooxxxooooooo/uIoooooooxoooooJoo/uIJooouuMMMuuooJoo/'+
      '.uooouuuNHNuuuooo/.uoooIooouooIooou/..uouIooooooIooo/...uoIoJoJooIou/....uIoJoJooIu/.....uooJoou');
    S(x-5,y-23,'uOxxxkkkhhhkkkx/uooxxwwkxxhkwk/uooOxxhhxhqqxh/uuuOOxhxxhqqhh/..uoooooxhhho');
    if(painted){
      S(x-11,y-20,'....aayyya/..ayyyyaaaj/.aywaajjjN/yyaajN4NMM/aj4NMNNMMM/jNNMMMMM/NNMMM');
      S(x-4,y-20,'...OOO....xq/..uoxxOOOoxhh/..oohqqqhooo/.uooohhhhhuoou/uoJoooouuuooouu/ouJJouuMMuuIouu/uooooouuuuuoou/.uIoJoJooIooo/..uuoooIoouu');
    }
    if(blink)B(x,y-20,9,1,'x');
    S(x-2-Q(w*2+sin(t*4)+drive*3-2*hit),y-11+Q(wind-2*drive),'uuooJoooou/.uoooooou/..uoooou/...gygg/...jjjj/..uoooo/..uuu');
    S(x-13,y-35,
      'w.........................w/ww.......................ww/wWw.....................wWw/swww.......sssss.......wwws/.swww....sswwwwsss....wwws/..swyww.swwssggssss.wwyws/'+
      '...syysssssssygssffffyys/....ffswwssffygfffffffd/.....fswssfffygffffffd/.....fssffsssygsssfffd/.....dgggggggygggggggd/.....dkkkkkkkjkkkkkkkd');
    const elbow=x-13-Q(3*lift)+Q(6*wind-5*drive+3*follow+8*hit+(painted?3-2*wind:0)),up=y-12+Q(lift-4*wind-5*hit+(painted?1-4*drive+2*follow:0));
    arm(x-7,y-16,elbow,up,'m','h','q',3);
    S(elbow-3,up-3,'.qqqqq/qhhhhhx/qhhhhhx/hhhxxxO/xhhhxxO/NNNNMMM/MgyggMM/MjjjjMM/xxhxhhO/xhhhxxO/.OOOOO');
    return;
  }
  if(hood){
    const ex=Q(16+3*pull-3*release-4*hit-3*load),ey=min(-15,y-14+Q(lift+1-pull-3*hit+rec));
    const hand=Q(x+5-12*pull-5*release-16*load),hy=ey-Q(7*load+3*release);
    const set=ease((a-.79)/.14),string=a<.45?hand:Q(ex+(hand-ex)*set+sin((a-.45)*55)*release*3);
    // The fletching peeks over the rear hem of the hood.
    for(let j=0;j<3;j++){
      L(x-7,y-12,x-17+j*3,y-22-j*2,'j');
      S(x-18+j*3,y-24-j*2,'ww/sws/.ss');
    }
    S(x-15,y-19,'.MMNNN/NNjjjNNN/MNNNNNNN/.MNjjNNN/.MNjjNNN/..MNjjNN/..MNNNNN/..MMNNN/....MMN');
    for(let i=0;i<12;i++){
      const b=y-14+Q(i*(.42-.6*w)+sin(4*t-i*.53)-2*pull*i/12);
      B(x-4-i,b,4,8-i*.25,'A');B(x-4-i,b,3,4,'e');
      B(x-4-i,b,2,1,'t');
    }
    S(x-7,y-17,
      '...tttttttt/.tttcccccttt/.ttttttttttt/..ttttttttet/..teetttteet/..teeettttee/..MMMMgggMMM/..NNNNgjgNNN/.tteeeeeeeett/ttttteeeeeettt/ttttteeeeeeett/eeetee..eeeeee');
    S(x-12,y-31,
      '.........EEEEEEE/.......EEllDDDDDD/......ElDDDDDDDDCC/.....EEDCCCCCCCDDDC/....EDCCCCCCCCCCDDDC/...EDCCCUUUUUUCCCCCDC/..EDCCUUtttttUUCCCDDDC/'+
      '.EDCCUttteeeeeetUCCDDDE/DCCCUtteeeeeeeeeetUCCDD/CUUUtteeeKKKKKKKKKKeee/.UUteeeeKhhxhhhhhhK/.UtteeeKxhhkkxhhkkK/..ttteeKxhhwkxhhwk/..etttteKxxhhxqhhh/'+
      '...eetttteKxxxxxx/....eeettteKKxxxK/......eettttttttee/.......DDCDDDDDCCC/.......CCCUCCCCCUU');
    if(blink)B(x-2,y-19,7,1,'x');
    if(painted){
      const bend=ey+Q(3-2*pull+2*load),fore=Q((x+ex)*.5+4);
      arm(x+2,y-13,fore,bend,'A','e','t');
      arm(fore,bend,ex+4,ey,'M','N','4');
      S(ex,ey-2,'.aaa/jjaj/NNjj/MMMN/.MM');
    }else arm(x+2,y-13,ex+4,ey,'A','e','t');
    for(const j of [-1,1]){
      const bend=Q(6*pull+j*(4*load-5*hit));
      L(ex-bend,ey+j*11,string,ey+Q((hy-ey)*set),'k');
      L(ex-1-bend,ey+j*12,ex+4,ey+j*8,'M',2);
      L(ex+4,ey+j*8,ex+7,ey+j*3,'N',2);
      L(ex-1-bend,ey+j*12,ex+4,ey+j*8,'y');
      L(ex+4,ey+j*8,ex+7,ey+j*3,'g');
      B(ex-bend,ey+j*11,2,2,'g');
    }
    B(ex+6,ey-3,3,7,'N');B(ex+8,ey-3,1,7,'g');
    const elbow=x-8-Q(7*pull+7*load+(painted?2*step+4*release:0));
    arm(x-5,y-11,elbow,y-10-Q(6*pull),'e','t','U');
    arm(elbow,y-10-Q(6*pull),hand,hy,'A','N','j');
    if(load>.35&&a<=.85){
      const turn=ease((a-.65)/.21);
      L(hand,hy,hand-4+Q(turn*(ex+17-hand)),hy-Q(14*load*(1-turn)),'a');
    }
    if(a<.45||a>.85){
      L(hand-3,hy,ex+10,ey,'w');
      S(ex+10,ey-2,'w/ww/wwww/ss/s');
    }
    S(ex+3,ey-1,'qqqqq/hxhxh/xOOO');
    S(hand-2,hy-1,'hhqq/hhxhh/Oxxh');
    return {x:ex+11,y:ey};
  }
  if(shadow){
    S(x-14,y-18,
      '........fffffff/.......fffdddfff/.....fffdddddddd/....ffdddddkkdd/.ffddddddkkkddd/.fddddddkkdddddd/fdddddkkkddddddd/ddddkkkdddddddd/dddkkkdddddddd/'+
      'ddkkkdddgggdddd/dkkkddddjggdddd/kkkddddddddd/ddddddddddd/ddd..ddddd');
    const sway=sin(t*9)+alt*(2*wind-2*drive)+hit,tail=x-23-Q(4*w+7*drive-6*hit);
    T(x-4,y-17,tail+5,y-12+3*sin(t*9-1),2,'H',1);
    L(x-6,y-17,tail+5,y-13+3*sin(t*9-1),'I');
    T(x-5,y-18,x-14,y-22+2*sway,2,'I',2);
    T(x-14,y-22+2*sway,tail,y-20-3*sway,2,'r',1);
    L(x-14,y-24+2*sway,tail,y-21-3*sway,'J');
    S(tail-3,y-22-Q(3*sway),'rrr/.rrr/..rr/rrr');
    S(x-5,y-31,
      '.....ffffff/....f88ffffdd/...f88ffdddddd/..f8ffdddddddd/.ffffdddddddddd/.ffdddddddddddd/fdddddkkkkkkkddd/fdddkkkkkkkkkkkk/'+
      'fddkkkkkkkkkkkkk/dddkkwwwwkkkwwwk/dddkkkwwwkkkwwkk/ddddkkkwwkkkwkkk/.ddddkkkkkkkkkk/.ddddddkkkkkkkk/.fdddddddddddk/.rrrrrrrrrrrrrr/..IIrrJJrrrrrr/..HIIrrrrrrII/....HHHIIIHH');
    if(blink)B(x,y-21,8,1,'k');
    const h=x+9+Q(10*drive-7*wind-5*hit+3*lift),v=y-10-Q(7*drive+lift+alt*(10*wind-5*follow)+5*hit+5*wind);
    const tilt=Q(-7+(7+7*alt)*drive-4*follow-4*wind);
    const fore=x+4+Q(3*drive-4*wind),bend=y-8-Q(4*drive+5*wind);
    arm(x-2,y-14,fore,bend,'k','d','f');
    arm(fore,bend,h,v,'k','d','f');
    L(h,v,h+10,v+tilt+1,'f',3);L(h,v,h+12,v+tilt,'s',2);L(h,v,h+13,v+tilt,'W');
    const elbow=x-10-Q(10*drive),up=y-13-Q(6*wind-3*follow);
    arm(x-5,y-13,elbow,up,'k','d','f');
    S(elbow-3,up-2,'.ffff/fdddf/fdddd/.ddd');
    L(h-1,v-3,h+3,v+3,'j',2);L(h-1,v-3,h+3,v+3,'g');
    S(h-2,v-1,'ffdd/fddd/ddd');
  }
}


function drawWilds(p,id,s){
  const {S,L,B,O,T,Q,sin,cos,min,max,abs,t,w,a,lift,step,hit,rec,alt,snap,beat,wind,drive,follow,blink}=fineTools(p,s);
  if(id==='wizard'){
    const x=Q(step+3*drive-3*wind-4*snap),y=Q(-1.5*abs(step)-3*wind+2*follow+hit)-4;
    const hand=Q(16+4*drive-3*wind-3*hit+lift),tip=Q(18+11*drive-11*wind-7*hit+6*rec+3*lift);
    const gem=Q(-26-13*wind+alt*6*drive+4*follow+4*hit-4*rec),grip=Q(-16-7*wind-drive+hit);
    for(const side of [-1,1]){
      const h=Q(side*(5*(1-.8*w)+6*step+wind)+3*drive*max(0,side)),k=-4-Q(4*max(0,lift*side));
      T(x+side*3,y-8,h,k+1,2,'d',1);
      S(h-2,k,'NNNN/N4NNN/MNNNNNN/MMMMMMM');
    }
    for(let i=0;i<13;i++){
      const u=x-4-i-w*4,k=min(-9,y-15+i*.78-1.5*sin(5*t-i*.54)-i*w*.64);
      B(u,k,5,9-.38*i,'2');B(u,k,4,6-.18*i,'z');B(u,k,3,3,'p');
      if(i>8)B(u,k,2,1,'v');
    }
    S(x-10,y-18,
      '......ppppppppp/.....ppvvvpppppz/....ppvvpppppppzz/...ppvppppzzppppz/...pppppzzzzzpppzz/..ppppzzzzzzzppppzz/'+
      '..ppppzzpppzzppppzz/..pppzzppppzzppppzz/.ppppzzpppppzzppppzz/.pvppzzpppppzzpppppz/ppvppzzppppppzzppppzz/pvppppzzpppppzzppppzz/'+
      'ppppppzzpppppzzzppppz/gyygggpppppppppgggggj/zjjgyyyyyyyyyyyyygjjz/.zzzzzzzzzzzzzzzzzzz');
    if(painted){
      const elbow=x+8+Q(3*drive-2*wind),low=y-8-Q(5*wind+4*drive-2*follow);
      T(x+2,y-14,elbow,low,4,'z',3);T(elbow,low,hand-1,grip,3,'z',2);
      T(x+1,y-16,elbow-1,low-1,2,'p',2);T(elbow-1,low-1,hand-2,grip-2,2,'p',1);
      S(elbow-3,low-2,'vppp/.pppz/.zpzz/..zz');
      S(x-7,y-13,'vpp..zz/pp..zz/p..zz/...z/.pp');
    }else{
      T(x+2,y-14,hand-1,grip,3,'z',2);L(x+2,y-16,hand-1,grip-2,'p',2);
    }
    const end=hand-3-Q(7*drive-5*wind),base=-3-Q(7*wind+6*drive);
    L(end,base,tip,gem,'N',3);L(end,base,tip,gem,'j',2);L(end,base,tip,gem,'g');
    S(end-1,base-2,'gggg/goyg/.jj');
    S(tip-5,gem-6,
      '.....c/....cwc/...cwWwc/..cwWWwcc/.tcwWwccct/.tcwwcccct/.gtccccttg/.ggtccttgg/..ggcttgg/..jggggj/....gyg/....jjj');
    S(hand-2,grip-2,'.vppp/pvpppz/pppzpz/zppzpz/.zzzz');
    S(x-7,y-22,
      '...kkkkkkkkkkk/.kkkkkkkkkkkkkk/kkkkkkkkkkkkkkk/zkkkkkcckkkkcck/zzkkkkWckkkkWck/zzkkkkcckkkkcck/.zzkkkkkkkkkkk/.zzssswwwwwwss/'+
      '..zswwWWWWwws/...swwwsswwws/...sswwwwwws/....swwwwwws/.....swwwws/......swws/......sws/.....ss');
    // Let the point of the hat sag half a beat behind the head.
    const sag=Q(2*lift+2*follow-3*drive+3*hit);
    T(x-3,y-31,x-11,y-30+sag,3,'z',0);T(x-4,y-32,x-11,y-31+sag,2,'p',0);
    S(x-13,y-34,
      '.......pppppp/.....ppvvvvppp/....ppvpppppppp/...ppvpppppppppp/...zppppppppppppp/.......ppzzppppppz/......ppzzpppppppzz/......pzppppppppppz/'+
      '.....gggyyyyyygggggj/.....gggggoooggggggj/....pjjjjjjjjjjjjjjzp/..ppppppppppppppppppppp/.vvvpppppppppppppppppppz/ppppppppzzzzzzzzzzzzzzzzz/.zzzzzzzzzzzzzzzzzzzzzzz');
    S(x-4,y-22,'..kkk....kkk/..tt.....tt/.kcc....kcc/.kWc....kWc/.kcc....kcc');
    if(blink)B(x-2,y-21,8,3,'k');
    const u=x-10+Q(15*wind-8*drive+8*hit),v=y-9-Q(8*wind+9*drive-4*follow);
    T(x-5,y-13,u,v,3,'z',3);T(x-5,y-14,u,v-1,2,'p',2);
    S(u-3,v-3,'..vvpp/.vppppp/ppppppp/gyyyyyg/ggggggg/.zzzzz');
    if(wind+drive+follow+hit+rec>.1)S(u-2,v-5,'.c..c/cWcc/cwwcc/ctttt');
    if(wind>.15)for(let i=0;i<3;i++){
      const r=6+8*(1-wind),angle=i*2.095+6*wind*alt;
      B(tip+r*cos(angle),gem-2+r*sin(angle),2,2,i?'c':'w');
    }
    return {x:tip,y:gem-2};
  }
  if(id==='snowman'){
    const x=Q(step-4*wind+4*drive-3*snap),y=Q(-3*abs(step)-sin(t*4)+hit+follow);
    const scoop=beat(.59,.8,1),prep=beat(0,.13,.28),whip=beat(.28,.37,.45);
    const sidearm=s.alt?1:0;
    const hand=Q(17-38*wind+7*drive-4*scoop+7*sidearm*whip-5*hit);
    const up=Q(-16-12*wind-7*drive+4*follow-(19-6*sidearm)*(prep+whip)+10*scoop+8*sidearm*drive-4*hit);
    const elbow=x-14-7*drive+6*hit,wrist=y-7+step*3-11*wind-7*hit+2*scoop;
    O(0,-9,11,9,'8');O(-1,-10,10,9,'s');O(0,-11,10,8,'w');
    S(-9,-15,'...WWWWW/.WWWWW/.WWWW/WWW/WW/WW/W');
    S(1,-14,'.dd/dfk/kkk/..k/././..dd/.dfk/.kkk');
    S(4,-6,'...s8/..ss8/sss8/88');
    L(x-5,y-16,elbow,wrist,'M',3);L(x-5,y-16,elbow,wrist,'j');
    L(elbow,wrist,elbow-5,wrist-2,'M',2);L(elbow,wrist,elbow-1,wrist-5,'M',2);
    if(painted){
      // The twig folds back against the chest and snaps straight on release.
      const joint=Q((hand+x)*.5+5-5*drive),bend=Q((up+y-15)*.5+4+4*wind-4*drive);
      L(x+3,y-15,joint,bend,'M',3);L(joint,bend,hand,up,'M',3);
      L(x+4,y-15,joint,bend,'j');L(joint,bend,hand,up,'j');
      S(joint,bend-1,'aj/jNM/.MM');
    }else{L(x+3,y-15,hand,up,'M',3);L(x+4,y-15,hand,up,'j')}
    L(hand,up,hand+4,up-3,'M',2);L(hand,up,hand+2,up,'M',2);
    if(a<.45||a>.82)S(hand-3,up-7,'..www/.wWWww/wWWwwws/wwwwwws/wwwwwss/.swsss/..sss');
    else if(scoop>.43)S(hand-2,up-3,'www/wwss/.ss');
    S(x-8,y-28,
      '.....wwwwww/..wwwWWWWwwww/.wwwWWWWwwwwww/.wwWWwwwwwwwwws/wwWwwwwddwwwwdds/wwwwwwWkkwwwWkks/wwwwwwwkkwwwwkks/swwwwwwwwwwwwwws/swwwwVVwwwwwwwVs/sswwwwwwwwwwwws/.sswwwkwwwwwkws/..sswwwkkkkkss/...ssssssssss');
    if(blink)B(x-2,y-23,9,2,'w');
    S(x+3,y-21,'oJooo/ogJJJJooo/uoooooooou/..uuuu');
    const hx=x-Q(3*drive-step+hit),hy=y-36-Q(5*hit+3*rec);
    S(hx-10,hy,
      '....dddddddddddd/...dfffffdddddddk/...dffddddkkkkkkk/...dfddkkkkkkkkkk/...dfddkkkkkkkkkk/...ddddkkkkkkkkkk/...rJJrrrrrrrrrrI/...rrrrrrrrrrrrII/..kkkkkkkkkkkkkkkkk/dddffffffdddddddddddd/kkkkkkkkkkkkkkkkkkkkk');
    S(hx-8,hy+3,'D..DD/DDDCC/.rIJ/CrJrC');
    for(let i=0;i<15;i++){
      const level=y-18+i*(.21-.67*(w+drive+follow))+sin(t*6-i*.52)*1.9+(painted?i*(.27*wind+.39*follow-.2*hit):0);
      B(x-6-i,level,2,5,'H');B(x-6-i,level,2,i===12?5:3,i===12?'w':'r');
    }
    S(x-9,y-18,'.rrJJJrrrrrrrrrr/rrrrrrrrrrrrrrrrrr/IIIIrrrIIIIIIIIIrr/.HHIIIIIrrrrrIIII/..rIIIHHHHHHHHHH/..IrJJr/.rrrIr/.IIIr');
    return {x:hand,y:up-4};
  }
  if(id==='boar'){
    // Lower the shoulders while running. The snout keeps travelling when
    // the forefeet stop and the jaw tips up on the second half of contact.
    const charge=s.drive||0,compress=charge*drive,air=max(0,step)*(1-.64*charge);
    const pose=FO.flags.frames&&(w||a||hit||rec||charge)&&art.hoofPose(s);
    const x=pose?pose.x:Q(-5*hit-3*wind+5*drive-3*compress),y=pose?pose.y:Q(-4*air+wind-hit+charge);
    const hip=x-12+(painted&&!pose?Q(3*compress-2*step+2*rec):0),chest=x+4+(painted&&!pose?Q(2*step-2*compress+2*follow):0),spine=y-17;
    for(const far of [1,0]){
      for(const j of [-1,1]){
        if(pose){
          const front=j>0,base=(front?4:-12)-4*far;
          const [reach,rise,shift,bend]=pose.foot(front,far);
          const toe=base+j+reach,foot=-4-rise;
          const knee=base-2*j+shift,level=-10-bend;
          // The front wrist bends back while the knee of the rear
          // leg pushes forwards. Keep the heel below the belly.
          const hock=toe-2-Q(rise*.45),ankle=foot-2;
          T(base+x,spine+3,knee,level,4,far?'k':'G',3);
          T(knee,level,hock,ankle,3,far?'M':'d',2);
          T(hock,ankle,toe,foot,2,far?'M':'G',2);
          if(far){
            T(base+x,spine+3,knee,level,3,'G',2);
            S(toe-2,foot,'.fdd/ffddd/dddkkk');
          }else{
            T(base+x-1,spine+2,knee-1,level,3,'N',2);
            L(knee-2,level,hock-1,ankle,'G',2);
            S(toe-2,foot,rise>=3?'ddff/.ffdfk/.ddkdkk/..kkdk':'ddffdd/ffdfkk/ddkdkk/kkdkkk');
          }
          continue;
        }
        const f=(s.stride||0)+far*.78+(j<0?3.54:0),reach=w*sin(f),fold=max(0,w*cos(f));
        const h=(j<0?hip:chest)-far*4;
        const knee=h+Q(4*reach+4*fold*j+(painted?j*(2*compress-2-2*fold):0)),bend=y-10-Q(3*fold);
        const toe=h+Q(j+9*reach-3*fold+4*drive+3*j*charge);
        const foot=Q(-4-4*fold-3*air-(j<0?5*compress:0));
        T(h,spine+3,knee,bend,4,far?'k':'G',3);
        T(knee,bend,toe,foot,3,far?'k':'d',2);
        if(far){
          if(painted){
            T(h,spine+3,knee,bend,3,'G',2);T(knee,bend,toe,foot,2,'M',1);
            S(toe-2,foot,'.fdd/ffddd/dddkkk');
          }else B(toe-2,foot,6,4,'k');
          continue;
        }
        T(h-1,spine+2,knee-1,bend,3,'N',2);
        L(knee-2,bend,toe-2,foot,'G',2);
        S(toe-2,foot,'ddffdd/ffdfkk/ddkdkk/kkdkkk');
      }
      if(far){
        T(hip-5,spine,hip-10,spine-2-3*step,1,'M',1);
        S(hip-14,spine-8-3*step,'..fffd/.fdddfd/df..ddd/dd..dd/dd/.ddd/..dd');
        O(x-3,spine+1,18,10,'G');O(x-5,spine-1,17,10,'m');
        O(hip,spine-1,9,9,'N');O(hip-1,spine-3,7,6,'j');
        O(hip+1,spine-1,7,7,'N');
        O(chest,spine-3,12,11,'m');
      }
    }
    S(hip-7,spine-6,'..jjaa/.jaj/jaj/aj/jj..j/j..j/..j..j/....j');
    S(hip+3,spine-1,'jjjj/.jjN/.jNN/..M/..M/..M/.MG/MG');
    S(chest-9,spine-4,'jj....j/.jj..jj/..j..j/...j../....N/....N/....G');
    // Stagger the black hackles in three rows as the shoulder compresses.
    const top=spine-10+Q(lift+3*charge-4*compress);
    for(let i=0;i<10;i++){
      const h=hip-2+i*3,b=top+Q((i-4)**2*.13-2.4),lean=4+2*charge+wind+i%2+(painted?2*step-2*compress+2*follow:0);
      T(h,b+3,h-lean,b-6+i%3,3,'d',0);
      L(h-lean,b-6+i%3,h-2,b-2,'f');
      T(h+3,b+5,h-2,b+2,2,'k',0);
    }
    const u=chest+(pose?pose.headX+Q(2*charge):Q(3*drive+follow+3*charge-5*compress));
    const v=min(pose?-13:-11,spine+(pose?pose.headY+Q(charge+w):Q(3*w+4*wind+drive-7*follow-3*hit+lift+2*charge-4*compress)));
    O(u+5,v,12,10,'G');O(u+5,v-2,12,10,'d');O(u+6,v,10,8,'m');
    T(u+9,v,u+19,v+3,6,'m',4);T(u+10,v+1,u+17,v+2,3,'N',2);
    S(u-3,v-12,'..fffd/....fffddd/..dddffddddddd/....ddddfdddddd/.dd.....ddddd');
    S(u-7,v-3,'ff..f/.fddd..j/.ddd.jj/..ddd.j/.dfdd./...dd');
    if(charge>.5||pose&&hit>.45)S(u-12,v-7+lift,'..dddd/dfdddddddd/.dffhxxxddd/...dmmmmmddd/.....ddddddd');
    else S(u-7,v-12+lift,'dd/dfdd/.dfdddd/.ddhxxdd/..dxOOmdd/..ddmmmdd/...dddmd/....ddd');
    S(u+4,v-7,'kkk/.kkkkkk/..kkkkkkk/..mWWykkk/...wwgkkm/....mmm/..j');
    if(blink)B(u+6,v-4,6,2,'k');
    S(u+16,v-1,'..qqqqq/.qqqqqqh/hhhhhhhhx/hhMMhhMMx/hhMMhhMMx/xhMMhhMMx/xhhhhhhxx/.xxxxxxx/..mmmmm');
    S(u-3,v+1,'jNNN/jjNN/.jNNN/.jjNN/..jNNN/..NNNN/..GNNN/..GGG');
    let h=u+3,k=v+7;
    for(let i=1;i<=16;i++){
      const f=i/16,b=u+3+(12+7*charge)*sin(1.5*f),q=v+7-((15-7*charge)*f*f+2*f);
      T(h,k,b,q,Q((1-f)*2.8),'a',Q((1-f)*2.8));
      T(h,k-1,b,q-1,Q((1-f)*2.2),'w',Q((1-f)*2.2));
      h=b;k=q;
    }
    return;
  }
}


function drawSpirits(p,id,s){
  const {S,L,B,O,T,Q,sin,cos,min,max,abs,t,w,a,step,lift,hit,rec,alt,snap,ease,beat,blink}=fineTools(p,s);
  const ramp=(l,r)=>ease((a-l)/(r-l));
  const wind=ramp(0,.26)-ramp(.3,.44),blow=ramp(.28,.45)-ramp(.49,.83);
  const trail=ramp(.46,.66)-ramp(.68,1),lash=ramp(.25,.4)-ramp(.42,.56);
  if(id==='imp'){
    // Broad hocks, thorny little toes and a flame that flicks clear of the horns.
    const x=Q(5*blow-3*wind-3*snap),y=Q(-5*max(0,step)-sin(t*8)+wind);
    const h=x-14-Q(4*step+6*blow+3*rec),k=y-14+Q(sin(t*9)*2+wind*6-8*lash+5*trail-hit*5);
    T(x-3,y-8,h+4,k+6,2,'H',1);
    L(x-3,y-9,h+3,k+5,'r',2);
    S(h,k-2,'...o/...go/..gyo/..gygo/.ogyygo/JoyygoJ/IoogooI/.IJoooI/..IIIH');
    for(const j of [1,-1]){
      const toe=x+j*Q(4+4*step+blow)+(painted?Q(2*j*blow-2*trail+lift):0);
      const floor=Q(y-2-2*max(0,-j*lift))-(painted&&j>0?1:0);
      T(x+2*j,y-8,toe-2,floor-3,2,'H',1);
      T(toe-2,floor-4,toe,floor,1,'I',1);
      S(toe-2,floor,j<0?'IJJJJ/Jogoog':'HIIII/IJuJJu');
    }
    S(x-8,y-13,
      '....rrrJJJJJ/..rrrJooooooJ/.rJJJoooooJJJ/rJJooorrrJJJr/rrJrrrIIrJJoI/rIrrrIHIIrrr/IIrrrHHHHII/.HHrII..HH/..HH');
    const u=x+Q(2*blow+step+snap),v=y-22+Q(2*blow+trail-hit);
    S(u-9,v-2,
      'W...............W/wW.............Ww/wwW.....Jo....Www/.aww..rJJJ..rwwa/.ayyrJooJJJorrya/..arJoogoooooJr/'+
      '..rJoooogggggoor/.rrrJoooIIIIIIor/.IIrrJooHkkkkkko/rrIrrrJoHGyyyyyk/rIIrrrrJHkyWgggk/HIIrrrrJHkyggggk/.HIIrrrJooHkkkkI/'+
      '..HIrrrJJooooooo/..HHIrrrkkwwkkwk/...HIIrrrkwkkkw/....HIIrrrJJJj/.....HHIIIrrr');
    if(blow>.3||lash>.2)S(u+1,v+12,'wwkkkww/wkkkkkw/krrrIkk/.rrwww/.rrrr');
    if(blink)S(u+1,v+7,'oooooo/kkkkkk/oooooo');
    const claw=x-7+Q(17*blow-5*wind-3*hit),fist=y-11-Q(6*wind+5*trail+3*hit-6*blow);
    if(painted){
      const ex=x-7+Q(10*lash-2*wind),ey=y-6-Q(6*wind+2*blow+3*hit);
      T(x-5,y-10,ex,ey,2,'H',2);T(ex,ey,claw,fist,2,'I',1);
      T(x-5,y-11,ex-1,ey-1,1,'r',1);L(ex-1,ey-2,claw-1,fist-2,'J');
    }else{
      T(x-5,y-10,claw,fist,2,'H',2);
      T(x-5,y-11,claw,fist-1,1,'r',1);
    }
    S(claw-1,fist-1,'.JJJJ/rJooJr/rrJrrJ/.IrrrJ/.Hoo.o/..g');
    return;
  }
  if(id==='mummy'){
    const x=Q(step+3*blow-3*wind-2*snap),y=Q(-2*max(0,lift)+hit)-3;
    for(const j of [1,-1]){
      const toe=Q(j*(5-5*step)+blow*3+(painted?j*(1+2*blow)-trail:0)),k=-5-Q(3*max(0,-j*lift))-(painted&&j>0?1:0);
      T(x+3*j,y-10,toe,k,2,'N',2);
      L(x+3*j-1,y-10,toe-1,k,'j',2);
      S(toe-2,k-6,'jjaa/aaaaj/jjjj');
      S(toe-2,k-3,j>0?'Njjja/jjaaa/jaaaj/jjNNj/aaajj/jjjja/jjaaaa/Njjjjjj':'jaaya/aaajj/jjjNN/jaayy/aayaj/ajjja/jyaaayy/Njjjjaa');
    }
    const ribbon=sin(t*6)+w*step+2*wind-3*blow+hit;
    for(const j of [-1,1]){
      const h=x-13-Q(7*blow+4*w+3*hit)+j*2,k=y-18+Q(4*ribbon+3*rec+5*j);
      const u=h-5,v=k-Q(3*lift+5*blow-j*4+(painted?3*sin(6*t-1+j)+3*trail:0));
      L(x-5,y-19,h,k,'N',3);L(h,k,u,v,'N',3);
      L(x-5,y-19,h,k,j>0?'a':'j',2);L(h,k,u,v,j>0?'y':'a',2);
    }
    S(x-6,y-20,
      '...jjjjjjja/..jaayyyyyya/.jaayyyaaaaaj/.jaaajjjaaaj/.ajjNNjjajja/.jjaaaaajjjj/jayyyyyaaaaj/jyaaaaaajjjj/ajjjjNNjjjaa/'+
      'jjjaaaaayyaa/jjaaaaaaajjj/.NNNNjjjjjj/.jaaajjjyaaa/aayyyyyyyaaj/ajjjjjjjjaaaj/ja...jja..aj');
    const u=x+Q(2*blow),v=y-31+Q(2*hit);
    S(u-7,v,
      '.....yyyyaa/...yywwwyyaaj/..aywwyyaaaajj/.ayyyaaaaajjjaa/.ajjjjjjaaaaajj/.jjaaaayyyyyaajj/ayywyyyaaajjjjjj/ayyyajjNNNKKKKKK/'+
      'aajjjjNkkkkkkkkk/jjjjaaKkyygkkgyk/.jaayyKkgygkkggk/.jyaajNkkkkkkkkj/.ajjNNjjjjjjjaaj/..jjaaaaaaayyyaj/..jayyyyyyaaaaj/...jaaaaajjjjj/....jjjjjaaaa');
    if(blink)B(u+1,v+9,7,2,'k');
    const reach=Q(4+7*blow-4*wind-4*hit),liftArm=Q(-6*wind+blow+sin(t*4)+6*hit);
    const swing=Q(alt*(3*blow-6*trail)+3*step);
    for(const j of [1,-1]){
      const h=x+3*j+reach+j*swing,k=y-(j>0?17:12)+liftArm+(j>0?0:Q(-4*alt*blow+4*trail-5*hit+3*rec));
      T(x+j*4,y-(j>0?18:14),h,k,2,'M',1);
      L(x+j*4,y-(j>0?19:15),h,k-1,j>0?'j':'a',2);
      S(h-1,k-1,j>0?'.jjjaajjajaj/jNNjaajjjaajj/NNjjNNjjNN.jj/...........j':
        '.yyyaajaayyyaj/ayyaaajaaaayyyaj/aaaajjaajaajaajjaj/jjjjNaajjjjj...jjj/.NNNjjjj.......a.j/.................j');
    }
    return;
  }
  if(id==='ghost'){
    const x=Q(w+7*blow-3*wind-4*snap),y=Q(2.5*sin(t*4)-3*wind+blow);
    const drift=sin(t*6)*2+4*wind-3*blow+3*hit;
    for(const j of [-1,1]){
      const tail=x-14-Q(5*w+8*blow+5*hit)+3*j,k=y-9+Q(3*step+3*trail-5*hit+drift+3*j);
      if(painted){
        const bend=Q((x+tail)*.5),v=Q(y-6+3*sin(t*6-1.3*j)+3*trail);
        T(x-2,y-8,bend,v,4,'t',2);T(bend,v,tail,k,2,'t',1);
        T(x-3,y-9,bend,v-1,3,'c',1);T(bend,v-1,tail,k-1,1,'c',0);
        if(j<0)L(bend-1,v-3,tail,k-2,'w');
      }else{
        T(x-2,y-8,tail,k,3,'t',1);
        T(x-3,y-9,tail,k-1,2,'c',1);
      }
      T(tail,k-1,tail-3,k-Q(5+4*blow+sin(t*4+j)*3),1,j<0?'c':'w');
    }
    S(x-10,y-30,
      '........wwwwwww/......wwWWWWwwwww/....wwWWWWwwwwwwws/...wwWWwwwwwwwwwssc/..wwWWwwwwccccccccsc/.wwWWwwwccctttttcccc/'+
      '.wwWwwwccttkkkkkkktcc/.wWwwwcctkkkkkkkkkktt/wwwwwcctkkkkkkkkkkkkk/wwwwwctkkkkkkkkkkkkkk/wwwwcctkkkkkkkkkkkkkk/wwwwctkkkkkkkkkkkkkkk/wwwcctkkkkcckkkkkkcck/'+
      'wwccctkkkkWckkkkkkWck/wwccttkkkkcckkkkkkcck/wcccttkkkkcckkkkkkcck/ccctttkkkkkkkkkkkkkkk/cccttttkkkkkkkkkkkkt/ccccttttkkkkkkkkkktt/.ccctttttkkkkkkkktt/'+
      '.ccccctttttttttttt/.wcccccttttttttcc/..wcccccccccccctt/..wccccccttttttt/..cccccttttttt/..cccctttttt/.cccctttt/.ccttt/cct/c');
    if(hit>.5)S(x,y-18,'kkkkkkkkkk/cccccccccc/kkkkkkkkkk/kkkkkkkkkk');
    const h=x+1+Q(10*blow-5*wind-4*hit),k=y-13+Q(drift+alt*5*trail);
    T(x+2,y-10,h+3,k+4,3,'t',2);
    T(x+2,y-11,h+3,k+3,2,'c',1);
    S(h,k,'.........w/........ww/..ww...wwc/.wcccwwccc/wcccccccct/ccccccctt/cttttttt');
    return;
  }
  if(id==='banshee'){
    const cry=ramp(.28,.44)-ramp(.7,.95),x=Q(4*cry-4*wind-3*snap),y=Q(2*sin(t*4)-3*wind+cry);
    const gale=sin(t*6)-2*wind+2*hit;
    // Each lock crests a fraction later than its neighbour.
    for(let i=0;i<5;i++){
      const h=x-14-Q(10*cry+4*rec+3*sin(t*5+i));
      const k=y-28+Q(i*3+3*gale+5*trail+2*sin(t*6+i*.83));
      T(x-4,y-25+i,h,k,3,'z',1);
      T(x-4,y-26+i,h,k-1,2,i<2?'v':'p',1);
      T(h,k-1,h-5+i,k-Q(4*cry+3*cos(t*4+i)),1,i<2?'v':'p',0);
    }
    for(let j=-1;j<=1;j++){
      const h=x+j*9-Q(3*w+3*cry+2*sin(t*5+j)+(painted?4*trail+2*wind*j:0)),k=y-1+Q(1.3*sin(t*5+j)-2*abs(j)-(painted?3*cry*(1-j):0));
      T(x,y-14,h,k,4,'z',1);T(x-1,y-14,h-1,k,2,'p',0);
    }
    S(x-8,y-21,
      '......pppppp/.....pppppppp/...ppppvvvpppp/..pppzppvvpppp/..pzzppvvvppp/.ppzzpppvvppp/.pzzzzppvpppp/..zzz2zzppzzz/..zzz2zzzzzzz/'+
      '..ppz2zzzppzz/..ppz2zzzzpzz/.ppzz2zzzzppzz/.ppzz2zzzzppzz/pvpzz2zzzzzppzz/ppzzz2zzzzzppzzz/ppzz22zz.zzzppzz/pzz..zz...zzzppzz/z.....z.....z.ppz');
    S(x-8,y-32,
      '......vvvvvv/....vvvvvvvvvv/...vvvwwwwwwvvv/..vvwwWWWWwwwvvv/.vvwwwWWWWwwwwvv/vvwwwwwwwwwwwwww/vvwwkkkkwwwkkkkw/vvwwwwkwwwwwkwww/vpwwwskwwwwwksw/'+
      'vppwwsswwwwwssw/vppvswwwwkkwwws/.pppvswwkkkkws/..pppvswwwwws/...ppvvsssss/....pppv');
    S(x-6,y-29,'..vv/.vv/vv/vp/.p/.vp/..p');
    if(cry>.26)S(x-3,y-23,'wwkkkkww/wkkkkkkw/wkkkkkkw/wkkkkkkw/wkkkkkkw/swkzzkws/.wwkkww/..wwww');
    const open=Q(10*cry-5*wind-4*hit),up=Q(10*cry-3*wind+5*hit-4*rec);
    for(const j of [-1,1]){
      const h=x+j*(9+open),k=y-(j<0?12:16)-up;
      T(x+j*4,y-15,h,k,3,'z',2);
      T(x+j*4,y-16,h,k-1,2,'p',1);
      T(h,k,h+j,k+4,2,'z',0);
      S(h-2,k-4,j<0?'w.w/wwww/.wss/.vppp/..ppp':'..w.w/.wwww/.wssw/ppvv/ppp');
    }
    return;
  }
}


// A translucent lime mantle gathers at the foot, then springs up behind
// the eyes. The three generations have progressively smaller inner bubbles.
function drawDroplet(p,id,s){
  const {S,B,O,Q,sin,min,max,t,w,step,hit,rec,alt,wind,drive,follow}=fineTools(p,s);
  const tiny=id==='slime_s',mid=id==='slime_m';
  const air=max(0,step),z=Q(-7*air);
  const h=max(11,Q(30+5*step+sin(t*4)-8*wind-5*drive-8*hit+3*follow));
  const r=Q(19-3*step+3*wind+hit+3*drive);
  const lean=Q(5*step-8*wind+10*drive+3*follow-6*hit);
  const tip=Q(lean-3-w*5+sin(t*4-.5)*2+(painted?2*step+3*follow-2*hit:0));
  for(let j=0;j<h;j++){
    const f=(j+.5)/h;
    const ripple=sin(f*Math.PI)*sin(6*f-4*hit+2*rec+2*drive);
    const off=Q(lean*(1-f*f)+(tip-lean)*(1-f)**4+ripple*(hit*5+rec*4+alt*(3*follow+4*drive)));
    const skirt=painted?max(0,5+j-h)*(.58+drive+hit-air*.4):0;
    const width=max(2,Q(r*Math.sqrt(1-(1-f*1.64)**2)*(.7+.4*f+.14*f**3)-max(0,4+j-h)**2*.54+skirt));
    const u=off-width,v=z-h+j,right=u+2*width-1;
    const inner=Q(.8*width+2*max(0,sin(4*f+.5)));
    B(u,v,2*width,1,f>.9?'B':f>.63?'C':'D');
    if(f>.87){
      B(u+2,v,2*width-5,1,f>.96?'e':'t');
      if(f<.91)B(u+4,v,inner,1,'D');
    }else{
      B(u+1,v,min(2*width-2,inner+width-3),1,f<.18?'E':'l');
      if(f<.72)B(u+1,v,max(1,Q(width*(.35-f*.38))),1,'E');
      if(f>.24)B(right-2,v,3,1,f>.54?'B':'C');
      if(f>.3&&f<.52)B(right-4,v,2,1,'D');
      if(f>.66)B(u+1,v,max(1,Q(width*(f-.5))),1,'D');
    }
  }
  S(tip-3,z-h-4,tiny?'..D/.EED/EEEDD/EElDDD':mid?'...l/..ll/.EElD/.EllDD/ElllDDD':'...l/..Ell/..EllD/.EEllDD/EllllDDD');
  const u=Q(lean*.72+2),v=z-Q(max(10,h*.655));
  if(h>=20){
    S(tip-8,z-h+3,'....ww/..wwww/.wWWw/wwWw/ww/w');
    S(tip-10,z-h+9,'.w/ww');
  }
  if(h>=23&&!tiny){
    S(u-14,v+4,mid?'.EE/EF/D':'.EE/EFED/EllD/.DD');
    S(u+8,v+6,'.C/DC');
    if(!mid)S(u-9,v+11,'..E/EDDD/.CC');
  }
  if(hit>.43)S(u-8,v,'kk...........kk/.kk.........kk/..kk.......kk/..kk.......kk/.kk.........kk/kk...........kk');
  else if(sin(t*2.7)>.991)S(u-8,v+3,'kkkkk......kkkkk/.kk.........kk');
  else for(const j of [-1,1]){
    const ex=u+j*(tiny?4:5);
    S(ex-2,v,tiny?'.kkk/wkkk/kkkk/kkkk/.kkk':'.kkk/wWkkk/wkkkk/kkkkk/kkkkk/dkkkd/.ddd');
    if(h>19)B(ex-2,v+7,3,1,'E');
  }
  const mouth=v+(tiny?6:8);
  if(drive>.25)S(u-4,mouth,'.kkkkkkk/kkkkkkkkk/.kHHHHHk/..krrrk/...kkk');
  else if(wind>.3)S(u-3,mouth,'.kkkkk/kk...kk');
  else S(u-3,mouth,'kk...kk/.kkkkk/..ddd');
  if(hit+rec>.24)for(const j of [-1,1]){
    const hX=Q((18+6*rec)*j+lean*.8),hY=Q(z-h*(.65+.35*hit)-7*rec+j*4);
    S(hX,hY,'.ll/wllD/llDD/.Ct');
  }
}

const art=FO.fine;
const craft=FO.flags.craft;
const painted=craft&&FO.flags.painted;
art.company=drawCompanyFine;
art.haunt=drawHauntFine;
art.recast=drawRecastFine;
art.add('knight viking',craft?40:26,craft?drawVanguard:art.company);
art.add('archer ninja',craft?36:22,craft?drawVanguard:art.company);
art.add('medic',craft?35:25,craft?drawVanguard:art.company);
art.add('troll',44,craft?(p,id,s)=>drawTroll(p,s,true):art.haunt);
art.add('imp',craft?24:16,craft?drawSpirits:art.haunt);
art.add('ghost',craft?30:21,craft?drawSpirits:art.haunt);
art.add('banshee',craft?32:22,craft?drawSpirits:art.haunt);
art.add('mummy',craft?34:22,craft?drawSpirits:art.haunt);
art.add('shielder',craft?40:26,craft?drawVanguard:art.recast);
art.add('snowman',craft?36:26,craft?drawWilds:art.recast);
art.add('wizard',craft?38:22,craft?drawWilds:art.recast);
art.add('boar',craft?33:24,craft?drawWilds:art.recast);
art.add('slime slime_m slime_s',craft?34:26,craft?drawDroplet:(p,id,s)=>art.recast(p,'slime',s));

})(window.FO);
