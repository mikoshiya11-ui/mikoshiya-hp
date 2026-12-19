/* お問い合わせの隠しステージ（2026-12-19）：押すと開き、QR を組む動画を 1 回流して本物の QR を出す。開き終わったら画面を送ってから流す・動画は押すまで読み込まない・動きを減らす設定では最後の絵と QR を出す */
(()=>{'use strict';const b=document.getElementById('cqr-btn'),st=document.getElementById('cqr-stage'),v=st&&st.querySelector('video');if(!b||!v)return;
const ar=b.querySelector('.cqr-arrow'),rm=matchMedia('(prefers-reduced-motion: reduce)');let op=false,t=0;document.body.classList.add('has-cqr');
const done=()=>st.classList.add('is-done'),last=()=>{v.poster=v.dataset.last;done()};v.addEventListener('ended',done);
const play=()=>{st.classList.remove('is-done');if(rm.matches)return last();if(!v.querySelector('source')){v.poster=v.dataset.first;const s=document.createElement('source');s.src=v.dataset.src;s.type='video/mp4';s.addEventListener('error',last);v.append(s);v.load()}try{v.currentTime=0}catch(e){}const p=v.play();if(p&&p.catch)p.catch(last)};
b.addEventListener('click',()=>{op=!op;clearTimeout(t);b.setAttribute('aria-expanded',String(op));ar.textContent=op?'▲':'▼';st.inert=!op;
if(op){st.removeAttribute('aria-hidden');const h=st.scrollHeight,go=()=>{st.style.height='auto';const y=st.getBoundingClientRect().top+scrollY;scrollTo({top:Math.max(0,h+16>innerHeight?y:y+h-innerHeight+16),behavior:rm.matches?'auto':'smooth'})};st.style.height=h+'px';if(rm.matches){go();play()}else t=setTimeout(()=>{go();t=setTimeout(play,450)},520)}
else{st.style.height=st.scrollHeight+'px';void st.offsetHeight;st.style.height='0px';v.pause();st.setAttribute('aria-hidden','true')}})})();
