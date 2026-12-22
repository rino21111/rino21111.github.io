/* Friends. Use the portraits and props in content/art.js as the source for
   hair, expressions, glasses and clothes. Keep those cues through a change
   of form. The feet and timing are shared with the rest of the people. */
(function(){
'use strict'
if(!window.FO.fine || !window.FO.flags.likeness)return
const {round:Q,max,abs,sin}=Math,F=window.FO.fine,pose=F.personPose,craft=!!window.FO.flags.craft
const legRoom=craft?4:0
const painted=craft&&window.FO.flags.painted

// Art in this group is registered at the soles. The face turns a pixel later
// than the shoulders and the glasses follow the face, even during a flinch.
function portrait(r,dx=0){
  const {A,hit,swing,wind,strike,recover,flinch,blink}=r
  const u=Q(dx+.7*swing-1.4*flinch-wind+strike),v=Q(recover-hit)
  const head=(x,y,ink,dye)=>A(u+x,v+y,ink,dye)
  head(-8,-27,'.....qqqqqqqq/...qqqqqqqqqqqq/..qqqqqqqqqqqqqq/.xqqqqqqqqqqqqqqx/.xqqqqqqqqqqqqqqx/hxqqqqqqqqqqqqqqx/qqxqqqqqqqqqqqqqx/qxxqqqqqqqqqqqqqx/.hxqqqqqqqqqqqqqx/..xqqqqqqqqqqqqqx/..xhqqqqqqqqqqqhx/...xqqqqqqqqqqqx/....xhhqqqqqqhx/.....xhhqqqqhx/.......xxxxxx')
  if(craft){
    head(-7,-24,'.xhh/.hq/hL/qL')
    head(-7,-20,'xqh/hxh/.hx')
    head(1,-19,'.h/hx')
    head(6,-17,'h/xx')
  }
  function eyes(glasses=false){
    for(const x of [-2,5])head(x-(glasses?1:0),-21,blink?'.../KK':glasses?'KK/KK':'WK/KK/KK')
  }
  function grin(){
    head(-2,-17,hit>.55?'..KKKK/.KnVVnK/..KKKK':'KKKKKKKK/KWWWWWWK/.KWWWWK/..KKKK')
  }
  return {head,eyes,grin}
}

function sleeve(r,u,v,tone,trim){
  const {L,A,wind,hit,strike}=r
  const elbow=Q((u+6)/2+wind*2+(painted?strike-r.swing:0))
  const height=Q((v-9)/2+3-3*hit+(painted?1+wind-2*strike+r.recover:0))
  if(craft){
    L(3,-11,elbow-2,height-2,tone==='W'?'s':'K',5)
    L(elbow-2,height-2,u-2,v-2,trim==='h'||trim==='x'?'x':'d',4)
  }
  L(4,-11,elbow-1,height-1,tone,3)
  L(elbow-1,height-1,u-1,v-1,craft&&trim==='x'?'h':trim,3)
  if(craft){
    A(elbow-2,height-1,tone==='L'?'Ws/qhh/.xx':tone==='d'?'fd/fdh/.xx':tone==='W'?'ss/sff/.dd':'dd/dff/.Kd')
    if(trim==='x'||trim==='h')L(elbow+1,height-1,u-1,v-1,'q')
    if(trim==='x'&&strike>.73)A(u-2,v-4,'....q/..q.q.q/..hqqq/.hqqqh/qhqhx/.hxx')
    else A(u-2,v-2,'.hhh/hLqqh/hqqqh/.hxx')
  }else A(u-1,v-1,'.qq/qqqh/hhx')
}

F.add('ryan christian zach',32+legRoom,(p,id,s)=>{
  const r=pose(p,s,legRoom),{A,L,x,y,swing,wind,strike,flinch,hit,handed,hold,feet,whip,blink,recover,idle}=r
  const tea=id==='christian',specs=id==='zach'
  feet(3,2.4,tea?'K':'d','ddd/KKKK/kkkkk')
  // Counter-swing the free arm. Christian leads with his shoulder.
  const hand=-8-3*swing-4*strike+5*wind+flinch,level=-7-3*hit-4*hold-2*abs(swing)-2*tea
  L(-6,-11,hand-1,level-1,specs?'K':tea?'x':'b',3)
  A(hand-1,level-1,'qqq/qqqh/hhx')
  if(tea){
    A(-10,-13,'....dddddddddddd/..ddKKKKKKKKKKKKK/.ddKKKKKKKKKKKKKKK/ddKKKKKKKKKKKKKKKKK/KdKKKKKKKKKKKKKKKKK/KKKkKKKKKKKKKKKkKKK/kkk.kKKKKKKKKKk.kkk/....kKKKKKKKKKk/.....kkkkkkkkk')
  }else if(specs){
    A(-9,-13,'....KKKKKKKKKKK/..ddKKKKKKKKKKKK/.ddKKKKWWWWWWKKK/.dKKKdKWWWWWKddKK/dKKKKdKWWWWWKdKKK/dKKKKKdKWWWKdKKKK/KKKkKKdKWWWKdKKkK/.kkkKKKKWWWKKKK/...kkkkkkkkkkkk')
  }else{
    A(-9,-13,'....bbbbbbbbbb/..iiffbhhhhbffbb/.iifffbWqqWbfffbb/iiffffdWhhWdffffbb/bifffffdWWdfffffbb/bbbfffffsdfffffbbb/dddffffdsdffffdddd/....dfffsdfffd/....ddddddddd')
  }
  if(craft){
    if(tea)A(-8,-12,'..dfdddKKKKKKK/.fdKKKddddKKKK/fdKKKKKKKKKKKKK/ddKKKKKKKKKKKKK/.KKKKKKKKddKKKK/...ddKKKddKKKK')
    else if(specs)A(-7,-12,'..fdKKWWWWWKKd/.fdKKdWWWWWdKKd/fdKKKdKWWWKdKKKK/dKKKKKdWWWdKKKKK/......dKWKd/.......dWd/........d')
    else A(-8,-12,'..ii8ff.....ff/.i.8ff......ff/i..8ffffd.dfff/...ffffd..dfff/...dffff..fffd')
  }
  const {head,eyes,grin}=portrait(r,tea?1:0)
  if(tea){
    // High chestnut quiff, clipped temples, raised closed eyes.
    head(-8,-33,'.....MMMMMMMMM/...MMNNNNNNNNNM/..MNN44444NNNNNM/.MNN4NNNNN444NNNM/.MN4NNNNNNNNNNNNM/MNNNNMMMMMMNNNNMM/MNNMMqqqqqqMMMMM/MNMqqqqqqqqqqqqM/MMqqqqqqqqqqqqqNM/MqqqqqqqqqqqqqqMM')
    head(-4,-22,hit>.55?'...K..K../.KK....KK':'.KKK...KKK/K...K.K...K')
    grin()
  }else if(specs){
    head(-9,-31,'.......MMKMMM/.....MN4NKMNNM/...MNN4NMKMMNNMM/..MN44NMKqqKM4NNM/.MNNNNMKqqqqKNNNNM/.MNNMMKqqqqqqKMNNM/MNNMKqqqqqqqqqqKMMM/MNMKqqqqqqqqqqqqKMM/MMKqqqqqqqqqqqqqqKM/MMqqqqqqqqqqqqqqqKM/MKqqqqqqqqqqqqqqqKM')
    // Thick round frames with a see-through bridge.
    head(-7,-23,'...KKKK...KKKK/..KWWLLK.KWWLLK/KKKWLLLKKKWLLLK/..KLLLLK.KLLLLK/..KLLLLK.KLLLLK/...KKKK...KKKK')
    eyes(true)
    head(-3,-16,'.KKKKKK/4......4/..4..4')
  }else{
    head(-9,-32,'......KKKKKKK/....KKKKKKKKKKK/...KKKKMKKKMKKKK/..KKKKMKKKMKKKKKK/.KKKKMKKKMKKKKKKK/.KKKMKKKKKKKKKKKKK/KKKMKKKKKqqqqqqKKK/KKKKKKKKqqqqqqqqKK/KKKKKKqqqqqqqqqqqK/KKKqqqqqqqqqqqqqqK/KKqqqqqqqqqqqqqqqK')
    if(craft)head(-7,-30,'....dd..d/..ddd..d/.dd..dd/d...d')
    head(-4,-24,'.KKK....KKK/K...K..K...K')
    eyes();grin()
    head(-5,-16,'4...........4/..4......../...4.....4')
  }
  if(specs){
    const u=Q(11+5*strike-3*wind-3*flinch-swing),v=Q(-9-2*whip-2*hit+swing)
    sleeve(r,u,v,'K','d')
    if(strike>.28){
      A(u-2,v-2,'..eeeeeesssss/.tccttttWWWWss/etcttttesssss/.etttte')
      if(strike>.7)A(u+12,v-4,'..c/.W/....cc/.W/..c')
      return {x:x+u+10,y:y+v-1}
    }
    A(u-2,v-12,'...c/.c.W.c/..sWs/...s/...s/..sWs/..eee/.tccct/etcUttt/ettUtte/ettttte/.ettte/..eee')
    return {x:x+u+1,y:y+v-11}
  }
  const u=Q(11+7*strike-2*wind-3*flinch-swing),v=Q(-9-2*hit+2*swing+idle-5*wind+(handed*3-1)*strike+2*recover)
  sleeve(r,u,v,tea?'K':'b','h')
  if(tea){
    A(u,v-8,'....M/...NNN/..MMMMM.......O/.NOPPONM.....NN/NOPOOOONM...ON/NOOOOONNMMMON/NOOOOONNMMMM/.NOOONNM/..MMMMM')
    if(craft)A(u+1,v-7,'...P/..NNN/.RRPP/PRPOOOO/RPPOONN/PPONNN')
    if(strike>.26)A(u+14,v-5-2*whip,'..P/PP...P/...R...O')
  }else{
    // His laptop, open on a chart that only goes up. It is also what he hits people with.
    A(u-1,v-10,'.88888888888/.8KKKKKKKKK8/.8KKKKKKKlK8/.8KKKKlKlKK8/.8KKKlKlKKK8/.8KlKlKKKKK8/.8lKlKKKKKK8/.88888888888/WsssssssssssW/.kkkkkkkkkkk')
    if(strike>.35)A(u+14,v-9+2*recover,'..l/...W/......l/......1')
  }
})

// The in-flight and dropped objects in impacts.js use these same stamps.
const items=F.friendItems={
  '💍':'..kWWWk/.kWcWcck/..kWcck/...kck/..ygggg/.ygkkkgg/.ygk..kg/.ggk..kj/..ggggj/...kkk',
  '🧁':'..NdNNN/.N4NNdNN/NdNNNNNdN/MMMMMMMMM/.yayayaj/.yayayaj/..ajaj'
}

// Sierra changes into her coat mid-battle. Her braid, eyes, glasses and
// smile are the same drawing in both poses. Tessa's hair hangs loose.
F.add('sierra sierradoc tessa',32+legRoom,(p,id,s)=>{
  const r=pose(p,s,legRoom),{A,L,x,y,swing,wind,whip,strike,hit,flinch,handed,feet,recover,a,idle}=r
  const clinic=id==='sierradoc',ring=id==='tessa'
  const drag=Q(2*swing+3*strike-2*flinch-2*wind)
  if(ring){
    for(const j of [-1,1]){
      L(8*j-2,-23,9*j-2-drag,-11,'a',5)
      L(8*j,-22,9*j-drag,-10,'y',2)
      A(9*j-drag-2,-9,'ayyyj/ayyaj/ayyaj/yyyaj/yaaa')
    }
  }else{
    r.B(-10,-23,20,10,'M')
    r.B(-9,-13,18,2,'M')
  }
  feet(3,2.2,clinic?'d':'x',clinic?'ddd/KKKK/kkkkk':'xxx/KKKK/kkkkk')
  const hand=-7-3*swing-3*strike+flinch,level=-7-2*hit-2*abs(swing)
  L(-6,-11,hand-1,level-1,clinic?'s':'x',3)
  A(hand-1,level-1,'qqq/qqqh/hhx')
  if(clinic){
    A(-8,-13,'...WWWWWWWWWWWW/..WWWWttttttWWdW/.WWWsWWttttWWsdW/WWWssWWKttKWWsdWW/WWWsWWWsKKWdddWWW/ssWsWWWsKWKssKWWs/..sWWWWsKWKssKWWs/..WWWWWsKWWddWWW/..WWWWWsKWWWWWW/..ssssssKssssss')
  }else if(!ring){
    A(-8,-13,'...WWWWWWWWWW/...WWWWhqqqhWWW/..WWUWWWhhhWWWW/.WWrrWWWWWWWUrW/.WWrWWWWUrWWWrrW/.WWWWUWWWrrWWWWW/.WWWWrrWWWWWWWWW/WWUrWWWWWWWWUrWWW/WWrrWWWWUrrWWWWWW/sssssssssssssssss')
  }else{
    A(-8,-13,'....dddddddd/..ffddhhqqhhddd/.fdddddxxxxddddd/ffdddfddddddfddd/dddddddffffdddddd/ddkdddddddddddkkd/..kdddddddddddk/..kdddddddddddk/..kkkkkkkkkkkkk')
  }
  if(craft){
    if(!clinic)A(-8,-6,ring?
      'ffdddddddddddff/dfdddffdddffdddf/ddddffdddddfdddd/ffffddddddddffff':
      'WWrWWWWUWWWrWWW/WWWWWWrWWWWUWrrW/WUrWWWWrWWUWWWWW/ssWWWWWWWWWWWWss')
    if(clinic)A(-7,-10,'...ss..ee../.Wss..e..e/.WWs..e..e/.WWs...cc/.WWs....e')
    else if(!ring)A(-7,-9,'.WUUW...r..U/.WWrW..rrr...rr/..ryr...r...Ur/..WrW..U.....r/ssWWWWWWWWWWWWs')
    else A(-7,-10,'ffddddffffdddf/ffdddffffffddd/.dddfdddddfdd/.dfddddddddfd/dfddddddddddfd/ffffffffffffff')
  }
  const {head,eyes,grin}=portrait(r)
  head(-10,-32,'.......YYZYYY/.....YXXYZYXXYY/....YXXXQZQQXXXY/...YXXQQYZYYYXXXY/..YXXQQYZqZZYYXXXY/.YXXQQYZqqqqZZYXXXY/.YXQQYZqqqqqqqZYXXY/YXXQYZqqqqqqqqqZYXXY/YXYYZqqqqqqqqqqqZYXY/YXYZZqqqqqqqqqqqqZXY/XYXZqqqqqqqqqqqqqZXY/XYXZqqqqqqqqqqqqqqZY/XYXZ..............ZY/XYXZ..............ZY/XYXZ..............ZY/YYXZ..............ZY',ring?'yajL':'4NM4')
  head(-5,-23,'.XXXX...XXXX/XWLLLX.XWLLLX/XLLLLXXXLLLLX/XLLLLX.XLLLLX/XLLLLX.XLLLLX/.XXXX...XXXX',ring?'7':'8')
  head(-5,-17,'VV.........VV/VV.........VV')
  eyes(true);grin()
  if(!ring){
    for(let i=0;i<3;i++){
      const u=-10-Q(drag*(i+1)/3),v=-17+3*i
      A(u,v,i%2?'..KMM/KN4NM/KMNMM/.KMM':'KMMM/KN4NM/KMNNM/.KMM')
    }
    A(-10-drag,-8,'.rrr/rrrrr/.NNM/.NM')
  }
  if(clinic){
    const u=Q(11+6*strike-2*wind-swing),v=Q(-9-8*strike+2*wind+2*swing-hit)
    sleeve(r,u,v,'W','s')
    A(u-1,v-4,'..t/..t/ttctt/..t/..t')
    return {x:x+u+1,y:y+v-2}
  }
  // Draw back beside the cheek. The muffin rises in a high arc, the
  // ring flicks from the wrist. Both leave the hand on the release frame.
  const u=Q(13-swing-wind+6*strike+3*whip-2*flinch-4*recover)
  const v=Q(-8+idle+2*swing-3*hit-6*wind-(ring?2:8)*whip-3*strike+2*recover+(handed-1)*strike)
  sleeve(r,u,v,ring?'d':'L','x')
  if(a<.45||a>.85){
    A(u-4,v-(ring?10:8),items[ring?'💍':'🧁'])
  }
  return {x:x+u,y:y+v-5}
})
// Matt's locks swing behind his jacket. His raised glass stays upright on
// the way up, with the liquid catching up one beat after the toast.
const mattHead=[
  '......MMMMMMM......',
  '....MNNNNNNNNMM....',
  '...MNN444NNNNNNM...',
  '..MNN44NNNNNNNNNM..',
  '.MNN4NNNNNNNNNNNMM.',
  '.MNNNNNMMMMMNNNNNMM',
  'MNNNNMMhhhhMMMNNNNM',
  'MNNNMhhLqqqhqhMMNNM',
  'MNNMhLqqqqqqqqqhMMM',
  'MNMhLqqqqqqqKKKqqhM',
  'MMMhqqKKKKqqqqqKqhM',
  'MMhqqqqqqqqqqqqqqqh',
  'MNhqqqqKKqqqqqKKqqh',
  'MNhqqqqKKqqqqqKKqqh',
  'MNhqqqqqqqhhqqqqqqh',
  'MNhqqqqqqqqqqqqKqqh',
  'MNhqqqqqKKqqqKKqqqh',
  '.Mxhqq4qqqKKKqq4qhx',
  '..xxhqqq4qqqq4qqhx.',
  '...xxxhhhhhhhhhhx..'
].join('/')
F.add('matt',32+legRoom,(p,id,s)=>{
  const {A,L,t,w,feet,blink,swing,wind,strike,recover,hit,flinch,handed,hold,letGo,idle}=pose(p,s,legRoom)
  const head=Q(strike-1.5*flinch+.6*swing),nod=Q(wind-strike-hit)
  const drag=Q(-3*w-4*strike+3*flinch+2*recover+.7*sin(t*4))
  for(const side of [-1,1]){
    const root=head+(side<0?-11:7),end=10*side+drag-2
    L(root,-23+nod,end,-11,'M',5)
    L(root+1,-22+nod,end+1,-10,'N',2)
    A(end,-11,'MNNMM/MNNM/MNMM/MMM/.M')
  }
  feet(3,2.8,'K','KKK/dKKK/kkkkk')
  const rear=-8-3*swing-3*strike+2*hold+2*flinch,elbow=-7-2*wind-4*hit+recover
  L(-6,-12,rear-1,elbow-2,'K',4)
  A(rear-1,elbow-1,'sss/qqh/xhx')
  A(-7,-13,'..ddKKWWWWKKdd./.ddKKWWKWWKKKdK/ddKKdWWKWWdKKKK/dKKKdKWKWKdKKKK/dKKKKdWKWdKKKKk/KKKKKdWKWdKKKKk/KKKKKKdKdKKKKkk/kKKKKKKKKKKKKk')
  if(craft)A(-7,-12,'.fdKKWWKWWKKd/fdKKdWWKWWdKKd/dKKKKdWKWdKKKK/..W..dWKWdKKK/......dKd/.......g')
  A(head-9,nod-32,mattHead)
  if(craft)A(head-8,nod-24,'..4/.4/.4/N/4/4/.4')

  if(blink)for(const u of [-2,5])A(head+u,nod-20,'qq/KK')
  const u=Q(12+6*strike-1.5*wind+2*swing-2*flinch),v=Q(-11-7*hold-5*strike-2*handed*strike+3*recover-3*hit+idle)
  L(5,-10,u-1,v+1,'K',4)
  L(6,-10,u,v+1,'d',1)
  A(u-2,v,'sss/WWW')
  A(u-2,v-9,'WWWWW/W..Ws/WWWss/Wsscs/Wscss/.Wss/..W/..W/..W/..s/..s/.WWW')
  if(letGo+hold>.4)A(u+2,v-8,'.W/W')
  A(u-1,v-1,'qqh/qqx/hx')
})

// Justin's fringe, moustache, cigarette and hoodie stay put when the
// plate goes on. The antenna lags his sprint. The wired arm jabs faster.
const justinHead=[
  '......KKKK.KKKK......',
  '....KKddddKKKKKKK....',
  '...KdddKKKKKdKKKKK...',
  '..KddKKKKKKdKKKKddK..',
  '.KddKKKKKKKddKKKKddK.',
  '.KdKKddKKKKKdKKKKKdK.',
  'KdKKddKKKKKKdKKKKKKKK',
  'KKKKdKKKKKKKKKkkkkKKK',
  'KKKKdKKKKKKKkhhhhkkKK',
  'KKKKKkkkkKKkqLqqqhkkK',
  'kKKKkkkhhkkqqqqqqqhkK',
  'kKKkkhqqqqqqqqqqqqqhk',
  '.kkkhqqKKKKqqqKKKKqh.',
  '.kkhLqqqqqqqqqqqqqqh.',
  '..hhqqqqKKqqqqqKKqqh.',
  '..xhqqqqKKqqqqqKKqqh.',
  '..xhqqqqqqqqhqqqqqqh.',
  '..xhqqqqqqKKKKqqqqqx.',
  '...hhqqqqKqqqqKqqqhx.',
  '...xhhqqqqKKKKqqqhx..',
  '....xxhhhhhhhhhhxx...'
].join('/')
F.add('justin justinx',32+legRoom,(p,id,s)=>{
  const {A,L,B,feet,w,t,blink,beat,swing,wind,strike,hold,hit,flinch,recover,handed,whip}=pose(p,s,legRoom)
  const metal=id==='justinx',lean=Q(3*w+2*strike-2*wind-3*flinch),v=Q(-33+wind+2*recover-hit)
  const jab=metal?beat(.315,.45,.615):strike
  feet(3,4,'d','KKK/ddKK/sssss')
  const u=-8-5*swing-5*jab+3*hold+3*flinch
  const arm=-8-3*hold-4*hit+2*handed*strike
  L(-4,-12,u-2,arm,'K',4)
  A(u-2,arm-1,metal?'ffss/ssss/ddd':'xqqq/hqqh/.xx')
  A(lean*.5-8,-14,'..ddddKKKKKddd../.ddKKKKKKKKKKdd./dKKKKkkkkkkKKKKd/dKKKKKksKksKKKKd/dKKKKKKsKKsKKKKk/dKKKKKKsKKsKKKKk/dKKKKKKsKKsKKKkk/KKKKKKKsKKKKKKkk/.kkkkkkkkkkkkkk')
  if(craft)A(lean*.5-7,-12,'.fddKKKKKKKddd/fdKKKksKksKKKd/dKKKKksKksKKKK/...KK.s..s/...dddddddd/..ddKKKKKKdd')
  A(lean-10,v,justinHead)
  if(craft)A(lean-7,v+3,'...fdd...d/.fd.....d/.d..d/d..d')

  if(blink)for(const d of [-2,5])A(lean+d,v+14,'qq/KK')
  if(metal){
    A(lean-7,v+11,'...sffff/.sssssff/fssddkkk/fsskrrrk/ssskWrrk/fsfkrrrk/ffsddkkk/.ffssssf/.fdfffdf/..dfffd')
    A(lean-7,v+19,'i.g/i.g/.i.g/..i.gg')
    const bend=Q(4-3*w-3*strike+2*wind+2*flinch)
    L(lean+2,v+1,lean+bend,v-3,'d',1)
    A(lean+bend-1,v-4,sin(t*11)>0?'rrr/rWr/.r':'rrr/ror/.r')
  }
  A(lean+4,v+19,'kkkkkkk/WWWWWo/kkkkkk')
  B(lean+9,v+20,1,1,sin(t*7)>.4?'o':'J')
  const fist=Q(7+10*jab-4*hold+2*swing-3*flinch),level=Q(-7-4*hold-3*whip+handed*3*jab-3*hit+recover)
  L(lean*.5+4,-10,fist-2,level-1,'K',4)
  L(lean*.5+4,-10,fist-2,level-1,'d')
  A(fist-1,level-1,metal?'sssf/ffss/ccsf/ffd':'.qqh/qqqh/hhhx/.xx')
})

// The field turns Brandon around his centre. The jacket and rounded
// cheeks compress together at impact, then spring back over the zipper.
const brandonHead=[
  '.........NNN..NNNN.......',
  '......NNN444NN4444NNN....',
  '.....N44444N444444444N...',
  '....N44444N444444N4444N..',
  '...N44j44N44jj444N4444N..',
  '...N4444N44444444N44444N.',
  '..N44444N444444444N4444N.',
  '..N44444N4NNNNNN444NN44N.',
  '..N444NNNNhhhhhNNNN44NNN.',
  '..N4NNhhLqqqqqqqqqhNNN4N.',
  '..NNhhLqqqqqqqqqqqqhhNNN.',
  '..NxhqqqqKKqqqqqKKqqqhxN.',
  '..xhqqqqKqqKqqqKqqKqqqhx.',
  '.xhLqqqqqqqqqqqqqqqqqqhx.',
  '.xhLqqqqqKKqqqqqKKqqqqqhx',
  '.xhqqqqqqKKqqqqqKKqqqqqhx',
  'xhqqqqqqqqqqqhqqqqqqqqqhx',
  'xhqqqhqqqq4qqqq4qqqhqqqhx',
  'xhqq4qqqKKKKKKKKKKqqq4qhx',
  'xhqqqqqqKWWWWWWWWKqqqqqhx',
  'xhhqq4qqqKWWWWWWKqqq4qqhx',
  '.xhqqqqqqqKKKKKKqqqqqqhx.',
  '..xhhqq4qqqqqqqqqq4qqhx..',
  '...xhhhqqq4qqqq4qqqhhx...',
  '.....xxxhhhhhhhhhxxx.....'
].join('/')
F.add('brandon',31,(p,id,s)=>{
  const {A,w,hit,swing,wind,strike,recover,blink,flinch,idle}=pose(p,s)
  const roll=Q(.7*swing+.55*idle),lean=Q(1.5*strike-2*wind-2*flinch+(painted?1.4*swing-1.5*recover:0))
  const top=Q(-31+2*wind+3*strike-recover+hit+.6*w)
  A(-12,-11,'dKKKKKKKKKKKKKKKKKKKKKKKk/dKKKKKKKKKKKKdKKKKKKKKKKk/dKKKKKKKKKKKKdKKKKKKKKKKk/dKKKKKKKKKKKKdKKKKKKKKKKk/dKKKKKKKKKKKKfKKKKKKKKKKk/dKKKKKKKKKKKKdKKKKKKKKKKk/.dKKKKKKKKKKKdKKKKKKKKKk/.dKKKKKKKKKKKdKKKKKKKKKk/..dKKKKKKKKKKdKKKKKKKKk/....KKKKKKKKKdKKKKKKk/......kkkkkkkkkkkkk')
  if(craft)A(-10,-5,'dKddKKKKKsfKKKKKdddK/.dKKKKKKKs8KKKKKKKd/..dddddddffddddddd/...KKKKKKddKKKKKK')
  if(painted){
    A(-12,-10,'dfffd...d/dfdd...df/dd.....d/d')
    A(5,-8,'...ddff/....ddd/.....d')
  }
  A(lean-12+roll,top,brandonHead)
  if(craft)A(lean-8+roll,top+4,'..R..4...R/.4...R..4/4..4..4')

  if(blink||strike>.55)for(const u of [-3,4])A(lean+roll+u,top+14,'qq/KK')
})

// Matt's fringe goes ragged as his jacket tears. The two rare forms
// change his face in stages, down to the blank stare and pink lips.
const grungusFace=[
  '....XXXXXXXXXXXXXXXXX....',
  '...XXXXXXXXXXXXXXXXXXX...',
  '..XXXXXXXXXXXXXXXXXXXXX..',
  '.XXXXXXXXXXXXXXXXXXXXXXX.',
  '.XXXXXXXXXXXXXXXXXXXXXXY.',
  '.XZXXXXXXXXXXXXXXXXXXXXY.',
  'XZZXXXXXXXXXXXXXXXXXXXXXY',
  'XZXXXXXXXXXXXXXXXXXXXXXXY',
  'XXXXXXXXXXXXXXXXXXXXXXXXY',
  'XXXXXXXXXXXXXXXXXXXXXXXXY',
  'YXXXXXXXXXXXXXXXXXXXXXXYY',
  'YXXXXXXXXXXXXXXXXXXXXXXYY',
  '.YXXXXXXXXXXXXXXXXXXXXYY.',
  '.YYXXXXXXXXXXXXXXXXXXYYY.',
  '..YYXXXXXXXXXXXXXXXXYYY..',
  '...YYYYXXXXXXXXXXYYYYY...'
].join('/')
const grungusHair=[
  '.........XXXXXXXX........',
  '......XXXXXXXXXXXXXX.....',
  '....XXXXZZZZXXXXXXXXXX...',
  '...XXXZZZZXXXXXXXXXXXXX..',
  '..XXXZZXXXXXXXXXXXXXXXXX.',
  '..XXZZXXXXXXXXXXXXXXXXXXY',
  '.XXZZXXXXXXYYYXXXXXXXXXXY',
  '.XXZXXXXXXY...YYXYYYXXXXY',
  'XXXXXXXYYY.....YY...YXXXY',
  'XXXXXYY..............YXXY',
  'XXXXY.................YXY',
  'XXXY...................YY',
  'XXY....................YY',
  'XY......................Y',
  'Y'
].join('/')
F.add('grungus darkgrungus darkestgrungus',35,(p,id,s)=>{
  const {A,L,t,w,feet,swing,wind,strike,hit,flinch,handed,hold,whip,recover,blink,beat}=pose(p,s)
  const dark=id==='darkgrungus',abyss=id==='darkestgrungus'
  const finalForm=abyss&&craft&&window.FO.flags.redraw
  const skin=abyss?'555':dark?'2kz':'01E',hair=abyss?'5kk':dark?'k52':'MKN'
  const slam=beat(.30,.45,.68)
  const head=Q(1+2.5*slam-2*wind-3*flinch+.8*swing),v=Q(-35+2*wind-slam+2*recover-hit)
  const pull=Q(-3*w-6*slam+4*recover+3*flinch+sin(t*4))
  for(const side of [-1,1]){
    const top=head+side*10-3
    const sweep=finalForm?2+4*wind+3*hit+2*sin(t*5+side)+5*recover:0
    const end=side*(13+2*hold+sweep)+pull-3
    if(finalForm){
      // The third horn and two long curtains of hair are part of this
      // transformation in the original portrait. The ends lag the head.
      const mid=(top+end)*.5+3*side,level=-22+2*sin(t*4+side)
      L(top,v+10,mid,level,'5',6)
      L(mid,level,end,-11,'5',5)
    }
    L(top,v+10,end,-11,hair[0],6)
    L(top+1,v+11,end+1,-10,hair[2],1)
    A(end,-11,'XZXXXY/XZXXXY/XZXXXY/XXXXY/.XXXY/.XXY/..Y',hair)
  }
  feet(5,3.5,abyss?'5':'K',abyss?'55555/555555/5555555':'KKKKK/dKKKKK/kkkkkkk')
  A(-11,-15,'..XXXXXXXXXXXXXXXXXXX/.XXXXXXXXXXXXXXXXXXXXX/XXXXXXXXXXXXXXXXXXXXXY/XXXXXXXXXXXXXXXXXXXXXY/XXXXXXXXXXXXXXXXXXXXXY/XXXXXXXXXXXXXXXXXXXXXY/XXXXXXXXXXXXXXXXXXXXXY/YXXXXXXXXXXXXXXXXXXYYY/.YYXXXXXXXXXXXXXYYYYY',skin)
  if(!abyss){
    A(-11,-14,'ZXXXXXXXX.......XXXXXXY/ZXXXXXXX........XXXXXXY/ZXXXXXX..........XXXXXY/XXXXXYYY........YYYXXXY/XXXXXXXXY......YXXXXXYY/XXXXXXXXXY....YXXXXXXYY/YXXXXXXX........XXXXYYY/.YXXXXX.........XXXXYY/..YXXXX.........XXXYY',dark?'5kk':'Kkd')
    if(!dark)A(-1,-13,'kk/kk/kk/kkk/kkk/kk')
  }
  const far=11+(handed>0?-3:10)*slam+3*hold-4*flinch-swing,up=-11+3*swing-6*wind+3*recover-4*hit-5*slam
  L(6,-12,far-2,up-1,abyss?'5':'k',5)
  A(far-3,up-3,'..ZZXX/.ZXXXXX/XXXXXXY/XXXXXXY/YXYXYYY/.YYYYY',skin)
  A(head-12,v+7,grungusFace,skin)
  A(head-13,v,grungusHair,hair)
  if(dark||abyss){
    const horn=abyss?'55k':'2kp'
    A(head-12,v-4,'Z/ZX/ZZXX/.ZXXX/.ZXXXX/.ZXXXXX/..ZXXX',horn)
    A(head+5,v-4,'......Z/.....XZ/...XXZZ/..XXXZ/.XXXXZ/XXXXXZ/.XXXZ',horn)
    if(finalForm){
      A(head-14,v-5,'5/555/.55555/.555555/..555555/...55555/....5555')
      A(head+6,v-5,'.......5/.....555/..55555/.555555/555555/55555/5555')
      A(head-2,v-6,'.555/.555/.555/.555/.555/.55')
    }else if(abyss)A(head-1,v-4,'5555/5555/5555/.55/.55')
    else{
      A(head-13,v+4,'..p/.p/.z/z/z')
      A(head+11,v+5,'p/p/.z/.z')
    }
  }
  if(abyss){
    for(const u of [-4,5])A(head+u-2,v+13,blink?'.WWW/WWWWW/.WWW':'.WWW/WWWWW/WW55W/WW55W/.WWW')
    A(head-5,v+(slam>.35?18:19),slam>.35?'.333333333/35555555553/35555555553/35555555553/.333333333':'.333333333/33333333333/35555555553/.333333333')
  }else if(dark){
    A(head-7,v+12,blink?'66............66/..66........66/....66....66':'6..............6/666..........666/66W666....666W66/.666666..666666/..66........66')
    A(head-6,v+18,whip>.45?'6............6/.6kkkkkkkkkk6/.kWWkkWWkkWWk/..kWkkkWkkWk/..kkk666kkk/....66666':'6............6/.66kkkkkkkk66/..WW666666WW/...W..WW..W/.......W')
  }else{
    A(head-7,v+10,'kk............kk/.kkk........kkk/.gykkk....kkkyg/gyyyyk....kyyyyg/gyykyy....yykyyg/.gyyy......yyyg/..gg........gg')
    if(blink)for(const u of [-7,3])A(head+u,v+13,'XXXXXX/kkkkkk/XXXXXX/XXXXXX',skin)
    A(head-6,v+18,whip>.45?'...kkkkkkk../..kWWkkkWWk/.kkWkkkkkWkk/kkkkkkkkkkkk/.kkkHHHHkkk':'...kkkkkkk/..kkWkkkWkk/.kkkWkkkWkkk/..kkkkkkkkk')
  }
  const near=Q(-12-3*swing+(handed>0?31:-4)*slam-5*wind+2*flinch),down=Q(-9+3*swing-9*hold-4*hit-3*whip+handed*(4*recover+2*slam))
  const shoulder=-7+(handed>0?9:0)*slam
  if(painted){
    const elbow=Q(.5*(shoulder+near)-3*(1-slam)),fold=Q(-7-3*wind-4*slam+recover)
    const cuff=abyss?'5':'K'
    L(shoulder,-12,elbow-2,fold-2,cuff,5)
    L(elbow-2,fold-2,near-2,down-2,cuff,5)
    L(elbow-2,fold-2,near-1,down-2,abyss?'k':dark?'2':'d',2)
    A(elbow-3,fold-3,'..ZZ/.ZXXX/XYYY',skin)
  }else{
    L(shoulder,-12,near-2,down-2,abyss?'5':'K',5)
    if(!dark&&!abyss)L(shoulder,-12,near-1,down-1,'d',2)
  }
  if(craft)A(near-6,down-4,'..ZZXX/.ZXXYY/YXXXY/YYY',abyss?'5kk':dark?'2kz':'01E')
  A(near-4,down-3,'..ZZZXX/.ZXXXXXX/XXXXXXXXY/XXXXXXXXY/YXYXYXXYY/.YYYYYYY',skin)
})
// Keep the two halves of Nemo's forest-green bow visible beneath the curls.
function nemoBow(A,x,y){
  A(x-6,y,'KK.........KK/KUUKK...KKUUK/KUTTTKKKTTTUK/KTTTTKgKTTTTK/KTTKKKKKKKTTK/KK.........KK')
}

// Opposite pairs carry the weight in a trot. Track each planted paw
// relative to the floor while the curls and bow rise with the shoulders.
const pawX=[4,2,0,-2,-4,-3,0,3],pawLift=[0,0,0,0,0,2,4,2]
F.add('nemo',29,(p,id,s)=>{
  const {A,L,x:hip,y:height,t,w,swing,lift,wind,strike,recover,whip,blink,flinch,hit,handed}=pose(p,s)
  const trot=window.FO.flags.frames&&w>0&&!s.swing&&!hit
  // Spring off the hind paws. Tuck the leading foot as the ears fly back.
  for(const side of [-1,1])for(const far of [1,0]){
    const fold=max(0,side*(far?lift:-lift))
    const reach=side>0?4*strike-2*wind+handed*recover:-4*strike+wind
    const i=((s.gait>>2)+((side>0)===!!far?4:0))&7
    const foot=side*7+(far?2:-2)+(trot?pawX[i]*w-hip:side*(swing*3+far*w)+reach-2*fold)
    const sole=trot?-2-height-far-pawLift[i]*w:-3-far-3*fold-2*wind-recover-(side>0?3*whip:2*strike)-hit
    if(painted){
      const knee=Q(side*7+(side<0?2:-2)+2*fold+strike),bend=Q(-5-fold-wind)
      L(side*7-2,-9,knee-2,bend-2,far?'M':'N',4)
      L(knee-1,bend-1,foot-1,sole,far?'M':'O',3)
      if(!far){
        L(side*7-2,-9,knee-1,bend-1,'P',2)
        L(knee-1,bend-1,foot-1,sole,'P')
      }
    }else L(side*7-2,-8,foot-1,sole,far?'M':'O',3)
    A(foot-2,sole,far?'.NNN/NOOON/MMMMM':'.PPP/ORRPP/NOONO')
  }
  const wag=Q((2+1.5*w)*sin(t*9)+2*wind-4*strike+5*hit)
  L(-11,-10,-14,-15+wag,'N',3)
  A(-18-w,-20+wag,'..PP.P/.PRRPPP/PRPOOOP/OPPOOON/.OONNOO/.NNONN/...NN')
  A(-13,-16,'....PP..PPPP/...PRRPPPRRPP/.PPPOPPOOOPPPPP/PRPOOOOOPPOOPPPP/.POONNOOOOOPPOOOO/OOOOOONOOONOOOOOOOO/OOOOPOOOONNOOOOOPPOO/.OOOOOOONNMNNNOOOPOO/.NOONNONNNMMMNNNOOO/..NNONNMMMMMMMMNNN/....NNMM..MMMMMM')
  const x=-4+Q(4*strike-2*wind-2*flinch),y=-26+Q(wind+strike-2*recover+.7*swing-hit)
  L(4,-10,x+8,y+11,'O',6)
  // Far ear, crown, cheeks, then the near ear. The lower curls lag the leap.
  A(x+15,y+3-2*swing-2*whip,'..OOO/.POOON/NOOONN/MNNNONN/MNONNNM/MNNNNNM/MNNNOON/.MNNNNM/.MNNNNM/..MMMM')
  A(x,y,'........PP.PP/......PRRRPRPP/.....PRRPPPPPRP/....OPPPPPPPPPP/..OOOPOPPPOPPPPOO/OOOOOOPOOOPOOPOOO/NOOOOOPPPPOPPPPPPO/NOOOOOOPPPPOOOOPPO/NOOOOOOOOPPPOOOOPO/NOOOOOOOOOOOOOOOOO/.NOOOOOONNOOOOOOOO/.NOOOOOOOONOOOOOO/..NNOOONOOOOOOOOO/...NNNOOOOOOOOOO/.....NNNOOONNOO/.......MMMMMM')
  const ear=x-4-Q(w+3*strike+hit)
  A(ear,y+3-2*lift-2*whip+hit,'...OOMM/..OPOOOMM/.POONNOOM/OOONNNNNM/NOONNNONMM/NNNNNOONNM/MNOONNNNNM/MNNNNNNNM/.MNNNNNNM/..MMNNMM/....MM')
  if(blink)A(x+7,y+9,'KKK....KKK')
  else A(x+7,y+6,'.KK....KK/KWKK..KWKK/KKKK..KKKK/.KK....KK')
  A(x+6,y+10,'...RRRPPPPP/.PRRRPKKKKPP/PRRRPPPKKPPPP/.PPPKPPKKPPKP/..PPPKKKKKKP')
  if(craft){
    A(ear+1,y+4-2*lift-2*whip+hit,'.R.P/PO..P/..PN/.ON')
    A(x+5,y+3,'RR..RP/.P..P')
    A(-10,-12,'RP...PP/P...RO..PR/..PRP..OO/...P')
  }
  nemoBow(A,x+6,y+15-2*strike)
  if(whip>.28)A(x+10,y+13,'KKKKKKK/KWKKKWK/KVVVKK/.OOOO')
  else A(x+11,y+14,'KKKKKK/.KVVK/..VV')
})

F.add('nemorex',37,(p,id,s)=>{
  const {A,B,L,swing,t,feet,wind,strike,recover,whip,flinch,hit,blink,handed}=pose(p,s)
  // Counterweight swings down as the head comes up for the big bite.
  const wag=Q(2*sin(t*5)-5*strike+4*wind+3*hit+(painted?3*recover-2*swing:0))
  L(-13,-12,-18,-15+wag,'N',5)
  A(-22,-19+wag,'..OOO.PP/.OPPRPPPP/PRROOPPPOO/OPPPPOOOOO/OPOOOOOOON/.NOOOONNON/.NNNOONNN/...NNNNM')
  feet(6,3,'N','.OPPPP/OPPRRPP/NONWLWL')
  A(-13,-24,'............PPPPP/..........PPPRRRPP/........PRRPPPPPPP/......PPRRPPPOPPPPP/....PRRPPPOPPPPPPPP/...PPPPPPPOOPPPPPPPP/.PPPOPPPPPPOPPPPPPPP/.PRPPOOPPPPPPPPOPPPP/PRPPPPPPPOPPPPOOOPPO/PPPOOOOPPPPOOOOOOOOO/OPPOPPPOOOOOPPPOOPPOO/.OOOOOOOPOOPOOOOOOOP/.OOOPOOOOOOPOOOOOOON/.NOOOOONNOOOOOOOOON/..NNOOOOONOOOONOOON/...NNNNNNOOOOONNNN/....MNNNNNNOONNM/......MMMMMMMM')
  const x=-3+Q(6*strike-3*wind-3*flinch),y=-35+Q(3*strike-5*wind+1.3*swing+2*hit-2*recover)
  L(0,-20,x+3,y+9,'O',8)
  L(6,-18,x+9,y+13,'N',2)
  const reach=2*strike+(painted?2*whip-2*wind+swing:0)
  L(1,-15,7+reach,-13-handed*whip,'N',3)
  A(4+reach,-15-handed*whip,'PPP/ORRPP/NOORPP/MNNOPPP/...NWLW')
  nemoBow(A,0,-12-wind)
  const gap=Q(5*wind+4*whip-2*strike+2*recover+2*hit)
  if(gap>0){
    L(x+4,y+9,x+6,y+12+gap,'O',5)
    B(x+9,y+12,9,gap+2,'K')
    A(x+10,y+12+gap,'KnnVVVVKK')
  }
  A(x+6,y+13+max(0,gap),'OONKKKKKKKKKKKKK/OOPKWWKWWKWWKWWK/.OOPPPRRRRRRRPP/..NNOOOPPPPOON/....NNNNNNNN')
  A(x,y,'.......PPPPPP..PP/.....PPRRRRRPPRRPP/...PPRRRRPPPRRPPPP/.PPPRRPPPRPPPPPPPPO/OPPPPPPOPPPPPPPPOOO/OOOPPPPOPPPPPPPPPPOO/OOOOPPPPPPPPPPPPPRRPPP/NOOOPPPPPPPPPRRRRRRRPPP/.OOOOPPOPPPRRSSRRRRRRPP/.NOOOPPOPPRRRRRRRRRRRRO/..NOOOOOOPRRRRRRRRRRRRO/...NNOOOPPPRRRRRRRRPPO/....NNOOOOOPPPPPPOOON/......NNOOONNNNNNNNN')
  if(craft){
    A(-10,-14,'..RP..PO/...ORP...N/.O..OO....NO/.N...N')
    A(x+2,y+3,'RP...PP/P...RO..PR/..PRP..OO')
  }
  A(x+20,y+7,'.KKK/KsKKK/KKKKK/.KKK')
  A(x-4-2*strike,y+1-2*whip-swing,'..OO..OO/.OPPOOONN/OOOOOOOON/NOOONNNNM/.NNNNNNNN/MNOONNNNM/.MNNNNMM/...MMM')
  A(x+6,y+3,'KKK.......KK/..KKK...KKK')
  if(blink)A(x+8,y+7,'KKK....KKK')
  else A(x+8,y+5,'KKK...KKK/KWK...KWK/KKK...KKK')
  A(x+7,y+10,'K..............KK/KKK..........KKK/KWWKKKKKKKKKKWWK/KKWKWWWKWWWKKWK/..K..W...W...K')
})
})()
