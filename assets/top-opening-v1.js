/* TOP の始まりの演出「図面が、現場になる」
   ページを 1 枚の図面として線で書く → 工場 → 5 人 → じわっと色がついて今のページ。
   押す・動かす・キーで飛ばせる。動きを減らす設定では出さない。 */
(function () {
  var D = window.MK_OP, root = document.documentElement, cv = document.getElementById('mk-op');
  /* 消した後 0.4 秒だけ透明で残し、押した指が下のボタンに当たらないようにする */
  function end() { var c = cv; cv = null; root.classList.remove('mk-op-on'); if (c) { c.style.cssText = 'display:block;position:fixed;left:0;top:0;width:100%;height:100%;z-index:9999;opacity:0'; setTimeout(function () { c.remove(); c.width = c.height = 0; free(); }, 400); } var v = document.querySelector('.tv5-video'); if (v && v.paused && !document.hidden) { var p = v.play(); if (p && p.catch) p.catch(function () { }); } }
  /* 大きい canvas を残さない */
  function free() { [LF && LF.c, LM && LM.c, AM, bk].forEach(function (x) { if (x) x.width = x.height = 0; }); LF = LM = AM = bk = bc = ctx = null; S = []; tx = []; P = []; Q = {}; }
  if (!cv) return;
  if (!D || !root.classList.contains('mk-op-on')) { end(); return; }

  /* 時間（ミリ秒）：ページ → 工場 → 5 人 → じわっと色へ。全部で 10 秒 */
  var T = { page: 150, fac: 1900, facEnd: 5000, man: 5000, done: 7700, open: 7900, last: 10000 };
  var PAPER = '#0B2A5B', W, H, dpr, ctx, bk, bc, S = [], tx = [], guides = [], Q = {}, P = [], LF, LM, AM, hero, scale, ox, oy, btn, copy, logo, pic = window.MK_OP_IMG || {}, t0 = 0, cut = 0, nw;

  function box(e) { var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.top < H && r.bottom > 0 ? r : null; }
  function shown(e) { for (var n = e; n && n !== document.body; n = n.parentElement) { var s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; } return true; }
  /* ペン q の順番待ちに 1 本足す */
  function stroke(p, q, w, a) {
    var L = 0, c = [0]; for (var i = 2; i < p.length; i += 2) { L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); c.push(L); }
    if (L > 1) { var s = { p: p, c: c, L: L, n: Math.sqrt(L) * 9, w: w, a: a }; S.push(s); (Q[q] = Q[q] || []).push(s); return s; }
  }
  function rect(r, rad, q0, w, a) {
    var x = r.left, y = r.top, X = r.right, Y = r.bottom, q = Math.min(rad || 0, r.width / 2, r.height / 2), p = [x + q, y], i, g;
    [[X - q, y + q, -90], [X - q, Y - q, 0], [x + q, Y - q, 90], [x + q, y + q, 180]].forEach(function (c) {
      for (i = 0; i <= (q ? 6 : 0); i++) { g = (c[2] + i * 15) * Math.PI / 180; p.push(c[0] + q * Math.cos(g), c[1] + q * Math.sin(g)); if (!q) break; }
    });
    if (!q) p = [x, y, X, y, X, Y, x, Y, x, y];
    p.push(p[0], p[1]); return stroke(p, q0, w, a);
  }
  /* 線のデータ（1 字が 1 つの数）を点の並びに戻す */
  function dec(l, f) {
    var A = D.a, B = A.length, h = B >> 1, m = B * B >> 1, i = 1, v = [], x = 0, y = 0, p = []; function n() { if (l[i] === '|') { i += 3; return A.indexOf(l[i - 2]) * B + A.indexOf(l[i - 1]) - m; } return A.indexOf(l[i++]) - h; }
    while (i < l.length) { x += n(); y += n(); v = f(x / 2, y / 2); p.push(v[0], v[1]); } return p;
  }
  /* どのペンが書くか */
  function who(e) {
    if (e.closest('.hpq-btn,.mk-team-video-btn')) return 'btn'; if (e.closest('.tv3-copy')) return 'copy'; if (e.closest('.tv1-hero')) return 'lead';
    var c = e.closest('.tv4-card'), i; if (c) return 'card' + [].indexOf.call(document.querySelectorAll('.tv4-card'), c);
    if ((c = e.closest('.tv2-strength-list li'))) { i = [].indexOf.call(c.parentNode.children, c); return 'str' + i; } if (e.closest('.tv2-strength-inner')) return 'str'; return e.closest('.tv1-side,.site-header') ? 'side' : 'etc';
  }
  var WHEN = { side: [150, 2300], copy: [250, 2500], lead: [900, 2700], etc: [800, 2600], card0: [500, 2300], card1: [750, 2550], card2: [1000, 2800], card3: [1250, 3050], str: [1000, 2500], str0: [1400, 2900], str1: [1600, 3100], str2: [1800, 3300], btn: [7000, 7650] };
  function plan() { Object.keys(Q).forEach(function (k) { var w = WHEN[k] || WHEN.etc, q = Q[k], n = 0, a = 0; q.forEach(function (o) { n += o.n; }); q.forEach(function (o) { o.t = w[0] + (w[1] - w[0]) * a / n; o.d = Math.max(o.z ? 110 : 40, (w[1] - w[0]) * o.n / n * 1.15); a += o.n; }); }); }

  function texts() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, rg = document.createRange();
    while ((n = w.nextNode())) {
      var s = n.nodeValue, e = n.parentElement; if (!s.trim() || !e || e.getBoundingClientRect().width < 3 || /^(SCRIPT|STYLE|TEXT)$/i.test(e.tagName) || e.closest('dialog,.cqr-stage,.tv3-name,.skip-link,.mobile-nav,#mobile-nav,.footer')) continue;
      rg.selectNodeContents(n); var b = rg.getBoundingClientRect(); if (b.top > H || b.bottom < 0 || b.width < 2 || !shown(e)) continue;
      var c = getComputedStyle(e), fs = parseFloat(c.fontSize), f = c.fontStyle + ' ' + c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily; ctx.font = f; var as = ctx.measureText('国').fontBoundingBoxAscent, ds = ctx.measureText('国').fontBoundingBoxDescent;
      for (var i = 0; i < s.length; i++) {
        if (!s[i].trim()) continue; rg.setStart(n, i); rg.setEnd(n, i + 1); var r = rg.getClientRects()[0]; if (!r || r.top > H) continue;
        var o = { s: s[i], f: f, x: r.left, y: r.top + (r.height - as - ds) / 2 + as, z: fs, n: fs > 26 ? fs * 2 : fs }, q = who(e); tx.push(o); (Q[q] = Q[q] || []).push(o);
      }
    }
  }
  function build() {
    W = root.clientWidth; H = window.innerHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx = cv.getContext('2d');
    bk = document.createElement('canvas'); bk.width = cv.width; bk.height = cv.height; bc = bk.getContext('2d'); bc.scale(dpr, dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var img = document.querySelector('.tv3-visual img'), ir = document.querySelector('.tv3-visual').getBoundingClientRect(), narrow = matchMedia('(max-width:1023px)').matches;
    hero = ir; nw = narrow; var iw = narrow ? 1255 : 1672, ih = 941, off = narrow ? 417 : 0;
    scale = Math.max(ir.width / iw, ir.height / ih); ox = ir.left + (ir.width - iw * scale) * .5 - off * scale; oy = ir.top + (ir.height - ih * scale) * (narrow ? .12 : .14);
    var f = function (x, y) { return [ox + x * scale, oy + y * scale]; };
    /* 紙 */
    bc.fillStyle = PAPER; bc.fillRect(0, 0, W, H);
    var g = bc.createRadialGradient(W * .55, H * .35, 0, W * .55, H * .35, Math.max(W, H) * .8); g.addColorStop(0, 'rgba(70,130,210,.28)'); g.addColorStop(1, 'rgba(3,12,32,.45)'); bc.fillStyle = g; bc.fillRect(0, 0, W, H);
    for (var k = 0; k < 2; k++) { bc.beginPath(); var st = k ? 90 : 18; for (var x = .5; x < W; x += st) { bc.moveTo(x, 0); bc.lineTo(x, H); } for (var y = .5; y < H; y += st) { bc.moveTo(0, y); bc.lineTo(W, y); } bc.strokeStyle = k ? 'rgba(160,205,255,.13)' : 'rgba(160,205,255,.055)'; bc.lineWidth = 1; bc.stroke(); }
    /* 枠・札・ボタン */
    var seen = {};
    function all(q, fn) { [].forEach.call(document.querySelectorAll(q), function (e) { if (e.closest('dialog,.cqr-stage')) return; var r = box(e); if (r && shown(e)) fn(r, e); }); }
    function guide(v, x) { var key = v + Math.round(x / 3); if (seen[key] || x < 1 || x > (v ? W : H) - 1) return; seen[key] = 1; guides.push({ v: v, x: Math.round(x) + .5, t: 20 + guides.length * 16, r: guides.length % 2 }); }
    all('.tv1-side', function (r) { guide(1, r.right); stroke([r.right, 0, r.right, H], 'side', 1.6, .95); });
    all('.site-header', function (r) { guide(0, r.bottom); stroke([0, r.bottom, W, r.bottom], 'side', 1.6, .9); });
    all('.tv1-hero', function (r) { guide(0, r.bottom); stroke([r.left, r.bottom, r.right, r.bottom], 'lead', 1.6, .95); });
    all('.tv4-card,.tv2-strength-inner', function (r, e) { guide(1, r.left); guide(1, r.right); guide(0, r.top); guide(0, r.bottom); rect(r, 3, who(e), 1.5, .95); });
    all('.tv4-top', function (r, e) { stroke([r.left, r.bottom, r.right, r.bottom], who(e), 1, .7); });
    all('.tv4-top img', function (r, e) {
      var i = ['works', 'service', 'security', 'app'].findIndex(function (n) { return e.closest('.tv4-' + n); }), c = D.c[i]; if (!c) return;
      stroke([r.right, r.top, r.right, r.bottom], who(e), 1, .7);
      var st = getComputedStyle(e), m = st.objectFit === 'contain' ? Math.min : Math.max, s = m(r.width / c.w, r.height / c.h), X = r.left + (r.width - c.w * s) / 2, Y = r.top + (r.height - c.h * s) / 2;
      c.l.split('~').forEach(function (l) { stroke(dec(l, function (x, y) { return [Math.min(r.right, Math.max(r.left, X + x * s)), Math.min(r.bottom, Math.max(r.top, Y + y * s))]; }), who(e) + 'i', 1, .85); });
    });
    all('.tv4-list li+li', function (r, e) { stroke([r.left, r.top, r.right, r.top], who(e), 1, .4); });
    all('.tv1-cta,.cqr-btn-top,.mk-team-video-btn,.tv2-sv-btn,.hpq-btn,.button.gold,.menu-button', function (r, e) { var q = parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, o = rect(r, q, who(e), 1.3, .95); if (o && who(e) === 'btn') o.fill = 1; });
    all('.tv2-strength-art,.tv1-side-sns svg,.hpq-btn svg', function (r, e) {
      [].forEach.call(e.querySelectorAll('path,rect,circle'), function (q) {
        var L = 0, m = q.getScreenCTM(); try { L = q.getTotalLength(); } catch (x) { } if (!L || !m) return; var n = Math.min(260, Math.ceil(L / 3)), h = L / n, p = [], lp = null;
        for (var i = 0; i <= n; i++) { var a = q.getPointAtLength(i * h); if (lp && Math.hypot(a.x - lp.x, a.y - lp.y) > h * 1.25) { if (p.length > 2) stroke(p, who(e), 1, .6); p = []; } p.push(a.x * m.a + a.y * m.c + m.e, a.x * m.b + a.y * m.d + m.f); lp = a; }
        if (p.length > 2) stroke(p, who(e), 1, .6);
      });
    });
    for (var ci = 0; ci < 4; ci++) WHEN['card' + ci + 'i'] = [WHEN['card' + ci][0] + 400, WHEN['card' + ci][1] + 300];
    texts(); plan();
    logo = null; [].forEach.call(document.querySelectorAll('.tv1-side-brand img,.site-brand'), function (e) { var b = box(e); if (!logo && b && shown(e)) { logo = new Image(); logo.b = b; logo.src = 'assets/company-logo-v9-480w.webp'; } });
    /* 工場と 5 人 */
    var be = document.querySelector('.mk-team-video-btn'), ce = document.querySelector('.tv3-copy'), rg; btn = be ? box(be) : null; copy = null;
    if (!narrow && ce) { rg = document.createRange(); rg.selectNodeContents(ce); copy = rg.getBoundingClientRect(); }
    LF = layer(.78, 1.05); AM = fit(pic.man); LM = layer(1, 1.5, AM);
    var vis = function (p) { for (var i = 0; i < p.length; i += 2) if (p[i] > hero.left - 5 && p[i] < hero.right + 5 && p[i + 1] > hero.top - 5 && p[i + 1] < hero.bottom + 5) return true; return false; };
    function load(t) { return t.split('~').map(function (l) { return dec(l, f); }).filter(vis).map(function (p) { var L = 0, c = [0]; for (var i = 2; i < p.length; i += 2) { L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); c.push(L); } var n = p.length; return { p: p, c: c, L: L, x: (p[0] + p[n - 2]) / 2, y: Math.min(p[1], p[n - 1]) }; }); }
    /* 工場：長い線を引くペン 5 本と、細かい所を描くペン 9 本 */
    var F = load(D.f), big = 110 * scale, i;
    for (i = 0; i < 5; i++) pens(LF, F.filter(function (s) { return s.L >= big && slot(s.x, hero.left, hero.right, 5) === i; }), T.fac + i * 90, T.facEnd - 900 + i * 90);
    for (i = 0; i < 9; i++) pens(LF, F.filter(function (s) { return s.L < big && slot(s.x, hero.left + hero.width * .22, hero.right, 9) === i; }), T.fac + 700 + i * 60, T.facEnd - 150);
    /* 5 人：1 人に、形を描くペン 1 本と、細かい所のペン 2 本。頭から下へ */
    var M = load(D.p), cut5 = [0, 655, 965, 1210, 1425, 1700].map(function (x) { return ox + x * scale; }); big = 70 * scale;
    for (i = 0; i < 5; i++) {
      var me = M.filter(function (s) { return s.x >= cut5[i] && s.x < cut5[i + 1]; }), mid = (cut5[i] + cut5[i + 1]) / 2, a0 = T.man + [500, 0, 200, 600, 350][i]; if (!i) mid = ox + 560 * scale;
      pens(LM, me.filter(function (s) { return s.L >= big; }), a0, T.done - 500);
      pens(LM, me.filter(function (s) { return s.L < big && s.x < mid; }), a0 + 250, T.done - 250); pens(LM, me.filter(function (s) { return s.L < big && s.x >= mid; }), a0 + 350, T.done - 200);
    }
  }
  function slot(x, a, b, n) { return Math.max(0, Math.min(n - 1, Math.floor((x - a) / (b - a) * n))); }
  /* 1 本のペンの道すじ：上から、いちばん近い線へ次々に */
  function pens(l, q, a, b) {
    if (!q.length) return; var o = [], x, y, n, i, k, s, z = 0; q.sort(function (u, v) { return u.y - v.y; }); x = q[0].p[0]; y = q[0].p[1];
    while (q.length) {
      var best = 1e9, fl = 0; k = 0; for (i = 0; i < q.length; i++) { s = q[i].p; n = s.length; var dy = Math.max(0, q[i].y - q[0].y) * .9, u = Math.hypot(s[0] - x, s[1] - y) + dy, v = Math.hypot(s[n - 2] - x, s[n - 1] - y) + dy + 4; if (u < best) { best = u; k = i; fl = 0; } if (v < best) { best = v; k = i; fl = 1; } }
      s = q.splice(k, 1)[0]; if (fl) { var p = []; for (i = s.p.length - 2; i >= 0; i -= 2) p.push(s.p[i], s.p[i + 1]); s.c = s.c.map(function (c) { return s.L - c; }).reverse(); s.p = p; }
      s.a = z; z += s.L; o.push(s); x = s.p[s.p.length - 2]; y = s.p[s.p.length - 1];
    }
    P.push({ l: l, q: o, L: z, a: a, b: b, at: 0, i: 0 });
  }
  /* 工場・5 人の線を描く層 */
  function sheet() { var c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; return c; }
  function layer(al, lw, art) { var c = sheet(), x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; x.lineWidth = (art ? Math.max(3, 7 * scale) : lw * Math.max(.5, Math.min(1.15, scale))) * dpr; x.strokeStyle = art ? x.createPattern(art, 'no-repeat') : '#E2F1FF'; return { c: c, x: x, al: al, art: art }; }
  /* 5 人の線画を画面の大きさに合わせる。ペンが通った所だけ現れる */
  function fit(i) { if (!i || !i.complete || !i.naturalWidth) return null; var c = sheet(), x = c.getContext('2d'); x.scale(dpr, dpr); x.imageSmoothingQuality = 'high'; x.drawImage(i, ox, oy, 1672 * scale, 941 * scale); return c; }
  /* ペンを今の時刻まで進める。通った所だけ線が残る */
  function go1(o, t) {
    var to = o.L * Math.max(0, Math.min(1, (t - o.a) / (o.b - o.a))), x = o.l.x, s, p, c, j, u, v; if (to <= o.at) return; x.beginPath();
    function pt(s, d) { var j = 1; while (j < s.c.length - 1 && s.c[j] < d) j++; var q = (d - s.c[j - 1]) / ((s.c[j] - s.c[j - 1]) || 1); q = Math.max(0, Math.min(1, q)); return [s.p[j * 2 - 2] + (s.p[j * 2] - s.p[j * 2 - 2]) * q, s.p[j * 2 - 1] + (s.p[j * 2 + 1] - s.p[j * 2 - 1]) * q]; }
    while (o.i < o.q.length) {
      s = o.q[o.i]; u = Math.max(0, o.at - s.a); v = Math.min(s.L, to - s.a); p = pt(s, u); x.moveTo(p[0] * dpr, p[1] * dpr); for (j = 1; j < s.c.length; j++) if (s.c[j] > u && s.c[j] < v) x.lineTo(s.p[j * 2] * dpr, s.p[j * 2 + 1] * dpr); p = pt(s, v); x.lineTo(p[0] * dpr, p[1] * dpr);
      if (to - s.a < s.L) break; o.i++;
    }
    x.stroke(); o.at = to;
  }
  /* 層を重ねる。見出しの後ろの工場は薄く */
  function put(c, l, k) {
    c.save(); area(c, k); if (k === 1 && copy) { var a = copy.right - 30, i, x0 = hero.left, x1; for (i = 0; i <= 8; i++) { x1 = i < 8 ? a + i * 15 : hero.right; c.globalAlpha = l.al * (.2 + .8 * i / 8); c.drawImage(l.c, x0 * dpr, 0, (x1 - x0) * dpr, cv.height, x0, 0, x1 - x0, H); x0 = x1; } } else { c.globalAlpha = l.al; c.drawImage(l.c, 0, 0, W, H); } c.restore();
  }
  /* ボタンの所は 5 人の線を通さない */
  function area(c, k) { c.beginPath(); c.rect(hero.left, hero.top, hero.width, hero.height); if (k === 2 && btn) { var q = btn.height / 2; c.moveTo(btn.left + q, btn.top); c.arc(btn.left + q, btn.top + q, q, -Math.PI / 2, Math.PI / 2, true); c.arc(btn.right - q, btn.top + q, q, Math.PI / 2, -Math.PI / 2, true); c.closePath(); } c.clip('evenodd'); }
  /* 5 人の下地（工場の線を隠す）。描き進みに合わせて上から下へ */
  function veil(c, u) { var i = pic.mask, y; if (!i || !i.complete || !i.naturalWidth || u <= 0) return; y = hero.top + (hero.height + 60) * u; for (var k = 0; k < (u < 1 ? 7 : 1); k++) { c.save(); area(c, 1); c.beginPath(); c.rect(0, 0, W, y - k * 14); c.clip(); c.globalAlpha = u < 1 ? .36 : 1; c.drawImage(i, ox, oy, 1672 * scale, 941 * scale); c.restore(); } }
  function pen(c, s, u) {
    if (s.fill) { c.beginPath(); for (var z = 0; z < s.p.length; z += 2) c.lineTo(s.p[z], s.p[z + 1]); c.fillStyle = 'rgba(14,48,98,' + Math.min(1, u * 1.6) + ')'; c.fill(); }
    var L = s.L * u, i = 1, p = s.p; c.beginPath(); c.moveTo(p[0], p[1]);
    while (i < s.c.length && s.c[i] <= L) { c.lineTo(p[i * 2], p[i * 2 + 1]); i++; }
    var x = p[i * 2 - 2], y = p[i * 2 - 1]; if (i < s.c.length) { var q = (L - s.c[i - 1]) / (s.c[i] - s.c[i - 1]); x += (p[i * 2] - x) * q; y += (p[i * 2 + 1] - y) * q; c.lineTo(x, y); }
    c.strokeStyle = 'rgba(226,241,255,' + s.a + ')'; c.lineWidth = s.w; c.lineJoin = c.lineCap = 'round'; c.stroke();
  }
  function chr(c, o, u) {
    c.font = o.f; c.textBaseline = 'alphabetic'; var l = o.z * 3.2; c.setLineDash(u < 1 ? [l * u, l] : []); c.lineWidth = o.z > 26 ? 1.2 : .45; c.lineJoin = 'round'; c.strokeStyle = 'rgba(232,244,255,' + (o.z > 26 ? 1 : .9) + ')'; c.strokeText(o.s, o.x, o.y); c.setLineDash([]);
    if (o.z <= 26) { c.fillStyle = 'rgba(232,244,255,' + .8 * u + ')'; c.fillText(o.s, o.x, o.y); }
  }
  var vd;
  function ease(x) { return 1 - Math.pow(1 - x, 2.4); }
  function frame(now) { try { draw(now); } catch (e) { console.error(e); end(); } }
  function draw(now) {
    if (!cv) return; if (!root.classList.contains('mk-op-on')) { end(); return; } if (!cut && window.scrollY > 10) { end(); return; } if (!t0) t0 = now; var ms = window.MK_OP_T != null ? window.MK_OP_T : now - t0, t = ms;
    /* 飛ばした時は、0.6 秒で今のページへ */
    if (cut) t = Math.min(T.last, T.open + (now - cut) / 600 * (T.last - T.open));
    vd = vd || document.querySelector('.tv5-video'); if (vd && t < T.last - 700) { if (!vd.paused) vd.pause(); if (vd.currentTime > .05) vd.currentTime = 0; }
    if (vd && t >= T.last - 700 && vd.paused) { var pr = vd.play(); pr && pr.catch && pr.catch(function () { }); }
    var live = [];
    S.concat(tx).forEach(function (s) { if (s.done) return; var u = (t - s.t) / s.d; if (u <= 0) return; if (u >= 1 && !s.fill && s.t < T.man) { s.p ? pen(bc, s, 1) : chr(bc, s, 1); s.done = true; } else if (s.t < T.man || t >= T.man) live.push([s, Math.min(1, u)]); });
    P.forEach(function (o) { go1(o, t); });
    if (AM && t >= T.done - 150) { LM.x.clearRect(0, 0, cv.width, cv.height); LM.x.drawImage(AM, 0, 0); AM.width = AM.height = 0; AM = null; }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(bk, 0, 0, W, H);
    guides.forEach(function (g) { var u = Math.min(1, Math.max(0, (t / 3 - g.t) / 460)), o = .34 * (1 - Math.min(1, Math.max(0, (t / 3 - 900) / 900)) * .75); if (!u) return; u = ease(u); ctx.strokeStyle = 'rgba(150,205,255,' + o + ')'; ctx.lineWidth = 1; ctx.beginPath(); var M = g.v ? H : W, a = g.r ? M : 0, b = g.r ? M * (1 - u) : M * u; g.v ? (ctx.moveTo(g.x, a), ctx.lineTo(g.x, b)) : (ctx.moveTo(a, g.x), ctx.lineTo(b, g.x)); ctx.stroke(); });
    if (t > T.fac) put(ctx, LF, 1);
    if (t > T.man) { veil(ctx, Math.min(1, (t - T.man) / (T.done - 700 - T.man))); put(ctx, LM, 2); }
    live.forEach(function (l) { l[0].p ? pen(ctx, l[0], l[1]) : chr(ctx, l[0], l[1]); });
    if (logo && logo.complete && logo.naturalWidth) { var lb = logo.b, ls = Math.min(lb.width / logo.naturalWidth, lb.height / logo.naturalHeight), lw = logo.naturalWidth * ls, lh = logo.naturalHeight * ls; ctx.globalAlpha = Math.min(1, Math.max(0, (t - 700) / 900)); ctx.drawImage(logo, lb.left + (matchMedia('(max-width:1023px)').matches ? 0 : (lb.width - lw) / 2), lb.top + (lb.height - lh) / 2, lw, lh); ctx.globalAlpha = 1; }
    /* スキップの印 */
    var sa = cut ? 0 : Math.min(1, (ms - 800) / 400, (T.open - t) / 200); if (sa > 0) {
      var nw = matchMedia('(max-width:1023px)').matches, sw = 112, sh = 34, sx = W - sw - 18, sy = nw ? Math.max(hero.top, 66) + 12 : 16, q2 = sh / 2;
      ctx.globalAlpha = sa; ctx.beginPath(); ctx.arc(sx + q2, sy + q2, q2, Math.PI / 2, Math.PI * 1.5); ctx.arc(sx + sw - q2, sy + q2, q2, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fillStyle = PAPER; ctx.fill(); ctx.strokeStyle = 'rgba(232,243,255,.75)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#E8F3FF'; ctx.font = '700 13px "Noto Sans JP","Yu Gothic UI",Meiryo,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('スキップ ▶', sx + sw / 2, sy + q2 + 1); ctx.globalAlpha = 1; ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
    }
    /* 線画から、今のページへじわっと変わる */
    if (t > T.open) { var v = Math.min(1, (t - T.open) / (T.last - T.open)); cv.style.opacity = 1 - v * v * (3 - 2 * v); if (v >= 1) { end(); return; } }
    requestAnimationFrame(frame);
  }
  function skip() { if (!cv) return; if (!cut && t0 && performance.now() - t0 < T.open) cut = performance.now(); else if (!cut) end(); }
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(function (n) { window.addEventListener(n, skip, { passive: true, once: true }); });
  window.addEventListener('resize', function () { if (cv && Math.abs(root.clientWidth - W) > 2) end(); });
  function go() { if (!cv) return; if (window.scrollY > 10) { end(); return; } try { var b0 = performance.now(); build(); window.MK_OP_INFO = { ms: Math.round(performance.now() - b0), at: Math.round(b0), logo: !!logo, S: S.length, tx: tx.length, g: guides.length, P: P.length }; requestAnimationFrame(frame); } catch (e) { console.error(e); end(); } }
  var need = [document.querySelector('.tv3-visual img'), pic.man, pic.mask].filter(function (i) { return i && !i.complete; }), once = false;
  function st() { if (!once) { once = true; go(); } }
  function chk() { if (window.MK_OP_DOM && need.every(function (i) { return i.complete; })) st(); }
  need.forEach(function (i) { i.addEventListener('load', chk); i.addEventListener('error', chk); }); setTimeout(st, 900); chk();
  /* 後から出るボタン（QR・相談箱）がそろってから描き始める */
  document.addEventListener('DOMContentLoaded', function () { setTimeout(chk, 0); });
})();
