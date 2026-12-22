// The March · the same source, target and partner on the reward card,
// during pursuit and at contact. This layer never changes combat or RNG.
(function(FO){
'use strict';
const moves=FO.marchOpenings;
if(!moves)return;
const name=p=>FO.units[p.id].name;
const colors={down:'#ffcc76',bleed:'#ff9989'};
const verbs={pin:'pins',pounce:'pounces on',drain:'bites',cleave:'cleaves',strike:'strikes'};
const target=k=>k==='down'?'downed':'bleeding';
function pairs(crew,p){
  if(!p?.steps)return [];
  const options=[];
  for(const ally of crew){
    if(!ally.steps || p.uid===ally.uid)continue;
    for(const [giver,actor] of [[p,ally],[ally,p]]){
      for(const kind of moves.links(giver.id,actor.id)){
        const move=moves.profile(actor.id).move;
        const level=Math.min(p.steps,ally.steps);
        const link=actor===p ? (move==='pin'?'Pin':move==='pounce'?'Pounce on':move==='drain'?'Bite':
          move==='cleave'?'Cleave':'Strike')+' foes '+name(ally)+(kind==='down'?' drops':' wounds')
          : name(ally)+' '+verbs[move]+' '+target(kind)+' foes';
        options.push({ally,giver,actor,kind,level,link});
      }
    }
  }
  return options.sort((a,b)=>b.level-a.level||a.ally.uid-b.ally.uid);
}
// The same three distinct trained actors are required on the card
// and at contact. An offer can occupy any one of the three positions.
function chain(crew,p){
  if(!FO.flags.marchFinishers || !p?.steps)return;
  const all=[p,...crew.filter(q=>q.steps && q.uid!==p.uid)];
  for(const pin of all){
    if(moves.profile(pin.id).move!=='pin')continue;
    for(const bite of all){
      if(pin===bite || !moves.profile(bite.id).bite)continue;
      for(const u of all){
        if(u===pin || u===bite || (p!==u && p!==pin && p!==bite))continue;
        if(!moves.trio(u.id,pin.id,bite.id))continue;
        const down=moves.links(u.id,pin.id).includes('down');
        const team=[u,pin,bite];
        return {team,down,link:team.map(name).join(' → ')+' · '+(down?'Drop':'Wound')+' → pin → bite'};
      }
    }
  }
}
// Reuse the single line on a promotion. A pairing is only promised
// if the card enables it now or one more legal upgrade could do so.
function move(crew,p){
  const B=FO.marchBuilds;
  if(!B || !p?.steps)return;
  const links=B.links(crew,p);
  const S=FO.marchSpecialize,r=S?.role(p.id);
  if(r){
    const k=r.k,m=B.moves[k],T=FO.marchTradeoffs;
    const cost=T?T.exchangeText(p)+' for this form. ':'';
    const effect=cost+m.effect+(T?' Train both twice for faster reactions. ':' Train both twice. ')+S.upgrades[k];
    if(links.length){
      const {ally,level}=links[0];
      const plus={wall:'pin',down:'stun',bleed:'heal',heal:'shield'};
      const line=level>=4?m.name+' + '+plus[k]+' · ':m.name+' with ';
      if(T && level<4 && (p.steps>=2 || ally.steps>=2)){
        const q=p.steps>=2?ally:p;
        return {ally,kind:k,move:true,link:m.name+' · Train '+name(q)+' again',effect};
      }
      return {ally,kind:k,move:true,link:line+name(ally),effect};
    }
    // Give one concrete, available next step. A grey hint never lights up
    // a partner who is missing, nor promises a form on a later hand.
    const fits=id=>S.role(id)?.k===k && S.role(id).side!==r.side;
    for(const q of crew){
      if(q.uid===p.uid||q.steps)continue;
      const id=FO.treeChildren(q.id).find(fits);
      if(id)return {ally:q,example:id,kind:k,move:true,pending:true,
        link:m.name+' · Train '+FO.units[id].name,effect:name(q)+' → '+FO.units[id].name+'. '+effect};
    }
    return {kind:k,move:true,pending:true,link:m.name+' · Needs '+S.roles[k][1-r.side].toLowerCase(),effect};
  }
  const prior=crew[p.uid-1];
  const before=prior?.steps&&prior.id!==p.id?B.links(crew,prior).filter(l=>l.level):[];
  const same=(a,b)=>a.k===b.k&&a.ally.uid===b.ally.uid;
  const active=links.filter(l=>l.level);
  const chosen=active.find(a=>!before.some(b=>same(a,b)))||active[0];
  if(chosen){
    const {ally,k}=chosen,m=B.moves[k];
    return {ally,kind:k,move:true,link:m.name+' with '+name(ally),effect:m.effect};
  }
  if(before.length){
    const {ally,k}=before[0];
    return {ally,kind:k,move:true,lost:true,link:'Lose '+B.moves[k].name+' with '+name(ally)};
  }
  for(const l of links){
    const {ally,k}=l;
    const train=(a,b)=>FO.treeChildren(a.id).some(id=>
      B.links([b],{...a,id,steps:a.steps+1}).some(q=>q.k===k&&q.level));
    if(train(p,ally)&&train(ally,p)){
      const m=B.moves[k];
      return {ally,kind:k,move:true,pending:true,link:'Train either again for '+m.name,
        effect:'With '+name(ally)+'. '+m.effect};
    }
  }
}
function preview(crew,p){
  const build=move(crew,p);
  if(build&&(FO.marchSpecialize||!build.pending))return build;
  const trio=chain(crew,p);
  if(trio)return trio;
  const prior=crew[p.uid-1];
  if(prior?.steps && prior.id!==p.id && chain(crew,prior))
    return {lost:true,ally:prior,link:'Ends pin → bite'};
  const links=pairs(crew,p);
  if(links.length)return links[0];
  if(build)return build;
  const old=crew[p.uid-1];
  if(!old?.steps || old.id===p.id)return;
  const previous=pairs(crew,old)[0];
  if(previous)return {...previous,lost:true,link:'Ends follow-up with '+name(previous.ally)};
}
function path(crew,p,id){
  const next={uid:p.uid,id,steps:(p.steps||0)+1};
  const build=move(crew,next);
  if(build&&(FO.marchSpecialize||!build.pending))return build.link;
  if(chain(crew,next))return 'Pin → bite';
  if(chain(crew,p))return 'Ends pin → bite';
  const match=pairs(crew,next)[0];
  if(match)return moves.names[match.kind]+' · '+name(match.ally);
  const lost=pairs(crew,p)[0];
  if(lost)return 'Ends '+moves.names[lost.kind].toLowerCase()+' follow-up';
}
// A recruit cannot respond yet. If one specific next promotion will
// connect, name it in the space already used for the next branch.
function prospect(crew,p,children){
  const paths=[];
  for(const id of children){
    if(chain(crew,{uid:p.uid,steps:1,id}))return FO.units[id].name+' · Pin → bite';
    const match=pairs(crew,{uid:p.uid,steps:1,id})[0];
    if(match)paths.push(FO.units[id].name+' + '+name(match.ally));
  }
  return paths.length===1 ? paths[0] : '';
}
function note(node,link) {
  node.classList.add('march-pair');
  if(link.team){
    node.classList.add('march-trio');
    node.setAttribute('aria-label',link.link);
    link.team.forEach((p,i)=>{
      if(i)node.append('›');
      const step=document.createElement('span'),img=FO.tokenImg(FO.units[p.id],1);
      img.alt=name(p);
      step.append(img,[link.down?'Drop':'Wound','Pin','Bite'][i]);
      node.append(step);
    });
    return;
  }
  if(link.lost)node.classList.add('waiting');
  if(link.move){
    node.dataset.move=link.kind;
    node.title=link.effect||link.link;
    if(link.pending)node.classList.add('march-training');
  }
  if(!link.ally){node.append(link.link);return;}
  const img=FO.tokenImg(FO.units[link.example||link.ally.id],1);
  img.alt=link.pending?FO.units[link.example||link.ally.id].name:'';
  node.append(img,link.link);
}
FO.openingCues={chain,pairs,preview,path,prospect,note,draw};

// A downward pair of gold notches marks a knockdown. A red split stroke
// marks a wound. Repeat the mark at impact, then let the art take over.
const w=FO.world, marks=[];
FO.on('start',()=>{marks.length=0;});
FO.on('reset',()=>{marks.length=0;});
FO.on('march-opening',(u,v,t,k)=>{
  const wide=FO.flags.marchFinishers && k==='down' && v.def.attack.sweep;
  marks.push({u,v,t,k,wide,start:w.time,reply:v.reply});
});
FO.on('march-follow',(u,v,t,k)=>{
  const item=marks.find(m=>m.u===u&&m.v===v&&m.t===t&&!m.end);
  if(item)Object.assign(item,{end:w.time,x:t.x,y:t.y-t.def.r*.22,face:t.x<v.x?-1:1});
});
function draw(g,z,reduced){
  const now=w.time;
  g.save();
  for(let j=marks.length-1;j>=0;j--){
    const m=marks[j],down=m.k==='down',age=now-m.start,hit=now-m.end;
    const airborne=m.v.def.attack.range && age<1.36 && FO.actionOf(m.v)?.opening===m.reply;
    if(hit>.4 || age<0 || (!m.end && !airborne && m.v.reply!==m.reply)){marks.splice(j,1);continue;}
    const color=colors[m.k],r=m.t.def.r;
    const x=m.end?m.x:m.t.x,y=m.end?m.y:m.t.y;
    const size=Math.max(1.2,2.6/z);
    function pixel(a,b,w,h,c){
      g.fillStyle=c;
      g.fillRect(Math.round(a*z)/z,Math.round(b*z)/z,w*size,h*size);
    }
    g.globalAlpha=m.end?Math.max(0,1-hit/.4):.94;
    if(m.reply.chain){
      // Opposed stakes lock at the victim's feet. Two ivory fangs
      // close on the real contact frame, then break into red sparks.
      const rise=reduced?0:Math.max(0,1-age/.12)*r*.45;
      const foot=y+r*.65,edge=r*.77;
      for(const sign of [-1,1]){
        for(let i=0;i<4;i++){
          const tx=x+sign*(edge+size*i*.48)-size*.6;
          const ty=foot-size*i-rise;
          pixel(tx,ty+size,1.6,1.35,'#2c2230');
          pixel(tx,ty,1.4,1.25,i===3?'#fff4d5':'#ffb358');
        }
        if(!m.end || hit<.16){
          const drop=m.end&&!reduced?Math.min(1,hit/.09):0;
          const top=y-r*(1.92-drop*.8)-size*3;
          for(let i=0;i<3;i++){
            const tx=x+sign*(2.2-.35*i)*size-.8*size;
            pixel(tx,top+size*(i+1),1.8-i*.28,1.5,'#783335');
            pixel(tx,top+size*i,1.8-i*.28,1.4,'#fff3ce');
          }
        }
      }
      if(!m.end && !reduced){
        const v=m.v;
        for(let i=1;i<=3;i++){
          const a=Math.min(1,i*.09/Math.max(age,.22));
          pixel(v.x+(m.reply.x-v.x)*a,v.y+(m.reply.y-v.y)*a+v.def.r*.6,1.5,1,i===1?'#ffdfaa':color);
        }
      }
    }else if(!m.end || hit<.15){
      const top=y-1.7*r-size*7-(reduced?0:3*Math.max(0,1-age/.14));
      for(const shade of [true,false]){
        const c=shade?'#291e26':color,b=top+(shade?size:0);
        for(let i=0;i<3;i++){
          if(down){
            for(const dir of [-1,1])pixel(x+(dir*(2-i)-.65)*size,b+i*size,1.4,1.6,c);
          }else for(const offset of [-2,1])pixel(x+(offset-i*.6)*size,b+i*size,1.1,2,c);
        }
      }
      if(!m.end){
        // Two small flecks behind the pursuing feet, no line across a crowd.
        const p=m.v;
        for(const n of [1,2]){
          const a=Math.min(.98,n*.13/Math.max(.16,age));
          pixel(p.x+(m.reply.x-p.x)*a,p.y+(m.reply.y-p.y)*a+p.def.r*.7,n===1?2:1,1,color);
        }
      }
    }
    if(m.end && !reduced){
      const d=Math.sqrt(hit/.4);
      if(m.wide && hit<.26){
        // Short, stepped sweep across the impact area. Keep the centre
        // clear so the sprite and target stay visible under the arc.
        for(let i=0;i<18;i++){
          const f=i/17,angle=-1.32+2.64*f;
          if(f>d*1.9 || f<d*1.65-.94)continue;
          const radius=22+34*d;
          const xx=x+m.face*(Math.cos(angle)*radius-12),yy=y+Math.sin(angle)*radius*.73;
          pixel(xx,yy,2.1,1.4,'#ec974e');
          pixel(xx-m.face*size,yy,1.7,1.45,'#ffe5a4');
        }
      }
      for(let i=0;i<9;i++){
        const q=(i-4)/4;
        if(down) {
          const a=x+q*(r+18)*d,b=y+(.4+Math.abs(q)*.2)*r-Math.sin(Math.PI*d)*(4+(i%3)*3);
          pixel(a,b,1.6,1,i%2?color:'#fff0b1');
        }else{
          const dx=(4+d*(r+17))*(1-q*q*.5);
          pixel(x+dx*m.face,y+q*(r+6)*d,1,1.5,i%2?color:'#ffdbc0');
        }
      }
    }
  }
  g.restore();
}
})(window.FO);
