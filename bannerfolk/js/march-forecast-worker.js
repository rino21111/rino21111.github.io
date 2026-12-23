// The page's rules without the page: fights a field out of sight and reports how
// it went. See js/march-forecast.js.
'use strict';
const none=()=>{},store={};
self.window=self;
self.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
self.document={addEventListener:none,createElement:()=>({getContext:()=>null,style:{}}),getElementById:()=>null,querySelector:()=>null,
  querySelectorAll:()=>[],fonts:null,scripts:[],documentElement:{classList:{add:none,toggle:none,remove:none}}};
self.requestAnimationFrame=none;self.innerWidth=1400;self.innerHeight=900;self.devicePixelRatio=1;
let ready=false,job=0;
self.onmessage=({data})=>{
  if (data.files) {
    importScripts(data.files[0]);
    Object.assign(FO.flags,data.flags);
    importScripts(...data.files.slice(1));
    FO.FIELD=FO.FIELD || [FO.W,FO.H];
    FO.world.resize(1400,880);
    FO.setMode('teams');
    ready=true;
    return;
  }
  if (!ready) return;
  const {turn,tries,s,land}=data;
  job=turn;
  let i=0;
  // Between trials, look whether a newer field has been asked for.
  (function next() {
    if (job!==turn || i>=tries) return;
    postMessage({turn,m:FO.marchForecast.trial(s,land,i++)});
    setTimeout(next);
  })();
};
