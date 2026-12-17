// Illustration primitives. Coordinates are in stage pixels.
let c, seed=88;
const tau=Math.PI*2, ink='#583426', line='#82452b',cream='#fff5d9',white='#fffefa',gold='#ffc339';
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
function at(x,y,s=1,a=0,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
function paint(f,b,w=3){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
function rect(x,y,w,h,r,f,b,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,b,l)}
function oval(x,y,w,h,f,b,l,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,tau);paint(f,b,l)}
function circle(x,y,r,f,b,l){oval(x,y,r,r,f,b,l)}
function path(d,f,b,l){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(b){c.lineWidth=l||3;c.strokeStyle=b;c.stroke(p)}}
function stroke(d,b=ink,l=3){path(d,null,b,l)}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function shine(x,y,w=5,h=2,a=-.45){oval(x,y,w,h,'#fffce3cc',null,0,a)}
function shadow(x,y,w,h){oval(x,y,w,h,'#77301435');oval(x,y,w*.8,h*.73,'#642b1435')}
function txt(t,x,y,size,f=ink,b=null,l=4,align='center'){
 c.font='1000 '+size+'px "Arial Rounded MT Bold", "PingFang SC","Microsoft YaHei",sans-serif';c.textBaseline='middle';c.textAlign=align;
 if(b){c.lineWidth=l;c.strokeStyle=b;c.strokeText(t,x,y)}c.fillStyle=f;c.fillText(t,x,y);
}
function leaf(x,y,a,s,tint=0){at(x,y,s,a,()=>{
 path('M0 0Q-25-15-4-40Q22-18 0 0Z',tint?grad(-39,40,'#d3ee52','#649d22'):grad(-39,40,'#8fdc4b','#238444'),'#35622d',2.5);
 stroke('M0-3L-3-26','#3c812f',2)
})}
function tomato(){
 path('M0-16 C-30-25-32 15-9 21 Q0 25 11 21 C36 12 24-26 0-16Z',grad(-20,45,'#ff9b3f','#ff4229','#cb2124'),ink,3);
 path('M0-15Q-9-26-15-20L-9-15L-19-10Q-9-8-4-12L-5-5L3-11L14-8L10-15L16-18L3-18L5-25L0-24Z','#83c83b','#3d6224',2);
 shine(-14,-4,5,3,-.9);circle(-17,3,1.6,cream)
}
function lettuce(){
 path('M-18 11Q-32 8-26-5Q-32-17-18-17Q-14-29-4-23Q6-31 13-20Q26-22 24-9Q34 1 22 11Q3 32-18 11Z',grad(-26,50,'#cef455','#82ca31','#3b9b31'),'#425527',3);
 path('M-18 6Q-19-6-10-8Q-8-20 6-14Q19-14 19 2L6 18Z','#d3ef5b','#5c9225',2.2);
 path('M-5 19Q-26 17-23-4Q-11-2-5 4Q4-4 11 2Q19-8 25-5Q26 20 4 22Z',grad(-5,30,'#61bd34','#def574'),'#426627',2.5)
 stroke('M-16 4Q-11 12 1 18Q11 12 17 3M1 18L4 9','#fff692',3);shine(-16,-12);shine(-7,-18,3,2)
}
function mushroom(){
 path('M-9-6Q-11 6-15 14Q-13 26 4 23Q17 22 14 12L9-7Z','#ffe6ac',ink,3);
 path('M-25 4C-28-28 15-38 25-4Q32 11 6 8Q-2 6-13 10Q-25 12-25 4',grad(-23,34,'#ffcc7b','#c36432','#9b3d18'),ink,3);
 shine(-11,-11,7,3,-.7);shine(0,-16,3,2);oval(11,-6,5,4,'#f8bc6c')
}
const food={t:tomato,l:lettuce,m:mushroom,f:strawberry,b:blueberry,n:banana};
function pieces(k){
 const v={f:['#fd4161','#ffaaa2'],n:['#ffbf1d','#fff1b8'],b:['#7244ab','#ac90eb'],t:['#ff5941','#ffca74'],l:['#92d337','#d9f76e'],m:['#bf6433','#ffe7ac']}[k];
 for(let [x,y,a] of [[0,-8,.2],[-12,1,-.4],[10,5,.4],[-5,10,.1]])at(x,y,1,a,()=>{rect(-10,-7,20,14,5,v[0],ink,2);rect(-7,-6,14,6,3,v[1])})
}
function plate(x,y,s=1){at(x,y,s,0,()=>{
 oval(0,4,39,26,'#9dbdc9',ink,3);oval(0,0,39,26,white,ink,3);oval(0,0,33,21,'#e0f3f4','#60acc4',2);oval(0,2,26,16,white,'#aacdd1',1.8)
})}
function dish(code,s=1){at(0,0,s,0,()=>{
 let soup=code[0]=='s', f=code.slice(1);
 if(code[0]==='j')return juice(f);
 if(code[0]==='o')return toast(f);
 if(soup){
 path('M-38-7Q-33 28 0 27Q32 27 38-7Z',grad(-5,35,'#fff','#a5d5e0'),ink,3);
 stroke('M-31 7Q-4 29 31 7','#5495b6',3);
 oval(0,-6,39,22,white,ink,3);oval(0,-4,33,17,f.includes('t')?'#f05b25':'#ecae50',line,2);
 stroke('M-26-4Q-21 9 9 6T14-10T-8-1T5-1','#ffe7a2',3);
 at(4,-10,.54,.25,food[f[0]]);if(f.length>1)at(-11,-4,.4,-.25,tomato);leaf(-9,-11,-1,.43);leaf(-8,-11,.1,.38,1)
 }else{
 plate(0,5);
 for(let i=-1;i<2;i++)at(18*i,-7+Math.abs(i)*5,.63,i*.6,lettuce);
 if(f.includes('t')){at(-10,-4,.67,-.36,tomato);at(13,3,.54,.35,tomato)}
 else at(2,3,.67,.2,lettuce);
 if(f.length>1)at(-18,5,.53,.35,lettuce);
 for(let i of [-1,1])rect(i*24-4,-5,8,7,2,'#fff6b6',line,1.4)
 }
})}
function star(x,y,r,f=gold,b=ink,l=3){c.beginPath();for(let i=0;i<10;i++){
 let a=i*Math.PI/5,u=i%2?r*.56:r;c.lineTo(x+Math.sin(a)*u,y-Math.cos(a)*u)
}c.closePath();paint(f,b,l)}
function coin(x,y,s=1){at(x,y,s,0,()=>{
 circle(0,2,22,'#e58520',ink,3);circle(0,-1,21,'#ffdd47',ink,3);circle(0,-1,16,'#ffaf18','#e98813',2);star(0,-1,13,'#fff27c','#de7810',1.5);shine(-10,-14,6,2,-.55)
})}
function flower(x,y,s,f){at(x,y,s,.25,()=>{for(let i=0;i<5;i++)circle(Math.cos(i*tau/5)*6,Math.sin(i*tau/5)*6,5,f);circle(0,0,4,'#ffb51c','#db7e21',1)})}
function plant(x,y,s=1,flowers=false){
 at(x,y,s,0,()=>{
 shadow(0,20,38,12);
 path('M-27-6L-21 22Q-1 33 21 22L27-6Z',grad(-2,29,'#ac4a24','#f08a4f'),ink);
 oval(0,-3,32,17,'#ffae65',ink);oval(0,-4,25,11,'#693421',line,2);
 for(let i=0;i<10;i++)leaf(0,-6,i*2.41,.76+(i%3)*.21,i%2)
 if(flowers){flower(-15,-22,1.1,'#fff4ce');flower(10,-30,1,'#ff8e78');flower(17,-9,.8,'#fff4ce')}
 })
}
function canopy(x,y,s,shade){
 at(x,y,s,0,()=>{
 oval(6,23,95,82,'#24452444');
 const palette=shade?['#184b40','#236043','#338452','#4c9b50','#83bd50']:['#245a39','#338345','#64aa43','#90c947','#c2e962'];
 if(gardens[level]){
 const [a,b,d,e,f]=gardens[level];palette.splice(0,5,...(shade?[a,a,b,d,e]:[a,b,d,e,f]))
 }
 if(level===1)palette.splice(0,5,...(shade?['#763f31','#a54c2c','#dc6c2f','#f39636','#ffbc38']:['#b25225','#de7927','#f2a631','#ffcf43','#ffe891']));
 if(level===2)palette.splice(0,5,...(shade?['#192842','#19375b','#274465','#37567d','#46749e']:['#163450','#195365','#256779','#27888a','#57b5a5']));
 for(let i=0;i<3;i++){
 let radius=[72,62,44][i];
 for(let j=0;j<11;j++){
 let a=j*tau/11;circle(Math.cos(a)*radius*.89-5*i,Math.sin(a)*radius*.74-11*i,25+rand()*15,palette[i])
 }
 circle(-5*i,-11*i,radius,palette[i])
 }
 for(let j=0;j<23;j++){
 let dx=rand()*135-80,dy=rand()*75-74;
 if(Math.hypot(dx+11,dy+29)>66) continue;
 oval(dx,dy,10,5,palette[j%4===0?4:3],null,0,j%2?.5:-.55);oval(dx+9,dy-2,7,4,palette[3],null,0,-.7)
 }
 })
}
function meadow(W,H,lv){
 seed=945;
 let L=720-W/2,T=450-H/2;
 rect(L,T,W,H,0,grad(T,H,'#74b955','#a6d75d','#90c44e'));
 for(let i=0;i<W*H/3500;i++){
 let x=L+rand()*W,y=T+rand()*H;
 oval(x,y,rand()*38+12,rand()*17+6,i%2?'#c5ed693d':'#5eaf4625');
 at(x,y,rand()*.6+.45,0,()=>{stroke('M-8 1L-12-6M-2 0L-1-10M3 1L9-5',i%3?'#54973788':'#eafa8488',4)})
 }
 // path to the service window
 for(let i=0;i<W/140;i++)for(let j=0;j<3;j++){
 let x=1208+i*84+j%2*39,y=361+j*70+rand()*15;
 at(x,y,1,rand()*.15-.075,()=>{rect(-38,-27,77,59,16,'#8c9d4a');rect(-38,-30,77,57,16,'#dfc482','#bb9b60',3);rect(-35,-29,71,51,15,'#f7e1a5');oval(-18,-17,8,3,'#e9d096')})
 }
 for(let i=0;i<160;i++){
 let x=L+rand()*W,y=T+rand()*H;
 if(x>1200&&y>320&&y<550)continue;
 flower(x,y,.38+rand()*.48,['#fffede','#ffe147','#ff947c'][i%3])
 }
 for(let y of [165,718]){
 rect(75,y,1290,21,7,'#ba7441',line,3);rect(76,y,1288,6,4,'#f3b768');
 for(let j=0;j<20;j++){let x=82+j*66;rect(x,y-24,31,74,9,'#e59655',line,3);rect(x+2,y-23,27,17,6,'#ffd488');circle(x+15,y+9,4,line)}
 }
 for(let y=T-15;y<112;y+=82)for(let x=L;x<1440-L+95;x+=114)canopy(x,y+rand()*45,1+rand()*.58,y<12||rand()>.54);
 for(let y=826;y<900-T+100;y+=100)for(let x=L;x<1440-L+100;x+=116)canopy(x,y+rand()*67,1+rand()*.65,y>882||rand()>.5);
 for(let x=L-22;x<145;x+=101)for(let y=116;y<840;y+=129)canopy(x+rand()*24-15,y,1.04+rand()*.48,x<55||rand()>.7);
 for(let x=1424-L;x>1310;x-=120)for(let y=102;y<856;y+=124)if(y<280||y>590)canopy(x+rand()*24,y,1.03+rand()*.4,rand()>.4);
 for(let [x,y] of [[163,295],[134,611],[1245,615],[1290,288],[347,794],[1159,813]]){
 for(let i=0;i<7;i++)leaf(x,y,i*.62-1.8,.86+rand()*.52,i%2);
 flower(x-8,y-7,1.1,'#fff9d8');flower(x+14,y-14,.85,'#ff9882')
 }
}
function counter(x,y,kind){
 at(x,y,1,0,()=>{
 rect(-56,-38,112,116,7,'#a56034',ink,4);
 rect(-51,43,102,30,4,'#d78442','#834121',3);
 rect(-47,47,94,5,2,'#ed9c51');rect(-15,54,30,9,5,'#673624');rect(-14,53,28,6,3,'#ffd280','#8a4823',2);
 rect(-57,-41,114,96,9,'#d68a46',ink,4);
 rect(-57,-44,114,90,8,grad(-44,90,'#ffe0a3','#ffc87f','#ffda94'),line,3);
 rect(-53,-41,106,83,6,null,'#fff0bc',3);
 for(let y of [-15,15]){
 rect(-55,y,110,2,0,'#db934b');rect(-55,y+2,110,2,0,'#fff2bf')
 }
 for(let i=0;i<14;i++)oval(-44+rand()*88,-36+rand()*72,3+rand()*10,1,'#dd8c453e')
 })
}
function crate(k){
 rect(-49,-40,98,79,9,'#b06435',ink,3);rect(-46,-42,92,73,6,'#f6af59',ink,3);
 rect(-39,-34,78,58,6,'#713b20',line);
 for(let i=0;i<6;i++)at(-26+(i%3)*26,-19+Math.floor(i/3)*28+(i%2)*4,.78,(i%3-1)*.31,food[k]);
 rect(-46,24,92,17,4,'#f3ac5b',ink,3);
 for(let i of [-38,38])circle(i,32,2.5,line);
 rect(-18,30,36,5,3,ink)
}
function board(){
 shadow(0,18,52,23);
 rect(-46,-31,92,68,11,'#b7632a',ink,3);
 rect(-46,-36,92,66,11,grad(-36,65,'#eca057','#e99a49'),ink,3);
 rect(-39,-30,78,54,7,null,'#bb622c',2.5);
 for(let i=0;i<6;i++)rect(-30+i*10,-27,3,49,1,'#9f4f2024');
 oval(-31,-19,4,4,ink);
 at(6,-6,1,-.64,()=>{
 path('M-35-10H11V9H-15Q-31 9-35-10Z','#c2dce1',ink,3);
 path('M-29-3L9 1V6H-15Q-25 6-29-3Z',white);
 rect(9,-12,32,12,5,'#8b492e',ink,3);circle(17,-6,2,'#ffd69a');circle(33,-6,2,'#ffd69a')
 })
}
function bottles(){
 for(let [x,y,f,h] of [[-26,-6,'#497d43',50],[16,-4,'#a54725',40],[1,21,'#e57f32',22],[32,28,'#f4e4c9',18],[-29,29,'#5e797d',16]]){
 at(x,y,1,0,()=>{
 shadow(0,1,17,7);rect(-13,-h,26,h+3,9,f,ink);rect(-13,-h*.71,26,h*.54,4,'#fff1bb',line,2);
 rect(-9,-h-6,18,10,4,'#f2b655',ink,2.5);circle(0,-h*.42,4,f);shine(-7,-h+8,2,4,.1)
 })
 }
}
function sink(){
 rect(-50,-39,100,78,10,'#c5d9d2',ink,3);
 rect(-42,-31,84,62,10,'#68959a','#486870',3);rect(-39,-22,78,50,9,'#86d8e5');
 for(let [x,y,s] of [[-23,4,10],[24,13,7],[-11,18,5],[31,-12,4]]){circle(x,y,s,'#ccffff','#fff',2);shine(x-2,y-2,2,2)}
 stroke('M16-33V-56Q-7-67-7-40V-23',ink,15);stroke('M16-33V-56Q-7-67-7-40V-23','#d9eae6',9);
 rect(-16,-27,18,10,4,'#8fb5bb',ink,2)
}
function utensils(){
 at(-20,3,1,0,()=>{
 for(let i of [-1,0,1])at(0,7,1,i*.51,()=>{rect(-4,-53,8,53,3,'#d08743',ink,2);oval(0,-53,10,14,i?'#eca451':'#9cbcc7',ink,3)});
 rect(-23,-12,46,44,10,'#52b6b2',ink,3);rect(-26,-12,52,10,4,'#a9e8d3',ink,3);
 path('M0 23Q-19 9-7 6Q0 5 0 10Q5 0 11 8Q16 15 0 23','#fff4da')
 });
 at(30,9,.76,.25,()=>{rect(-13,-33,26,58,10,'#c4622c',ink);rect(-17,-34,34,13,5,'#fbaf49',ink);oval(0,-40,18,14,'#e68d43',ink);rect(-11,-57,22,10,5,'#ccdbd6',ink)})
}
function trash(){
 shadow(0,25,45,16);
 path('M-35-14L-29 27Q0 40 29 27L35-14Z',grad(-10,50,'#49727a','#74979c'),ink,3);
 for(let x of [-21,-11,0,11,21])rect(x-2,-9,4,34,2,'#344e56');
 oval(0,-13,41,21,'#324853',ink,3);oval(0,-18,41,20,'#94b2b3',ink,3);
 rect(-13,-40,26,18,6,'#587077',ink,3);rect(-7,-34,14,8,3,'#c2dbd3')
}
function stove(on,k,t){
 rect(-48,-36,96,76,10,'#476574',ink,4);rect(-48,-40,96,71,10,'#95b7b5',ink,3);
 oval(0,-3,37,28,'#374657',ink);
 for(let x of [-30,30])circle(x,33,6,'#fa5940',ink,2);
 if(on)for(let i=-3;i<=3;i++)oval(i*10,13+5*Math.cos(i),6,8+Math.sin(i+t*10)*3,'#ffbd25','#ff6720',2)
 rect(-49,-20,98,12,6,'#5b4033',ink,3);
 path('M-36-26L-34 5Q-29 27 0 23Q28 25 34 6L36-26Z',grad(-25,48,'#b73222','#ff6b3f','#e13925'),ink,3);
 oval(0,-25,38,22,cream,ink,3);oval(0,-24,31,16,on?(k.includes('t')?'#f66623':'#f4bc65'):'#73635a',line,2);
 if(on){for(let i=0;i<5;i++){let a=t*2+i*1.256;circle(21*Math.sin(a),-24+10*Math.cos(a),3,'#ffefac')}}
 shine(-24,1,3,8,.25)
}
function bell(){
 shadow(0,11,36,11);
 oval(0,9,33,12,'#ac5a2b',ink,3);
 rect(-4,-29,8,15,3,'#e3801d',ink,3);oval(0,-29,10,5,gold,ink,3);
 path('M-28 4C-27-32 26-32 28 4Q0 18-28 4Z',grad(-23,38,'#fff597','#ffc120','#ed870f'),ink,3);
 shine(-12,-10,7,3,-.7)
}
function arrow(x,y,s,a,col='#fffad5'){
 at(x,y,s,a,()=>path('M-12-16Q-9-21-4-18L14-4Q18 0 14 4L-4 18Q-8 21-12 16L-14 12L-3 0L-14-12Z',col,'#305b38',2.5))
}
function awning(x,y){
 at(x,y,1,0,()=>{
 rect(-64,-2,128,21,7,'#763b2d55');
 for(let i=-3;i<=3;i++){
 let a=i*18;
 c.beginPath();c.moveTo(a*.84-7.6,-49);c.lineTo(a*.84+7.6,-49);c.lineTo(a+9,0);c.bezierCurveTo(a+9,19,a-9,19,a-9,0);c.closePath();paint(i%2?'#e84330':'#ffefce',ink,2.5);
 c.beginPath();c.moveTo(a*.84-7,-47);c.lineTo(a*.84+7,-47);c.lineTo(a+8,-2);c.lineTo(a-8,-2);c.closePath();paint(i%2?grad(-47,45,'#ff9880','#ff573e'):'#fff9e6')
 }
 rect(-54,-54,108,9,4,'#f6af5e',ink,3)
 })
}
function floorBase(){
 shadow(720,738,543,47);
 rect(206,188,1028,571,18,'#91492d',ink,5);
 rect(212,188,1016,561,16,'#ed9b52',line,4);
 rect(265,242,910,472,0,'#d9a25e');
 for(let i=0;i<9;i++)for(let j=0;j<6;j++){
 let x=216+i*112,y=210+j*88;
 rect(x+1,y+1,110,86,5,(i+j)%2?'#ffe3ab':'#f8c989');
 rect(x+3,y+3,106,82,4,null,'#fff2c160',3);
 if((i+j)%2===0)for(let z=0;z<6;z++)oval(x+12+rand()*85,y+10+rand()*67,rand()*3+1,1.5,'#de965b42')
 if(j>0&&i>0)at(x,y,1,.785,()=>rect(-6,-6,12,12,2,'#c88851','#fff1c1',1.8))
 }
 for(let i=1;i<6;i++)rect(327,297,786,358,5,null,'#b45b2212',i*9)
}
function scene(W,H,lv){
 meadow(W,H,lv);
 if(lv>0)rect(720-W/2,450-H/2,W,H,0,levels[lv].night?'#14113c5c':lv===1?'#f3902326':gardens[lv][3]+'29');
 floorBase();
 for(let i=0;i<=8;i++)for(let j=0;j<=5;j++){
 if(i>0&&i<8&&j>0&&j<5)continue;
 let x=272+i*112,y=219+j*88,st=stations.find(a=>a.x===x&&a.y===y)
 counter(x,y);
 at(x,y,1,0,()=>{
 if(st){
 switch(st.type){
 case 'supply':crate(st.k);break;
 case 'cut':board();break;
 case 'plate':for(let j=0;j<4;j++)plate(0,11-j*6,1.08);break;
 case 'trash':trash();break;
 case 'blender':blender('',false);break;
 case 'oven':oven('',false);break;
 case 'pot':stove(false,'',0);break;
 case 'serve':case 'bell':break;
 }
 }else if(j===0){
 [()=>plant(0,4,1,true),tea,()=>at(0,3,.88,0,bottles),()=>plant(0,0,.9,true),levels[lv].night?()=>lantern(0,0):utensils,tea,cloth,sink,()=>plant(0,0,1.1,true)][i]()
 }else if(j===5){
 [()=>plant(0,12,.81,false),levels[lv].night?()=>lantern(0,0):bread,cloth,null,tea,null,bottles,basket,levels[lv].night?()=>lantern(0,0):()=>plant(0,9,.86,false)][i]()
 }else if(i===0){if(j===3)cloth();else plant(0,7,.97,true)}
 else {if(j===1)bread();else if(j===4)cloth()}
 })
 }
 if(lv===9||lv===19){garland(403,762);garland(1037,762)}
 let sv=stations.find(a=>a.type==='serve');
 at(sv.x,sv.y,1,0,()=>{
 rect(-50,-131,100,171,9,'#299484',ink,3);rect(-45,-127,90,162,6,'#53ca97','#baffb9',3);
 for(let i=0;i<5;i++)rect(-42,-109+i*29,84,2,1,'#309f77');
 at(0,-61,1,0,bell);
 awning(0,-96)
 });
}
function face(dx,dy,blink,isBear=false){
 for(let i of [-1,1]){
 oval(dx+i*26,dy+6,8,4,'#ff9d89');
 if(blink)oval(dx+i*16,dy,5,2,'#432628');
 else{oval(dx+i*16,dy,4.6,6.2,'#402328');circle(dx+i*16-1,dy-2,1.6,white)}
 }
 at(dx,dy,1,0,()=>{
 if(isBear)oval(0,6,13,10,'#ffedbf');
 oval(0,2,isBear?5:3.5,isBear?3.4:2.3,isBear?ink:'#cf6056');
 stroke('M0 4Q-2 12-7 7M0 4Q2 12 7 7','#542c27',2.5)
 })
}
function guest(x,y,num,t){
 let duck=num%2, color=duck?'#ffe165':'#d68c4a';
 shadow(x,y,54,16);
 at(x,y,1,0,()=>{
 for(let i of [-1,1])oval(i*20,-6,13,8,duck?'#ff9d27':ink,ink,3);
 oval(0,-30,34,31,color,ink,4);
 oval(0,-21,24,16,'#ffefca');
 rect(-34,-49,68,22,10,duck?'#409f97':'#e35436',ink,3);
 at(0,-70+Math.sin(t*3)*2,1,.06*Math.sin(t*2),()=>{
 if(!duck)for(let i of [-1,1]){circle(i*31,-24,15,color,ink,4);circle(i*31,-24,8,'#944723')}
 else{leaf(0,-31,-.8,.62);leaf(0,-31,.9,.6,1)}
 oval(0,0,45,36,color,ink,4);face(-6,1,t%4<.14,!duck);
 if(duck)oval(-8,7,11,6,'#ff9a19',ink,2);
 });
 for(let i of [-1,1])oval(i*31,-30,11,13,color,ink,3,i*.32)
 })
}
function chef(p,time){
 const bear=p.partner,fur=bear?'#efad64':white,trim=bear?'#25b893':'#ff4c35';
 let walk=p.moving, dx=p.dx, dy=p.dy,back=dy<-.55, step=walk?Math.sin(time*17):0;
 shadow(p.x,p.y,43,14);
 at(p.x,p.y-3-Math.abs(step)*5,1,0,()=>{
 for(let i of [-1,1])oval(i*17,-4+i*step*6,13,8,'#954326',ink,3);
 oval(0,-27,31,26,'#fff3da',ink,4);
 path('M-22-40L21-40L26-10Q0 4-26-10Z',bear?grad(-40,40,'#ff9065','#d34e32'):grad(-40,40,'#4bbed7','#2675a1'),ink,3);
 rect(-12,-23,24,12,5,bear?'#ffcc77':'#85d8e8',ink,2);
 rect(-29,-48,58,18,8,trim,ink,3);
 at(0,-66+Math.sin(time*3)*1.45,1,.04*step,()=>{
 if(bear)for(let i of [-1,1]){
 circle(i*36,-24,17,fur,ink,4);circle(i*36,-24,10,'#b46035')
 }
 else for(let i of [-1,1])at(i*29,-18,1,i*(.37+.06*Math.sin(time*4)),()=>{
 oval(0,-17,13,30,white,ink,4);oval(0,-15,7,23,'#ffad9d')
 });
 path('M-44 4Q-45-34 0-35Q45-34 44 4C55 41-55 41-44 4Z',bear?grad(-17,51,'#ffc778','#f0a957','#cf763d'):grad(-17,51,'#ffffff','#fff9ed','#f9dbbd'),ink,4);
 if(!back)face(dx*9,5+dy*2,time%4.9<.13,bear);
 else {stroke('M-41 5Q0 12 41 5',trim,6);path('M0 6L-13 0L-12 16L0 8L12 16L13 0Z',trim,ink,2)}
 at(1,-38,.92,-.08,()=>{
 rect(-25,-11,50,28,7,'#f9ebd1',ink,4);
 path('M-25 0C-47-4-35-32-17-25C-12-45 17-39 18-25C37-33 46-5 25 0Z',grad(-30,30,white,'#fffef9','#ffeecd'),ink,4);
 stroke('M-14-1L-16-10M10-1L12-10','#dfc7ad',3);
 path('M-24 7Q0 3 24 7L24 14Q0 10-24 14Z',trim,ink,2)
 })
 })
 if(back){circle(0,-16,10,white,ink,2.5)}
 for(let i of [-1,1])oval(i*(p.hand&&!p.job?24:31),-25+i*step*6,10,12,fur,ink,3,i*.3)
 if(p.hand&&!p.job)at(0,-28,.89,0,()=>{
 let h=p.hand;
 if(h[0]==='r')food[h[1]]();else if(h[0]==='c')pieces(h[1]);else dish(h,.89)
 })
 })
}
function bread(){
 shadow(0,22,46,17);
 oval(0,3,43,27,'#ffcf75',ink);oval(0,1,37,22,'#874022',ink);
 for(let j of [-1,1,0])at(j*13,0,.95,j*.48,()=>{
 rect(-13,-57,26,78,13,grad(-60,75,'#ffcb56','#e68929','#b75725'),ink,3);
 for(let i=0;i<3;i++)oval(0,-43+i*15,10,4,'#fff195','#c46922',1.6,-.48)
 });
 path('M-42 0Q0 24 42 0L34 29Q0 47-34 29Z','#df8b3f',ink,3);
 for(let i=0;i<7;i++)stroke('M'+(i*10-30)+' 12l1 16','#ffbd5c',4);
 path('M-42-3Q0 23 42-3L41 8Q0 31-41 8Z','#ffca64',ink,3)
}
function cloth(){
 at(-1,0,.94,-.17,()=>{
 rect(-39,-32,78,70,5,'#d6895d',ink,3);
 rect(-39,-36,78,68,5,'#fff6d6',ink,3);
 for(let i=-2;i<=2;i++){rect(i*14-4,-35,8,66,1,'#f7655388');rect(-37,i*13-6,74,8,1,'#f1554588')}
 rect(-39,-36,78,68,5,null,ink,2)
 })
}
function tea(){
 cloth();
 for(let i of [-1,1])at(i*17,9*i,.86,.3*i,()=>{
 shadow(1,10,26,17);
 oval(19,-2,12,10,cream,ink);oval(19,-2,7,5,'#e28153',ink,2);
 rect(-19,-10,38,32,13,'#afdfcd',ink);
 oval(0,-10,19,14,cream,ink);oval(0,-8,15,10,'#9a5026',line,2);
 shine(-7,-10,5,2)
 })
}
function lantern(x,y){
 at(x,y,.95,0,()=>{
 let light=c.createRadialGradient(0,0,6,0,0,105);
 light.addColorStop(0,'#ffe051cc');light.addColorStop(1,'#ffb42700');
 circle(0,0,105,light);
 shadow(0,21,32,11);
 rect(-23,17,46,11,5,'#be5624',ink);
 oval(0,-4,21,27,'#ffe875',ink);
 oval(0,-4,13,20,'#fff9cf');oval(0,-5,27,30,null,ink,3);
 oval(0,-38,11,16,null,ink,4);
 path('M-27-23L-13-38H13L27-23Q0-14-27-23Z','#de6932',ink)
 })
}
function basket(){
 cloth();at(0,0,1,.42,()=>{
 rect(-14,-36,28,63,8,'#cd543f',ink);
 rect(-28,-29,56,60,10,'#b73d23',ink,3);
 rect(-28,-33,56,59,11,'#f35b41',ink,3);
 rect(-19,-29,38,49,9,null,'#ffc985',2.5);
 for(let j of [-12,0,12])rect(j-4,-44,8,22,4,'#ff9e73',ink,2);
 star(0,-5,15,cream,line,2)
 })
}
function ambient(){
 for(let i=0;i<22;i++){
 let x=720+Math.sin(i*62.106)*stageW*.52+Math.sin(t+i)*26;
 let y=(i*315+t*(13+2*(i%7)))%(stageH+60)-stageH*.5+408;
 if(x>210&&x<1230&&y>135&&y<770)continue;
 if(level===6){circle(x,y,4,'#ffffffce');circle(x,y,7,'#ffffff4a')}
 else if(level===3||level===5)flower(x,y,.74,level===3?'#ffefeb':'#fff2a2');
 else if(levels[level].night){let r=3+Math.sin(t*2+i)*1.5;circle(x,y,r*3,'#ffff8744');circle(x,y,r,'#fffca4')}
 else at(x,y,.45,Math.sin(t*1.7+i)*1.4,()=>{
 oval(0,0,18,8,level===1?'#ffb432':'#daf46a',level===1?'#c06326':'#699c29',2);
 stroke('M-20 3L10-2',level===1?'#cd6020':'#739c24',2)
 })
 }
}

