// Only a player action can transfer previously saved stars. No round details are inferred.
async function digestProgress(text){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
}
async function progressCode(player,bests){
 const key=(await digestProgress('bunny:'+player)).slice(0,24);
 const checksum=(await digestProgress(key+':'+bests)).slice(0,6);
 return ('BK1-'+key.match(/.{8}/g).join('-')+'-'+bests+'-'+checksum).toUpperCase()
}
let syncingPanel=false;
async function openRecovery(){
 if(!hosted||syncingPanel)return;
 syncingPanel=true;
 if(mode==='play'&&started)menu('pause');
 const panel=document.createElement('div');
 panel.id='progress';
 panel.innerHTML=`<style>
 #progress{position:fixed;inset:0;z-index:20;display:flex;background:#2b160fc2;color:#583426;overflow:auto;touch-action:pan-y;font:16px/1.55 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;padding:16px;text-align:center}
 #progress section{margin:auto;width:min(460px,100%);padding:22px;background:#fff5da;border:4px solid #583426;border-radius:26px;box-shadow:0 6px #ad6431;box-sizing:border-box}
 #progress h1{font-size:25px} #progress p{margin:10px 0} #progress strong{color:#11644b}
 #progress button{font:inherit;font-weight:700;border:3px solid #583426;box-shadow:0 3px #583426;border-radius:16px;background:#ffda78;color:inherit;padding:9px 15px;cursor:pointer}
 #progress .send{background:#77dfa7} #progress button:disabled{opacity:.65}
 #progress footer{display:flex;justify-content:center;gap:14px;margin-top:16px}
 #progress textarea{resize:none;text-align:center;word-break:break-all;font:600 15px monospace;color:inherit;border:2px solid #b98652;border-radius:9px;padding:10px;width:100%;box-sizing:border-box;user-select:text;-webkit-user-select:text;touch-action:auto}
 #progress .code{margin-top:10px;font-size:14px} #progress .code button{border:0;box-shadow:none;text-decoration:underline;background:none;padding:6px}
 #progress .slots{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:12px 0}
 #progress .slots div{padding:5px 0 2px;border:1px solid #e4bc83;border-radius:10px;background:#fffdf2;font-size:13px}
 #progress .slots b{display:block;color:#c66611;font-size:16px}
 #progress output{font-weight:650;display:block;color:#12604a;margin-top:10px}
 </style>
 <section role="dialog" aria-modal="true" aria-label="同步成绩">
 <h1>兔兔小灶 · 同步成绩</h1>
 <p class="summary"></p><div class="slots"></div><p class="hint"></p>
 <output aria-live="polite"></output>
 <footer><button class="back">回到游戏</button><button class="send" hidden>同步到通关榜</button></footer>
 <div class="code" hidden><button class="show">获取补录码</button><div class="details" hidden>
 <p>把补录码发给游戏管理员即可补录星级。</p><textarea rows="3" readonly aria-label="补录码"></textarea><button class="copy">复制补录码</button></div></div>
 </section>`;
 document.body.appendChild(panel);
 const get=q=>panel.querySelector(q),hint=get('.hint'),out=get('output'),submit=get('.send');
 const close=()=>{panel.remove();syncingPanel=false;window.removeEventListener('keydown',trap,true)};
 function trap(e){e.stopPropagation();if(e.key==='Escape')close()}
 window.addEventListener('keydown',trap,true);get('.back').onclick=close;
 const scores=stars.slice(),bests=scores.join(''),cleared=scores.filter(Boolean).length;
 get('.summary').textContent='本机通关 '+cleared+' / '+scores.length+'　·　共 '+scores.reduce((a,b)=>a+b,0)+' 颗星';
 scores.forEach((n,i)=>{
 const tile=document.createElement('div'),mark=document.createElement('b');
 tile.textContent='第 '+(i+1)+' 关';mark.textContent='★'.repeat(n)+'☆'.repeat(3-n);
 tile.appendChild(mark);get('.slots').appendChild(tile)
 });
 if(!cleared){hint.textContent='这里没有通关存档。请用当时通关的设备和同一个浏览器打开这个链接。如果是在微信里玩的，请从原来的微信聊天里打开。';return}
 if(!telemetry){hint.textContent='匿名统计未开启。若愿意同步，返回游戏开启匿名统计，再从选关页点「同步成绩」。';return}
 try{
 const player=playerId(),code=await progressCode(player,bests),tag=code.slice(4,12);
 hint.textContent='厨师 '+tag+' · 确认后会发送匿名编号和本机最高星级。只补充更高的星级，不补算金币或对局次数。';
 submit.hidden=false;get('.code').hidden=false;
 const show=()=>{get('.details').hidden=false;get('.show').hidden=true;get('textarea').value=code};
 get('.show').onclick=show;
 get('.copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(code);get('.copy').textContent='已复制'}
 catch{get('textarea').focus();get('textarea').select();get('.copy').textContent='请长按复制'}
 };
 get('textarea').onclick=()=>get('textarea').select();
 submit.onclick=async()=>{
 if(localStorage.getItem('bunny-stats')==='off'||player!==localStorage.getItem('bunny-player')){out.textContent='设置已变更，请刷新后再试';return}
 submit.disabled=true;out.textContent='正在同步…';
 const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),9000);
 try{
 const response=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify({type:'restore',player,bests}),signal:ctl.signal});
 if(!response.ok)throw Error();
 const result=await response.json();
 if(!result.ok||result.tag?.toUpperCase()!==tag)throw Error();
 out.textContent='已同步 · 厨师 '+tag+' · 已收录 '+cleared+' 关';
 submit.hidden=true;get('.code').hidden=true
 }catch{out.textContent='暂未确认同步成功。可以重试，或复制补录码。';show();submit.disabled=false}
 finally{clearTimeout(timeout)}
 }
 }catch{hint.textContent='当前浏览器无法读取匿名存档信息。请保留本页星级截图，不要清理网站数据。'}
}
