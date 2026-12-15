/* TOP の HERO の動画（2026-12-15）
   静止画（最初のコマと同じ絵）の上に、音なしでくり返す動画を重ねる。
   動きを減らす設定・データ節約の時は読み込まない。画面の外・別のタブでは止める。 */
(function () {
  var stage = document.querySelector('[data-hero-video]');
  if (!stage || !window.matchMedia || !('IntersectionObserver' in window)) return;
  var conn = navigator.connection;
  if (conn && conn.saveData) return;
  var hero = stage.closest('.tv1-hero') || stage;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var narrow = window.matchMedia('(max-width:1023px)');
  var video = null, kind = '', inView = true;

  function play() {
    if (!video) return;
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }
  function stop() {
    if (!video) return;
    video.pause();
    video.remove();
    video = null; kind = '';
    stage.classList.remove('is-video', 'has-video');
  }
  function start() {
    if (reduce.matches) { stop(); return; }
    var k = narrow.matches ? 'sp' : 'pc';
    if (video && kind === k) return;
    stop(); kind = k;
    video = document.createElement('video');
    video.className = 'tv5-video';
    video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true;
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true'); video.setAttribute('tabindex', '-1');
    video.disablePictureInPicture = true;
    video.preload = 'auto';
    [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(function (s) {
      var src = document.createElement('source');
      src.src = 'assets/hero-top-v4-' + k + '.' + s[0];
      src.type = s[1];
      video.appendChild(src);
    });
    video.addEventListener('playing', function () { stage.classList.add('is-video'); });
    stage.classList.add('has-video');
    stage.appendChild(video);
    if (inView && !document.hidden) play();
  }
  function watch(mq) {
    if (mq.addEventListener) mq.addEventListener('change', start); else if (mq.addListener) mq.addListener(start);
  }

  new IntersectionObserver(function (entries) {
    inView = entries[0].isIntersecting;
    if (!video) return;
    if (inView && !document.hidden) play(); else video.pause();
  }).observe(hero);
  document.addEventListener('visibilitychange', function () {
    if (!video) return;
    if (document.hidden) video.pause(); else if (inView) play();
  });
  watch(reduce); watch(narrow);
  start();
})();
