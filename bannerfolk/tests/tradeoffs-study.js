// Replay the study through the ordinary game loader. The report separately
// checks each archived roster, enemy schedule, hand, retry and command.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {march}=require('../lab/tradeoffs-study');
const {alternate}=require('../lab/tradeoffs-fork');
const archive=path.join(__dirname,'../output/tradeoffs');
const clean=x=>JSON.parse(JSON.stringify(x));
const saved=new Map();
function get(name,index,policy='plan'){
  if(!saved.has(name)){
    const file=path.join(archive,name+'.jsonl.gz');
    const all=zlib.gunzipSync(fs.readFileSync(file)).toString().trim().split('\n');
    saved.set(name,new Map(all.map(line=>{
      const r=JSON.parse(line);
      return [r.index+'-'+r.policy,r];
    })));
  }
  const r=saved.get(name).get(index+'-'+policy);
  assert(r,name+' '+index+' '+policy);
  return r;
}
const cases=[
  ['route',82056,'plan'],['route',82056,'collect'],
  ['route',82071,'plan'],['route',82010,'collect'],
  ['main',81000,'plan'],['main',81004,'matched'],['main',81004,'finish'],
  ['timed',81003,'plan'],['timed',81003,'collect'],
  ['old',81001,'matched'],['power',81001,'plan'],['cards',81004,'collect'],
  ['recovery',81004,'plan'],['ranks',81000,'plan']
];
const selected=new Set(process.argv.slice(2));
for(const [name,index,policy] of cases){
  if(selected.size && !selected.has(name))continue;
  const r=get(name,index,policy);
  assert.deepEqual(clean(march(index,policy,r.control,r.rules)),r);
  console.log(name,index,policy,'matched',r.cleared,'clears');
}
if(!selected.size||selected.has('route')){
  for(const index of [82006,82043]){
    const r=get('route',index);
    assert.deepEqual(clean(alternate(r)),get('singleroute',index));
  }
  console.log('Both single-pick examples reproduced.');
}
