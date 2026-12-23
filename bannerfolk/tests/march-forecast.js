// The forecast (?forecast=off): three practice fights out of sight, and one word
// about the field ahead.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {engine,forecast}=require('../lab/discovery');
let n=0;const ok=(v,t)=>{assert(v,t);n++;};
const {F}=engine('answers');
process.env.FORECAST='off';ok(!engine('answers').F.marchForecast,'only with the flag');delete process.env.FORECAST;
const {marchForecast:T,marchFields:M,marchCompany:C,marchAnswers:A,discovery:D}=F;
const all=D.clean({known:F.unitList.map(u=>u.id),battles:60}),snap=D.snapshot(all);

// A worse trial never reads as a safer field, and nobody looked means no word.
const at=margin=>T.level({field:4,forecast:{field:4,margin}});
let last=2;for(let m=-1;m<=1;m+=.05){const v=at(m);assert(v<=last&&T.words[v]);last=v;}
ok(at(-1)===2&&at(T.tune.close)===1&&at(T.tune.even)===0&&at(1)===0);
ok(T.level({field:4})===undefined&&T.level({field:5,forecast:{field:4,margin:1}})===undefined,'only for its own field');
ok(T.valid({field:3,margin:-.12})&&!T.valid({field:3,margin:9})&&!T.valid({field:'3',margin:0})&&!T.valid(null)&&!T.valid({field:3}));

// One word for the whole hand, in place of the odds by points.
const s={field:4,seed:77,crew:C.starts(77,snap)[0].crew,discovery:snap,history:[],banner:'oak',captain:1};
const land=M.route(4,77,snap),hand=C.options(s,land);
s.forecast={field:4,margin:-.5};ok(hand.every(o=>A.risk(s,o,land)===2));
s.forecast={field:4,margin:.5};ok(hand.every(o=>A.risk(s,o,land)===0));

// Without a worker nothing is written down, and an old word does not linger.
s.forecast={field:3,margin:.5};ok(!T.settle(s)&&!s.forecast);

// A trial leaves the journal and the save alone, and repeats itself.
const live=JSON.stringify(D.read()),plan=JSON.stringify(s);
const a=T.trial(s,land,0);ok(a===T.trial(s,land,0)&&a>=-1&&a<=1);ok(JSON.stringify(s)===plan&&JSON.stringify(D.read())===live);
// The same field looks worse to a weak company than to a strong one.
const weak={...s,field:8,crew:s.crew.slice(0,5)},far=M.route(8,77,snap);
const strong={...weak,crew:weak.crew.map(p=>({...p,steps:3,medals:3}))};
forecast(F,weak,far);forecast(F,strong,far);
ok(weak.forecast.margin<strong.forecast.margin,weak.forecast.margin+' and '+strong.forecast.margin);
ok(!T.settle(weak)&&weak.forecast.field===8,'said once');

// Every file the worker loads is on the page, and the page names the worker.
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8'),page=read('index.html'),code=read('js/march-forecast.js');
const files=[...code.match(/const files=\[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
ok(files.length>40&&files.every(f=>page.includes('src="js/'+f+'.js')));ok(/id="forecastWorker" src="js\/march-forecast-worker\.js\?v=\w{8}"/.test(page));
// And whatever the lab needs to fight by the rules, the worker loads too.
const seen=[],open=fs.readFileSync;fs.readFileSync=(f,...a)=>{seen.push(path.relative(path.resolve(__dirname,'../js'),String(f)));return open(f,...a);};
try{engine('answers');}finally{fs.readFileSync=open;}
const rules=seen.filter(f=>f.endsWith('.js')&&!f.startsWith('..')).map(f=>f.slice(0,-3).split(path.sep).join('/'));
ok(rules.length>10&&rules.every(f=>files.includes(f)),'missing from the worker: '+rules.filter(f=>!files.includes(f)));
console.log('march-forecast: '+n+' checks passed');
