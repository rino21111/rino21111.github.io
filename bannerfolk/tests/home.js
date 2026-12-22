// The main menu: what each address opens, and which rules and saves it plays.
const fs=require('fs'),vm=require('vm'),path=require('path');
const file=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let passed=0,failed=0;
const ok=(yes,what)=>{if(yes)passed++;else{failed++;console.log('FAIL  '+what);}};
const core=file('js/core.js');
function flags(search) {
  const c={console,location:{search},localStorage:{getItem:()=>null},
    document:{documentElement:{classList:{add(){}}}}};
  c.window=c;
  vm.createContext(c);vm.runInContext(core,c);
  return c.FO.flags;
}
const plain=flags('');
ok(plain.home && plain.march,'the plain address opens the menu');
ok(plain.marchAnswers && plain.marchTradeoffs && plain.marchSpecialize && plain.marchBuilds,'and plays the current rules');
ok(flags('?march=1&answers=on').marchAnswers,'the old prototype link plays the same game');
ok(flags('?answers=on&tradeoffs=on').marchAnswers,'asking for answers wins over an older switch');
for (const [q,on,off] of [['?answers=off','discovery','marchBuilds'],['?tradeoffs=on','marchTradeoffs','marchAnswers'],
  ['?specialize=on','marchSpecialize','marchTradeoffs'],['?marchBuilds=on','marchBuilds','marchSpecialize']]) {
  const f=flags(q);
  ok(f[on] && !f[off] && !f.marchAnswers,q+' keeps its own rules');
}
for (const q of ['?discovery=off','?marchCommander=on','?marchFinishers=on','?marchRoads=off'])
  ok(!flags(q).marchAnswers,q+' stays without the counters');
ok(!flags('?home=off').home && flags('?home=off').march,'home=off opens the sandbox and keeps the game');
for (const q of ['?march=off','?fine=off','?atlas=off']) ok(!flags(q).home,q+' has no menu');
// Scripts: the menu needs the game and the guide, and main.js opens it.
const page=file('index.html'),at=f=>page.indexOf('<script src="'+f);
ok(at('js/march.js')>0 && at('js/discovery-ui.js')>at('js/march.js') && at('js/home.js')>at('js/discovery-ui.js') && at('js/main.js')>at('js/home.js'),'scripts load in order');
ok(page.includes('css/home.css'),'the menu has its styles');
ok(at('js/home-scene.js')>at('js/fine/standards.js') && at('js/home.js')>at('js/home-scene.js'),'the title scene loads after the art and before the menu');
// The logo in the scene is drawn from ten rows of dots, after css/wordmark.svg.
const scene=file('js/home-scene.js'),wordmark=new Function(scene.match(/const wordmark=\[[\s\S]*?\];/)[0]+'return wordmark')();
ok(wordmark?.length===10 && wordmark.every(r=>r.length===wordmark[0].length),'the wordmark is ten even rows');

// Ryan, 22 December: the game is Bannerfolk. "The March" is gone from the screen.
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|\s)\/\/.*$/gm,'');
for (const f of ['index.html',...fs.readdirSync(path.join(__dirname,'../js')).filter(f=>/^(march|discovery|home|ui|main)/.test(f)).map(f=>'js/'+f)])
  ok(!/\bthe march\b|\b(?:new|end|your|next) march\b|march again/i.test(strip(file(f))),f+' does not show the old name');
console.log(passed+' passed, '+failed+' failed');
process.exit(failed?1:0);
