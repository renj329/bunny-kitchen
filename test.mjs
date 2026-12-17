// Run with node test.mjs. Simulate pointer and keyboard actions on the bundled game.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const listeners={},dummy=()=>{},color={addColorStop:dummy};
const ctx=new Proxy({createLinearGradient:()=>color,createRadialGradient:()=>color},{get:(o,k)=>o[k]||dummy});
const element={style:{},getContext:()=>ctx,addEventListener:(k,f)=>listeners[k]=f};
const env={window:element,document:{...element,createElement:()=>element,querySelector:()=>element},localStorage:{getItem:()=>"[2,1,3]",setItem:(k,v)=>element.save=JSON.parse(v)},devicePixelRatio:1,innerWidth:1440,innerHeight:900,Path2D:class {},performance:{now:()=>0},requestAnimationFrame:dummy};
runInNewContext(source.replace('init(startLevel());resize();',`window.test={levels,init,update,draw,suggest,state:()=>({level,served,seconds,mode,p,crew,job:p.job,auto:p.auto,orders,stations,note,stars,scale,ux,score})};init(startLevel());resize();`),env);
const {init,update,draw,suggest,state}=element.test;
const tick=n=>{for(let i=0;i<n;i++)update(1/30)};
const press=(key,n=1)=>{listeners.keydown({key,preventDefault:dummy});tick(n);listeners.keyup({key})};
function tap(x,y){draw();listeners.pointerdown({clientX:x,clientY:y})}
function click(s){tap(720+(s.x-720)*state().scale,450+(s.y-450)*state().scale)}
assert.deepEqual([...state().stars],[2,1,3,...Array(17).fill(0)]);
assert.equal(element.test.levels.length,20);
tick(900);assert.equal(state().seconds,120);
press('a',34);press('w',16);press(' ');assert.equal(state().p.hand,'rt');
press('Escape');let frozen=state().seconds;tick(90);assert.equal(state().seconds,frozen);press('Escape');
press('h');assert.equal(state().mode,'help');press('h');
tick(4000);assert.equal(state().mode,'lose');press('Enter');assert.equal(state().score,0);
for(let i=0;i<20;i++){
 assert.equal(state().level,i);
 let n=0;
 while(state().mode==='play'&&n++<260){
 let s=suggest();if(s&&(!s.cook||state().p.hand))click(s);
 while(state().mode==="play"&&(state().auto||state().job))tick(1);
 tick(12)
 }
 let {mode,seconds,served,stars,score}=state();
 console.log({level:i+1,mode,seconds:Math.floor(seconds),served,stars,score});
 if(mode!=='win')console.log(state().orders,state().p,state().note);
 assert.equal(mode,'win');assert.ok(score>=served*10);
 if(i%2===1&&i<9)press('Enter');else if(i<19)tap(720+109*state().ux,450+73*state().ux)
}
tap(720+109*state().ux,450+73*state().ux);assert.equal(state().mode,'levels');
assert.equal(element.save.length,20);assert.ok(element.save.every(x=>x>=1));
for(let i=19;i>=0;i--){
 if(i===9)tap(720-206*state().ux,450-260*state().ux);
 tap(720+(i%2?223:-223)*state().ux,450+(-172+93*Math.floor(i%10/2))*state().ux);
 assert.equal(state().level,i);assert.equal(state().mode,'play');
 press('h');draw();press('h');
 if(i)tap(720,50)
}
press('d',10);tick(1960);assert.ok(state().orders[0].id>=2);
console.log('Passed keyboard, pause, timeout, restart, all twenty rounds, level selection, and order expiry.');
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
// Tap both characters in the scene. Queue actions on separate boards, pause,
// combine on one plate and switch away from the chef making the delivery.
for(let i=10;i<20;i++){
 init(i);draw();
 const [bunny,bear]=state().crew;
 const select=a=>{click({x:a.x,y:a.y-65});assert.equal(state().p,a)};
 select(bear);tick(30);assert.equal(state().seconds,element.test.levels[i].limit);
 const bins=state().stations.filter(s=>s.type==='supply');
 click(bins[1]);select(bunny);click(bins[0]);tick(85);
 assert.equal(bunny.hand,'r'+bins[0].k);assert.equal(bear.hand,'r'+bins[1].k);
 if(i!==10)continue;
 const boards=state().stations.filter(s=>s.type==='cut'),plate=state().stations.find(s=>s.type==='plate');
 select(bear);click(boards[1]);select(bunny);click(boards[0]);
 tick(45);assert.ok(bunny.job&&bear.job);
 tap(720,52);const time=bunny.job.elapsed;tick(50);assert.equal(bunny.job.elapsed,time);
 tap(720,450+283*state().ux);
 click(plate);select(bear);click(plate);tick(90);
 assert.equal(plate.contents,'lt');assert.ok(!bunny.hand&&!bear.hand);
 select(bunny);travel(plate);assert.equal(bunny.hand,'alt');
 click(state().stations.find(s=>s.type==='serve'));select(bear);tick(85);
 assert.equal(state().served,1);assert.equal(state().p,bear)
}
console.log('Dual chef selection, concurrent movement, shared pause, queued preparation and delivery passed.');
