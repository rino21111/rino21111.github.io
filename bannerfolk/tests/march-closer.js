// Closer fights (?closer=off): bigger armies, three Regroups a chapter, and an
// enemy that comes back thinner.
'use strict';
const assert=require('node:assert/strict');
const {engine}=require('../lab/discovery');
let n=0;const ok=(v,t)=>{assert(v,t);n++;};
const copy=a=>JSON.parse(JSON.stringify(a));
const {F}=engine('answers');
process.env.CLOSER='off';const plain=engine('answers').F;delete process.env.CLOSER;
const {marchCloser:K,marchStrategy:S,marchFields:M,discovery:D}=F;
ok(K&&!plain.marchCloser,'only with the flag');

const all=D.clean({known:F.unitList.map(u=>u.id),battles:60}),snap=D.snapshot(all);
const cost=(G,l)=>l.foes.reduce((t,p)=>t+G.units[p.id].cost,0);
const field=(G,f,seed)=>G.marchFields.route(f,seed,G.discovery.snapshot(all));
// Bigger, by about what the numbers say, and never on the first field.
for(const [f,k] of [[3,K.tune.open],[8,K.tune.mid],[17,K.tune.deep],[24,K.tune.deep]]){
  let a=0,b=0;
  for(let i=0;i<40;i++){a+=cost(plain,field(plain,f,70+i));b+=cost(F,field(F,f,70+i));}
  ok(Math.abs(b/a/k-1)<.06,'field '+f+' is '+(b/a).toFixed(2)+' times the size, not '+k);
}
ok(cost(F,field(F,1,9))===cost(plain,field(plain,1,9)),'the first field is as it was');

// Coming back: the same land, fewer each time, never the boss, same marked group.
const share={1:[],2:[],3:[]};
for(let i=0;i<240;i++){
  const f=2+i%34,seed=3000+i,land=field(F,f,seed),s={seed,field:f},before=JSON.stringify(land);
  ok(K.muster(s,land)===land,'a first try meets all of them');
  let last=land.foes;
  for(let t=1;t<=3;t++){
    const next=K.muster({...s,tried:t},land);
    assert.equal(JSON.stringify(next),JSON.stringify(K.muster({...s,tried:t},copy(land))),'the same ones after a reload');
    assert(next.foes.every(p=>last.some(q=>q.x===p.x&&q.y===p.y&&q.id===p.id)),'nobody new turns up');
    assert(next.foes.length>=2||next.foes.length===land.foes.length);
    if(land.bossId)assert(next.foes.some(p=>p.id===land.bossId),'the boss comes every time');
    assert.equal(S.threats(next)[0].id,S.threats(land)[0].id,'the cards still answer it');
    assert.equal(next.away,land.foes.length-next.foes.length);
    share[t].push(1-cost(F,next)/cost(F,land));
    last=next.foes;
  }
  assert.equal(JSON.stringify(land),before,'the land itself is not changed');
}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
for(const t of [1,2,3])ok(Math.abs(mean(share[t])-t*K.tune.away)<.05,t+' losses: '+(100*mean(share[t])).toFixed(0)+'% stay away');
ok(share[1].filter(v=>v===0).length<240*.12,'nearly every field gets easier after one loss: '+share[1].filter(v=>v===0).length+' do not');

// Counting them, and saves from before there were three.
const s={regroup:K.full()};
for(let i=K.tune.tries-1;i>=0;i--){K.lost(s);assert.equal(s.regroup,i);assert.equal(s.tried,K.tune.tries-i);}
K.lost(s);ok(s.regroup===0,'never below none');
ok(K.left(true)===K.tune.tries&&K.left(undefined)===K.tune.tries&&K.left(false)===0&&K.left(99)===K.tune.tries&&K.left(-1)===0&&K.left(2)===2,'old saves');
console.log('march-closer: '+n+' checks passed');
