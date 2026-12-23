// The Answer (?answers=on): what the mark, the cards and the fight agree on.
'use strict';
const assert=require('node:assert/strict');
const {engine,battle}=require('../lab/discovery');
let n=0;const ok=(v,t)=>{assert(v,t);n++;};
const copy=a=>JSON.parse(JSON.stringify(a));
// The odds by points, on each card. tests/march-forecast.js has the word that replaced them.
process.env.FORECAST='off';
const plain=engine('tradeoffs').F,{F}=engine('answers');
// This rule's own sizes: tests/march-closer.js covers what is added on top.
process.env.CLOSER='off';const alone=engine('answers').F;delete process.env.CLOSER;
const {marchAnswers:A,marchStrategy:S,marchCompany:C,marchFields:M,discovery:D,world:w}=F;
ok(!plain.marchAnswers,'off without the flag');
ok(F.marchTradeoffs,'includes the partnerships');

// Enemies: the same field, larger, and only with the flag.
const p0=D.clean({known:F.unitList.map(u=>u.id),battles:40});
{
  let a=0,b=0;
  for(let i=0;i<40;i++){
    const f=2+i%4,cost=(G)=>G.marchFields.route(f,900+i,G.discovery.snapshot(p0)).foes.reduce((t,q)=>t+G.units[q.id].cost,0);
    a+=cost(plain);b+=cost(alone);
  }
  ok(b>a*1.1&&b<a*1.3,'ordinary fields are about a fifth bigger, '+(b/a).toFixed(2));
}
ok(A.foe(1)===1,'the first field is not touched');

// Every line of every tree answers exactly one kind, and each kind has a name.
for(const id of F.discoveryCompany.recruits){
  ok(A.calls[A.kind(id)],id);
  for(const b of F.trees[F.units[id].tree.base].branches)
    assert.equal(new Set(F.trees[F.units[id].tree.base][b].map(q=>A.kind(q))).size,1,id+' '+b+' keeps one answer all the way up');
}
for(const k in A.calls)ok(A.calls[k].target&&A.calls[k].label&&A.calls[k].rule,k);

// Hands: an answer is dealt unless a promoted fighter already covers the mark.
let open=0,met=0,covered=0,both=0;
for(let i=0;i<60;i++){
  const rand=F.battleStream(i+77),profile=D.clean(i%2?{known:F.unitList.map(u=>u.id),battles:112}:{battles:4});
  const s={seed:i+500,history:[],discovery:D.snapshot(profile)};
  s.crew=C.starts(s.seed,s.discovery)[0].crew;
  for(let f=2;f<=34;f++){
    s.field=f;
    const land=M.route(f,s.seed,s.discovery),before=JSON.stringify(s),hand=C.options(s,land);
    assert.equal(JSON.stringify(s),before,'dealing changes nothing');
    assert.equal(JSON.stringify(hand),JSON.stringify(C.options(JSON.parse(before),land)),'and repeats');
    assert.equal(new Set(hand.map(o=>o.id)).size,hand.length);
    assert(hand.some(o=>!o.uid),'always a recruit');
    const lit=hand.filter(o=>A.answer(o.id,land));
    const held=A.holder(s.crew,land,f);
    if(held)covered++;
    else{open++;if(lit.length)met++;if(lit.length&&lit.length<hand.length)both++;}
    for(const o of hand){
      const chip=A.badge(s.crew,o,land,f);
      assert.equal(!!chip?.now,!held&&lit.includes(o),'the chip is the rule');
      if(chip)assert.equal(chip.until,A.until(o),'and says how long it lasts');
      if(chip&&!chip.now)assert(chip.until>=f,'an answer that has lapsed is no use on a card');
    }
    const card=hand[Math.floor(rand()*hand.length)];
    s.hand=hand.map(o=>o.id);C.apply(s,card,hand);
    D.enter(profile,s,land);s.discovery=D.snapshot(profile,s.discovery,f+1);
  }
}
ok(met/open>.9,'an answer in reach: '+met+' of '+open);
ok(both/open>.7,'and another card beside it: '+both);
ok(covered>50,'promotions cover later marks: '+covered);

