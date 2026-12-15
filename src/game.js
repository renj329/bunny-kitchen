const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),bg=document.createElement('canvas');
let portrait,pinned,width,height,scale,ratio,stageW,stageH,ux,uiW,uiH;
let stations=[],orders=[],p,level,mode,seconds,score,served,started,customer,serial,fx=[],note,job,auto,hover,focus,buttons=[],keys={},sound=true,ac,stars=[0,0,0],t=0;
const names={t:'番茄',l:'生菜',m:'蘑菇'}, dishes={at:'番茄沙拉',al:'生菜沙拉',alt:'双拼沙拉',st:'番茄浓汤',sm:'蘑菇浓汤',smt:'双鲜浓汤'};
const levels=[
 {title:'林间小馆',limit:120,goal:4,menu:['at','al','alt','alt','alt','at','al'],intro:'切好食材，放上餐盘，端给客人。'},
 {title:'暖汤工坊',limit:120,goal:5,menu:['st','sm','smt','smt','smt','st','sm'],intro:'切好食材放入锅中，煮好就可以直接出餐。'},
 {title:'星夜高峰',limit:115,goal:7,menu:['alt','sm','smt','al','st','smt','alt','at','sm'],intro:'沙拉和浓汤一起做。煮汤时可以去备菜。'}
];
try{let saved=JSON.parse(localStorage.getItem('bunny-stove-v1'));if(Array.isArray(saved)&&saved.length===3)stars=saved}catch{}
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
 level=i;seconds=levels[i].limit;score=served=serial=0;customer=i;
 p={x:720,y:528,dx:0,dy:1,moving:false,hand:null,dash:0,cool:0};
 pinned=null;orders=[];stations=[];fx=[];started=false;mode='play';job=auto=hover=focus=note=null;keys={};
 function station(type,col,row,k){
 let x=272+col*112,y=219+row*88;
 stations.push({type,x,y,k,ax:clamp(x,369,1071),ay:row===0?380:row===5?608:y+49,contents:'',cook:0})
 }
 station('supply',0,1,'t');station('supply',0,2,i===1?'m':'l');
 if(i===2)station('supply',0,3,'m');
 station('trash',0,4);
 station('cut',3,0);station('cut',5,0);
 station('serve',8,3);
 if(i!==1){station('plate',3,5);station('plate',i===2?4:5,5)}
 if(i>0){station('pot',i===1?3:5,5);station('pot',i===1?5:6,5)}
 for(let j=0;j<3;j++)newOrder();
 if(width)background()
}
function newOrder(){
 const menu=levels[level].menu;
 let code=menu[serial%menu.length],life=(level===0?65:level===1?60:42)+(code.length-2)*13;
 orders.push({code,life,left:life,id:serial++})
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
 let h=p.hand,k=h?.slice(1);started=true;note=null;
 if(s.type==='supply'){
 if(h&&h[0]!=='r')return say('手上有菜啦，先放下或丢弃');
 p.hand=h==='r'+s.k?null:'r'+s.k;tone([490,680],.06)
 }else if(s.type==='cut'){
 if(!h||h[0]!=='r')return say('先从左边拿一份新鲜食材');
 job={s,elapsed:0,duration:1.05};p.dy=-1;p.dx=0;p.moving=false;keys={};tone([238],.06,'triangle')
 }else if(s.type==='trash'){
 if(!h)return say('手里没有可丢弃的食物');
 p.hand=null;tone([348,156])
 }else if(s.type==='serve'){
 let idx=orders.findIndex(o=>o.code===h);
 if(idx<0)return say(h&&'as'.includes(h[0])?'没有匹配的订单，可以丢到回收桶':'做好餐点再来出餐吧');
 let order=orders.splice(idx,1)[0],reward=10+Math.ceil(order.left/order.life*10)+(h.length===3?10:0);
 if(order.id===pinned)pinned=null;score+=reward;served++;customer++;p.hand=null;
 fx.push({x:s.x,y:s.y-80,age:0,label:'+'+reward});burst(s.x,s.y-40,16);tone([523,659,784,1047],.08);newOrder();
 if(served>=levels[level].goal)finish(true)
 }else{
 let soup=s.type==='pot',prefix=soup?'s':'a';
 if(!h){
 if(!s.contents)return say(soup?'把切好的食材放进汤锅':'把切好的食材放到盘子上');
 if(s.cook>0)return say('汤还在煮，可以先去备菜');
 let code=prefix+s.contents;
 if(!dishes[code])return say('还要加另一种食材');
 p.hand=code;s.contents='';tone([659,880]);return
 }
 if(h[0]!=='c')return say(h[0]==='r'?'先去上方的砧板切菜':'端到右边绿色出餐台');
 let mix=[...s.contents+k].sort().join('');
 if(!dishes[prefix+mix])return say(soup?'汤锅只放番茄和蘑菇，同种食材放一份':'沙拉只放番茄和生菜，同种食材放一份');
 s.contents=mix;p.hand=null;s.cook=soup?4.5:0;burst(s.x,s.y-15,5);tone(soup?[294,440,588]:[633,890],.06)
 }
}
function finish(win){
 mode=win?'win':'lose';keys={};auto=null;p.moving=false;
 if(win){
 let n=1+(seconds>=levels[level].limit*.18)+(seconds>=levels[level].limit*.4);
 stars[level]=Math.max(stars[level],n);p.result=n;
 try{localStorage.setItem('bunny-stove-v1',JSON.stringify(stars))}catch{}
 burst(720,330,30);tone([523,659,784,1047,1319],.14)
 }else tone([392,330,294,196],.18)
}
function suggest(){
 let priority=[...orders].sort((a,b)=>(b.id===pinned)-(a.id===pinned));
 let h=p.hand,list=type=>stations.filter(s=>s.type===type);
 if(!h){
 let fallback=null;
 for(let o of priority){
 let ss=list(o.code[0]==='s'?'pot':'plate'),want=o.code.slice(1);
 let ready=ss.find(s=>s.contents===want);
 if(ready){
 if(!ready.cook)return ready;
 fallback??=ready;continue
 }
 let part=ss.find(s=>s.contents&&want.includes(s.contents));
 if(part||ss.some(s=>!s.contents)){
 let item=[...want].find(k=>!part?.contents.includes(k));
 return list('supply').find(a=>a.k===item)
 }
 }
 return fallback||[...list('plate'),...list('pot')].find(s=>s.contents)
 }
 if(h[0]==='r')return list('cut').sort((a,b)=>Math.abs(p.x-a.x)-Math.abs(p.x-b.x))[0];
 if(h[0]==='c'){
 for(let o of priority.filter(o=>o.code.includes(h[1]))){
 let ss=list(o.code[0]==='s'?'pot':'plate');
 let target=ss.find(s=>s.contents&&[...s.contents+h[1]].sort().join('')===o.code.slice(1))||(!ss.some(s=>s.contents===o.code.slice(1))&&ss.find(s=>!s.contents));
 if(target)return target
 }
 return list(h[1]==='m'||level===1?'pot':'plate').find(s=>!s.contents)||list('trash')[0]
 }
 return list(matching(h[0],h.slice(1))?'serve':'trash')[0]
}
function near(){
 let min=84,r=null;
 for(let s of stations){let d=distance(p.x,p.y,s.ax,s.ay);if(d<min){min=d;r=s}}
 return r
}
function action(s){
 switch(s.type){
 case 'supply':return (p.hand==='r'+s.k?'放回':'拿')+names[s.k];
 case 'trash':return '丢弃';
 case 'cut':return '切菜';
 case 'plate':return !p.hand&&s.contents?'端盘':'装盘';
 case 'pot':return !p.hand&&s.contents?(s.cook?'熬煮中':'盛汤'):'煮汤';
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
 started=true;p.dx=dx/len;p.dy=dy/len;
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
