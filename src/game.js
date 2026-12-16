const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),bg=document.createElement('canvas');
let portrait,pinned,width,height,scale,ratio,stageW,stageH,ux,uiW,uiH;
let stations=[],orders=[],p,level,mode,seconds,score,served,started,customer,serial,fx=[],note,job,auto,hover,focus,buttons=[],keys={},sound=true,ac,stars,t=0;
const names={t:'番茄',l:'生菜',m:'蘑菇',f:'草莓',b:'蓝莓',n:'香蕉'};
const dishes={
 at:'番茄沙拉',al:'生菜沙拉',alt:'双拼沙拉',st:'番茄浓汤',sm:'蘑菇浓汤',smt:'双鲜浓汤',
 jf:'草莓果汁',jb:'蓝莓果汁',jn:'香蕉果汁',jbf:'双莓果汁',jfn:'莓蕉果汁',jbn:'蓝蕉果汁',jbfn:'彩虹果汁',
 ot:'番茄吐司',om:'蘑菇吐司',omt:'双鲜吐司',of:'草莓吐司',on:'香蕉吐司',ofn:'莓蕉吐司'
};
const machines={
 plate:{prefix:'a',time:0,name:'餐盘',put:'装盘',get:'端盘'},
 pot:{prefix:'s',time:4.5,name:'汤锅',put:'煮汤',get:'盛汤',busy:'熬煮中'},
 oven:{prefix:'o',time:5,name:'烤箱',put:'烘烤',get:'取吐司',busy:'烘烤中'},
 blender:{prefix:'j',time:3,name:'果汁机',put:'榨汁',get:'取果汁',busy:'榨汁中'}
};
const levels=[
 {title:'林间小馆',limit:120,goal:4,menu:['at','al','alt','alt','alt','at','al'],intro:'切好食材，放上餐盘，端给客人。',stock:'tl',line:'a-a',patience:65},
 {title:'暖汤工坊',limit:120,goal:5,menu:['st','sm','smt','smt','smt','st','sm'],intro:'切好食材放入锅中，煮好就可以直接出餐。',stock:'tm',line:'s-s',patience:60},
 {title:'星夜高峰',limit:115,goal:7,menu:['alt','sm','smt','al','st','smt','alt','at','sm'],intro:'沙拉和浓汤一起做。煮汤时可以去备菜。',stock:'tlm',line:'aass',patience:42,night:true},
 {title:'樱花果吧',limit:110,goal:8,menu:['jf','jb','jbf','jbf','jb','jf','jbf','jbf'],intro:'水果直接放进果汁机，等 3 秒就能取果汁。',stock:'fb',line:'j-j',patience:34},
 {title:'麦香烘房',limit:128,goal:7,menu:['ot','om','omt','ot','omt','om','omt'],intro:'切好配料放入烤箱，面包已备好，烤 5 秒就行。',stock:'mt',line:'o-o',patience:48},
 {title:'紫藤早市',limit:140,goal:9,menu:['of','jn','ofn','jfn','on','jf','ofn','jfn','on'],intro:'做吐司先切水果，榨汁直接放整颗水果。',stock:'fn',line:'jjoo',patience:38},
 {title:'雪松暖屋',limit:150,goal:9,menu:['sm','ot','smt','omt','om','st','omt','smt','ot'],intro:'带 +5s 的订单，耐心条剩一半以上时送达可加时。',stock:'tm',line:'soso',patience:42,bonus:true},
 {title:'彩虹果园',limit:140,goal:10,menu:['jbf','jbn','jbfn','jfn','jb','jbfn','jbf','jfn','jbfn','jbn'],intro:'彩虹果汁要三种水果，放进同一台果汁机。',stock:'bfn',line:'jjj',patience:31,bonus:true},
 {title:'萤火野餐',limit:160,goal:10,menu:['alt','omt','sm','at','smt','om','alt','smt','omt','at'],intro:'分清餐盘、烤箱和汤锅，优先做加时订单。',stock:'mlt',line:'aoss',patience:39,night:true,bonus:true},
 {title:'星光盛宴',limit:175,goal:12,menu:['jf','alt','smt','omt','of','sm','alt','jf','omt','smt','of','alt'],intro:'草莓在上方。直接榨汁，或切好后烤成吐司。',stock:'tlmf',line:'ajos',patience:36,night:true,bonus:true}
];
stars=levels.map(()=>0);
try{
 const saved=JSON.parse(localStorage.getItem('bunny-stove-v1'));
 if(Array.isArray(saved))stars=stars.map((_,i)=>[1,2,3].includes(saved[i])?saved[i]:0)
}catch{}
const distance=(x,y,a,b)=>Math.hypot(x-a,y-b),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function resize(){
 portrait=innerWidth<innerHeight;
 width=Math.max(innerWidth,innerHeight);height=Math.min(innerWidth,innerHeight);
 canvas.style.width=width+'px';canvas.style.height=height+'px';
 canvas.style.transformOrigin='0 0';
 canvas.style.transform=portrait?'translateX('+height+'px) rotate(90deg)':'none';
 ratio=Math.min(2,devicePixelRatio||1);
 canvas.width=width*ratio;canvas.height=height*ratio;
 scale=Math.min(width/1340,height/846);
 stageW=width/scale;stageH=height/scale;
 ux=Math.min(width/1290,height/810,scale*1.32);
 uiW=width/ux;uiH=height/ux;
 background()
}
function background(){
 bg.width=canvas.width;bg.height=canvas.height;c=bg.getContext('2d');
 c.lineJoin=c.lineCap='round';c.scale(scale*ratio,scale*ratio);c.translate(stageW/2-720,stageH/2-450);scene(stageW,stageH,level);
 c=ctx;c.lineCap=c.lineJoin='round'
}
function init(i){
 applyRelease();session=null;statsNotice='';
 level=i;seconds=levels[i].limit;score=served=serial=0;customer=i;
 p={x:720,y:528,dx:0,dy:1,moving:false,hand:null,dash:0,cool:0};
 pinned=null;orders=[];stations=[];fx=[];started=false;mode='play';job=auto=hover=focus=note=null;keys={};
 function station(type,col,row,k){
 let x=272+col*112,y=219+row*88;
 stations.push({type,x,y,k,ax:clamp(x,369,1071),ay:row===0?380:row===5?608:y+49,contents:'',cook:0})
 }
 const {stock,line}=levels[i];
 [...stock].forEach((k,n)=>n<3?station('supply',0,n+1,k):station('supply',2,0,k));
 station('trash',0,4);
 if(levels[i].menu.some(code=>code[0]!=='j')){station('cut',3,0);station('cut',5,0)}
 station('serve',8,3);
 [...line].forEach((prefix,n)=>{
 if(prefix==='-')return;
 station(Object.keys(machines).find(k=>machines[k].prefix===prefix),3+n,5)
 });
 for(let j=0;j<3;j++)newOrder();
 if(width)background()
}
function newOrder(){
 const {menu,patience,bonus}=levels[level];
 let code=menu[serial%menu.length],life=patience+(code.length-2)*13;
 orders.push({code,life,left:life,bonus:bonus&&serial%3===0,id:serial++})
}
function audioOn(){
 if(!sound)return;
 try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}
}
function tone(notes,d=.09,type='sine'){
 if(!sound||!ac)return;
 notes.forEach((n,i)=>{
 const o=ac.createOscillator(),v=ac.createGain(),a=ac.currentTime+i*d;
 o.frequency.value=n;o.type=type;v.gain.setValueAtTime(.001,a);v.gain.exponentialRampToValueAtTime(.085,a+.009);v.gain.exponentialRampToValueAtTime(.001,a+d*1.65);
 o.connect(v);v.connect(ac.destination);o.start(a);o.stop(a+d*1.7)
 })
}
function say(msg){note={msg,end:t+2};tone([242,184],.065)}
function burst(x,y,n=9){
 for(let i=0;i<n;i++){let a=tau*i/n;fx.push({x,y,vx:Math.cos(a)*110,vy:Math.sin(a)*75-60,age:0,i})}
}
function matching(prefix,items){
 let want=prefix+[...items].sort().join('');
 return orders.some(o=>o.code===want)
}
function act(s){
 auto=null;if(job)return;
 let h=p.hand,k=h?.slice(1);startSession();note=null;
 if(s.type==='supply'){
 if(h&&h[0]!=='r')return say('手上有菜啦，先放下或丢弃');
 p.hand=h==='r'+s.k?null:'r'+s.k;tone([490,680],.06)
 }else if(s.type==='cut'){
 if(!h||h[0]!=='r')return say('先拿一份新鲜食材');
 if(!levels[level].menu.some(code=>code[0]!=='j'&&code.slice(1).includes(k)))return say('整颗水果直接放进果汁机');
 job={s,elapsed:0,duration:1.05};p.dy=-1;p.dx=0;p.moving=false;keys={};tone([238],.06,'triangle')
 }else if(s.type==='trash'){
 if(!h)return say('手里没有可丢弃的食物');
 p.hand=null;tone([348,156])
 }else if(s.type==='serve'){
 let idx=orders.findIndex(o=>o.code===h);
 if(idx<0)return say(h&&'asjo'.includes(h[0])?'没有匹配的订单，可以丢到回收桶':'做好餐点再来出餐吧');
 let order=orders.splice(idx,1)[0],reward=10+Math.ceil(order.left/order.life*10)+(h.length-2)*10;
 if(order.bonus&&order.left>=order.life/2){
 seconds+=5;fx.push({x:s.x,y:s.y-30,age:0,label:'+5 秒'})
 }
 if(order.id===pinned)pinned=null;score+=reward;served++;customer++;p.hand=null;
 fx.push({x:s.x,y:s.y-80,age:0,label:'+'+reward});burst(s.x,s.y-40,16);tone([523,659,784,1047],.08);newOrder();
 if(served>=levels[level].goal)finish(true)
 }else{
 const machine=machines[s.type],{prefix,name,time}=machine;
 if(!h){
 if(!s.contents)return say(prefix==='j'?'把整颗水果放进果汁机':'先把切好的食材放进'+name);
 if(s.cook>0)return say(machine.busy+'，可以先去备菜');
 p.hand=prefix+s.contents;s.contents='';tone([659,880]);return
 }
 if(!['r','c'].includes(h[0]))return say('端到右边绿色出餐台');
 if(h[0]==='r'&&prefix!=='j')return say('先去上方的砧板切菜');
 if(h[0]==='c'&&prefix==='j')return say('果汁机要用整颗水果');
 const mix=[...s.contents+k].sort().join('');
 if(!dishes[prefix+mix])return say(s.contents.includes(k)?'每种食材只放一份':'配料不匹配，点菜谱查看做法');
 s.contents=mix;p.hand=null;s.cook=time;burst(s.x,s.y-15,5);tone(time?[294,440,588]:[633,890],.06)

 }
}
function finish(win){
 mode=win?'win':'lose';keys={};job=auto=null;p.moving=false;
 if(win){
 let n=1+(seconds>=levels[level].limit*.18)+(seconds>=levels[level].limit*.4);
 stars[level]=Math.max(stars[level],n);p.result=n;
 try{localStorage.setItem('bunny-stove-v1',JSON.stringify(stars))}catch{}
 burst(720,330,30);tone([523,659,784,1047,1319],.14)
 }else tone([392,330,294,196],.18)
 endSession(win)
}
// Pick a compatible worktop, preferring a partial recipe over an empty spot.
function suggest(){
 const priority=[...orders].sort((a,b)=>(b.id===pinned)-(a.id===pinned));
 const h=p.hand,list=type=>stations.filter(s=>s.type===type);
 const kitchen=stations.filter(s=>machines[s.type]);
 if(h&&!'rc'.includes(h[0]))return list(matching(h[0],h.slice(1))?'serve':'trash')[0];
 let wait=null;
 for(const order of priority){
 const prefix=order.code[0],want=order.code.slice(1);
 const slots=kitchen.filter(s=>machines[s.type].prefix===prefix);
 const ready=slots.find(s=>s.contents===want);
 if(ready){
 if(!h&&!ready.cook)return ready;
 wait??=ready;continue
 }
 if(h&&(!want.includes(h[1])||(h[0]==='c'&&prefix==='j')))continue;
 const part=slots.find(s=>s.contents&&[...s.contents].every(k=>want.includes(k))&&(!h||!s.contents.includes(h[1])));
 const slot=part||slots.find(s=>!s.contents);
 if(!slot)continue;
 if(!h){
 const next=[...want].find(k=>!slot.contents.includes(k));
 return list('supply').find(s=>s.k===next)
 }
 if(h[0]==='r'&&prefix!=='j')return list('cut').sort((a,b)=>Math.abs(p.x-a.x)-Math.abs(p.x-b.x))[0];
 return slot
 }
 if(!h)return wait||kitchen.find(s=>s.contents);
 return h[0]==='r'?list('supply').find(s=>s.k===h[1]):list('trash')[0]
}
function near(){
 let min=84,r=null;
 for(let s of stations){let d=distance(p.x,p.y,s.ax,s.ay);if(d<min){min=d;r=s}}
 return r
}
function action(s){
 const m=machines[s.type];
 if(m)return !p.hand&&s.contents?(s.cook?m.busy:m.get):m.put;
 switch(s.type){
 case 'supply':return (p.hand==='r'+s.k?'放回':'拿')+names[s.k];
 case 'trash':return '丢弃';
 case 'cut':return '切菜';
 case 'serve':return '出餐'
 }
}
function update(dt){
 t+=dt;fx=fx.filter(f=>(f.age+=dt)<(f.label?1.4:.65));
 if(mode!=='play')return;
 if(started){
 seconds=Math.max(0,seconds-dt);
 if(seconds===0){finish(false);return}
 for(let o of [...orders])if((o.left-=dt)<=0){
 if(o.id===pinned)pinned=null;
 orders.splice(orders.indexOf(o),1);newOrder();say('客人等太久了，已换新订单')
 }
 for(let s of stations)if(s.cook>0){
 s.cook=Math.max(0,s.cook-dt);
 if(!s.cook){burst(s.x,s.y-40);tone([880,1175],.12)}
 }
 }
 if(job){
 let before=Math.floor(job.elapsed*5);job.elapsed+=dt;
 if(Math.floor(job.elapsed*5)>before){tone([190+before*18],.05,'triangle');burst(job.s.x,job.s.y,3)}
 if(job.elapsed>=job.duration){p.hand='c'+p.hand[1];job=null;p.dy=1;tone([660,750],.06)}
 return
 }
 let dx=+(keys.d||keys.arrowright||false)-(keys.a||keys.arrowleft||false),dy=+(keys.s||keys.arrowdown||false)-(keys.w||keys.arrowup||false);
 if(dx||dy)auto=null;
 if(auto){dx=auto.x-p.x;dy=auto.y-p.y}
 let len=Math.hypot(dx,dy);p.moving=len>.01;p.cool=Math.max(0,p.cool-dt);p.dash=Math.max(0,p.dash-dt);
 if(p.moving){
 startSession();p.dx=dx/len;p.dy=dy/len;
 let step=dt*(p.dash?884:326);
 if(auto)step=Math.min(step,len);
 p.x=clamp(p.x+step*p.dx,365,1075);p.y=clamp(p.y+step*p.dy,345,620);
 if(p.dash&&Math.random()<.5)fx.push({x:p.x,y:p.y,age:.25,i:1,vx:0,vy:-25})
 }
 if(auto&&distance(p.x,p.y,auto.x,auto.y)<.5){
 let s=auto.s;auto=null;p.moving=false;if(s)act(s)
 }
 focus=near()
}
