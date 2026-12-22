// March landmarks. All coordinates come from the current objective, and all
// animation uses the battle clock. Never advance game state while painting.
(function(FO){
'use strict';
if(!FO.flags.marchObjectives)return;
const {abs,sin,cos,PI,max,min,round,floor}=Math;
const tau=2*PI,sat=v=>max(0,min(1,v));
const shade='#221f32',stone='#6d6473',bronze='#a35f3a',gold='#ffc466',ivory='#fff3c1',
  darkRed='#803438',coral='#ff7750',jade='#227e75',mint='#90ffcf';
function box(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(round(x),round(y),w,h);
}
function glyph(c,x,y,s,art,colors) {
  const left=round(x-art[0].length*s/2),top=round(y-art.length*s/2);
  for(let j=0;j<art.length;j++){
    const row=art[j];
    for(let i=0;i<row.length;){
      let end=i+1;
      while(row[i]===row[end])end++;
      const ink=colors[row[i]];
      if(ink)box(c,left+i*s,top+j*s,(end-i)*s,s,ink);
      i=end;
    }
  }
}
// The March canvas sits above sprites. Leave holes in ground markings
// beneath feet and through the body of a passing fighter.
function occupied(x,y,z,pad=0) {
  for(const u of FO.world.units){
    if(!u.alive || u.under || (u.carried&&!u.riding))continue;
    const r=u.def.r*z;
    if(abs(x-u.x*z)>r*1.15+pad)continue;
    const dy=y-(u.y-(u.z||0))*z;
    if(dy>-r*2.1-pad && dy<r*.9+pad)return true;
  }
  return false;
}
const check=[
  '...aaaaa...','.aabbbbbaa.','.abbbbbbca.','abbbbbbccba','abccbbccbba',
  'abbccccbbba','.abbccbbba.','.abbbbbbba.','..aabbbaa..','....aaa....'
];
// A forked silk streamer on an iron-shod waypost. Each pole is planted
// exactly on the line that scores a crossing.
function post(c,x,y,z,s,t) {
  c.save();
  if(occupied(x+4*s,y-12*s,z,8*s))c.globalAlpha*=.5;
  c.translate(round(x),round(y));c.scale(s,s);
  box(c,-9,-1,15,2,'#221f3255');
  box(c,-6,0,10,2,'#221f3277');
  box(c,-1,-25,3,24,shade);
  box(c,0,-24,1,22,bronze);
  box(c,-2,-6,5,5,shade);
  box(c,-3,-3,7,4,shade);
  box(c,-1,-5,3,3,stone);
  box(c,1,-5,1,3,'#dec2a0');
  box(c,-2,-2,5,1,'#d49e71');
  for(let i=0;i<16;i++){
    const h=round(sin(t*4-i*.45)*i*.076);
    const cut=max(0,i-11),a=i+2;
    const face=i>7&&i<12?bronze:'#ce6728';
    if(cut){
      // The fork has a narrow ridge of light on each fold.
      box(c,a,-24+h,1,5-cut,gold);
      box(c,a,-23+h,1,5-cut,face);
      box(c,a,-19+h+cut,1,6-cut,darkRed);
      box(c,a,-19+h+cut,1,5-cut,gold);
      continue;
    }
    box(c,a,-24+h,1,11,darkRed);
    box(c,a,-24+h,1,10,gold);
    box(c,a,-23+h,1,8,face);
    if(i>=3&&i<=6)for(const dir of [-1,1])
      box(c,a,-20+h+dir*(6-i),1,2,ivory);
  }
  box(c,0,-29,1,5,shade);box(c,-1,-28,3,3,bronze);
  box(c,0,-28,1,4,gold);box(c,0,-28,1,2,ivory);
  c.restore();
}
function chevron(c,x,y,s,dir,color,accent) {
  for(let j=-4;j<=4;j++){
    const dx=x-dir*abs(j)*s;
    box(c,dx-2*s,y+j*s,s*5,s,shade);
    box(c,dx-s,y+j*s,s*3,s,color);
    box(c,dx,y+j*s,s,s,accent);
  }
}
function crossing(c,p,z,s,time) {
  const x=p.line*z,mid=p.y*z;
  const m=c.getTransform(),height=c.canvas.height/m.d;
  for(let i=-20;i<=20;i++){
    const y=mid+i*z*20;
    if(occupied(x,y,z,3*s))continue;
    const sy=y+m.f/m.d;
    c.globalAlpha=sat((min(sy,height-sy)-48)/80);
    box(c,x-1-s,y-3*s,2*s+2,s*6,shade+'a6');
    box(c,x-s,y-3*s,2*s,s*5,gold);
    box(c,x-s,y-3*s,2*s,s,ivory);
  }
  c.globalAlpha=1;
  for(const k of [-1,1])post(c,x,mid+k*116*z,z,s,time+k*.6);
  const t=(time*.54+.4)%1;
  for(let i=0;i<2;i++){
    const a=x+(11+i*7)*s;
    if(!occupied(a,mid,z,6*s))chevron(c,a,mid,s,1,gold,(t<.5)===(i===0)?ivory:bronze);
  }
  for(const u of p.crossed){
    if(!u.alive || u.under)continue;
    glyph(c,u.x*z,(u.y-u.def.r*2.1-(u.z||0))*z-6*s,s,check,{a:shade,b:jade,c:mint});
  }
}
const bullseye=[
  '......a......','....aabaa....','..aabbbccaa..','..abddbddca..',
  '.abdddddddba.','.abddcccddba.','abbbdcccdcbba','.abddcccddba.',
  '.abdddddddba.','..abddbddba..','..aabbbbbaa..','....aabaa....',
  '.....aba.....','......a......'
];
function siege(c,p,z,s,time){
  for(const u of p.engines){
    if(!u.alive || u.under)continue;
    const x=u.x*z,foot=(u.y-(u.z||0))*z,r=u.def.r*z;
    const y=foot-r*1.9-s*(10+round(sin(time*3.5)));
    glyph(c,x,y,s,bullseye,{a:shade,b:gold,c:ivory,d:darkRed});
    // Leader targeting already adds a bar and four brackets.
    if(FO.marchLeader?.target===u)continue;
    const half=max(11,round(r*.8)),w=half*2,h=max(3,s*2),base=foot+r*1.1+5;
    box(c,x-half-1,base-1,w+2,h+2,shade);
    box(c,x-half,base,w,h,darkRed);
    const hp=max(1,round(sat(u.hp/u.maxHp)*w));
    box(c,x-half,base,hp,h,coral);
    box(c,x-half,base,hp,1,gold);
  }
}
// Show both directions of the pincer at deployment. Once contact begins
// the time remaining in the HUD is enough. No permanent enemy labels.
function ambush(c,p,z,s,time) {
  const wings=p.wings.filter(u=>u.alive);
  const front=FO.world.units.filter(u=>u.alive && u.team===0 && !p.wings.includes(u));
  for(const group of [wings,front]){
    if(!group.length)continue;
    const dir=group===wings?1:-1;
    const sorted=group.slice().sort((a,b)=>a.y-b.y);
    const anchors=group.length>=4?[sorted[0],sorted[sorted.length-1]]:[sorted[floor(group.length/2)]];
    c.globalAlpha=sat(4-time);
    for(const u of anchors){
      const x=u.x*z+dir*(u.def.r*z*1.2+12*s),y=(u.y-u.def.r*.3)*z;
      if(occupied(x+dir*s*4,y,z,s*4))continue;
      const t=round(sin(time*4)*1.4);
      chevron(c,x+dir*t*s,y,s,dir,darkRed,coral);
      chevron(c,x+dir*(t+7)*s,y,s,dir,coral,ivory);
    }
  }
}
// Paired halves of a gold diamond ignite as the required defenders arrive.
// The inner band measures the time held, even after a fighter is pushed out.
const stoneArt=[
  '.....ddd.....','....deeed....','...dffeefd...','...affggga...',
  '..dfffgggga..','..afbbcccga..','..afabccaga..','..agabccaga..',
  '..agggggaaa..','.addffffggga.','aaffhhfggggaa','agghgggggaaaa',
  'aaaaggggaaa..'
];
function stand(c,p,z,s,time,planning) {
  const x=p.x*z,y=p.y*z,r=p.r*z;
  const inside=planning?p.allies.filter(u=>Math.hypot(u.x-p.x,u.y-p.y)<=p.r):p.inside;
  const red=planning?FO.world.units.filter(u=>u.team===0 && Math.hypot(u.x-p.x,u.y-p.y)<=p.r).length:p.occupied;
  const held=inside.length>=2 && inside.length>=red,progress=sat(p.count/p.goal);
  const steps=4*max(12,round(tau*r/(16*s)));
  for(let i=0;i<steps;i++){
    const t=i/steps,a=t*tau-PI/2,dx=cos(a),dy=sin(a);
    const X=x+dx*r,Y=y+dy*r;
    if(occupied(X,Y,z,s))continue;
    const lit=t<progress,k=i%4?1:2;
    box(c,X-s*k-1,Y-s*k-1,2*s*k+2,2*s*k+2,shade+'91');
    box(c,X-s*k,Y-s*k,2*s*k,2*s*k,lit?mint:k===2?gold:'#d7b16bb3');
    if(k===2)box(c,X-s,Y-s,2*s,s,lit?ivory:bronze);
  }
  const palette={a:shade,b:inside.length?ivory:bronze,c:held?mint:gold,d:'#d3aa73',
    e:held?ivory:gold,f:'#ae9383',g:'#5e5364',h:'#887478'};
  for(let i=0;i<4;i++){
    const a=i*PI/2,X=x+cos(a)*(r+4*s),Y=y+sin(a)*(r+4*s);
    if(occupied(X,Y-4*s,z,8*s))continue;
    box(c,X-10*s,Y,15*s,3*s,shade+'56');
    box(c,X-7*s,Y+s,13*s,2*s,shade+'66');
    glyph(c,X,Y-4*s,s,stoneArt,palette);
    if(held){
      const t=(time*.8+i*.3)%1;
      box(c,X-s+round(sin(t*tau)*s),Y-(12+4*t)*s,s,s,mint);
    }
  }
  for(const u of inside){
    const X=u.x*z,Y=(u.y+u.def.r*.95)*z+3*s;
    box(c,X-3*s,Y-s,6*s,3*s,shade);
    box(c,X-2*s,Y,4*s,s,held?mint:gold);
  }
}
function draw(c,z,reduced,p,phase) {
  if(!p || !['choice','ready','fight','paused'].includes(phase))return;
  const planning=phase==='choice'||phase==='ready',t=planning?0:FO.world.time;
  const s=max(1,min(3,round(z*1.35)));
  c.save();
  const m=c.getTransform();
  c.setTransform(m.a/z,0,0,m.d/z,round(m.e),round(m.f));
  c.globalAlpha=1;
  const time=reduced?0:t;
  const badge=z<.8?1:z<2.1?2:3;
  if(p.kind==='breakthrough')crossing(c,p,z,s,time);
  if(p.kind==='siege')siege(c,p,z,badge,time);
  if(p.kind==='stand')stand(c,p,z,s,time,planning);
  if(p.kind==='ambush' && t<4)ambush(c,p,z,badge,time);
  c.restore();
}
FO.objectiveFx={draw};
})(window.FO);
