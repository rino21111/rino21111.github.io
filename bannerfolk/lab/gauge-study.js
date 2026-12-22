// How strong is each enemy army really? At every field a bot marches through,
// make the enemy tougher step by step (health and damage together, which is
// about what the same share of extra points would do) and find the size at which
// this company stops winning. 1.4 means the army could have been 40% bigger.
//   node lab/gauge-study.js <start> <count> [to] [key=value ...]
// cards=1 also gauges every card in the hand, not only the one taken. twice=1
// gauges everything again on other dice, which shows how rough one reading is.
'use strict';
const {plan}=require('./company-study');
const {study}=require('./tradeoffs-study');
const {battle}=require('./discovery');
const copy=a=>JSON.parse(JSON.stringify(a));
const first=.5,step=1.2,rungs=10;
function gauge(index,to=20,opt={}){
  const out=[];
  let scale=1;
  const spec={tradeoffs:true,answers:true,specialize:true,enabled:true,offers:true,label:'answers',
    drafter(F,k){
      const A=F.marchAnswers,C=F.marchCompany,base=study(F,'collect');
      const land=s=>F.marchFields.route(s.field,s.seed,s.discovery);
      const start=F.startBattle;
      F.startBattle=(seed,go)=>start(seed,units=>{
        go(units);
        if(scale!==1)for(const u of units)if(u.team===0){
          u.def={...u.def,marchPower:(u.def.marchPower||1)*scale};
          u.maxHp=u.hp=Math.round(u.hp*scale);
        }
      });
      // Spearman-Karber: with evenly spaced rungs the break-even point is the
      // first rung plus a step for every win. Every rung has its own dice.
      function limit(s,field,again=0){
        let wins=0,stand=0;
        const live=F.discovery.read(),kept=copy(live);
        for(let i=-1;i<rungs;i++){
          const t=copy(s);t.seed^=Math.imul(i+2+again*97,0x5bd1e995);
          scale=i<0?1:first*step**i;
          const b=battle(F,t,field,false,185);
          if(i<0)stand=b.win?b.left/t.crew.length:0;else wins+=+!!b.win;
        }
        scale=1;
        for(const key of Object.keys(live))if(!(key in kept))delete live[key];
        Object.assign(live,kept);
        return {m:+(first*step**(wins-.5)).toFixed(3),stand:+stand.toFixed(2)};
      }
      const cost=list=>list.reduce((n,p)=>n+F.units[p.id].cost,0);
      spec.repick=(s,pool,card,row)=>{
        const lead=pool.filter(o=>A.answer(o.id,land(s)));
        return A.dared(s,land(s))&&lead.length?base.custom(s,lead,row):null;
      };
      spec.picked=(s,pool,card,row)=>{
        base.picked(s,pool,card,row);
        if((index+s.field)%(opt.thin||1))return;
        const field=land(s),after=o=>{const t=copy(s);t.hand=pool.map(q=>q.id);C.apply(t,copy(o),copy(pool));return t;};
        const list=opt.cards?pool:[card];
        out.push({i:index,n:s.field,boss:field.bossId||'',scene:field.scene,shape:field.shape,foes:field.foes.map(p=>p.id),
          points:cost(field.foes),crew:s.crew.map(p=>[p.id,p.steps||0,p.medals||0]),
          cards:list.map(o=>({id:o.id,up:!!o.uid,lit:!!A.answer(o.id,field),held:!!A.holder(s.crew,field,s.field),
            odds:+A.odds(s,o,field).toFixed(3),...limit(after(o),field),
            ...(opt.twice?{m2:limit(after(o),field,1).m}:{})})),
          took:opt.cards?pool.indexOf(card):0});
      };
      return (s,pool,row)=>{
        const l=land(s),lead=pool.filter(o=>A.answer(o.id,l)),rest=pool.filter(o=>!A.answer(o.id,l));
        if(A.holder(s.crew,l,s.field)||!lead.length)return base.custom(s,pool,row);
        const fair=rest.filter(o=>A.risk(s,o,l)===0);
        return base.custom(s,fair.length?fair:lead,row);
      };
    },
    setup(F){
      F.marchTradeoffs.exchange=false;
      for(const k in opt)(F.marchCloser&&k in F.marchCloser.tune?F.marchCloser:F.marchAnswers).tune[k]=opt[k];
    }};
  const row=plan(index,'judge','auto','live',null,to<100?{stop:to}:null,spec);
  return {index,cleared:row.cleared,out,fights:row.events.map(e=>[e.n,+e.retry,+e.win,+(e.left/e.crew.length).toFixed(2)])};
}
module.exports={gauge};
if(require.main===module){
  const [start=110000,count=1,to=20,...rest]=process.argv.slice(2);
  const opt=Object.fromEntries(rest.map(a=>a.split('=')).map(([k,v])=>[k,+v]));
  for(let i=+start;i<+start+ +count;i++)console.log(JSON.stringify(gauge(i,+to,opt)));
}