function strawberry(){
 path('M0-15C-31-26-28 9-5 24Q0 28 6 23C27 6 32-25 0-15Z',grad(-17,44,'#ff897b','#ff3154','#c61649'),ink,3);
 path('M0-15L-16-22L-11-13L-18-9L-6-9L0-4L5-11L16-10L12-17L16-21L4-18L4-25H-1Z','#73c948','#39602c',2);
 for(let [x,y] of [[-13,-1],[10,-2],[-6,6],[5,8],[0,16]])oval(x,y,1.6,2.4,'#ffed98');
 shine(-14,-5)
}
function blueberry(){
 leaf(3,-4,.95,.75,1);
 for(let [x,y] of [[-10,-8],[11,4],[-9,11]]){
 circle(x,y,13.8,grad(y-13,29,'#9abaff','#575ad2','#393177'),ink,2.6);
 star(x+2,y-4,6,'#332a69','#29225d',1);shine(x-6,y-5,3,2)
 }
}
function banana(){
 path('M-25 8Q5 15 10-17L10-25L18-24L18-16C39 13 2 37-24 16Z',grad(-17,42,'#ffea67','#ffcb23','#ea8c16'),ink,3);
 stroke('M-16 14Q10 21 17-6','#fff4a1',3);
 rect(9,-26,10,7,2,'#956129',ink,2);circle(-23,12,3,ink)
}
function juiceColor(f){
 return {b:'#8272de',f:'#fa507c',n:'#ffcf38',bf:'#ce60c3',fn:'#ff9773',bn:'#bd93ef',bfn:'#f06aa7'}[f]
}
function garnish(f,y){
 [...f].forEach((k,i)=>at((i-(f.length-1)/2)*18,y,f.length>2?.46:.59,i*.25-.1,food[k]))
}
function juice(f){
 stroke('M7-5L15-32H26',ink,8);stroke('M7-5L15-32H26','#ff6757',4);
 path('M-25-17L-19 25Q0 32 19 25L25-17Z','#e1fff9',ink,3);
 path('M-20-11L-15 21Q0 26 15 21L20-11Z',f.length===3?grad(-12,37,'#ffd331','#ff537b','#865bda'):juiceColor(f));
 oval(0,-16,25,7,'#fff8d5',ink,3);oval(0,-14,21,4,juiceColor(f));
 shine(-13,4,2.5,10,-.14);garnish(f,-15)
}
function toast(f){
 plate(0,6,.91);
 at(0,0,1,-.1,()=>{
 path('M-26-4C-44-29-15-29 0-24C19-31 43-24 26-4L25 17Q24 23 15 23H-16Q-26 23-26 15Z','#cf742f',ink,3);
 rect(-22,-19,44,36,8,'#ffe29b','#fcad45',2);
 rect(-17,-15,34,26,9,f.includes('f')?'#f8757c':'#ffc448');
 garnish(f,-4)
 })
}
function oven(f,hot){
 shadow(0,32,49,10);
 rect(-46,-40,92,76,11,'#b95332',ink,3);
 rect(-46,-44,92,72,11,grad(-44,72,'#ffb256','#f66e39'),ink,3);
 rect(-38,-32,59,51,7,hot?'#82362b':'#463747',ink,3);
 if(f){
 rect(-35,-28,53,44,5,hot?grad(-28,45,'#ef5140','#ffbf43'):'#ecb977');
 at(-8,-5,.7,0,()=>toast(f))
 }else stroke('M-27-5L-15-17M-27 8L-11-8','#867076',3);
 rect(-30,-36,43,8,4,'#fff3d0',ink,2);
 for(let y of [-20,6]){circle(33,y,8,cream,ink,2);stroke('M33 '+y+'l2-5',line,2)}
}
function blender(f,hot){
 shadow(0,26,44,13);
 rect(-34,1,68,34,10,'#39b9aa',ink,3);
 rect(-33,1,66,11,5,'#a4f9de',ink,2);
 circle(0,22,8,hot?gold:cream,ink,2);
 at(hot?Math.sin(t*55)*2:0,0,1,0,()=>{
 rect(17,-40,24,30,9,'#b7e8e1',ink,3);rect(24,-34,10,17,4,'#ffcd83',ink,2);
 path('M-32-47H31L23 1Q0 10-23 1Z','#ccf5f8',ink,3);
 if(f){path('M-26-33Q0-26 26-33L20-2Q0 5-19-2Z',juiceColor(f));garnish(f,-17)}
 shine(-19,-20,3,13,-.14);
 rect(-13,-61,26,13,5,'#36b3a4',ink,3);
 rect(-35,-51,70,12,6,'#5cdec1',ink,3)
 })
}
const gardens=[
 null,null,null,
 ['#9a405b','#dc6482','#f889a4','#ffafbc','#ffdfcf'],
 ['#875022','#c47423','#e9a533','#f7cb4e','#fff18c'],
 ['#593b83','#8752aa','#ac71d1','#d69aed','#fad0ff'],
 ['#396278','#548fa1','#9dcedb','#d1ecf3','#f5fcff'],
 ['#1b6555','#199564','#57bd6d','#9adf57','#e3f977'],
 ['#123638','#185748','#1a7165','#319976','#98c84a'],
 ['#281f57','#3e3478','#6149a0','#9365c7','#da8bf2'],
 ['#185c54','#21886c','#4ebd73','#a9dd72','#fcf38c'],
 ['#8b3a5c','#ca5975','#ee848d','#ffada7','#ffdbb6'],
 ['#784125','#a05b30','#d38c44','#f3bf56','#fff390'],
 ['#724188','#9956a5','#dc82bb','#ffa8b9','#ffd7ca'],
 ['#105a63','#298e8b','#41b6a0','#83db9b','#bff58d'],
 ['#232453','#3b4687','#6072be','#988bdd','#ffb0db'],
 ['#80352a','#b84a28','#ef7d27','#ffb341','#ffe77a'],
 ['#253881','#475baa','#677cd2','#a4cbee','#d9faff'],
 ['#123346','#1e5661','#277a7e','#63a87a','#d6e773'],
 ['#372052','#57377c','#9051a4','#e083bf','#ffd287']
];
function garland(x,y){
 at(x,y,1,0,()=>{
 stroke('M-133-18Q0 36 133-18',ink,3);
 for(let i=-3;i<=3;i++){
 const dx=37*i,dy=15-dx*dx*.00154;
 circle(dx,dy,14,'#ffe6844d');circle(dx,dy,8,['#ff906a','#fff5a2','#79fff1','#ffb2e0'][i+3>3?3-i:i+3],ink,2);shine(dx-2,dy-2,3,2)
 }
 })
}
