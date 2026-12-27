'use strict';
// v1.8.1 quality fixes: lease cleanup after a failed write, tap-through toasts,
// roulette scroll retention, crypto-only betting, stale round results, UI text.
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'web/app.js'),'utf8');
const css=fs.readFileSync(path.join(root,'web/app.css'),'utf8');
const java=fs.readFileSync(path.join(root,'app/src/main/java/com/neon/play/simulator/MainActivity.java'),'utf8');
const KEY='neon-casino-local-v1';
function create(store,opts={}){
 const elems=new Map(),events={};
 const node=id=>{if(!elems.has(id))elems.set(id,{value:'',innerHTML:'',textContent:'',style:{},dataset:{},children:[],addEventListener(){},appendChild(){},remove(){},setAttribute(){},classList:{toggle(){},add(){},remove(){},contains(){return false}},getContext(){return new Proxy({},{get:()=>()=>{}})}});return elems.get(id)};
 const localStorage={getItem:k=>store[k]??null,setItem(k,v){if(k===KEY){if(opts.rejectAll)throw Error('QuotaExceededError');if(typeof opts.failAfter==='number'){if(opts.failAfter<=0)throw Error('QuotaExceededError');opts.failAfter--}}store[k]=String(v)},removeItem:k=>{delete store[k]}};
 const ctx={console,Math,Boolean,Number,Date,JSON,Array,Object,Set,Map,String,Intl,Uint32Array,Blob,crypto:opts.noCrypto?undefined:crypto.webcrypto,localStorage,performance:{now:()=>0},requestAnimationFrame:f=>f(),setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true,document:{getElementById:node,createElement:()=>node('created'+Math.random()),querySelector:()=>null,querySelectorAll:()=>[],body:{appendChild(){},addEventListener(){}}},window:{addEventListener(e,fn){events[e]=fn},matchMedia:()=>({matches:false})},URL:{createObjectURL:()=>'',revokeObjectURL(){}}};
 vm.createContext(ctx);vm.runInContext(src,ctx);
 return {run:s=>vm.runInContext(s,ctx),events,store,opts};
}
// 1. A failed save must not leave this page's own lease blocking a reload.
{
 const store={},opts={};
 const g1=create(store,opts);
 opts.rejectAll=true;
 assert.equal(g1.run('save()'),false);
 assert.equal(g1.run('instanceWritable'),false);
 g1.events.pagehide();
 const g2=create(store,{});
 assert.equal(g2.run('instanceWritable'),true,'own stale lease is cleared on pagehide');
 console.log('PASS failed-write lease cleanup allows reload');
}
// 2. Toasts never intercept taps on controls underneath.
assert(/#toastHost\{[^}]*pointer-events:none/.test(css),'toast host is click-through');
console.log('PASS toast host is pointer-events:none');
// 3. Betting requires a secure random source.
{
 const g=create({},{noCrypto:true});
 assert.equal(g.run('spend(100)'),false,'no crypto -> no bet');
 assert.equal(g.run('state.balance'),50000);
 assert.equal(g.run('state.reserved'),0);
 console.log('PASS bets refused without crypto.getRandomValues');
}
// 4. Changing Keno 80 picks clears the previous draw.
{
 const g=create({});
 assert.equal(g.run("state.stake=100;state.keno80Picks=[1,2,3,4,5,6];playKeno80();Boolean(rt.keno80)"),true);
 g.run('keno80Pick(1)');
 assert.equal(g.run('rt.keno80'),null,'stale draw cleared after pick change');
 console.log('PASS Keno 80 resets stale draw on pick change');
}
// 5. Craps header follows the next chosen bet after a finished round.
{
 const g=create({});
 g.run("state.crapsBet='dont';rt.craps={active:false,bet:'pass'};");
 assert(g.run('crapsHTML()').includes('CRAPS · DON’T PASS'),'inactive round shows the selected next bet');
 g.run("rt.craps={active:true,bet:'pass'};");
 assert(g.run('crapsHTML()').includes('CRAPS · PASS LINE'),'active round keeps its own bet');
 console.log('PASS Craps header follows active/next bet');
}
// 6. A resolved round must not display a payout when settlement cannot be saved.
{
 const g=create({});
 const before=g.run('({balance:state.balance,reserved:state.reserved})');
 g.opts.failAfter=1; // allow the stake reservation write, fail the settlement write
 g.run("state.stake=100;morePlay('pick3',stake=>({payout:stake*2,notice:'ВЫИГРЫШ 200'}))");
 assert.equal(g.run('rt.pick3'),null,'failed settlement result is discarded');
 assert.equal(g.run('state.balance'),before.balance-100);
 assert.equal(g.run('state.reserved'),100);
 const ok=create({});
 ok.run("state.stake=100;morePlay('pick3',stake=>({payout:stake*2,notice:'ВЫИГРЫШ 200'}))");
 assert.equal(ok.run('state.balance'),50100);
 assert.equal(ok.run('rt.pick3.payout'),200);
 console.log('PASS failed settlement never shows a cash award');
}
// 7. Rules match actual payouts; file input can re-import the same file; roulette scroll kept.
assert(src.includes('За одну готовую линию выплата ×2,5, две — ×5, от трёх — ×12'));
assert(src.includes('шесть пустых и по одному с ×1, ×2 и ×5'));
assert(src.includes("e.target.value=''"));
assert(src.includes('.roulette-board-scroll')&&src.includes('_ganew.scrollLeft=_scrollX'));
// 8. Android cancel of export shows no error; back presses are debounced.
assert(java.includes('if (resultCode != RESULT_OK)'));
assert(java.includes('backPending = true;')&&java.includes('if (backPending) return;'));
console.log('PASS text, re-import, scroll retention and Android dialog guards');
console.log('ALL v1.8.1 QUALITY FIXES PASSED');
