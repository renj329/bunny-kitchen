// Only the public game contacts the live service. Offline copies and dashboard previews stay local.
const hosted=window.location?.origin==='https://renj329.github.io'&&window.location.pathname.startsWith('/bunny-kitchen/');
const endpoint='https://bunny-kitchen-hq-329.renjthu329.chatgpt.site/api/game';
let statsGeneration=0,statsNotice="";
let telemetry=hosted,release=0,nextRelease=null,session=null;
if(hosted){
 try{telemetry=localStorage.getItem('bunny-stats')!=='off'}catch{telemetry=false}
}
function switchStats(){
 statsGeneration++;statsNotice='';
 telemetry=!telemetry;
 try{
 localStorage.setItem('bunny-stats',telemetry?'on':'off');
 if(!telemetry){session=null;localStorage.removeItem('bunny-player')}
 }catch{telemetry=false}
}
// 128 random bits also work in WebViews that do not implement crypto.randomUUID.
function statsId(){
 const bytes=crypto.getRandomValues(new Uint8Array(16));
 return Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('')
}
function playerId(){
 let player=localStorage.getItem('bunny-player');
 if(!/^[0-9a-f]{32}$/.test(player||'')){
 player=statsId();localStorage.setItem('bunny-player',player)
 }
 return player
}
function startSession(){
 if(started)return;
 started=true;
 if(!telemetry)return;
 try{
 const player=playerId();
 statsNotice='';
 const meta={player,id:statsId(),stage:level+1,version:release};
 session={meta,generation:statsGeneration,ready:send({...meta,type:'start'},statsGeneration)}
 }catch{session=null;statsNotice='本局未同步，浏览器不支持匿名存储'}
}
async function send(body,generation){
 const enabled=()=>telemetry&&generation===statsGeneration&&localStorage.getItem('bunny-stats')!=='off'&&localStorage.getItem('bunny-player')===body.player;
 let acknowledgementLost=false;
 for(const delay of [0,1200,3500,9000,20000]){
 if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
 let timer;
 try{
 if(!enabled())return false;
 const controller=typeof AbortController==='function'?new AbortController():null;
 if(controller)timer=setTimeout(()=>controller.abort(),9000);
 const r=await fetch(endpoint,{method:'POST',credentials:'omit',body:JSON.stringify(body),referrerPolicy:'no-referrer',keepalive:true,signal:controller?.signal});
 if(r.ok){if(session?.meta.id===body.id)statsNotice=body.type==='finish'?'本局成绩已同步':'';return true}
 // The server rejects a duplicate start with 429. A lost acknowledgement
 // must not prevent the matching finish from being submitted.
 if(body.type==='start'&&r.status===429&&acknowledgementLost)return true;
 if(r.status<500&&![408,409,429].includes(r.status))break
 }catch{acknowledgementLost=true}
 finally{if(timer)clearTimeout(timer)}
 if(session?.meta.id===body.id)statsNotice='统计暂未同步，正在重试'
 }
 if(session?.meta.id===body.id)statsNotice='本局同步失败，请检查网络';
 return false
}
function endSession(win){
 const round=session;
 if(!telemetry||!round)return;
 statsNotice='正在同步成绩…';
 const body={...round.meta,type:'finish',score,served,stars:win?p.result:0};
 round.ready.then(ok=>{if(ok&&telemetry&&round.generation===statsGeneration)send(body,round.generation);else if(!ok&&telemetry&&session===round)statsNotice='本局未同步，请从选关页同步成绩'})
}
function applyRelease(){
 if(!nextRelease)return;
 nextRelease.levels.forEach(({title,limit,goal,menu,intro,patience,bonus},i)=>Object.assign(levels[i],{title,limit,goal,menu,intro,patience,bonus}));
 release=nextRelease.version;nextRelease=null
}
async function refreshRelease(){
 if(!hosted)return;
 try{
 const res=await fetch(endpoint,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
 if(!res.ok)return;
 const incoming=await res.json();
 if(!Number.isInteger(incoming.version)||incoming.version<=release||!Array.isArray(incoming.levels)||incoming.levels.length!==levels.length)return;
 const valid=incoming.levels.every((s,i)=>{
 const base=levels[i];
 return typeof s.title==='string'&&s.title.length<=4&&typeof s.intro==='string'&&s.intro.length<=26&&
 Number.isInteger(s.limit)&&s.limit>=30&&s.limit<=600&&Number.isInteger(s.goal)&&s.goal>=1&&s.goal<=30&&
 Number.isInteger(s.patience)&&s.patience>=10&&s.patience<=300&&Array.isArray(s.menu)&&s.menu.length>0&&s.menu.length<=30&&new Set(s.menu).size<=6&&
 s.menu.every(k=>Object.hasOwn(dishes,k)&&base.line.includes(k[0])&&[...k.slice(1)].every(c=>base.stock.includes(c)))
 });
 if(!valid)return;
 nextRelease=incoming;
 if(!started&&!crew.some(c=>c.auto)&&mode==='play'&&!Object.values(keys).some(Boolean)){
 const active=crew.indexOf(p);init(level);p=crew[active]
 }
 }catch{/* Keep the bundled levels available on unreliable connections. */}
}
