/* TOP の QR の隠しステージ（2026-12-19）：押すとボタンの下に窓を重ね（画面の中に収める）、QR を組む動画を 1 回流して本物の QR を出す。× と Esc で閉じる。動画は押すまで読み込まない・動きを減らす設定では最後の絵と QR を出す（お問い合わせの contact-qr-v1.js と同じ決まり） */
(()=>{'use strict';const b=document.getElementById('cqr-btn'),st=document.getElementById('cqr-stage'),v=st&&st.querySelector('video');if(!b||!v)return;
const ar=b.querySelector('.cqr-arrow'),x=st.querySelector('.cqr-close'),rm=matchMedia('(prefers-reduced-motion: reduce)');let op=false,t=0;document.body.classList.add('has-cqr');
const done=()=>st.classList.add('is-done'),last=()=>{v.poster=v.dataset.last;done()};v.addEventListener('ended',done);
const play=()=>{st.classList.remove('is-done');if(rm.matches)return last();if(!v.querySelector('source')){v.poster=v.dataset.first;const s=document.createElement('source');s.src=v.dataset.src;s.type='video/mp4';s.addEventListener('error',last);v.append(s);v.load()}try{v.currentTime=0}catch(e){}const p=v.play();if(p&&p.catch)p.catch(last)};
const place=()=>{const r=b.getBoundingClientRect(),m=12;st.style.left=Math.max(m,Math.min(r.left,innerWidth-st.offsetWidth-m))+scrollX+'px';st.style.top=Math.max(m,Math.min(r.bottom+10,innerHeight-st.offsetHeight-m))+scrollY+'px'};
const set=o=>{op=o;clearTimeout(t);b.setAttribute('aria-expanded',String(op));ar.textContent=op?'▲':'▼';st.inert=!op;
if(op){st.removeAttribute('aria-hidden');place();st.classList.add('is-open');if(rm.matches)play();else t=setTimeout(play,450)}else{st.classList.remove('is-open');v.pause();st.setAttribute('aria-hidden','true')}};
const shut=()=>{if(op){set(false);b.focus()}};
b.addEventListener('click',()=>set(!op));if(x)x.addEventListener('click',shut);addEventListener('keydown',e=>{if(e.key==='Escape')shut()});addEventListener('resize',()=>{if(op)place()})})();
