// node tests/lost-styles.cjs (needs Playwright). Every stylesheet fails twice.
// The banner screen must still come out exactly as it does when none fail.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg'};
async function look(browser,failures,size) {
  const seen={};
  const server=http.createServer((q,r)=>{
    const f=q.url.split('?')[0],file=path.join(root,path.normalize(f));
    seen[f]=(seen[f]||0)+1;
    if(f.endsWith('.css')&&seen[f]<=failures||!fs.existsSync(file)){r.writeHead(503);r.end();return;}
    r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(file));
  });
  await new Promise(ok=>server.listen(0,ok));
  const page=await browser.newPage({viewport:size}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{let n=7;Math.random=()=>(n=n*16807%2147483647)/2147483647;});
  await page.goto(`http://localhost:${server.address().port}/index.html?home=off&blank=1&march=1`);
  await page.waitForFunction(()=>[...document.querySelectorAll('link[rel=stylesheet]')].every(l=>{try{return l.sheet?.cssRules.length;}catch(_){return false;}}),null,{timeout:15000});
  await page.locator('.march-start').first().click();
  await page.waitForSelector('#mbRaise');
  const got=await page.evaluate(()=>({
    sheets:[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>new URL(l.href).pathname),
    boxes:[...document.querySelectorAll('#mbDraft,#mbDraft *')].map(n=>{const r=n.getBoundingClientRect(),c=getComputedStyle(n);return [n.id||n.tagName,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),c.color,c.visibility];})
  }));
  assert.deepEqual(errors,[]);
  await page.close();server.close();server.closeAllConnections();
  return got;
}
(async()=>{
  const browser=await chromium.launch();
  try {
    await Promise.all([{width:1280,height:800},{width:390,height:844}].map(async size=>{
      const [good,lost]=await Promise.all([look(browser,0,size),look(browser,2,size)]);
      assert.deepEqual(lost,good);
    }));
    console.log('Lost stylesheets passed');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
