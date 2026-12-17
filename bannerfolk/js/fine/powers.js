// Selector artwork only. The powers keep their own timing and effects.
(function(FO){
'use strict';
const art=FO.fine;
if(!art)return;
const icons={
  meteor:[
    '...................rr',
    '..................ro',
    '..............r..roo',
    '.............ro.rog',
    '..........r.roorogg',
    '.........rooogggyg..r',
    '........rooggggwy..r',
    '.....r.rogggywwyg.ro',
    '....roooggywwwyggoor',
    '...rogggywwyygggoor',
    '..roggywwyyggoooo',
    '.roggyGIIuGggog',
    '.rogGIouduIGogr',
    'rogGIoGdfGIIro',
    'rogIGdfddIuGr',
    'roGfdffddoG.r',
    'roGfssdoIdG',
    'roGffoIddG',
    '.roGfIddG',
    '..roGGGG',
    '...rrr'
  ],
  lightning:[
    '..........gggggggoo',
    '.........gyyyyyygo',
    '........gywwwwwgo',
    '........gywwwygo',
    '.......gywwwygo',
    '......gywwwygo',
    '.....gywwwygo',
    '.....gywwwgo',
    '....gywwwwyggggg',
    '...gywwwwwwwwygo',
    '..gyyyyyyyyyygo',
    '..ggggggyywygo',
    '.oooooogywygo',
    '......gywygo',
    '......gyygo',
    '.....gyygo',
    '.....gygo',
    '....gygo',
    '....ggo',
    '...ggo',
    '...go'
  ],
  freeze:[
    '.........wc',
    '.........wc',
    '......c..wc..c',
    '......ww.ww.ww',
    '...c...wwwwcw...c',
    '...wc...wwcc...cw',
    '...wc....wc....cw',
    'wc.wwc..cwwc..cww.cw',
    '.wwwwwwcwwwwcwwwwww',
    '...cicwwwwwwwwcic',
    '.....iiwwccwwii',
    '....cwwwwwwwwwwc',
    '.wwwwwccwwwwccwwwww',
    'ci.cwc..cwwc..cwc.ic',
    '...ci....wc....ic',
    '...ci...cwwc...ic',
    '...i...cwwwwc...i',
    '......cw.cw.wc',
    '......i..cw..i',
    '.........ci',
    '.........ci'
  ],
  mend:[
    '...DDDDD....DDDDD',
    '..DFFFFEE..DEEEEDD',
    '.DFwwFEEEDDEEEEEEDB',
    'DFwwFEEEEEEEEEEEEEDB',
    'DFwFEEEDDDDDDEEEEDDB',
    'DFFEEEEDwwwwDEEEEDDB',
    'DEEDDDDDwwwwDDDDDDDB',
    'DEEDwwwwwwwwwwwwDCCB',
    'BDEDwwwwwwwwwwwwCCCB',
    'BDDDwwwwwwwwwwwwCCCB',
    '.BCDDDDCwwwwCDDCCCB',
    '..BCDDDCwwwwCDCCCB',
    '...BCCCDwwwwDCCCB',
    '....BCCDDDDCCCCB',
    '.....BBCCCCCCBB',
    '......BBCCCCBB',
    '........BBBB',
    '.........BB'
  ]
};
const cache=new Map();
art.power=function(power){
  const id=typeof power==='string'?power:power?.id;
  if(cache.has(id))return cache.get(id);
  if(!Object.prototype.hasOwnProperty.call(icons,id))return null;
  const rows=icons[id],cv=document.createElement('canvas');
  cv.width=cv.height=24;
  const g=cv.getContext('2d'),x=12-Math.round(Math.max(...rows.map(r=>r.length))/2),y=12-Math.round(rows.length/2);
  for(const outline of FO.flags.painted?[false]:[true,false]){
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++){
        if(row[i]==='.')continue;
        g.fillStyle=art.inks[outline?'k':row[i]];
        if(outline){
          g.fillRect(x+i-1,y+j,3,1);g.fillRect(x+i,y+j-1,1,3);
        }else g.fillRect(x+i,y+j,1,1);
      }
    });
  }
  cache.set(id,cv);
  return cv;
};
})(window.FO);
