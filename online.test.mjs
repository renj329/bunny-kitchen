// Exercise the production statistics client with isolated storage and a fake transport.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const script=readFileSync(new URL('src/online.js',import.meta.url),'utf8');
const storage=()=>new Map();
async function play(store,failures=[],cancel=false){
 const calls=[];
 const ctx={
  window:{location:{origin:'https://renj329.github.io',pathname:'/bunny-kitchen/'}},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  crypto:{getRandomValues:b=>crypto.getRandomValues(b)},Uint8Array,
  fetch:async(_,req)=>{
   calls.push(JSON.parse(req.body));
   const status=failures.shift()??204;
   if(!status)throw Error('Unreachable');
   return {ok:status===204,status}
  },
  setTimeout:fn=>queueMicrotask(fn),level:0,started:false,p:{result:3},served:4,score:80
 };
 runInNewContext(script+';startSession();endSession(true);'+(cancel?'switchStats();':''),ctx);
 await new Promise(resolve=>setImmediate(resolve));
 return calls
}
const shared=storage();
const a=await play(shared),b=await play(shared),c=await play(storage());
assert.deepEqual(a.map(e=>e.type),['start','finish']);
assert.match(a[0].player,/^[a-f0-9]{32}$/);
assert.equal(a[0].player,b[0].player);
assert.notEqual(a[0].id,b[0].id);
assert.notEqual(a[0].player,c[0].player);
const retry=await play(storage(),[0,503,204,409,204]);
assert.deepEqual(retry.map(e=>e.type),['start','start','start','finish','finish']);
assert.equal(new Set(retry.map(e=>e.id)).size,1);
assert.deepEqual((await play(storage(),[0,429,204])).map(e=>e.type),['start','start','finish']);
assert.equal((await play(storage(),[0],true)).length,1);
assert.equal((await play(new Map([['bunny-stats','off']]))).length,0);
assert.equal((await play(storage(),[400])).length,1);
assert.equal((await play(storage(),[0,0,0,0,0,0])).length,5);
console.log('Player isolation, repeat visits, WebView compatibility, bounded retries and opt-out passed.');
