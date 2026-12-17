import {readFileSync,writeFileSync} from 'node:fs';
const code=['art','game','online','recovery','ui'].map(n=>readFileSync(new URL('./src/'+n+'.js',import.meta.url),'utf8')).join('\n');
writeFileSync(new URL('./index.html',import.meta.url),`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no, viewport-fit=cover">
<title>兔兔小灶 · 林间厨房</title>
<style>*{margin:0}html,body,canvas{width:100%;height:100%;display:block;overflow:hidden;background:#407946;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}</style>
</head><body><canvas aria-label="兔兔小灶单人厨房游戏。点工作台操作，点地面移动，第 11 至 20 关点小厨或头像切换。"></canvas>
<script>'use strict';(()=>{\n${code}\n})();</script></body></html>`);