// The fight: who leads, against whom, and for how long.
function set(pick,steps,foe,count,others=[]){
  F.marchLeader.clear();F.clearField();w.nextId=1;
  const crew=[pick,...others.map(o=>o[0])].map((id,i)=>({uid:i+1,id,steps:i?others[i-1][1]:steps,joined:1,x:560,y:360+i*60}));
  for(const p of crew){const u=F.spawn(p.id,p.x,p.y,1);u.tag=p.uid;C.train(u,p);}
  for(let i=0;i<count;i++)F.spawn(foe,650,330+i*32,0);
  w.rebuildGrid();
  const s={seed:42,field:7,crew,pick:1,discovery:D.snapshot(D.read())};
  assert.equal(C.fight(s),'ok');
  return s;
}
const run=t=>{const end=w.time+t;while(w.time<end&&w.mode==='running')F.step(F.DT);};
const by=k=>F.discoveryCompany.recruits.find(id=>A.kind(id)===k);
const foes={rush:'boar',volley:'archer',heavy:'knight',swarm:'goblin',flight:'harpy',magic:'wizard'};
for(const k in foes){
  const id=by(k);ok(id,k+' has a recruit: '+id);
  assert.equal(A.kind(id),k);assert.equal(S.role(F.units[foes[k]]),k);
  set(id,0,foes[k],4);
  const u=w.units.find(q=>q.tag===1);
  ok(u.answer?.id===k,k+' leads');
  run(9);ok(u.answer.n>0,k+' lands: '+u.answer.n);
  set(id,0,k==='heavy'?'goblin':'knight',4);
  ok(!w.units.some(q=>q.answer),k+' does nothing to anyone else');
}
{
  const heavy=by('heavy'),none=F.discoveryCompany.recruits.find(id=>A.kind(id)==='magic');
  set(none,0,'knight',4,[[heavy,0]]);
  ok(!w.units.some(q=>q.answer),'last field\'s recruit has spent the answer');
  set(none,0,'knight',4,[[heavy,1]]);
  const u=w.units.find(q=>q.tag===2),held=u.answer?.power;
  ok(held>0,'a promoted fighter still has it');
  set(heavy,0,'knight',4);
  ok(Math.abs(held/w.units.find(q=>q.tag===1).answer.power-A.tune.hold)<1e-9,'at seven tenths');
  const land={foes:Array(4).fill({id:'knight'})},crew=[{uid:1,id:none,steps:0}];
  const s={field:7,pick:1,crew,hand:[heavy],lastPick:{}};
  ok(/Nobody countered the Heavies ×4/.test(A.missed(s,land))&&A.missed(s,land).includes(F.units[heavy].name),'a loss names the card: '+A.missed(s,land));
  s.crew=[{uid:1,id:heavy,steps:0}];ok(!A.missed(s,land),'and says nothing when it was answered');
}
// The same plan gives the same fight.
{
  const s={seed:3141,field:6,regroup:true,banner:'oak',history:[],discovery:D.snapshot(D.clean({battles:9}))};
  s.crew=C.starts(s.seed,s.discovery)[0].crew;s.captain=s.crew.find(p=>F.units[p.id].ai==='fighter').uid;
  const land=M.route(6,s.seed,s.discovery),hand=C.options(s,land);C.apply(s,hand[0],hand);
  const a=battle(F,copy(s),land,false,185),b=battle(F,copy(s),land,false,185);
  assert.deepEqual([a.win,a.time,a.left],[b.win,b.time,b.left]);n++;
}
// Marks get tougher: one promotion covers to field 10, two to 30, a final form
// for good, also for a recruit who joined partway up its tree.
{
  const T=A.tune,heavy=by('heavy'),tree=F.trees[F.units[heavy].tree.base],B=F.units[heavy].tree.branch||tree.branches.find(b=>A.kind(tree[b][0])==='heavy');
  const line=tree[B],land={foes:Array(4).fill({id:'knight'})},P=(id,steps,uid=1)=>({uid,id,steps,joined:1,x:0,y:0});
  const top=line.at(-1),low=line.find(id=>F.treeChildren(id).length);
  ok(T.second===11&&T.third===31,'right after a boss');
  ok(A.until(P(low,0))===0&&A.until(P(low,1))===10&&A.until(P(low,2))===30&&A.until(P(low,3))===Infinity,'one, two and three promotions');
  ok(A.until(P(top,1))===Infinity&&A.until(P(top,0))===0,'a final form that was trained at all keeps it');
  for(const [steps,last] of [[1,10],[2,30]]){
    const c=[P(low,steps)];
    ok(A.holder(c,land,last)&&!A.holder(c,land,last+1),steps+' covers to field '+last);
    ok(!A.lapsed(c,land,last)&&A.lapsed(c,land,last+1)===c[0],'then the scout line says who to train');
    ok(!A.badge(c,{id:low,steps:0},land,last)?.now&&A.badge(c,{id:low,steps:0},land,last+1).now,'and a recruit is an answer again');
  }
  ok(!A.lapsed([P(low,0)],land,11)&&!A.lapsed([],land,11),'a recruit never covered it');
  // In the fight too: field 10 has a leader, field 11 has none.
  const magic=F.discoveryCompany.recruits.find(id=>A.kind(id)==='magic');
  for(const [field,leads] of [[10,true],[11,false]]){
    F.marchLeader.clear();F.clearField();w.nextId=1;
    const crew=[{...P(magic,0),x:560,y:360},{...P(low,1,2),x:560,y:430}];
    for(const p of crew)F.spawn(p.id,p.x,p.y,1).tag=p.uid;
    for(let i=0;i<4;i++)F.spawn('knight',650,330+i*40,0);
    w.rebuildGrid();
    assert.equal(C.fight({seed:42,field,crew,pick:1,discovery:D.snapshot(D.read())}),'ok');
    ok(w.units.some(u=>u.answer)===leads,'field '+field+(leads?' is':' is not')+' covered');
  }
  // A mark that lapsed is a dare again.
  const s={field:11,pick:2,crew:[P(low,1),P(magic,0,2)],hand:[heavy,magic]};
  ok(A.dared(s,land)&&!A.dared({...s,field:10},land),'and skipping it pays again');
  ok(A.foe(20)===T.late&&A.foe(30)===T.far&&A.foe(60)===T.far&&A.foe(25,true)===T.chief&&T.far<T.late,'enemies ease off past field 20');
  for(let f=20;f<34;f++)if((f+1)%5&&f%5)assert(A.foe(f)-A.foe(f+1)<.025&&A.foe(f)>=A.foe(f+1),'never in one step, field '+f);
}
// Medals: skip the answer, win anyway, and the fighter picked is better for good.
{
  const heavy=by('heavy'),other=F.discoveryCompany.recruits.find(id=>A.kind(id)==='magic'),T=A.tune;
  const land={foes:Array(4).fill({id:'knight'})},P=(uid,id,steps=0)=>({uid,id,steps,joined:1,x:0,y:0});
  const s=(crew,pick,hand=[heavy,other],field=7)=>({field,pick,crew,hand});
  let t=s([P(1,'viking'),P(2,other)],2);
  ok(A.dared(t,land)&&A.won(t,land).uid===2&&t.crew[1].medals===1,'a skipped answer and a win earn one');
  t=s([P(1,'viking'),P(2,heavy)],2);ok(!A.won(t,land)&&!t.crew[1].medals,'taking the answer earns none');
  t=s([P(1,heavy,1),P(2,other)],2);ok(!A.won(t,land),'nor does a mark a veteran already covers');
  t=s([P(1,'viking'),P(2,other)],2,[other]);ok(!A.won(t,land),'nor a hand without an answer');
  t=s([P(1,'viking'),P(2,other)],2,undefined,1);ok(!A.won(t,land),'nor the first field');
  t=s([P(1,'viking'),{...P(2,other),medals:T.most}],2);
  ok(!A.won(t,land)&&t.crew[1].medals===T.most&&!A.pending(t,land),'three at most');
  for(const id of [heavy,other,'medic','archer_marksman']){
    const bare=C.stats(P(1,id,1)),one=C.stats({...P(1,id,1),medals:1}),three=C.stats({...P(1,id,1),medals:3});
    ok(Math.abs(one.hp/bare.hp-1.1)<.02&&Math.abs(three.hp/bare.hp-1.3)<.02&&one.power>bare.power&&three.power>one.power,id+' is a tenth better a medal');
  }
  ok(plain.marchCompany.stats({...P(1,'viking'),medals:3}).hp===plain.marchCompany.stats(P(1,'viking')).hp,'nothing without the flag');
  ok(A.validMedals(1)&&A.validMedals(T.most)&&![0,-1,1.5,T.most+1,'1',null,undefined].some(A.validMedals),'a save cannot carry odd medals');
  // The medal is worn into the fight and through a promotion.
  const crew=[P(1,'viking')],before=C.stats(crew[0]).hp;crew[0].medals=2;
  const q={seed:42,field:7,crew:[{...crew[0],x:560,y:400}],pick:1,discovery:D.snapshot(D.read())};
  F.marchLeader.clear();F.clearField();w.nextId=1;
  F.spawn('viking',560,400,1).tag=1;F.spawn('knight',800,400,0);w.rebuildGrid();C.fight(q);
  const u=w.units.find(t=>t.tag===1);
  ok(u.maxHp===Math.round(before*1.2),'worn into the fight: '+before+' to '+u.maxHp);
  // The word on the card follows the size of the enemy, and the card itself.
  const at=(k,boss)=>A.risk(s([P(1,'viking'),P(2,'viking')],2),null,{boss,foes:Array(k).fill({id:'knight'})});
  const seq=[1,2,3,4,5,6,8,12].map(k=>at(k));
  ok(seq[0]===0&&seq.at(-1)===2&&seq.every((v,i)=>!i||v>=seq[i-1]),'more enemies, more risk: '+seq);
  ok([1,2,3,4,5,6].every(k=>at(k,true)>=at(k)),'a boss is never the safer');
  ok(A.odds(t,{id:'viking',steps:0},land)<A.odds(t,null,land),'another body shortens the odds');
}
// Over real drafts the chip promises exactly what a win then pays, and a
// changed pick after a loss takes the medal off the table.
{
  let chips=0,paid=0,stars=0;const levels=[0,0,0];
  for(let i=0;i<40;i++){
    const rand=F.battleStream(i+901),profile=D.clean({known:F.unitList.map(u=>u.id),battles:112});
    const s={seed:i+7100,history:[],discovery:D.snapshot(profile)};
    s.crew=C.starts(s.seed,s.discovery)[0].crew;
    for(let f=2;f<=14;f++){
      s.field=f;
      const land=M.route(f,s.seed,s.discovery),hand=C.options(s,land);
      for(const o of hand){
        const bet=A.dare(s,hand,o,land),t=copy(s);
        t.hand=hand.map(q=>q.id);C.apply(t,o,hand);
        const was=t.crew[t.pick-1].medals||0,wait=A.pending(t,land),hero=A.won(t,land);
        assert.equal(!!bet,!!hero,'chip and medal agree');
        assert.equal(bet?.risk,wait?.risk,'the same word before and after the pick');
        if(bet){chips++;levels[bet.level]++;assert(!A.answer(o.id,land)&&hero.medals===was+1);}
        else assert.equal(t.crew[t.pick-1].medals||0,was);
      }
      const card=hand[Math.floor(rand()*hand.length)],up=s.crew[card.uid-1]?.medals||0;
      s.hand=hand.map(o=>o.id);C.apply(s,card,hand);
      assert.equal(s.crew[s.pick-1].medals||0,up,'a promotion keeps its medals');
      if(A.won(s,land))paid++;
      D.enter(profile,s,land);s.discovery=D.snapshot(profile,s.discovery,f+1);
    }
    stars+=s.crew.reduce((n,p)=>n+(p.medals||0),0);
  }
  ok(chips>200&&paid===stars&&paid>50,chips+' chips, '+paid+' medals paid, '+stars+' worn');
  ok(levels.every(v=>v>10),'all three words are used: '+levels);
}
console.log(n+' passed, 0 failed');
