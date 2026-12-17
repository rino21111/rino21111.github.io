// Small field pieces. Centre each native drawing on a transparent square.
// Use the same negative space as the roster, including gaps between parts.
(function(FO){
'use strict'
const fine=FO.fine
if(!fine)return
const designs={
  banana:[
    '          mm',
    '         jmm',
    '         gg',
    '        gyg',
    '       gyyg',
    '       gywg',
    '       gywg',
    '      ggywg',
    '      gyywg',
    '   gggyywwyg ggg',
    ' ggyyggwwwwggyyyg',
    'gygggggwwwgggggggg',
    'mj   jggyggj   jm',
    '      gyyg',
    '      gygg',
    '     gyyg',
    '    jggg',
    '    mm'
  ],
  beartrap:[
    '      ssssss',
    '    swwwwwwss',
    '  sswfwsswfwsss',
    '  swf w  w  fws',
    ' sw w         ws',
    'ssf          wfsf',
    'wwwww       wwwww',
    'fsf     a     fsf',
    'ssf    agj    fss',
    'fsf     j     fsf',
    'sssss       sssss',
    'ffs w        wsff',
    ' fs  s      s sf',
    '  fss s  s  ssf',
    '   fsssssssssf',
    '    fffssfff',
    '      ffff'
  ],
  spent:[
    '     ssssssss',
    '   swwwwwwwwss',
    '  swwswwswwswwss',
    ' sssksskssksskssf',
    'ffffkffkffkffkffff',
    ' ffkffkffkffkffkf',
    '  ffssffssffssff',
    '    dffffffffd',
    '       ddd'
  ],
  barrel:[
    '    ssssssss',
    '  swgggggggsss',
    ' sfjjjmmmmmmffs',
    ' fssjjjjjjjssff',
    ' swwssssssssssf',
    ' ffffffffffffff',
    ' rooorrrgrrrnnn',
    'rroorrrgggrrrnnn',
    'rroorrggkggrrnnn',
    'rroorrggkggrrnnn',
    'rroorggyyyggrnnn',
    'rroorggykyggrnnn',
    ' roogggggggggnn',
    ' swsssssssssssf',
    ' ffffffffffffff',
    ' rroorrrnrrrnnn',
    '  rrrrnnnnnnnn',
    '    nnnnnnnn'
  ],
  charge:[
    '            y',
    '          o g o',
    '           gwg',
    '          ogygo',
    '          m o',
    '      uujjm',
    '  rrrrroorrrr',
    ' roooggggoorrr',
    'roorgwwwwgrrnn',
    'rorgrwwkwygrnn',
    'rorgrwwkwygrnn',
    'rorgrwkkwygrnn',
    'rnngrrryyygrnn',
    ' nnnrggrggrnnn',
    '  nnnrrrrrnnn',
    '    nnnnnnn'
  ],
  mine:[
    '      jjjjj',
    '    jaaaajjjm',
    '   jaafffffjjm',
    '  jafdddddddffm',
    ' mffdrdddddrddfm',
    'jafddrrdddrrddfm',
    'jfdddorrdrrdddffj',
    'jfddddorrrddddffm',
    'mfddddrrrordddffm',
    'mffddrrddrroddffj',
    ' jffdrdddddrdffm',
    '  jffffffffffjjm',
    '   jjmmmmmmjjjm',
    '     mmmjjmm'
  ],
  frost:[
    '       cc',
    '      cwwc',
    '    ccbwwbcc',
    '   cccwbbwwcc',
    '  cwwccbbccwic',
    ' cwbccwbbcccbic',
    ' cwbcccbbcccbic',
    'cwcbbbwwwwbbbiic',
    'cwcbbbwwwwbbbiic',
    ' ccbcccbbcccbib',
    ' ciccccbbccciib',
    '  ciicwbbwciib',
    '   ciibbbiibb',
    '    iiicciib',
    '      ibib',
    '       bb'
  ]
}
// Low, three-quarter views keep the cap, bands and trigger plate visible
// when these markers are seen only a dozen pixels wide on the board.
if(FO.flags.atlas)Object.assign(designs,{
  banana:[
    '          NN',
    '         jNM',
    '         gy',
    '        gyw',
    '        gyw',
    '       gyyg',
    '       gywj',
    '      gywwg',
    '  ggyywwwwyg  ggg',
    ' gyygJgyyggyyywygj',
    'gygj jgwwygjjggjNM',
    'jNM   gywgj',
    '     gyygj',
    '    gywgJ',
    '   gyygj',
    '  Nggjj',
    '  MM'
  ],
  charge:[
    '              g',
    '            J y  o',
    '             ywy',
    '           J gygo',
    '           aaJ g',
    '          4M',
    '        JJJffJJJ',
    '   JJJ8fyJIddIIJn',
    '  JhgJfdIIHddHHHG',
    '  JIIIddHHHffJJJr',
    '  nHHHffyJJddrrIn',
    ' JhhJJfdIIIddHHHG',
    ' JrrIIddHHHffJJII',
    ' nHHHHffJJJddrIIn',
    ' JJJJJfdrrIddHHHG',
    ' nrrIIddHHHGGG',
    '  HHHHGGGG'
  ],
  spent:[
    '      ff88fff',
    '   ff8ssssss88ff',
    '  8sw8sw8sw8sw88f',
    ' fss8fs8fs8fs8fffd',
    ' dffddfddfddfddffd',
    ' dfdfss8ss8ss8fffd',
    '  dff88f88f88ffdd',
    '    dffffffffdd',
    '       ddddd'
  ],
  barrel:[
    '     ssssss',
    '   swyyyyyyss',
    '  swajjjjjj44f',
    '  sja4444jjNNf',
    '  ff4jNNNNNNff',
    '  swssssssssf8',
    '  fff8888ffffd',
    '  uJOIIIuHHHHG',
    '  oJOIagyauHHG',
    '  JOIagkgguHHG',
    '  oOIggkgggIHG',
    '  JOagggggguHG',
    '  oIyyykggggHG',
    '  JIouuuIIIHHG',
    '  fswsss8888fd',
    '  ff888ffffffd',
    '  uOIIIIIHHHHG',
    '   uuHHHHHHHG',
    '     GGGGGG'
  ],
  beartrap:[
    '    ffsssssff',
    '   fswwwyssss8',
    '  fsw8ff8ffsf8f',
    '  sw  f 8  f s8',
    ' fsf    f    8ff',
    ' s8           8f',
    'fsf  8     8  8fd',
    'fs  ff4aaa4ff  fd',
    'ff   4ayyajN   fd',
    'dfs sjaagjjM s ff',
    ' 8sf 4j444M 8s8f',
    ' fsw  w f  fw8fd',
    '  8ssswsssss8fd',
    '   f888888fffd',
    '     fffffdd'
  ],
  mine:[
    '      ff88ff',
    '    f8ssss888f',
    '   8sw8888ff8ff',
    '  fs8ffdddddf8fd',
    ' fs8ddduJJuddfffd',
    ' f8dddJhwwJuddffd',
    ' f8dddJhggIuddfdd',
    ' dffdddJIruHdfddd',
    ' dfffdddddddfffdd',
    '  dff8ffff8ffddd',
    '  dddffffffddddd',
    '    dddddddddd'
  ],
  frost:[
    '        w',
    '       wwc',
    '       wcc',
    '      wccci',
    '   w  wccci',
    '   ccwcccwi  c',
    '   cwcwcwwicc',
    ' c  wccwwcici',
    ' cccciwwccib  c',
    '  cwwciwciibcc',
    '   wwwciciicc',
    '   cccwiiicc',
    '    biiciiib',
    '      bbibb'
  ]
})
const cache=new Map()
fine.prop=function(def,spent=false){
  const id=def?.id
  if(!Object.hasOwn(designs,id)||id==='spent')return null
  const key=spent&&id==='beartrap'?'spent':id
  if(cache.has(key))return cache.get(key)
  const rows=designs[key],cv=document.createElement('canvas')
  cv.width=cv.height=64
  const c=cv.getContext('2d'),scale=3
  const x0=Math.round(32-Math.max(...rows.map(r=>r.length))*scale/2)
  const y0=Math.round(32-rows.length*scale/2)
  for(const edge of FO.flags.painted?[false]:[true,false])rows.forEach((row,y)=>{
    for(let x=0;x<row.length;x++){
      if(row[x]===' ')continue
      c.fillStyle=fine.inks[edge?'k':row[x]]
      const a=x0+x*scale,b=y0+y*scale
      if(edge){
        c.fillRect(a-scale,b,3*scale,scale)
        c.fillRect(a,b-scale,scale,3*scale)
      }else c.fillRect(a,b,scale,scale)
    }
  })
  cache.set(key,cv)
  return cv
}
})(window.FO)
