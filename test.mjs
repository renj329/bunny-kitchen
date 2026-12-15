// Run with node test.mjs. Simulate pointer and keyboard actions on the bundled game.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const listeners={},dummy=()=>{},color={addColorStop:dummy};
const ctx=new Proxy({createLinearGradient:()=>color,createRadialGradient:()=>color},{get:(o,k)=>o[k]||dummy});
const element={style:{},getContext:()=>ctx,addEventListener:(k,f)=>listeners[k]=f};
const env={window:element,document:{...element,createElement:()=>element,querySelector:()=>element},localStorage:{getItem:()=>"[2,1,3]",setItem:(k,v)=>element.save=JSON.parse(v)},devicePixelRatio:1,innerWidth:1440,innerHeight:900,Path2D:class {},performance:{now:()=>0},requestAnimationFrame:dummy};
runInNewContext(source.replace('init(startLevel());resize();',`window.test={levels,init,update,draw,suggest,state:()=>({level,served,seconds,mode,p,job,auto,orders,stations,note,stars,scale,ux,score})};init(startLevel());resize();`),env);
const {init,update,draw,suggest,state}=element.test;
const tick=n=>{for(let i=0;i<n;i++)update(1/30)};
const press=(key,n=1)=>{listeners.keydown({key,preventDefault:dummy});tick(n);listeners.keyup({key})};
function tap(x,y){draw();listeners.pointerdown({clientX:x,clientY:y})}
function click(s){tap(720+(s.x-720)*state().scale,450+(s.y-450)*state().scale)}
assert.deepEqual([...state().stars],[2,1,3,0,0,0,0,0,0,0]);
assert.equal(element.test.levels.length,10);
tick(900);assert.equal(state().seconds,120);
press('a',34);press('w',16);press(' ');assert.equal(state().p.hand,'rt');
press('Escape');let frozen=state().seconds;tick(90);assert.equal(state().seconds,frozen);press('Escape');
press('h');assert.equal(state().mode,'help');press('h');
tick(4000);assert.equal(state().mode,'lose');press('Enter');assert.equal(state().score,0);
for(let i=0;i<10;i++){
 assert.equal(state().level,i);
 let n=0;
 while(state().mode==='play'&&n++<260){
 let s=suggest();if(s&&(!s.cook||state().p.hand))click(s);
 while(state().mode==="play"&&(state().auto||state().job))tick(1);
 tick(12)
 }
 let {mode,seconds,served,stars,score}=state();
 console.log({level:i+1,mode,seconds:Math.floor(seconds),served,stars,score});
 if(mode!=='win')console.log(state());
 assert.equal(mode,'win');assert.ok(score>=served*10);
 if(i%2===1&&i<9)press('Enter');else if(i<9)tap(720+109*state().ux,450+73*state().ux)
}
tap(720+109*state().ux,450+73*state().ux);assert.equal(state().mode,'levels');
assert.equal(element.save.length,10);assert.ok(element.save.every(x=>x>=1));
for(let i=9;i>=0;i--){
 tap(720+(i%2?223:-223)*state().ux,450+(-208+96*Math.floor(i/2))*state().ux);
 assert.equal(state().level,i);assert.equal(state().mode,'play');
 press('h');draw();press('h');
 if(i)tap(720,50)
}
press('d',10);tick(1960);assert.ok(state().orders[0].id>=2);
console.log('Passed keyboard, pause, timeout, restart, all ten rounds, level selection, and order expiry.');
// Check every recipe, including a three-fruit blend, without relying on hint order.
function travel(s){
 click(s);
 for(let n=0;n<200&&(state().auto||state().job);n++)tick(1);
 assert.ok(!state().auto&&!state().job);
}
for(const [i,l] of element.test.levels.entries()){
 for(const code of new Set(l.menu)){
 init(i);
 const {orders,stations}=state();
 orders[0].code=code;
 const device=stations.find(s=>s.type===({a:'plate',s:'pot',j:'blender',o:'oven'})[code[0]]);
 for(const item of [...code.slice(1)].reverse()){
 travel(stations.find(s=>s.k===item));
 if(code[0]!=='j')travel(stations.find(s=>s.type==='cut'));
 travel(device);
 assert.equal(state().p.hand,null)
 }
 tick(151);travel(device);assert.equal(state().p.hand,code);
 travel(stations.find(s=>s.type==='serve'));assert.equal(state().served,1)
 }
}
init(9);
const {stations}=state();
travel(stations.find(s=>s.k==='f'));
const blender=stations.find(s=>s.type==='blender');
travel(blender);travel(blender);assert.equal(state().p.hand,null);
tick(91);travel(blender);assert.equal(state().p.hand,'jf');
const before=state().seconds;travel(stations.find(s=>s.type==='serve'));
assert.ok(state().seconds>before+3);
console.log('All recipes, delayed pickup, and five-second bonus passed.');
