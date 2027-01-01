/* TOP の CM：何も触らず 6 秒たつと、絵の枠の中だけ古いテレビのように消えて CM が流れ、元の絵に戻る。
   枠の中を押す・「もどる」・Esc・下へスクロール で終わる。動きを減らす設定と、データを節約する設定では流さない。1 回の訪問で 1 回だけ。 */
(function () {
  var root = document.documentElement, hero = document.querySelector('.tv1-hero'), nc = navigator.connection;
  if (!hero || !hero.animate || !window.IntersectionObserver || !CSS.supports('container-type:size') || matchMedia('(prefers-reduced-motion:reduce)').matches || nc && nc.saveData) return;
  try { if (sessionStorage.mkCm) return; } catch (e) { }
  var WAIT = 6000, idle = 0, seen = 0, state = 0, el, q = {}, t0 = 0, raf = 0, last = -1, A = 'assets/', hv = null, gen = 0;
  /* 場面：[長さ(秒), 1 行目, 2 行目, 絵] */
  var SC = [[3, 'ミコシヤは、', 'こんなこと、できます。', null], [4, '手書きの日報が、', 'タブレット入力に。', nippo], [3.5, '生産数が、', 'すぐグラフに。', seisan], [3, '在庫が減ったら、', '自動でお知らせ。', zaiko], [3, '作業要領書を、', '3 か国語で。', yoryo], [4, '工場の中を、', '3D で見せる。', null], [3, '現場の困りごと、', '聞かせてください。', null]];
  var ST = [], TOT = 0; SC.forEach(function (s) { ST.push(TOT); TOT += s[0]; });
  function cl(x) { return Math.min(1, Math.max(0, x)); } function out(x) { return 1 - Math.pow(1 - cl(x), 3); } function back(x) { x = cl(x) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; }
  var N = '#14285a', Y = '#ffd12a', G = '#1d8a5a', R = '#d8362b', F = ' font-weight="800" ';
  function T(x, y, z, s, c, a, o) { return '<text x="' + x + '" y="' + y + '" font-size="' + z + '"' + F + 'fill="' + (c || N) + '" text-anchor="' + (a || 'start') + '" ' + (o || '') + '>' + s + '</text>'; }
  function B(x, y, w, h, f, r, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + f + '" ' + (o || '') + '/>'; }
  function P(x, y, k, s, o) { return k <= 0 ? '' : '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" opacity="' + (o == null ? 1 : o) + '">' + s + '</g>'; }
  function pop(x, y, t, s) { return t <= 0 ? '' : P(x, y, .6 + .4 * back(t / .3), s, cl(t / .1)); }
  function tab(w, h, s) { return B(-w / 2, -h / 2, w, h, '#1b2233', 26) + B(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, '#f6f9fd', 14) + s; }
  var CK = '<circle r="30" fill="' + G + '"/><path d="M-14 1l10 11 19-22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>';
  /* 手書きの字（線） */
  var HG = { 'ケ': 'M7 0Q5 7 0 12M4 7L20 6M13 7Q12 18 5 25', 'ー': 'M1 13L18 11', 'ス': 'M1 2L16 1Q11 15 0 24M9 13L19 23', A: 'M0 25L8 0L17 25M3 16L14 15', 4: 'M12 0L0 16L18 15M13 8L12 26', 8: 'M14 4Q6-4 3 4Q2 9 9 12Q17 16 13 22Q7 28 2 21Q0 15 9 12Q15 8 14 4', 0: 'M10 0Q0 2 1 13Q2 25 9 25Q17 24 17 12Q16 0 8 1', 3: 'M1 3Q10-3 14 4Q14 10 6 12Q16 13 15 20Q10 28 0 22', 1: 'M4 4L10 0L9 25', ':': 'M4 8L4 9M4 19L4 20', '〜': 'M0 14Q5 8 9 13T18 11' }, HW = ['ケースA', '480', '3', '8:30〜11:30'];
  function hand(w, x, y, k) { var s = '', n = w.length, i, z = n > 7 ? .72 : 1; for (i = 0; i < n && i < k * n; i++) { s += '<path transform="translate(' + x + ' ' + (y + (i % 2) * 2 + (1 - z) * 20) + ') rotate(' + [-3, 2, -1, 4][i % 4] + ') scale(' + z + ')" d="' + HG[w[i]] + '" fill="none" stroke="#2b49a8" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'; x += (w[i] === ':' ? 11 : 24) * z; } return s; }
  /* 1 手書きの日報 → タブレットの入力 */
  function nippo(t) {
    var k = out((t - .9) / .5), s = '', i, FD = [['製品', 'ケース A'], ['良品', '480 個'], ['不良', '3 個'], ['時間', '8:30〜11:30']];
    var p = B(-150, -205, 300, 410, '#fffdf5', 6, 'stroke="#c9c2ad" stroke-width="3"') + T(0, -150, 36, '日 報', N, 'middle');
    for (i = 0; i < 4; i++) { var y = -95 + i * 76; p += B(-122, y, 244, 2, '#b9b29c') + T(-122, y + 42, 24, FD[i][0], '#6b6a62'); var w = cl((t - .1 - i * .18) / .3); p += hand(HW[i], -50, y + 12, w); }
    s += '<g transform="translate(' + (450 - 285 * k) + ' 285) rotate(' + (-4 + k * -2) + ') scale(' + (1.12 - .2 * k) + ')">' + p + '</g>';
    if (t > 1.1) { var f = B(-256, -176, 512, 62, N, 10) + T(-232, -134, 32, '日報の入力', '#fff'); for (i = 0; i < 4; i++) { var a = t - 1.6 - i * .36, yy = -94 + i * 62; f += T(-236, yy + 36, 25, FD[i][0], '#5b6780') + B(-150, yy, 386, 50, a > 0 && a < .35 ? '#fff0b3' : '#fff', 8, 'stroke="#b8c4d8" stroke-width="2"'); if (a > 0) f += T(-130, yy + 36, 29, FD[i][1].slice(0, Math.ceil(a / .03))); } s += P(620, 285, .9 + .1 * out((t - 1.1) / .35), tab(560, 400, f), cl((t - 1.1) / .2)); }
    return s + pop(846, 104, t - 3.15, CK);
  }
  /* 2 生産数管理：計画と実績 */
  function seisan(t) {
    var H = ['8', '9', '10', '11', '13', '14', '15'], V = [62, 64, 58, 41, 66, 63, 61], s = '', i, n = 0;
    for (i = 0; i < 7; i++) { var k = out((t - .25 - i * .2) / .45), v = V[i] * k, x = -366 + i * 78; n += v; s += B(x, 118 - 64 * 2.8, 50, 64 * 2.8, '#dde6f3', 5) + B(x, 118 - v * 2.8, 50, v * 2.8, V[i] < 50 ? '#e88a1a' : '#2f6fd0', 5) + T(x + 25, 150, 22, H[i] + '時', '#5b6780', 'middle'); if (k > .95) s += T(x + 25, 118 - v * 2.8 - 10, 22, V[i], V[i] < 50 ? '#b85f00' : N, 'middle'); }
    var g = cl(n / 448); s += B(206, -100, 180, 104, '#fff', 12, 'stroke="#b8c4d8" stroke-width="2"') + T(224, -66, 23, '今日の生産数', '#5b6780') + T(372, -16, 48, Math.round(n), N, 'end') + B(206, 18, 180, 104, '#fff', 12, 'stroke="#b8c4d8" stroke-width="2"') + T(224, 52, 23, '達成率', '#5b6780') + T(372, 102, 48, Math.round(g * 100) + '%', G, 'end');
    s = B(-394, -210, 788, 62, N, 10) + T(-370, -168, 32, '生産数管理', '#fff') + T(372, -168, 24, 'ライン 1', '#cfe0ff', 'end') + s;
    s += B(-394, 166, 788, 42, '#fff', 8) + T(-376, 196, 23, '■', '#dde6f3') + T(-348, 196, 23, '計画', '#5b6780') + T(-270, 196, 23, '■', '#2f6fd0') + T(-242, 196, 23, '実績', '#5b6780');
    if (t > 2.15) s += pop(-107, -126, t - 2.15, '<path d="M0 16V92" stroke="#e88a1a" stroke-width="4"/>' + B(-112, -21, 224, 42, '#e88a1a', 10) + T(0, 9, 25, '11時に止まった', '#fff', 'middle'));
    return P(450, 285, .94 + .06 * out(t / .35), tab(836, 470, s), cl(t / .2));
  }
  /* 3 在庫が減ると知らせが来る */
  function zaiko(t) {
    var s = '', i, n = 6; for (i = 0; i < 4; i++) if (t > .45 + i * .28) n--;
    s += B(40, 90, 14, 400, '#7f93b5', 4) + B(486, 90, 14, 400, '#7f93b5', 4); [270, 470].forEach(function (y) { s += B(34, y, 472, 16, '#a9b9d4', 4); });
    for (i = 0; i < 6; i++) { var x = 72 + (i % 3) * 140, y = (i < 3 ? 270 : 470) - 112, o = [3, 2, 1, 0].indexOf(i), a = [0, 1, 2, 3].indexOf(5 - i - 0), b = i > 1 ? cl((t - .45 - (5 - i) * .28) / .25) : 0; if (b < 1) s += '<g opacity="' + (1 - b) + '" transform="translate(0 ' + (-60 * b) + ')">' + B(x, y, 122, 112, '#d9a766', 6, 'stroke="#a87537" stroke-width="3"') + B(x + 50, y, 22, 112, '#eccb97') + B(x + 14, y + 66, 46, 28, '#fff', 3) + '</g>'; }
    s += T(270, 64, 40, '残り ' + n + ' 箱', n < 3 ? '#ffb0a8' : '#fff', 'middle');
    var k = t - 1.75, sh = k > 0 && k < .5 ? Math.sin(k * 60) * 5 * (1 - k / .5) : 0; if (k > -.3) s += P(716 + sh, 290, .9 + .1 * out((k + .3) / .3), B(-150, -245, 300, 490, '#1b2233', 36) + B(-135, -227, 270, 454, '#eaf1fb', 24) + T(0, -150, 52, '10:24', N, 'middle') + pop(0, -20, k, B(-124, -78, 248, 178, '#fff', 16, 'stroke="#c6d2e6" stroke-width="2"') + '<path transform="translate(-16 -6)" d="M-84-16c8-8 4-28 16-34a6 6 0 0 1 12 0c12 6 8 26 16 34zM-68-10a6 6 0 0 0 12 0z" fill="' + R + '"/>' + T(-46, -28, 23, '在庫のお知らせ', R) + T(-104, 28, 27, 'アルミ材 A', N) + T(-104, 72, 32, '残り 2 箱', N)), cl((k + .3) / .2));
    return s;
  }
  /* 4 作業要領書：日本語・ポルトガル語・ベトナム語 */
  var YO = [['日本語', '作業要領書', ['手袋をする。', '製品をセットする。', 'ボタンを押す。']], ['Português', 'Instrução de trabalho', ['Coloque as luvas.', 'Posicione a peça.', 'Aperte o botão.']], ['Tiếng Việt', 'Hướng dẫn công việc', ['Đeo găng tay.', 'Đặt sản phẩm vào vị trí.', 'Nhấn nút.']]], VF = 'font-family="\'Segoe UI\',Roboto,\'Helvetica Neue\',Arial,sans-serif"';
  function yoryo(t) {
    var i = Math.min(2, Math.floor(t / .98)), l = t - i * .98, L = YO[i], s = '', f = i ? VF : '', j, k = i ? out(l / .22) : 1;
    for (j = 0; j < 3; j++) s += B(-376 + j * 196, -222, 184, 54, j === i ? Y : '#dfe7f3', 10) + T(-284 + j * 196, -185, 26, YO[j][0], j === i ? N : '#5b6780', 'middle', j ? VF : '');
    s += '<g opacity="' + k + '">' + T(-370, -114, 38, L[1], N, 'start', f); for (j = 0; j < 3; j++) s += '<circle cx="-346" cy="' + (-46 + j * 84) + '" r="25" fill="' + N + '"/>' + T(-346, -36 + j * 84, 28, j + 1, '#fff', 'middle') + T(-304, -35 + j * 84, 32, L[2][j], N, 'start', f); s += '</g>';
    /* 右の絵：製品・機械・ボタンを押す手 */
    var h = 8 * Math.sin(t * 5); s += B(130, -92, 246, 284, '#e3ecf8', 12) + B(160, -62, 186, 96, '#9db4d3', 8) + B(176, -46, 154, 64, '#cfdff3', 5) + '<circle cx="253" cy="-14" r="24" fill="#8ea0b8"/><circle cx="253" cy="-14" r="11" fill="#e3ecf8"/>' + B(160, 50, 186, 112, '#7d93b3', 8) + '<circle cx="222" cy="106" r="27" fill="#b3261e"/><circle cx="222" cy="102" r="24" fill="#ef5148"/><g transform="translate(' + (236 + h) + ' ' + (112 + h) + ') rotate(-38)">' + B(-11, 0, 22, 62, '#fff', 11, 'stroke="' + N + '" stroke-width="4"') + B(-26, 50, 66, 62, '#fff', 20, 'stroke="' + N + '" stroke-width="4"') + B(-9, 44, 18, 20, '#fff') + '</g>';
    return P(450, 285, .94 + .06 * out(t / .35), tab(830, 490, s), cl(t / .2));
  }
  function make() {
    el = document.createElement('div'); el.id = 'mk-cm'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'ミコシヤでできることの紹介（音なし・約 23 秒）');
    el.innerHTML = '<div class="cmi"><video class="cmv" muted playsinline preload="auto" poster="' + A + 'top-cm-factory-v1.webp" src="' + A + 'top-cm-factory-v1.mp4"></video><div class="cma" aria-hidden="true"></div><div class="cmp" aria-hidden="true">' + [1, 2, 3, 4, 5].map(function (n) { return '<img alt="" src="' + A + 'top-cm-h' + n + '-v1.webp">'; }).join('') + '</div><p class="cmt"></p><img class="cmg" alt="" src="' + A + 'company-logo-v9-480w.webp" width="480" height="91"></div><span class="cmq"></span><span class="cml"></span><button type="button" class="cmb">もどる ×</button>';
    ['cmi', 'cmv', 'cma', 'cmp', 'cmt', 'cmg', 'cmq', 'cml', 'cmb'].forEach(function (k) { q[k] = el.querySelector('.' + k); }); q.im = [].slice.call(q.cmp.children);
    el.style.visibility = 'hidden'; hero.parentNode.insertBefore(el, hero); el.addEventListener('click', function () { stop(state === 1); });
  }
  function fit() { if (!el) return; el.style.left = hero.offsetLeft + 'px'; el.style.top = hero.offsetTop + 'px'; el.style.width = hero.offsetWidth + 'px'; el.style.height = hero.offsetHeight + 'px'; }
  /* プチュン：縦につぶれて白い 1 本の線 → 横に縮んで消える。up は逆 */
  function putt(e, up, f) {
    var K = [{ transform: 'scale(1,1)', filter: 'brightness(1)', easing: 'cubic-bezier(.5,0,.9,.4)' }, { transform: 'scale(1,.006)', filter: 'brightness(5)', offset: .55, easing: 'cubic-bezier(.3,0,.7,1)' }, { transform: 'scale(0,.004)', filter: 'brightness(8)' }], L = [{ opacity: 0, transform: 'scaleX(1)' }, { opacity: 0, transform: 'scaleX(1)', offset: .42 }, { opacity: 1, transform: 'scaleX(1)', offset: .55 }, { opacity: 1, transform: 'scaleX(.012)', offset: .9 }, { opacity: 0, transform: 'scaleX(0)' }];
    var o = { duration: up ? 420 : 480, direction: up ? 'reverse' : 'normal', fill: 'both' }, a = e.animate(K, o), b = q.cml.animate(L, o), d = 0, my = gen; function g() { if (d++) return; if (my !== gen) { a.cancel(); b.cancel(); return; } f(); setTimeout(function () { a.cancel(); b.cancel(); }, 0); } a.onfinish = g; setTimeout(g, o.duration + 250);
  }
  function hide(v) { hero.style.visibility = v ? 'hidden' : ''; hero.inert = !!v; }
  function start() {
    if (state) return; state = 1; fit(); el.style.visibility = ''; hero.style.zIndex = 1; hv = document.querySelector('.tv5-video'); try { sessionStorage.mkCm = 1; } catch (e) { }
    putt(hero, 0, function () {
      hide(1); if (hv) hv.pause(); var my = gen; setTimeout(function () { if (my !== gen) return; draw(0); q.cmi.style.visibility = 'visible'; putt(q.cmi, 1, function () { if (state !== 1) return; state = 2; q.cmb.style.visibility = q.cmq.style.visibility = 'visible'; t0 = performance.now(); raf = requestAnimationFrame(tick); }); }, 260);
    });
  }
  function done() { state = 3; cancelAnimationFrame(raf); q.cmv.pause(); hide(0); hero.style.zIndex = ''; el.style.visibility = 'hidden'; ['cmi', 'cma', 'cmp', 'cmg', 'cmq', 'cmb'].forEach(function (k) { q[k].style.visibility = ''; }); last = -1; hv = document.querySelector('.tv5-video'); if (hv && !document.hidden) { var p = hv.play(); if (p && p.catch) p.catch(function () { }); } el.remove(); clearInterval(tm); }
  function stop(now) {
    if (state !== 1 && state !== 2 && !(now && state === 4)) return; if (now) { gen++; hero.getAnimations().concat(q.cmi.getAnimations()).forEach(function (a) { a.cancel(); }); done(); return; } if (state === 1) return; state = 4; cancelAnimationFrame(raf); q.cmb.style.visibility = q.cmq.style.visibility = 'hidden';
    putt(q.cmi, 0, function () { q.cmi.style.visibility = 'hidden'; var my = gen; setTimeout(function () { if (my !== gen) return; hide(0); putt(hero, 1, done); }, 180); });
  }
  /* g 秒目の絵 */
  function draw(g) {
    var i = SC.length - 1; while (ST[i] > g) i--; var t = g - ST[i], s = SC[i], e = Math.min(1, out(t / .3)), x = cl((s[0] - t) / .18);
    if (i !== last) { last = i; q.cmt.className = 'cmt' + (i ? '' : ' mid'); q.cmt.innerHTML = '<span>' + s[1] + '</span><b>' + s[2] + '</b><i></i>'; q.cma.style.visibility = s[3] ? 'inherit' : 'hidden'; q.cmp.style.visibility = q.cmg.style.visibility = i === 6 ? 'inherit' : 'hidden'; if (i === 5) { q.cmv.currentTime = 0; var p = q.cmv.play(); if (p && p.catch) p.catch(function () { }); } }
    q.cmt.style.opacity = i === 6 ? e : e * x; q.cmt.style.transform = i ? 'translateX(' + (-40 * (1 - e)) + 'px)' : 'scale(' + (.92 + .08 * e) + ')'; q.cmt.lastChild.style.transform = 'scaleX(' + out((t - .15) / .4) + ')'; q.cmt.lastChild.style.transformOrigin = i ? '0 50%' : '50% 50%';
    if (s[3]) { q.cma.innerHTML = '<svg viewBox="0 0 900 570" aria-hidden="true">' + s[3](t) + '</svg>'; q.cma.style.opacity = x; }
    q.cmv.style.opacity = i === 5 ? Math.min(cl(t / .25), x) : 0; if (i === 6) { q.im.forEach(function (m, n) { var a = t - .15 - n * .1, h = a > .3 ? Math.max(0, Math.sin((a - .3) * 7)) * 5 * cl(2.2 - a) : 0; m.style.opacity = cl(a / .12); m.style.transform = 'translateY(' + ((1 - back(a / .35)) * 30 - h) + '%)'; }); q.cmg.style.opacity = cl((t - .7) / .3); }
    q.cmq.style.transform = 'scaleX(' + g / TOT + ')';
  }
  function tick(n) { if (state !== 2) return; var g = (n - t0) / 1000; if (g >= TOT) { stop(0); return; } draw(Math.max(0, g)); raf = requestAnimationFrame(tick); }
  function touch() { idle = performance.now(); }
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (k) { addEventListener(k, touch, { passive: true }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') stop(state === 1); });
  /* 消え始めに押されたら、CM をやめて押した物を通す */
  hero.addEventListener('pointerdown', function () { if (state === 1) stop(1); });
  /* 絵の枠の幅が変わったら TOP に戻す（縦横の切り替え）。高さだけならスマホの住所の欄の出入りなので、大きさを合わせて続ける */
  new ResizeObserver(function () { if (!el) return; if (Math.abs(el.offsetWidth - hero.offsetWidth) > 1) { touch(); stop(1); } else fit(); }).observe(hero); addEventListener('resize', fit0);
  function fit0() { if (el && Math.abs(el.offsetWidth - hero.offsetWidth) <= 1) fit(); }
  document.addEventListener('visibilitychange', function () { touch(); if (document.hidden) stop(1); });
  new IntersectionObserver(function (l) { seen = l[l.length - 1].intersectionRatio; if (seen < .25) stop(1); }, { threshold: [0, .25, .6, .7] }).observe(hero);
  /* 開いている窓や、絵の上のボタンを指している間は始めない */
  var tm = setInterval(function () {
    if (state) return; if (document.hidden || seen < .6 || root.classList.contains('mk-op-on') || document.querySelector('dialog[open],[aria-expanded="true"]') || hero.querySelector('a:hover,button:hover,a:focus-visible,button:focus-visible')) { touch(); return; }
    var w = performance.now() - idle; if (w > 2500 && !el) make(); if (w > WAIT && el) start();
  }, 250);
  idle = window.MK_CM_T || performance.now();
})();
