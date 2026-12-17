// The combat readout is separate from the field so it stays sharp through
// heat, flashes, shake and camera changes.
(function(FO){
'use strict';
const fine=FO.fine;
if(!fine)return;
const {round,min,max,abs,sin,PI}=Math,W=FO.world,I=fine.inks;

// Each column covers seven rows, with the low bit at the top. Build whole
// words at native resolution once, including a one-pixel shadow and keyline.
const alphabet={
 A:'7e0909097e',B:'7f49494936',C:'3e41414122',D:'7f4141413e',E:'7f49494941',
 F:'7f09090901',G:'3e41495132',H:'7f0808087f',I:'417f41',J:'2040413f01',
 K:'7f08142241',L:'7f404040',M:'7f020c027f',N:'7f0408107f',O:'3e4141413e',
 P:'7f09090906',Q:'3e4151215e',R:'7f09192946',S:'2649494932',T:'01017f0101',
 U:'3f4040403f',V:'1f2040201f',W:'7f2018207f',X:'6314081463',Y:'0304780403',Z:'6151494543',
 0:'3e4549513e',1:'42437f4040',2:'6251494946',3:'2241494936',4:'1814127f10',
 5:'2745454539',6:'3e49494930',7:'0171090503',8:'3649494936',9:'064949493e',
 '!':'5f','?':'0201590502',' ':'0000','-':'080808','+':'08083e0808','.':'60',
 "'":'03','×':'2214081422','%':'2313086462','/':'2010080402'
};
const cache=new Map();
function lettering(text,numeric){
  let cv=cache.get(text);
  if(cv)return cv;
  const cols=[];
  for(const ch of text){
    const bits=alphabet[ch];if(!bits)return;
    for(let i=0;i<bits.length;i+=2)cols.push(parseInt(bits.slice(i,i+2),16));
    cols.push(0)
  }
  cv=document.createElement('canvas');cv.width=cols.length+1;cv.height=10;
  const g=cv.getContext('2d');
  for(let pass=0;pass<2;pass++)for(let i=0;i<cols.length;i++)for(let j=0;j<7;j++){
    if(!(cols[i]&(1<<j)))continue;
    if(!pass){g.fillStyle=I.k;g.fillRect(i,j,3,4)}
    else{
      g.fillStyle=j<2?'#fffff1':numeric?(j<5?'#ffe592':'#ffb951'):(j<5?'#fff5d5':'#edd9af');
      g.fillRect(i+1,j+1,1,1)
    }
  }
  if(cache.size>=180)cache.clear();
  cache.set(text,cv);
  return cv
}
const quiet=/^(?:AA+H*|MISS|WHOOPS|MISSED|OOF|CRASH|!+|OW|OUCH|HUH|[?.]+)$/;
const labels=new WeakMap(),occupied=[],pending=[];
function register(f){
  const text=String(f.str).toUpperCase().replace(/’/g,"'");
  const numeric=/^\d+$/.test(text);
  if(!text||quiet.test(text)||(numeric&&+text<100&&!fine.bars&&W.units.length>55))return null;
  if(/^[♪♫ ]+$/.test(text))return {note:true};
  const img=lettering(text,numeric);
  return {img,text,numeric,width:img?.width||text.length*6}
}
// Give each number or name a permanent lane on its first frame. Once
// placed it won't jump just because another label fades or the camera moves.
function place(label,f){
  const w=label.width*(label.numeric?.95:.78);
  // In a packed line, prefer the clearer of two nearby lanes above the
  // action. Keep the chosen height as the text rises through later hits.
  const crowded=fine.melee?.densityAt(f.x,f.y-8)>.35;
  let best=Infinity;
  for(let i=crowded?1:0;i<(crowded?3:2);i++){
    const y=f.y-8-i*19;
    if(occupied.some(o=>abs(o.y-y)<17&&abs(o.x-f.x)<w+o.w+4))continue;
    const cost=crowded?fine.melee.densityAt(f.x,y)+i*.12:0;
    if(cost>=best)continue;
    best=cost;label.offset=8+i*19;label.w=w;label.y=y;label.x=f.x;label.crowded=crowded
  }
  if(best===Infinity)label.hidden=true;
  else occupied.push(label)
}
function icon(c,f,kind,k){
  if(kind==='💚')kind='+';
  const cv=kind==='+'?null:FO.glyphSprite(kind,f.size||12);
  const s=round((cv?.px||11)*(fine.vfx.reduced?1:1+.19*sin(min(1,(1-k)*4)*PI)));
  const x=round(f.x-s*.5),y=round(f.y-s*.5);
  c.globalAlpha=min(1,k*3);
  if(cv)c.drawImage(cv,x,y,s,s);
  else{
    const p=max(1,round(s*.29)),d=round((s-p)*.5);
    c.fillStyle='#133340';c.fillRect(x-1,y+d-1,s+2,p+2);c.fillRect(x+d-1,y-1,p+2,s+2);
    c.fillStyle='#94ffc2';c.fillRect(x,y+d,s,p);c.fillRect(x+d,y,p,s)
  }
}
fine.labels=function(c,z,visible){
  c.save();c.imageSmoothingEnabled=false;
  occupied.length=pending.length=0;
  for(const f of W.fx){
    if(f.kind==='glyph'){
      if(visible(f.x,f.y,f.size*2))icon(c,f,f.g,f.life/f.max);
      continue
    }
    if(f.kind!=='text'&&f.kind!=='call'||!visible(f.x,f.y,98))continue;
    let label=labels.get(f);
    if(label===undefined){label=register(f);labels.set(f,label)}
    if(!label||label.hidden)continue;
    if(label.note){icon(c,f,'🎵',f.life/f.max);continue}
    if(label.offset){label.y=f.y-label.offset;occupied.push(label)}
    pending.push(f)
  }
  // Earlier labels get first claim even when the FX pool swaps its tail.
  pending.sort((a,b)=>(a.life-a.max)-(b.life-b.max));
  for(const f of pending){
    const l=labels.get(f);
    if(!l.offset)place(l,f);
    if(l.hidden)continue;
    const k=f.life/f.max,t=1-k;
    const pop=fine.vfx.reduced?0:sin(PI*min(1,t*4));
    const s=min(2.15,max(1.25,(l.numeric?1.8:1.53)/Math.sqrt(z)))*(l.crowded?.86:1+.13*pop);
    const w=round(l.width*s),h=round(10*s),x=round(f.x),y=round(l.y-pop*3);
    c.globalAlpha=min(1,k*4.5);
    if(l.img)c.drawImage(l.img,x-round(w*.5),y-round(h*.5),w,h);
    else{
      c.font='bold '+round(8*s)+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.lineWidth=3;c.strokeStyle=I.k;c.strokeText(l.text,x,y);c.fillStyle=I.w;c.fillText(l.text,x,y)
    }
  }
  c.restore()
};

// Remember only the health lost in the current exchange. Follow-up blows
// extend a short amber segment, healing overtakes it without a second pulse.
const hits=new WeakMap();
FO.on('hit',(u,damage)=>{
  const h=hits.get(u),previous=min(u.maxHp,u.hp+damage);
  const from=h&&W.time-h.at<.14?max(previous,h.from):previous;
  hits.set(u,{at:W.time,from})
});
fine.bar=function(c,u,y,w,h){
  const t=hits.get(u),age=t?W.time-t.at:1;
  const x=round(u.x-w*.5),n=max(1,round(w*max(0,u.hp)/u.maxHp));
  y=round(y);h=round(h);w=round(w);
  c.fillStyle=I.k;c.fillRect(x-1,y-1,w+2,h+2);
  c.fillStyle='#483449';c.fillRect(x,y,w,h);
  if(age>=0&&age<.53&&!fine.vfx.reduced){
    const trail=min(1,(.53-age)/.35);
    c.fillStyle=age<.105?I.w:I.g;
    c.fillRect(x,y,round(n+(t.from/u.maxHp*w-n)*trail*trail),h)
  }
  c.fillStyle=FO.teams[u.team].color;c.fillRect(x,y,n,h);
  if(h>=3){c.fillStyle='#fff5d559';c.fillRect(x,y,n,1)}
};
})(window.FO);
