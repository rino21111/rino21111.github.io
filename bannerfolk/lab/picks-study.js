// How often does a pick decide the next fight? At every hand of a March,
// replay each card from the same company, enemies, positions and dice, then
// let the drafting policy carry on with its own choice.
//   node lab/picks-study.js <start> <count> <policy> <off|on> [to] [key=value ...]
// Policies: collect, plan, finish, random (as before), answer (always take the
// answer to the biggest threat), weigh (answer unless covered, else collect), dare
// (skip the answer whenever it can), judge (skip it when the card says Even), train
// (judge, and free picks go to promotions that add or lengthen cover), see
// (skip it when the next fight is won without it: a ceiling, no player knows this),
// spend (judge, and Risky too while there are two Regroups left),
// blind (judge, but any allowed card at random), litblind (lit, else at random).
// key=value sets FO.marchAnswers.tune, for example foe=1.2 (look=11: replay hands from field 11 on,
// thin=4: only every fourth hand, dice=8: each card on eight sets of dice)
'use strict';
const assert=require('node:assert/strict');
const {plan}=require('./company-study');
const {study}=require('./tradeoffs-study');
const {battle}=require('./discovery');
const copy=a=>JSON.parse(JSON.stringify(a));
// Skip the lit card? Only when the word on the card is Even.
const judge=level=>level===0;
function march(index,policy,on,to=25,tune={},replay=true){
  const hands=[];let game;
  const spec={tradeoffs:true,answers:on,specialize:true,enabled:true,offers:true,label:on?'answers':'before',
    drafter(F,k){
      game=F;
      const S=F.marchStrategy,known=['answer','weigh','dare','judge','spend','see','train','blind','litblind'].includes(k);
      const base=study(F,known?'collect':k),dice=(s,pool)=>pool[Math.floor(F.battleStream(s.seed^Math.imul(s.field,0x2f7a11d3))()*pool.length)];
      const collect=k==='blind'||k==='litblind'?dice:base.custom||null;
      const land=s=>F.marchFields.route(s.field,s.seed,s.discovery);
      // Read only what the card and the scout line show.
      const rank=(s,o)=>{
        const A=F.marchAnswers,l=land(s);
        if(!on)return S.threats(l).slice(0,2).findIndex(t=>t.id===S.counter(o.id).id);
        return A.answer(o.id,l)?0:-1;
      };
      const covered=(s,l)=>on&&!!F.marchAnswers.holder(s.crew,l,s.field);
      // The next fight with this card, on the real dice. Leaves no trace.
      // roll: other dice for the same fight, positions and all.
      function trial(s,pool,o,field,roll=0){
        const live=F.discovery.read(),kept=copy(live),t=copy(s);
        t.hand=pool.map(q=>q.id);
        F.marchCompany.apply(t,copy(o),copy(pool));
        t.seed^=Math.imul(roll,0x5bd1e995);
        const b=battle(F,t,field,false,185);
        for(const key of Object.keys(live))if(!(key in kept))delete live[key];
        Object.assign(live,kept);
        return {b,n:t.crew.length};
      }
      const cost=list=>list.reduce((n,p)=>n+F.units[p.id].cost,0);
      const strength=p=>{const {hp,power}=F.marchCompany.stats(p),d=F.units[p.id];return d.cost*Math.sqrt(hp/d.hp*power);};
      // What the screen shows before a pick.
      function view(s){
        const field=land(s),t=S.threats(field)[0],foes=field.foes.length;
        return {kind:t.id,count:t.count,foes,own:s.crew.length,boss:!!field.boss,task:field.objective||'',regroup:!!s.regroup,
          medals:s.crew.reduce((n,p)=>n+(p.medals||0),0),
          weight:+(cost(field.foes.filter(p=>S.role(F.units[p.id])===t.id))/cost(field.foes)).toFixed(3),
          odds:+(cost(field.foes)/s.crew.reduce((n,p)=>n+strength(p),0)).toFixed(3),
          ...(s.forecast?{forecast:+s.forecast.margin.toFixed(3)}:{})};
      }
      function custom(s,pool,row){
        if(k==='random')return pool[Math.floor(F.battleStream(s.seed^Math.imul(s.field,0x44752b75))()*pool.length)];
        if(!known)return collect(s,pool,row);
        const held=covered(s,land(s));
        const lead=pool.filter(o=>rank(s,o)===0),any=pool.filter(o=>rank(s,o)>=0),rest=pool.filter(o=>rank(s,o)!==0);
        if(k==='answer')return collect(s,lead.length?lead:any.length?any:pool,row);
        // A veteran has this one covered: build. Otherwise answer it, and
        // where two cards do, take the one that trains a veteran for later.
        if(held||!lead.length){
          // train: a free pick goes to a promotion that adds or lengthens cover.
          const cover=k==='train'?pool.filter(o=>o.uid&&F.marchAnswers.badge(s.crew,o,land(s),s.field)):[];
          return collect(s,cover.length?cover:pool,row);
        }
        const deep=lead.filter(o=>o.steps===2),lit=()=>collect(s,deep.length?deep:lead,row);
        if(!rest.length||k==='weigh'||k==='litblind')return lit();
        if(k==='dare')return collect(s,rest,row);
        if(k==='judge'||k==='train'||k==='blind'||k==='spend'){
          // spend: with a Regroup to spare, a Risky card is worth a try too.
          const spare=k==='spend'&&s.regroup>=2;
          const fair=rest.filter(o=>{const v=F.marchAnswers.risk(s,o,land(s));return judge(v)||spare&&v===1;});
          return fair.length?collect(s,fair,row):lit();
        }
        // see: knows how the next fight ends with each card.
        const good=rest.filter(o=>trial(s,pool,o,land(s)).b.win);
        return good.length?collect(s,good,row):lit();
      }
      // A skipped answer is still on the table after the loss. Every bot that
      // knows about answers takes it then, as anybody would.
      spec.repick=(s,pool,card,row)=>{
        if(!known||!on||!F.marchAnswers.dared(s,land(s)))return;
        const lead=pool.filter(o=>rank(s,o)===0);
        return lead.length?collect(s,lead,row):null;
      };
      spec.picked=(s,pool,card,row)=>{
        base.picked(s,pool,card,row);
        const field=land(s);
        if(on&&s.field>1&&!covered(s,field)){
          const lit=pool.filter(o=>rank(s,o)===0).length;
          if(lit&&lit<pool.length)(row.dares??=[]).push({n:s.field,...view(s),skip:rank(s,card)!==0,up:!!card.uid});
        }
        if(!replay||s.field>to||s.field<(tune.look||0))return;
        if(tune.thin&&(index+s.field)%tune.thin)return;
        const top=S.threats(field).slice(0,on?1:2),kind=top[0]?.id;
        const cards=pool.map(o=>{
          const {b,n}=trial(s,pool,o,field);
          let wins=+!!b.win,stand=b.left/n;
          for(let k=1;k<(tune.dice||1);k++){const q=trial(s,pool,o,field,k);wins+=+!!q.b.win;stand+=q.b.left/q.n;}
          return {id:o.id,up:!!o.uid,win:!!b.win,...(tune.dice?{wins,stand:+(stand/tune.dice).toFixed(3)}:{}),left:+(b.left/n).toFixed(3),time:+b.time.toFixed(1),
            rank:rank(s,o),link:F.marchBuilds.links(s.crew,o).length>0,
            odds:on?+F.marchAnswers.odds(s,o,field).toFixed(3):0};
        });
        hands.push({...view(s),kind,held:covered(s,field),n:s.field,boss:!!field.boss,cards,chosen:pool.indexOf(card)});
      };
      return custom;
    },
    setup(F){
      F.marchTradeoffs.exchange=false;
      for(const k of ['look','thin','dice'])assert(!(k in (F.marchCloser?.tune||{}))&&!(k in (F.marchAnswers?.tune||{})),k+' is both a rule and a lab option');
      if(on)for(const k in tune)(F.marchCloser&&k in F.marchCloser.tune?F.marchCloser:F.marchAnswers).tune[k]=tune[k];
    }};
  const row=plan(index,policy,'auto','live',null,to<100?{stop:to}:null,spec);
  // The replayed copy of the chosen card has to match the March itself.
  for(const h of hands){
    const e=row.events.find(e=>e.n===h.n&&!e.retry),c=h.cards[h.chosen];
    assert.equal(c.win,e.win);assert.equal(c.left,+(e.left/e.crew.length).toFixed(3));
  }
  return {index,policy,on,cleared:row.cleared,censored:row.censored,hands,dares:row.dares||[],
    fights:row.events.map(e=>[e.n,+e.retry,+e.win,e.left/e.crew.length])};
}
module.exports={march};
if(require.main===module){
  const [start=90000,count=1,policy='collect',mode='off',to=25,...rest]=process.argv.slice(2);
  const tune=Object.fromEntries(rest.filter(a=>a.includes('=')).map(a=>a.split('=')).map(([k,v])=>[k,+v]));
  for(let i=+start;i<+start+ +count;i++)for(const p of policy.split(','))
    console.log(JSON.stringify(march(i,p,mode==='on',+to,tune,!rest.includes('noreplay'))));
}
