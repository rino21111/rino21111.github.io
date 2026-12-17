// The three ground-bound young dragons. Their silhouettes anticipate the
// adult wings, ice crown and hoard. Coordinates are relative to the ground.
;(function(F){
'use strict'
if(!F?.redraw)return
const {sin,cos,abs,round:q,min,max}=Math

const painted=window.FO.flags.painted
// A short second motion follows the impact. The neck recoils first,
// then the jaw closes into the recess behind the fixed upper fangs.
function arrest(s){
  return (s.backhit?-1:1)*((s.hit||0)-.72*(s.recoil||0))
}
const enamel={
  flame:['H','n','r','o','g'],ice:['f','b','s','w','c'],gold:['T','B','C','D','l']
}
function jaw(p,m,x,y,a,kind){
  const {stamp:S,poly:P,line:L}=p
  const [deep,low,mid,light,ridge]=enamel[kind]
  const hot=kind==='flame',cold=kind==='ice'
  const reach=cold?16:17
  const flare=min(1,max(a,m.wind*.57)+.18*m.returning)
  const gap=q(max(1,2+(cold?4:5)*flare-2*m.hurt+.42*m.breath))
  const lip=y+gap
  P(deep,[x-1,y-1],[x+reach,y],[x+reach-2,lip+1],[x+7,lip+3],[x+1,lip])
  P('k',[x+3,y],[x+reach,y],[x+reach-2,lip],[x+4,lip])
  if(gap>2){
    P(cold?'i':'H',[x+5,y+1],[x+reach-2,lip-1],[x+7,lip+1])
    L(x+7,lip-1,x+reach-3,lip-1,hot?'o':cold?'c':'r',2)
    if(hot&&flare>.4){
      S(x+5,lip-4,'..oogg/ogyyyygg/gwwwwyyygggo/.gyyygggyygo')
    }else if(cold&&flare>.4){
      S(x+6,lip-3,'..icci/icWWWcccc/.cccccWWcc')
    }
  }
  // Lower jaw pivots from a cheek hinge. Only its tip descends.
  P(low,[x,y],[x+5,lip-1],[x+reach,lip],[x+reach-4,lip+3],[x+6,lip+3],[x+2,lip+1])
  P(mid,[x+2,y],[x+6,lip-1],[x+reach,lip],[x+reach-4,lip+2],[x+7,lip+2],[x+3,lip])
  L(x+6,lip,x+reach-2,lip,light)
  L(x+11,lip,x+reach-2,lip,ridge)
  S(x+4,y,gap>2?'ww...w....ww/w.........w':'w....w.....w')
  if(gap>4)S(x+13,lip-1,'.w/ww')
  return {x:x+reach+1,y:y+q(gap*.48)}
}

F.redraw('drg_scorcher',(p,s,m)=>{
  const {stamp:S,line:L,poly:P,oval:O,box:B}=p
  const {step,lift,other,wind:w,returning:r,hurt:h,breath:b}=m
  const a=max(m.strike,s.breath||0),j=painted?arrest(s):s.backhit?-h:h,t=s.time
  const flap=sin(t*6.4+(s.variant||0)),pulse=sin(17*t)*a
  const x=q(3*a-3*w-3*j+step),y=min(3,q(1+a-2*w-2*abs(lift-other)+2*h-b))
  const hx=q(4+9*a-7*w-7*j+step*2+pulse+(painted?3*r:0)),hy=q(-41+6*a-(painted?3*a+2*h:0)-2*w+3*h+3*r-b-2*abs(lift-other)+a*(s.aimY||0)*.45)
  // The weighted tail sweeps opposite the hips. Its live ember flicks up last.
  const tx=q(-34-4*a+3*w+2*flap+4*step),ty=min(-8,q(-12-4*step+2*flap-4*w+3*r))
  const bend=q(-19-2*a+3*step),arc=q(-8+2*step+cos(4*t)-2*w)
  if(painted){
    const far=q(x-4+3*w-2*a),cap=q(y-35+3*flap-5*w-3*j)
    P('H',[x+7,y-19],[far,cap],[far-14,cap-4],[far-9,cap+4],[far-13,cap+8])
    L(far,cap,far-14,cap-4,'r',2)
    S(far-16,cap-7,'..y/.yg/.ogorr/.rrr')
  }
  P('H',[tx,ty],[bend,arc],[x-6,y-19],[x-3,y-8],[bend,arc+4],[tx+2,ty+4])
  P('r',[tx,ty],[bend,arc],[x-6,y-18],[x-6,y-13],[bend,arc+2],[tx+2,ty+2])
  L(tx,ty,bend,arc,'o');L(bend,arc,x-7,y-18,'o')
  if(painted){
    L(tx-1,ty-3,tx-2-3*a,ty-7+q(2*sin(t*13)),'o',2)
    if(flap>.4)S(tx-4-3*a,ty-10,'o')
  }
  S(tx-4,ty-7,flap<0?'...o/..oo/..ogo/.ogyo/rogygo/royygo/.oggo/..rr':'.o/.oo..o/.oo.oo/rogogo/rogygo/royygo/.oggo/..rr')
  // Far foot and foreclaw show on the open side of the rib cage.
  const toe=q(4-6*step+3*a-3*w+(painted?2+2*a:0)),sole=-q(4*other)
  L(x+1,y-16,toe-2,sole-6,'H',5)
  S(toe-2,sole-6,'nnnn/Hnnnn/Hnnnngg/.Hnnnnnww/.HHHHHHH/..GGGGG')
  const claw=q(x+13+2*w+5*a-2*r),rise=q(y-18-w-2*step)
  L(x+5,y-21,claw-2,rise,'H',4)
  S(claw-2,rise,'nnnnyy/Hnnnngw/HHnnng/.HHH.w')
  O(x-1,y-19,12,12,'H')
  O(x-1,y-21,11,11,'r')
  P('n',[x-8,y-19],[hx,hy+3],[hx+10,hy+7],[x+9,y-15],[x+2,y-11])
  P('r',[x-5,y-22],[hx+2,hy+5],[hx+8,hy+8],[x+8,y-14])
  // The throat opens toward the stream's bearing and glows before ignition.
  L(hx+7,hy+11,x+5,y-17,w>.3||a>.15?'y':'g',5)
  S(x+1,y-22,'....gyyyyg/...gyyyyygg/..ogggggggg/.oyyyyyyygg/.ogggggggg/.oyyyyyyyg/.oggggggg/ooyyyyyyg/oogggggg/oooyyyy/.uoogg/..uu')
  // The leading edge leads each bank. Two articulated membrane fingers
  // trail the wrist, each ending in a separate hooked point.
  const wrist=q(x-11+2*flap+3*w-2*a),top=q(y-37+2*flap-6*w+3*r+4*h)
  const tip=q(-31-5*w-4*a+2*step+2*flap),high=q(top+4+2*flap+3*a)
  const outer=tip+3+q(5*a+2*flap),low=q(y-17+2*flap-5*w+(painted?3*sin(t*6.4-.9)+3*j:0))
  const inner=q(x-15+3*flap+3*a)
  P('H',[x-4,y-20],[wrist,top],[tip+5,high-2],[tip,high+2],[outer+4,high+5],[outer,low],[outer+7,low-6],[inner,low+3],[inner+3,low-3])
  P('o',[wrist,top+2],[tip+3,high+1],[outer+6,high+4],[outer+2,low-4],[outer+7,low-8],[inner,low],[inner+2,low-6],[x-5,y-21])
  P('g',[wrist-1,top+3],[outer+7,high+4],[outer+9,low-9],[inner,low-4])
  L(wrist,top+1,outer+1,low-2,'n',2)
  L(wrist,top+1,inner,low,'n',2)
  L(tip+1,high,wrist,top,'r',2);L(tip+2,high,wrist,top,'o')
  L(wrist-1,top,x-5,y-22,'H',4);L(wrist,top,x-5,y-24,'r',2)
  if(painted){
    P('I',[wrist-1,top+3],[outer+3,low-4],[outer+5,low-9])
    P('J',[wrist,top+2],[inner+1,low-2],[inner-3,low-7])
    L(tip+5,high,wrist-2,top,'g')
    L(wrist,top,wrist+3,top+6,'o',2)
    S(x-7,y-23,'..ooJ/.oJJrr/Jrrrnn/rrnnn')
  }
  S(wrist-3,top-5,'....y/...yg/..yg/..gg/.urr/orrrr/.rrrn')
  // Folded elbow, three hooked talons.
  const grip=x+q(5-5*a+3*w+2*r),hand=min(-8,y+q(-13-4*w+2*h+step))
  L(x-5,y-21,x-7,y-16,'n',5)
  L(x-6,y-16,grip,hand,'H',4);L(x-5,y-16,grip,hand,'r',2)
  if(painted){
    O(x-5,y-16,4,3,'r')
    S(x-8,y-19,'..oJJ/.JJrrr/Jrrrnn')
    L(x-4,y-16,grip,hand,'J')
  }
  S(grip-1,hand-2,'.orrg/rrrnrgy/rnnnnngw/.Hnnnyy/..HHH.w')
  // Heel tucks under the hock then reaches back to brace the jet.
  const ankle=q(-11+7*step-5*a+3*w),floor=-q(4*lift)
  L(x-8,y-13,ankle,floor-7,'H',5);L(x-7,y-13,ankle+1,floor-7,'n',3)
  S(x-13,y-19,'....oooorr/..oorrrrrrr/.orrrrrrrrnr/orrrrorrrrnn/rrrroorrrnnn/rrrrrrrnnnnn/rrnnnnnnnnn/nnnnnnnnnn/.nnnHHHHH/..nHHHH')
  S(ankle,floor-7,'nnnn/nnrnn/Hrrrrrr/.nrrrnnryy/.nnnnnnnyyw/..HHHHHHy.w/...GGGGG')
  // Paired recurved horns, flared cheek, hot eye and split jaw.
  S(hx-3,hy-6,'y.......w/yg......yg/.yg.....ygg/.ygg.....ggg/..yggg...jgg/...gggg..jggg/....jjj..jjuu')
  S(hx-4,hy,'......ooooorrrr/....orrrrrrrrrrn/.rrorrrrorrrrrrrr/..rrrnrrrroogggorr/...nnrrrrrrrroorrrr/.....nnrrrrrKKKKrrrrooooo/rrrnnnnrrrrKyWKkrrrrrroooorr/.ornnnnrrrnKgyKkrroorrrrKKrr/..rnHHnnnnnnKKKKnrroorrrrrrrr/...HHnnrrrrnrrrrnrrrrrrrrrrrn/....Hnnnrrrrrrnrrrrrnnnnnnnn/.....Hnnnnnnnnnnnnnnnnnnnnn')
  if(painted){
    S(hx-4,hy+1,'.....oggggooo/...oooJJJJJ/..JJrrrrrr/.rrnnnr')
    S(hx+12,hy+4,'..ooo/.oJrrr/rrr..oooJJJ/..oooJJJ')
    S(hx-2,hy+7,'.Jrrnr/rrrnnnn/nnnHHn')
    if(h>.45)S(hx+7,hy+6,'rrrrrr/.KKKK')
    return jaw(p,m,hx+5,hy+11,a,'flame')
  }
  if(h>.45)B(hx+8,hy+6,4,2,'K')
  if(a>.45){
    S(hx+5,hy+11,'nHKKKwwKKKwKKKwwKK/nHKrrwKKKKKKKKwKK/nHKoogggoooorr/HnKogywwyyyyggoo/Hnrooyyyyyyggggo/.nrrroggggygggg/..nrrrrrnnyyyg/....Hnnnnnnnn')
  }else if(w>.35||a>.16){
    S(hx+5,hy+11,'nHKKKwwKKKwKKKwwKK/nHKrrwKKKKKKKKwKK/nHKooggooorrooo/.nroggoorrrggg/..nrrrrnnnggg/....Hnnnnnnnn')
  }else{
    S(hx+5,hy+11,'nHKKKwwKKKwKKKwwKK/nHnnnnwnnnnnnnwnn/.Hnrrroooooogggg/..Hnrrrrrroogg/....Hnnnnnnnn')
  }
  return {x:hx+23,y:hy+(a>.45?14:12)}
})

// Ice forms over its back instead of wings. The pale ruff breaks up the
// junction between the head and shoulders when the animal ducks to blow.
F.redraw('drg_frostling',(p,s,m)=>{
  const {stamp:S,line:L,poly:P,oval:O,box:B}=p
  const {step,lift,other,wind:w,returning:r,hurt:h,breath:b}=m
  const a=max(m.strike,s.breath||0),j=painted?arrest(s):s.backhit?-h:h,t=s.time
  const roll=sin(4.1*t+(s.variant||0)),kick=cos(13*t)*a
  const x=q(-3+3*a-3*w-3*j+step),y=min(3,q(1-2*abs(lift-other)+h-b*.7-w+2*a))
  const hx=q(5+8*a-6*w-6*j+step+kick+(painted?2*r:0)),hy=min(painted?-25:-21,q(-31+5*a-(painted?2*a+2*h:0)-4*w+3*h+2*r-b-2*abs(lift-other)+a*(s.aimY||0)*.45))
  // Flat paddle tail, notched ice along its far edge.
  const tx=q(-34+4*step-3*a+2*roll),ty=q(-16+2*step+2*roll-6*w+4*r)
  const elbow=q(-24+3*step-3*a),low=min(-9,q(-11+2*roll+2*step-2*w))
  P('f',[x-7,y-19],[elbow,low],[tx,ty],[tx+1,ty+6],[elbow,low+6],[x-8,y-6])
  P('i',[x-8,y-19],[elbow,low],[tx,ty+1],[tx+3,ty+5],[elbow,low+4],[x-8,y-10])
  L(tx,ty,elbow,low,'c',2);L(elbow,low,x-9,y-19,'c',3)
  S(tx-4,ty-6,'W...W/Wc..Wc/.Wc.Wcc/.WccWccs/..Wcccis/..scciis/...sciiss/...siiifs/....ff')
  // Diagonal gait. Bend in the forelegs is pronounced before the exhale.
  function paw(front,near,up){
    const root=x+(front?10:-7),side=front===near?1:-1
    const toe=q((front?12:-14)+(near?-2:2)+(painted&&!near?(front?2:-3):0)+side*step*6+(front?4:-2)*a-3*w)
    const y0=-q(4*up)
    const knee=q((root+toe)*.5+(front?-3:3)+3*up),high=q(y-9-3*up-2*w)
    L(root-3,y-16,knee-3,high-2,near?'i':'f',6)
    L(knee-2,high-1,toe-2,y0-6,near?'b':'d',5)
    if(painted&&!near){
      L(knee-2,high-1,toe-2,y0-6,'f',3)
      S(knee-2,high-2,'.88f/8s88f/8fffd/ffdd')
    }
    if(near){
      L(root-2,y-15,knee-2,high-2,'c',3)
      L(knee-2,high-1,toe-2,y0-6,'i',3)
      if(painted){
        O(knee,high,3,3,'b')
        S(knee-3,high-3,'..wwc/.wcccc/ccciii/ciiiib/.iibb')
      }
    }
    S(toe-3,y0-6,near?'ciiii/ciisss/iswwwww/ssWwWwWw/ffssfsfs/.ddddd':'fsff/fffd/.ffff/.fddss/.ddddss/..ddddd')
  }
  paw(true,false,other);paw(false,false,lift)
  // The growing crystal rack bends as one with the spine.
  function ice(ax,ay,dx,dy,size){
    P('b',[ax-size,ay],[dx,dy],[ax+size,ay],[ax,ay+3])
    P('c',[ax-size,ay],[dx,dy],[ax,ay+1])
    L(dx,dy,ax-size+1,ay-1,'W')
    L(dx,dy,ax+size,ay,'s')
    L(dx,dy,ax,ay,'c')
    if(painted){
      P('i',[ax+1,ay+1],[q((dx+ax)*.5),q((dy+ay)*.5)],[ax+size-1,ay])
      L(dx,dy,dx+q((ax-dx)*.4),dy+q((ay-dy)*.4),'W')
    }
  }
  ice(x-11,y-20,x-19-q(3*a+(painted?2*r:0)),y-29-q(3*w),4)
  ice(x-5,y-23,x-13-q(3*a),y-36-q(2*w),5)
  ice(x+1,y-23,x-4-q(3*a),y-34-q(4*w),4)
  O(x,y-16,16,10,'f')
  O(x,y-17,16,9,'i')
  O(x,y-20,14,6,'c')
  S(x-10,y-23,'..wwc...wwww/...wwc...ww.....ww/....wcc......www/.........cc...w')
  S(x-7,y-13,'...........swwww/...sssssssswww/.sssswwwwwwww/..ssswwwwwws/...ssssssss')
  paw(false,true,other)
  S(x-14,y-19,'....WWWcc/..WWcccccc/.Wcccccccci/cccccciiccii/ccciiiicciii/ciiciiiciiib/ciiiiiiiiibb/.iiiiiibbbi/..iibbbi')
  // White mane spreads forward to follow the chin.
  const neckX=q((hx+x+8)*.5),neckY=q((hy+y-14)*.5)
  P('i',[x+3,y-21],[hx+5,hy+3],[hx+12,hy+12],[x+11,y-11])
  S(neckX-8,neckY-8,'...W....WW/..WW...WWW...W/..WWW.WWWWW.WW/..WWWWWWWWWWWWW/.WWWWWwwwWWWWWw/WWWWwwwwwwwwwssw/.WWwwwwwwwwsssss/..WWwsswwwwsswwww/....wsswwwwwwwww/..WWWWwswwwwwss/.WWWWwwwssswwss/...wwwwsssssss/....wwsswiswws/...ssswsswiis/....sssiisww/.....iisisss/.......iss')
  paw(true,true,lift)
  // Two crystal horns rake back from a blunt forehead and a fluffy ear.
  ice(hx+11,hy+3,hx+6,hy-13,3)
  ice(hx+4,hy+4,hx-7,hy-10,4)
  S(hx-5,hy,'.......WWWWWWW/.....WWWwwwwwww/....Wwwwwwwcccccc/..WWwwwcccccwwwwcc/WWwwcccccccccwwwwcc/Wwwssccciiiiiiiiiicc.......cc/.wwsssciicWWWWicciicccccccccc/..sssciibKKWWcbbccccccccccccci/..WWcciibKWicKbbcccccccccffcci/.WWwcciiibciKKibccicccccccccci/WWwsscciiiibbiiicciccccccccii/..ssssiicciciiiccciiiiiiiiib/..wwwssiiiiiicciciiiiibbbb/.wwwwsssiiiccciiibbb')
  if(painted){
    S(hx+11,hy+6,'.cccwwcc/cccicccc/ciiiib...ff')
    S(hx-4,hy+8,'.wwcc/wwscc/.sscii/.siiiib')
    if(h>.48)S(hx+4,hy+8,'cciiii/.ddddd')
    return jaw(p,m,hx+6,hy+12,a,'ice')
  }
  if(h>.48)B(hx+5,hy+8,6,2,'d')
  if(a>.38){
    S(hx+6,hy+12,'sswwsssbbbbbccWww/wwwswwssccccibKic/wwwwwsssssciibKic/.wwwwsssssssiccwc/..ssswssssswwssc/....ssssswwwww/.......sssss')
  }else{
    S(hx+6,hy+12,'sswwssbbbbbbbbbbb/wwwswwsswwwsssbff/wwwwwssssswwwwss/..wwssssswwwwss/....ssssswwwss/.......sssss')
  }
  return {x:hx+24,y:hy+14}
})

// Hoarder sits back on thick haunches. The tail cups a little nest of
// coins. It draws the favourite coin against its ribs before lunging.
F.redraw('drg_hoarder',(p,s,m)=>{
  const {stamp:S,line:L,poly:P,oval:O,box:B}=p
  const {step,lift,other,wind:w,strike:a,returning:r,hurt:h,breath:b}=m
  const j=painted?arrest(s):s.backhit?-h:h,tilt=sin(4*s.time+(s.variant||0)),hook=s.alt?a:0
  const x=q(-3+6*a-3*w-4*j+step),y=min(0,q(-2+2*a-w-b-2*abs(lift-other)+2*h))
  const hx=q(1+14*a-6*w-6*j+2*step+2*r),hy=q(-38+10*a-(painted?4*a+2*h:0)-4*w+2*h+3*r-b-2*abs(lift-other)-6*hook)
  // A loop of scaled tail. The gold spade recoils later than the hips.
  const tip=q(-34+2*tilt-2*step-2*a),high=q(-21-4*w+2*step+3*r)
  const bend=q(-25+3*step),low=min(-9,q(-10+2*step+tilt))
  const curl=q((tip+bend)*.5-3-2*w),bendY=q((high+low)*.5+1)
  P('T',[tip,high],[curl-1,bendY],[bend-3,low+3],[bend+2,low+5],[x-10,y-3],[x,y-12],[bend+5,low-2],[bend+1,low],[curl+3,bendY-1],[tip+3,high])
  L(tip,high,curl,bendY,'C',2);L(curl,bendY,bend-1,low,'C',3)
  L(curl,bendY,bend-2,low,'l');L(bend-2,low,x-11,y-11,'C',3)
  S(tip-3,high-7,'.....y/....yyg/...yyggg/..yyggggg/.yygggggg/.ygggggjj/..ggggjj/..jjjjj/...DDC')
  S(bend-6,-10,'...........yyyyy/..........yyggggg/....yyg....jjjjjj/...yggggg.yyyyyygg/...jjjjjjjggggggj/...yyyyyyyjjjjjjj/.yygggggjjjjjjygggg/yyggggygggggggjjjjjj/ggggggjjjjgggggggjjj/jjjjjjjjjjjjjjjjjjj')
  // The rear foot pushes and the front foot brakes under the chin.
  const far=q(5+6*step+7*a-2*w),up=-q(4*other)
  L(x+4,y-13,far-3,up-6,'T',6)
  S(far-3,up-7,'CCCC/.BCC/.BCCDD/.BCCDDDyg/.BBCCCCCwy/..TTTTTTTy/...AAAAAA')
  O(x,y-16,15,14,'T')
  O(x+1,y-18,15,13,'C')
  O(x+3,y-18,13,12,'D')
  P('C',[x-4,y-22],[hx,hy+6],[hx+9,hy+6],[x+14,y-12],[x+5,y-7])
  P('l',[x,y-22],[hx+4,hy+9],[hx+9,hy+10],[x+12,y-14],[x+5,y-13])
  P('j',[x+5,y-7],[x+15,y-10],[hx+10,hy+11],[hx+6,hy+10])
  L(hx+8,hy+11,x+9,y-15,'g',4)
  S(x+4,y-19,'.......ygggg/.....yyygggg/...yyggggggg/..yyyyyyyygg/.yyggggggggj/yyyyyyyyggj/yygggggggg/gyyyyyyygj/ggggggggj/yyyyyyjj/gggggj/jjjj')
  // The small folded wing resembles a gilded mantle. The hinge opens
  // when the back straightens, showing the darker lining below the fold.
  const wx=q(x-9-3*w+3*step+2*a),wy=q(y-30-2*w-3*a+2*tilt)
  const end=q(x-20+2*tilt-3*a),tipY=q(y-13-3*w-5*a+(painted?3*j+2*r:0))
  P('T',[x,y-16],[wx,wy],[end-2,tipY-6],[end,tipY+3],[end+7,tipY],[end+11,tipY+2])
  P('j',[x-1,y-18],[wx,wy+1],[end,tipY-6],[end+1,tipY],[end+7,tipY-3],[end+10,tipY])
  P('g',[wx,wy+1],[end+2,tipY-7],[end+2,tipY-3],[end+7,tipY-6],[end+10,tipY-2])
  L(wx,wy,end+5,tipY-1,'C',2)
  L(wx,wy,x-3,y-17,'C',4);L(wx,wy,x-2,y-19,'D',2)
  L(wx,wy,end-1,tipY-6,'C',3);L(wx,wy,end-1,tipY-6,'l')
  if(painted){
    L(wx,wy,end+2,tipY-3,'y')
    L(wx+1,wy+2,end+8,tipY-3,'N')
    L(wx,wy,x-2,y-19,'l')
  }
  S(wx-2,wy-4,'..y/..gy/.ggg/jjjg/DDD/lDDC')
  const near=q(-13-6*step-3*a+3*w),sole=-q(4*lift)
  L(x-8,y-11,near,sole-8,'T',6)
  S(x-15,y-17,'....lllllll/..lllDDDlDDD/.llDDDDDDDDDC/lDDDDDDDDDDCCC/lDDDDDDDDCCCCC/DDDDlDDDCCDDCC/DDDDDDDDCCDCC/DDCCDDDCCCCC/.CCCCCCCCCT/..CCCTTTTT/....TTTT')
  S(near,sole-8,'CDDDC/CDDDDC/CCDDDDC/.CCDDDDDD/.TCCCCCCwgg/.TCCCCwggyy/..TTTTTTTT/...AAAAA')
  // Far hand cups the coin. Near arm coils across the belly on contact.
  const cx=q(x+18-10*a-4*h+step+2*tilt),cy=min(-9,q(y-11-2*w+2*r+step))
  L(x+11,y-19,cx,cy,'T',5)
  L(x+9,y-19,cx,cy,'C',3)
  S(cx-6,cy-6,'....ggggg/..yywwwyygj/.ywgggggggjj/ywgjjjjjgggjj/ygjgyyygjgggj/ygjgywygjgggj/ygjgyyygjgggj/gggjjjjjggggj/jggggggggggjj/.jgggggggjjj/..jjggggjjj/....jjjjj')
  if(painted){
    S(cx-5,cy-5,'..yyyygg/.ywwwg/ywgg/gjg')
    S(cx-2+q(2*tilt),cy-4,'.w/wWw/.w')
    S(cx-4,cy+2,'..ggggggj/..jjjjjj/.jjNNNN')
  }
  S(cx+3,cy-1,'...yCC/..yyCCC/.yCCCCB/..CCCB/..TTT')
  L(x-3,y-18,x-2,y-13,'C',5)
  L(x-2,y-13,cx-7,cy,'T',5);L(x-2,y-14,cx-7,cy,'D',3)
  S(cx-9,cy-3,'..DCCyy/.DDDCCCy/lDDCCyy/DDCCCCCy/CCCCCyy/TTCCCC/...TTT')
  // A crown of short ivory horns and a heavy-lidded counting eye.
  S(hx-3,hy-7,'.....w....w/.....yy...yy/y....yg...yyg/yy...ygg..gyg/yyg..ygg..ggg/.ygggggjj.ggj/.ggggjjj.jjjj/..jjjjjj.jj')
  S(hx-5,hy,'.....llllllDDD/....lEllllDDDDD/...lllDllllDDDDD/..llDDDDCCDDDDDDD/lDDDDDDCCCCCllDDDD/llDDCCCCCCCTTTTCDDD....llD/.lDCCDDDCCTTTTTTTDDlllllDDD/..CCDDDDCTKFWWKKKDDDDDDDNDD/..TCCDDDCTKgygKKKDDDDDDDKDD/.lllCCDDDCTKggKKTDDDDDDDDDC/.DDCCCCCClCTTTTTCDDDDDDDCCC/..CCCCCCCCDDDDDDDDCCCCCCCCC/....CCCCCCCCCCCCCTTTTTTTTT')
  if(painted){
    S(hx-4,hy+1,'....EElDDD/...lllDDDD/..DDDDCCCC/.CCCDDD')
    S(hx+11,hy+6,'..lllDDDDD/.DDDDDD')
    if(h>.5)S(hx+5,hy+8,'CCCCCCC/.kkkkk')
    return jaw(p,m,hx+3,hy+12,a,'gold')
  }
  if(h>.5)B(hx+5,hy+8,7,2,'k')
  if(a>.56){
    S(hx+3,hy+12,'CCTTKwwKKKKwwKKKww/CCTTKwKHHHHHwHHKw/CTTTHrrrrrHHHHH/CTTTHrrrrrrrHH/CTTCCHHrrrHHwww/.CTCClDHHHllDDD/..TCCCCCCCCCCC/....TTTTTTTT')
  }else if(w>.4||a>.25||r>.4){
    S(hx+3,hy+12,'CCTTKwwKKKKwwKKKww/CCTTKwKHHHHHwHHKw/CTTCCHrrrrrHHww/.CTCClDDDDllllD/..TCCCCCCCCCCC/....TTTTTTTT')
  }else S(hx+3,hy+12,'CCTTKwwKKKKwwKKKww/CCTTCwCCCCCCwCCCw/.CTCClDDDDllllD/..TCCCCCCCCCCC/....TTTTTTTT')
  return {x:hx+22,y:hy+14}
})
})(window.FO.fine)
