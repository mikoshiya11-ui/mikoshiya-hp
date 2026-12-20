/* TOP「MIKOSHIYAの強み」の動画の窓（2026-12-20 案）：ボタンか列を押すと窓を開き、その強みの動画を読み込んで 1 回流す。× ・Esc・窓の外で閉じる。動きを減らす設定では自動で流さず、再生ボタンを出す */
(()=>{'use strict';const d=document.getElementById('tv2-sv-pop');if(!d||!d.showModal)return;
const v=d.querySelector('video'),cap=d.querySelector('.tv2-sv-cap'),x=d.querySelector('.tv2-sv-close'),rm=matchMedia('(prefers-reduced-motion: reduce)');let from=null;
const open=b=>{from=b;cap.textContent=b.dataset.title||'';if(v.dataset.cur!==b.dataset.sv){v.dataset.cur=b.dataset.sv;v.src=b.dataset.sv;v.poster=b.dataset.poster||''}v.controls=rm.matches;d.showModal();try{v.currentTime=0}catch(e){}if(!rm.matches){const p=v.play();if(p&&p.catch)p.catch(()=>{v.controls=true})}};
document.querySelectorAll('.tv2-sv-btn').forEach(b=>{b.addEventListener('click',e=>{e.stopPropagation();open(b)});const li=b.closest('li');if(li)li.addEventListener('click',()=>open(b))});
d.addEventListener('close',()=>{v.pause();if(from)from.focus()});x.addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close()})})();
