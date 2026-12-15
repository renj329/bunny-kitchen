// Only the public game contacts the live service. Offline copies and dashboard previews stay local.
const hosted=window.location?.origin==='https://renj329.github.io'&&window.location.pathname.startsWith('/bunny-kitchen/');
const endpoint='https://bunny-kitchen-hq-329.renjthu329.chatgpt.site/api/game';
let telemetry=hosted,release=0,nextRelease=null,session=null;
if(hosted){
 try{telemetry=localStorage.getItem('bunny-stats')!=='off'}catch{telemetry=false}
}
function switchStats(){
 telemetry=!telemetry;
 try{
 localStorage.setItem('bunny-stats',telemetry?'on':'off');
 if(!telemetry){session=null;localStorage.removeItem('bunny-player')}
 }catch{telemetry=false}
}
function startSession(){
 if(started)return;
 started=true;
 if(!telemetry)return;
 try{
 const uuid=()=>crypto.randomUUID().replaceAll('-','');
 const player=localStorage.getItem('bunny-player')||uuid();
 localStorage.setItem('bunny-player',player);
 const meta={player,id:uuid(),stage:level+1,version:release};
 session={meta,ready:send({...meta,type:'start'})}
 }catch{session=null}
}
async function send(body){
 try{
 const r=await fetch(endpoint,{method:'POST',credentials:'omit',body:JSON.stringify(body),referrerPolicy:'no-referrer',keepalive:true});
 return r.ok
 }catch{return false}
}
function endSession(win){
 const round=session;session=null;
 if(!telemetry||!round)return;
 const body={...round.meta,type:'finish',score,served,stars:win?p.result:0};
 round.ready.then(ok=>{if(ok&&telemetry)send(body)})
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
 if(!started&&!auto&&mode==='play'&&!Object.values(keys).some(Boolean))init(level)
 }catch{/* Keep the bundled levels available on unreliable connections. */}
}
