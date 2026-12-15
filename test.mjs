// Run with node test.mjs. Simulate pointer and keyboard actions on the bundled game.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const listeners={},dummy=()=>{},color={addColorStop:dummy};
const ctx=new Proxy({createLinearGradient:()=>color,createRadialGradient:()=>color},{get:(o,k)=>o[k]||dummy});
const element={style:{},getContext:()=>ctx,addEventListener:(k,f)=>listeners[k]=f};
const env={window:element,document:{...element,createElement:()=>element,querySelector:()=>element},localStorage:{getItem:()=>null,setItem:dummy},devicePixelRatio:1,innerWidth:1440,innerHeight:900,Path2D:class {},performance:{now:()=>0},requestAnimationFrame:dummy};
runInNewContext(source.replace('init(0);resize();',`window.test={init,update,draw,suggest,state:()=>({level,served,seconds,mode,p,job,auto,orders,stations,note,stars,scale,ux,score})};init(0);resize();`),env);
const {init,update,draw,suggest,state}=element.test;
const tick=n=>{for(let i=0;i<n;i++)update(1/30)};
const press=(key,n=1)=>{listeners.keydown({key,preventDefault:dummy});tick(n);listeners.keyup({key})};
function tap(x,y){draw();listeners.pointerdown({clientX:x,clientY:y})}
function click(s){tap(720+(s.x-720)*state().scale,450+(s.y-450)*state().scale)}
tick(900);assert.equal(state().seconds,120);
press('a',34);press('w',16);press(' ');assert.equal(state().p.hand,'rt');
press('Escape');let frozen=state().seconds;tick(90);assert.equal(state().seconds,frozen);press('Escape');
press('h');assert.equal(state().mode,'help');press('h');
tick(4000);assert.equal(state().mode,'lose');press('Enter');assert.equal(state().score,0);
for(let i=0;i<3;i++){
 assert.equal(state().level,i);
 let n=0;
 while(state().mode==='play'&&n++<130){
 let s=suggest();if(s&&s.cook===0)click(s);
 while(state().auto||state().job)tick(1);
 tick(12)
 }
 let {mode,seconds,served,stars,score}=state();
 console.log({level:i+1,mode,seconds:Math.floor(seconds),served,stars,score});
 if(mode!=='win')console.log(state());
 assert.equal(mode,'win');assert.ok(score>=served*10);
 if(i<2)tap(720+109*state().ux,450+73*state().ux)
}
tap(720+109*state().ux,450+73*state().ux);assert.equal(state().mode,'levels');
tap(720,450-115*state().ux);assert.equal(state().level,0);
press('d',10);tick(1960);assert.ok(state().orders[0].id>=2);
console.log('Passed keyboard, pause, timeout, restart, all three rounds, level selection, and order expiry.');
