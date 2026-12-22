// Every card of a hand has to be on the screen, whole, without scrolling.
// Plays the real game to a few hands and looks at each one on several screens.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href+'?march=1';
const sizes=[[390,844],[390,664],[375,667],[360,640],[844,390],[667,375],[768,1024],[1440,900]];
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const p=await b.newPage({viewport:{width:390,height:664},hasTouch:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route(/^https?:/,r=>r.abort());
 await p.addInitScript(()=>{
  // Only this test moves the clock.
  const raf=requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name==='frame'&&fn.toString().includes('FO.render(view)')?0:raf(fn);
 });
 await p.goto(url);
 // Press on until the next hand of three. False once the game has given all it will.
 const next=()=>p.evaluate(()=>{
  const M=FO.march,see=q=>[...document.querySelectorAll(q)].find(e=>e.offsetParent);
  for(let i=0;i<500;i++){
   if(M.phase==='choice'){
    const cards=[...document.querySelectorAll('.march-choice')];
    if(cards.length===3 && !cards[0].dataset.seen){cards[0].dataset.seen=1;return true;}
    (cards.find(c=>c.querySelector('.march-answer.now'))||cards[0]).click();
   }else if(M.phase!=='fight')
    see('.march-start,#mbRaise,.mb-upgrades button,#marchRegroup,#marchFight,#marchAgain,#marchSkip')?.click();
   if(M.phase==='fight')FO.test.run(182);
   for(let k=0;k<4;k++)M.frame(.05);
  }
 });
 const look=()=>p.evaluate(async()=>{
  await document.fonts.ready;
  FO.march.frame(.03);
  const tray=document.getElementById('marchCards');
  return {scroll:tray.scrollHeight-tray.clientHeight,cards:[...tray.querySelectorAll('.march-choice')].map(c=>{
   const r=c.getBoundingClientRect(),shown=[...c.querySelectorAll('*')].filter(e=>e.offsetParent);
   return {text:c.innerText,whole:r.top>=0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1,
    inside:shown.every(e=>{const q=e.getBoundingClientRect();return q.right<=r.right+1&&q.bottom<=r.bottom+1;})};
  })};
 });
 let hands=0;
 while(hands<8 && await next()){
  hands++;
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   const {scroll,cards}=await look(),at=width+'x'+height+' '+JSON.stringify(cards);
   assert(scroll<=1,'the hand scrolls at '+at);
   for(const c of cards){
    assert(c.whole&&c.inside,'a card is cut off at '+at);
    assert.match(c.text,/\d+ HP/);
    assert.doesNotMatch(c.text,/Offense|Defense/i,'the job belongs in Details');
   }
  }
  // Details adds to the card and takes nothing away.
  const brief=(await look()).cards;
  await p.evaluate(()=>document.querySelector('.march-details').click());
  const full=(await look()).cards;
  brief.forEach((c,i)=>assert(full[i].text.length>=c.text.length));
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.march-short')].filter(e=>e.offsetParent).length),0,'Details repeats the partner');
  assert(full.every(c=>c.inside),'Details spills out of a card');
  await p.evaluate(()=>document.querySelector('.march-details').click());
 }
 assert(hands>=4,'only '+hands+' hands');
 assert.deepEqual(errors,[]);
 console.log(hands+' hands fit on '+sizes.length+' screens.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
