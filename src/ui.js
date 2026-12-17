function box(x,y,w,h,r,f=cream,edge='#dc9b58',lw=4){
 rect(x,y+7,w,h,r,'#421c1d40');
 rect(x,y+4,w,h,r,edge,ink,lw);
 rect(x,y,w,h,r,f,ink,lw)
}
function bar(x,y,w,n,h=12){
 rect(x,y,w,h,h/2,'#b0875c',ink,2.3);
 if(n>.02){let m=Math.max(h-4,(w-4)*n);rect(x+2,y+2,m,h-4,h/2,n<.2?'#ff6752':n<.45?'#ffb431':'#57cd86');rect(x+4,y+3,m-4,2,1,'#ffffff77')}
}
function pill(text,x,y,bg=cream,fg=ink,size=18){
 let w=text.length*size+24;
 rect(x-w/2,y-16,w,33,15,bg,ink,3);
 txt(text,x,y+1,size,fg)
}
function guide(){
 const s=suggest();
 if(p.job||!s||s.cook>0&&!p.hand)return null;
 let [dx,dy,a]=s.type==='serve'?[-82,0,0]:s.y<250?[0,99,-Math.PI/2]:s.y>600?[0,98,-Math.PI/2]:[80,0,Math.PI];
 let pulse=4*Math.sin(t*5);
 return {x:s.x+dx+pulse*Math.cos(a),y:s.y+dy+pulse*Math.sin(a),a,s}
}
function work(){
 ambient();
 let target=guide();
 for(let s of stations){
 let {x,y}=s;
 if(s.contents&&s.type==='blender')at(x,y,1,0,()=>blender(s.contents,s.cook>0));
 if(s.contents&&s.type==='oven')at(x,y,1,0,()=>oven(s.contents,s.cook>0));
 if(s.type==='pot'&&s.contents){
 at(x,y,1,0,()=>stove(true,s.contents,t));
 for(let j=0;j<3;j++){
 let a=(t*.78+j/3)%1;c.save();c.globalAlpha=(1-a)*.84;
 at(x+Math.sin(a*7)*5+j*13-13,y-42-a*37,1,0,()=>stroke('M0 0Q10-7 1-16T1-29',white,5));c.restore()
 }
 if(!s.cook)at(x,y-30,.84,0,()=>dish('s'+s.contents));
 }
 if(s.type==='plate'&&s.contents)at(x,y-14,1.07,0,()=>dish('a'+s.contents));
 if(s.contents){
 rect(x-38,y+7,76,32,14,cream,ink,2);
 [...s.contents].forEach((item,i)=>at(x+(i-(s.contents.length-1)/2)*25,y+23,.46,0,food[item]));
 if(s.cook)bar(x-40,y+32,80,1-s.cook/machines[s.type].time,10)
 }
 if(s.type==='serve')for(let i=0;i<2;i++)arrow(x-15+i*28+Math.sin(t*4)*4,y+2,1,0);
 if(s===focus||s===hover||s===p.auto?.s){
 rect(x-53,y-40,106,83,9,null,'#cd7705',8);
 rect(x-53,y-40,106,83,9,null,'#fff36b',5)
 }
 const prep=crew.find(a=>a.job?.s===s);
 if(prep){
 at(x,y-6,1,0,()=>{food[prep.hand[1]]();at(18,-14+Math.sin(t*31)*8,1,.4,()=>{rect(-23,-9,38,18,4,'#cdebed',ink,3);rect(8,-9,22,7,3,ink)})});
 bar(x-47,y-61,94,prep.job.elapsed/prep.job.duration)
 }
 }
 guest(1295,529,customer,t);
 for(let s of stations){
 if(s.type!=='supply'){
 let tag=machines[s.type]?.put||{cut:'切菜',serve:'出餐',trash:'回收'}[s.type];
 rect(s.x-29,s.y+49,58,26,8,s.type==='serve'?'#24785e':'#8b492c',ink,2.5);
 txt(tag,s.x,s.y+63,16,'#fff6d6')
 }
 }
 for(const a of crew){
 if(a.auto){oval(a.auto.x,a.auto.y,21,10,null,a===p?'#fffbe1':'#844e35',3);oval(a.auto.x,a.auto.y,6,3,white)}
 }
 if(crew.length>1){
 oval(p.x,p.y,55,19,'#ffee7699','#613720',9);
 oval(p.x,p.y,55,19,null,'#fff332',6)
 }
 for(const a of [...crew].sort((a,b)=>a.y-b.y))chef(a,t);
 if(crew.length>1){
 const side=p.x>985?-1:1;
 at(p.x+side*53,p.y-96+Math.sin(t*5)*3,1,0,()=>{
 circle(0,0,18,'#21a579',ink,3);stroke('M-9 0L-3 6L9-7',white,5)
 })
 }
 if(target)arrow(target.x,target.y,1.06,target.a,'#ffde49');
 if(!p.job){
 let s=hover||focus;
 if(s){
 let x=s.x,y=s.y;
 if(s.type==='supply'&&y>250)pill(action(s),x-106,y);
 else if(s.type==='trash')pill(action(s),x,y+63);
 else if(s.type==='serve')pill(action(s),x,y+63);
 else pill(action(s),x,y+62)
 }
 }
 for(let f of fx){
 if(f.label){txt(f.label,f.x,f.y-f.age*50,37,'#ffdf36',ink,7);continue}
 let a=f.age;c.save();c.globalAlpha=Math.min(1,(.65-a)*3);
 star(f.x+f.vx*a,f.y+f.vy*a+120*a*a,9-a*7,f.i%2?white:gold,'#d97720',1.4);c.restore()
 }
}
function add(x,y,w,h,run){buttons.push({x,y,w,h,run})}
function book(){
 path('M0-12Q-9-20-23-14V16Q-10 10 0 18Q10 10 23 16V-14Q10-20 0-12Z',white,ink,3);
 stroke('M0-12V16M-16-6L-7-5M-16 1L-7 2M7-6L16-7M7 1L16 0',line,2.5)
}
function icon(x,y,r,fn,run,color=cream){
 box(x-r,y-r,2*r,2*r,r,color);
 at(x,y,r/34,0,fn);add(x-r,y-r,2*r,2*r,run)
}
const pauseIcon=()=>{for(let x of [-13,4])rect(x,-14,10,29,4,ink)};
function soundIcon(){
 path('M-19-7H-10L2-17V17L-10 7H-19Z',ink,ink,3);
 stroke(sound?'M9-8Q17 0 9 8M15-14Q29 0 15 14':'M10-6L22 6M10 6L22-6',ink,4)
}
function stopwatch(){
 rect(-6,-26,12,10,3,'#c4d3d0',ink,3);circle(0,1,21,'#f86340',ink,3);circle(0,1,15,white,ink,2);
 stroke('M0-10V1L7 6',ink,3);circle(0,1,3,ink)
}
function receipt(o,x){
 add(x-70,0,140,130,()=>{pinned=pinned===o.id?null:o.id});
 at(x,0,.965,0,()=>{
 let d='M-71 -10H71V125Q71 133 64 130';
 for(let i=0;i<8;i++)d+='l-8 6-8-6';
 d+='Q-71 134-71 125Z';
 path(d,'#f6c97d',ink,4);
 at(0,-5,1,0,()=>path(d,pinned===o.id?'#ffe895':'#fff8e3',pinned===o.id?'#f89b19':ink,3));
 rect(-68,-4,136,14,1,'#e5b47a');
 const bonus=o.bonus&&o.left>=o.life/2;
 bar(-60,6,120,o.left/o.life,13);
 if(bonus){
 stroke('M0 6V19',ink,2);
 rect(-67,73,43,21,9,gold,ink,2);
 txt('+5s',-46,84,15)
 }
 at(-33,52,.83,-.05,()=>dish(o.code));
 txt(dishes[o.code].slice(0,2),30,41,20);txt(dishes[o.code].slice(2),30,64,20);
 c.setLineDash([4,5]);stroke(bonus?'M-21 81H60':'M-60 81H60','#cca479',2);c.setLineDash([]);
 let list=[...o.code.slice(1)];
 const gap=list.length===3?42:49;
 list.forEach((v,i)=>{
 let x=(i-(list.length-1)/2)*gap;
 at(x,106,list.length===3?.57:.66,0,food[v]);
 if(i)txt('+',x-gap/2,105,14,line)
 })
 })
}
function sign(){
 at(uiW/2,0,1,0,()=>{
 for(let x of [-92,92]){rect(x-6,-28,12,67,5,'#fbcd81',ink,3)}
 box(-137,21,274,70,17,grad(21,70,'#ffcd76','#e48a42'),'#9f542a');
 rect(-130,28,260,55,12,null,'#ffde91',3);
 for(let x of [-116,116])circle(x,54,4,line,ink,2);
 txt('第 '+(level+1)+' 关',-68,55,level>=9?19:22,ink);
 rect(-21,39,3,30,1,'#9f542a');
 txt(levels[level].title,47,55,26,ink);
 rect(-88,82,176,42,20,'#763e26',ink,3);
 star(-57,103,13,gold,'#ffdf61',2);txt('送餐',-21,103,19,cream);txt(served+' / '+levels[level].goal,38,104,23,white)
 });
 add(uiW/2-136,19,272,108,()=>menu('levels'))
}
function key(x,y,k,w){
 rect(x-w/2,y-15,w,33,7,'#cea575');rect(x-w/2,y-16,w,29,7,'#fff4d9');
 txt(k,x,y-1,17)
}
function selectChef(a){
 if(p===a)return;
 p=a;keys={};focus=near();note=hover=null;
 tone(a.partner?[523,698]:[698,880],.055)
}
function chefControls(y){
 const cx=uiW/2;
 rect(cx-151,y-33,302,68,25,'#492619ef',ink,3);
 txt('点小厨切换',cx,y-12,23,'#ffea82');
 txt('点地面移动 · 点工作台操作',cx,y+14,18,cream);
 crew.forEach((a,i)=>{
 const x=cx+(i?276:-276),active=a===p,h=a.hand;
 const status=a.job?'切菜中':h?(dishes[h]||(h[0]==='c'?'已切':'')+names[h[1]]):a.auto?'赶路中':'空手';
 box(x-108,y-39,216,78,25,active?'#ffe171':'#fff4da',active?'#f09a32':'#ca8856');
 at(x-66,y+35,.50,0,()=>chef({x:0,y:0,dx:0,dy:1,partner:a.partner},1));
 txt(i?'小熊':'兔兔',x+7,y-13,22);
 txt(status,x+19,y+14,19,line);
 if(active){
 circle(x+74,y-11,18,'#138867',ink,2.5);
 at(x+74,y-11,1,0,()=>stroke('M-9 0L-3 6L9-7',white,5))
 }
 if(a.job)bar(x-33,y+27,105,a.job.elapsed/a.job.duration,9);
 add(x-115,y-47,230,96,()=>selectChef(a))
 })
}
function hud(){
 orders.forEach((o,i)=>receipt(o,97+i*156));sign();
 let y=56,x=uiW-72;
 icon(x+13,y,33,pauseIcon,()=>menu('pause'),'#ffcf59');
 box(x-227,y-30,180,60,30);at(x-194,y,.95,0,stopwatch);
 let remain=Math.ceil(seconds);
 txt(String(Math.floor(remain/60)).padStart(2,'0')+':'+String(remain%60).padStart(2,'0'),x-119,y+2,34,seconds<=15?'#de422c':ink);
 box(x-370,y-30,129,60,30);coin(x-337,y,1);txt(String(score),x-282,y+1,32)
 y=uiH-54;
 box(28,y-29,135,58,27,'#ffda72');
 at(64,y,.83,0,book);txt('菜谱',120,y+1,22);add(25,y-31,140,69,()=>menu('help'));
 if(hosted&&!started&&mode==='play'){
 const x=uiW-262;
 box(x,y-24,160,48,20,cream,'#d99c54',3);
 txt('匿名统计 '+(telemetry?'已开':'已关'),x+80,y,18);
 add(x,y-30,160,64,switchStats)
 }
 icon(uiW-60,y,30,soundIcon,()=>{sound=!sound;audioOn();tone([523,784])});
 if(crew.length>1)chefControls(y);
 else at(uiW/2,y,1,0,()=>{
 rect(-355,-29,710,59,27,'#422c21e8','#381f1bd9',3);
 if(!started&&level>=3){
 at(-302,0,.75,0,book);txt(levels[level].intro,20,1,22,cream);return
 }
 if(portrait||width<1100||window.matchMedia?.('(pointer: coarse)').matches){
 txt('点地面移动　·　点工作台操作　·　点顶部关卡牌选关',0,1,22,cream);return
 }
 key(-275,0,'W A S D',93);txt('移动',-193,1,19,cream);
 key(-93,0,'Space',85);txt('互动',-18,1,19,cream);
 key(81,0,'Shift',71);txt('冲刺',148,1,19,cream);
 rect(191,-12,2,24,1,'#e6ba8f80');txt('点按工作台',269,1,19,cream)
 });
 if(note&&note.end>t)pill(note.msg,uiW/2,uiH-115,'#fff5d6',ink,21)
}
let levelPage=0;
function menu(next){
 if(next==='levels')levelPage=Math.floor(level/10);
 mode=next;keys={};hover=null
}
function button(x,y,w,label,fn,primary=false){
 box(x-w/2,y-27,w,54,22,primary?'#62d496':'#ffdc89',primary?'#328769':'#d88837',3.5);
 txt(label,x,y+1,22);
 add(uiW/2+x-w/2,uiH/2+y-27,w,60,fn)
}
function panel(){
 rect(0,0,uiW,uiH,0,'#26162295');
 at(uiW/2,uiH/2,1,0,()=>{
 let win=mode==='win',end=win||mode==='lose',help=mode==='help',choose=mode==='levels';
 let h=help?514:choose?714:hosted&&mode==='pause'?490:390,w=help?806:choose?940:540;
 box(-w/2,-h/2,w,h,32,'#fff3d5','#e09047',5);
 rect(-w/2+12,-h/2+12,w-24,h-24,23,null,'#eaba7d',3);
 let title={pause:'休息一下',help:'今日菜谱',levels:'选择关卡',win:level===levels.length-1?'小灶大厨！':'营业成功！',lose:'打烊啦'}[mode];
 box(-155,-h/2-22,310,72,27,'#ffcb5b','#d78a42');txt(title,0,-h/2+14,33);
 if(help){
 let menu=[...new Set(levels[level].menu)];
 menu.forEach((code,i)=>{
 let x=(i-(menu.length-1)/2)*126;
 at(x,-140,1.07,0,()=>dish(code));txt(dishes[code],x,-83,21);
 txt([...code.slice(1)].map(k=>names[k]).join('+'),x,-53,code.length===4?14:17,line)
 });
 stroke('M-299-26H299','#d6a064',2);
 txt(levels[level].intro,0,5,22);
 txt(crew.length>1?'点小厨或底部头像换人。换人后，原来的小厨会继续走路或切菜。':'点订单可让黄箭头优先引导。点工作台即可自动走过去操作。',0,50,19,line);
 txt('多种食材放进同一台设备，做好后空手再点一次取餐。',0,85,19,line);
 txt(levels[level].bonus?'带 +5s 的订单，耐心条剩一半以上时送达可加 5 秒。':'送到右侧绿色出餐台。订单进度条耗尽后会换单。',0,120,19,line);
 txt('本关目标  '+levels[level].limit+' 秒内送出 '+levels[level].goal+' 份餐点',0,157,20);
 button(0,205,210,'回到厨房',()=>menu('play'),true)
 }else if(choose){
 button(-206,-260,365,'1–10  ·  单厨厨房',()=>levelPage=0,levelPage===0);
 button(206,-260,365,'11–20  ·  双厨搭档',()=>levelPage=1,levelPage===1);
 levels.forEach((l,i)=>{
 if(Math.floor(i/10)!==levelPage)return;
 const x=i%2?223:-223,y=-172+Math.floor(i%10/2)*93;
 at(x,y,1,0,()=>{
 box(-210,-39,420,78,18,i===level?'#ffe395':'#fff8e8',i===level?'#db8a31':'#dbad71',3);
 circle(-172,0,26,gardens[i]?.[2]||['#7abc55','#ffac42','#4576ad'][i],ink,3);
 txt(String(i+1).padStart(2,'0'),-172,1,22,white,ink,4);
 txt(l.title,-79,-12,23);
 txt(l.goal+' 份 · '+l.limit+' 秒',-79,16,16,line);
 at(26,-1,.87,0,()=>dish(l.menu.slice().sort((a,b)=>b.length-a.length)[0]));
 for(let j=0;j<3;j++)star(90+j*42,0,17,stars[i]>j?gold:'#ecdbc0',line,2)
 });
 add(uiW/2+x-210,uiH/2+y-39,420,81,()=>{if(i===level&&previous!=='win'&&previous!=='lose')menu('play');else init(i)})
 });
 star(-365,283,20);txt(stars.reduce((a,b)=>a+b,0)+' / '+levels.length*3,-298,284,23);
 if(hosted)button(290,283,210,'同步成绩',openRecovery,true);
 button(0,283,200,'返回',()=>menu(previous||'play'))
 }else if(end){
 if(win){for(let j=0;j<3;j++)star((j-1)*84,j===1?-82:-64,j===1?45:36,j<p.result?gold:'#ccad85',ink,4)}
 else txt('再试一次，留意黄色箭头的提示。',0,-65,23)
 txt('送餐  '+served+' / '+levels[level].goal+'     ·     金币  '+score,0,5,25);
 button(-109,73,190,'重新挑战',()=>init(level));
 button(109,73,190,win&&level<levels.length-1?'下一关':'选择关卡',()=>win&&level<levels.length-1?init(level+1):menu('levels'),true);
 txt(statsNotice||(win?'剩余时间达到 40% 可获三星':'可以点按工作台自动走位'),0,145,17,line)
 }else{
 txt('第 '+(level+1)+' 关    '+levels[level].title,0,-91,24);
 button(0,-23,335,'继续游戏',()=>menu('play'),true);
 button(-88,49,158,'查看菜谱',()=>menu('help'));button(88,49,158,'选择关卡',()=>menu('levels'));
 button(0,121,335,'重新开始',()=>init(level));
 if(hosted){
 txt(statsNotice||'仅记录匿名编号、关卡和对局成绩',0,172,16,line);
 button(0,207,335,telemetry?'关闭匿名统计':'开启匿名统计',switchStats)
 }
 }
 })
}
let previous='play';
function draw(){
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(bg,0,0);
 let a=ratio*scale;ctx.setTransform(a,0,0,a,canvas.width/2-720*a,canvas.height/2-450*a);
 work();buttons=[];ctx.setTransform(ux*ratio,0,0,ux*ratio,0,0);hud();
 if(mode!=='play'){buttons=[];panel()}
}
function pick(e){
 let px=portrait?e.clientY:e.clientX,py=portrait?height-e.clientX:e.clientY;
 let u=px/ux,v=py/ux,x=(px-width/2)/scale+720,y=(py-height/2)/scale+450;
 let b=buttons.find(b=>u>=b.x&&u<=b.x+b.w&&v>=b.y&&v<=b.y+b.h);
 let s=stations.find(s=>Math.abs(x-s.x)<=58&&y>=s.y-(s.type==='serve'?148:46)&&y<=s.y+78);
 let hint=guide();
 if(!s&&hint&&distance(x,y,hint.x,hint.y)<30)s=hint.s;
 if(s&&s.x===272)s=stations.filter(a=>a.x===272).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y))[0];
 // Hit the face or apron directly. Keep the center of each worktop accessible.
 const who=crew.length>1&&crew.slice().sort((a,b)=>b.y-a.y).find(a=>
 Math.abs(x-a.x)<=56&&y>=a.y-136&&y<=a.y+9&&(!s||Math.abs(x-s.x)>48||Math.abs(y-s.y)>43));
 return {b,s,x,y,who}
}
canvas.addEventListener('pointermove',e=>{
 let {b,s,who}=pick(e);hover=mode==='play'&&!b&&!who?s:null;canvas.style.cursor=b||hover||who?'pointer':'default'
});
canvas.addEventListener('pointerleave',()=>hover=null);
canvas.addEventListener('pointerdown',e=>{
 audioOn();let {b,s,x,y,who}=pick(e);hover=null;
 if(b){tone([564],.04);if(mode!=='levels')previous=mode;b.run();draw();return}
 if(mode!=='play')return;
 if(who){selectChef(who);draw();return}
 if(p.job&&s===p.job.s)return;
 if(!s&&(x<323||x>1117||y<=283||y>=656))return;
 const other=crew.find(a=>a!==p);
 if(s?.type==='cut'&&(other?.job?.s===s||other?.auto?.s===s)){
 say('这块砧板正忙，点另一块砧板');return
 }
 let tx=s?s.ax:clamp(x,365,1075),ty=s?s.ay:clamp(y+18,345,620);
 // Stand side by side at a shared device, even when both chefs are still en route.
 const occupied=other?.auto||other;
 if(occupied&&Math.abs(occupied.x-tx)<90&&Math.abs(occupied.y-ty)<82){
 tx=occupied.x+(occupied.x<720?96:-96)
 }
 p.auto={x:tx,y:ty,s};
 if(s&&!p.job&&distance(p.x,p.y,tx,ty)<45)act(s)
});
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 let k=e.key.toLowerCase();
 if(!['a','w','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','shift','escape','p','h','enter'].includes(k))return;
 e.preventDefault();if(e.repeat)return;audioOn();
 if(k==='escape'||k==='p'){
 if(mode==='levels')menu(previous);
 else if(mode==='play')menu('pause');else if(mode==='pause'||mode==='help')menu('play');return
 }
 if(k==='h'&&['play','help'].includes(mode)){menu(mode==='help'?'play':'help');return}
 if(mode!=='play'){if(k==='enter'){if(mode==='win'&&level<levels.length-1)init(level+1);else if(mode==='lose'||mode==='win')init(level);else if(mode==='levels')menu(previous);else menu('play')}return}
 keys[k]=true;
 if(k===' '&&!p.job){let s=near();if(s)act(s);else say('靠近工作台，或直接点按它')}
 if(k==='shift'&&!p.job&&!p.cool){p.dash=.155;p.cool=.65;tone([440,610],.04)}
});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
window.addEventListener('resize',resize);
window.addEventListener('blur',()=>{keys={};if(mode==='play'&&started)menu('pause')});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play'&&started)menu('pause')});
function startLevel(){
 const n=Number(window.location?.hash.match(/^#level-(\d+)$/)?.[1]);
 return n>=1&&n<=levels.length?n-1:0
}
window.addEventListener('hashchange',()=>init(startLevel()));
init(startLevel());resize();refreshRelease();
if(hosted&&new URLSearchParams(window.location.search).get('sync')==='1')openRecovery();
let last=performance.now();
function frame(now){let dt=Math.min(.1,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame);
