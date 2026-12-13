/* かんたん相談箱（HP-QUESTION v1）本体：右下の窓と CONTACT の箱。
   仕様の正本：mikoshiya-os-web docs/design/hp-question-v1.md §3・§4
   ・質問と返事は必ず textContent で出す（innerHTML にしない）
   ・返事は、ページを開いた時に 1 回だけ読む（何秒ごとには読まない） */
(function () {
  'use strict';
  var API = 'https://mikoshiya-os.netlify.app/api/hp-question';
  var KEY = 'mikoshiya_hp_questions';
  var SITE = '0x4AAAAAAGt7sKLvzgKURFs3';
  var TS_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  var FORM = 'contact.html#form-title';
  var MAX = 500;
  var T = {
    lead: 'フォームを書くほどではない、ちょっとした質問をどうぞ。',
    note1: '名前・メール・電話番号・会社の秘密は書かないでください',
    note2: '返事はこのブラウザでだけ読めます（平日\u00a09〜\u206018\u00a0時に順にお返しします）',
    label: '質問',
    ph: '例）今使っている Excel の表は、そのまま生かせますか？',
    send: '質問を送る',
    sending: '送っています…',
    empty: '質問を書いてください。',
    wait: '確認が終わるまで、少しお待ちください。',
    ok: '受け付けました。お返事は、ここに出ます。',
    net: 'うまく送れませんでした。時間をおいて、もう一度お試しください。',
    toForm: 'お問い合わせフォームへ',
    list: 'あなたの質問',
    waiting: 'お返事を準備しています',
    answered: 'お返事があります',
    from: 'MIKOSHIYA より',
    more: 'くわしいご相談は、お問い合わせフォームへ'
  };
  var d = document, H = window.HPQ = window.HPQ || {};
  var ui = null, btn = null, pop = null, t0 = 0, tsId = null, tsTok = '', tsBusy = false;

  function el(tag, cls, text) {
    var e = d.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function load() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(a) ? a.filter(function (x) { return x && /^[0-9a-f]{64}$/.test(x.token); }) : [];
    } catch (e) { return []; }
  }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(-20))); } catch (e) { /* 保存できない時は何もしない */ } }
  function post(body) {
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'omit', cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j._status = r.status; return j; }); });
  }
  function count(s) { return Array.from(s).length; }
  function day(iso) {
    var t = new Date(iso);
    if (isNaN(t)) return '';
    return (t.getMonth() + 1) + '/' + t.getDate() + ' ' + t.getHours() + ':' + ('0' + t.getMinutes()).slice(-2);
  }

  /* 箱の中身を作る（窓と CONTACT で同じ形） */
  function build(root, withMore) {
    var o = {};
    root.appendChild(el('p', 'hpq-lead', T.lead));
    var ul = el('ul', 'hpq-notes');
    ul.appendChild(el('li', '', T.note1));
    ul.appendChild(el('li', '', T.note2));
    root.appendChild(ul);
    var f = o.form = el('form', 'hpq-form');
    f.noValidate = true;
    var lab = el('label', 'hpq-label');
    lab.htmlFor = 'hpq-q';
    lab.appendChild(el('span', '', T.label));
    o.count = el('span', 'hpq-count');
    lab.appendChild(o.count);
    f.appendChild(lab);
    var ta = o.ta = el('textarea');
    ta.id = 'hpq-q'; ta.name = 'question'; ta.rows = 4; ta.maxLength = MAX; ta.placeholder = T.ph;
    f.appendChild(ta);
    var hp = el('div', 'hpq-hp');
    var hl = el('label', '', 'この欄は空のままにしてください');
    hl.htmlFor = 'hpq-extra';
    var hi = o.hp = el('input');
    hi.type = 'text'; hi.name = 'hpq_extra'; hi.id = 'hpq-extra'; hi.value = ''; hi.tabIndex = -1;
    hi.setAttribute('autocomplete', 'off'); hi.setAttribute('aria-hidden', 'true');
    hp.appendChild(hl); hp.appendChild(hi);
    f.appendChild(hp);
    o.ts = el('div', 'hpq-ts');
    o.ts.setAttribute('data-action', 'hp_question');
    f.appendChild(o.ts);
    o.send = el('button', 'hpq-send', T.send);
    o.send.type = 'submit';
    o.send.appendChild(el('span', 0, '→')).setAttribute('aria-hidden', 'true');
    f.appendChild(o.send);
    o.msg = el('p', 'hpq-msg');
    o.msg.setAttribute('role', 'status');
    o.msg.setAttribute('aria-live', 'polite');
    f.appendChild(o.msg);
    root.appendChild(f);
    o.list = el('div', 'hpq-list');
    o.list.hidden = true;
    o.list.appendChild(el('h3', '', T.list));
    o.ol = el('ol');
    o.list.appendChild(o.ol);
    root.appendChild(o.list);
    if (withMore) {
      var a = el('a', 'hpq-more', T.more + ' →');
      a.href = FORM;
      root.appendChild(a);
    }
    ta.addEventListener('input', function () { left(); });
    f.addEventListener('submit', submit);
    ui = o;
    left();
  }
  function left() { ui.count.textContent = 'あと ' + Math.max(0, MAX - count(ui.ta.value)) + ' 字'; }
  function say(text, kind, toForm) {
    var m = ui.msg;
    m.textContent = text || '';
    m.removeAttribute('data-ok'); m.removeAttribute('data-ng');
    if (kind) m.setAttribute('data-' + kind, '');
    if (toForm) {
      var a = el('a', '', T.toForm + ' →');
      a.href = d.getElementById('form-title') ? '#form-title' : FORM;
      m.appendChild(d.createTextNode(' '));
      m.appendChild(a);
    }
  }

  /* 質問 1 件を一覧に出す（本文・返事は textContent だけ） */
  function item(q) {
    var li = el('li', 'hpq-item');
    li.appendChild(el('p', 'hpq-q', q.question || ''));
    var meta = el('p', 'hpq-meta');
    var chip = el('span', 'hpq-chip', q.status === 'ANSWERED' ? T.answered : T.waiting);
    if (q.status === 'ANSWERED') chip.setAttribute('data-a', '');
    meta.appendChild(chip);
    if (q.asked_at) meta.appendChild(el('span', '', day(q.asked_at)));
    li.appendChild(meta);
    if (q.status === 'ANSWERED' && q.answer) {
      var ab = el('div', 'hpq-a');
      ab.appendChild(el('p', 'hpq-a-head', T.from));
      ab.appendChild(el('p', 'hpq-a-text', q.answer));
      li.appendChild(ab);
    }
    ui.ol.insertBefore(li, ui.ol.firstChild);
    ui.list.hidden = false;
  }

  /* 覚えている番号ごとに、返事を 1 回だけ読む。404 は外す */
  function readAll() {
    var a = load(), got = [], gone = {};
    var chain = Promise.resolve();
    a.forEach(function (x) {
      chain = chain.then(function () {
        return post({ action: 'status', token: x.token }).then(function (j) {
          if (j._status === 404) gone[x.token] = 1;
          else if (j.ok) got.push(j);
        }, function () { /* 読めない時は次の機会に */ });
      });
    });
    return chain.then(function () {
      if (Object.keys(gone).length) save(load().filter(function (x) { return !gone[x.token]; }));
      got.sort(function (p, q) { return String(p.asked_at).localeCompare(String(q.asked_at)); }).forEach(item);
      if (btn && (!pop || pop.hidden) && got.some(function (j) { return j.status === 'ANSWERED'; })) {
        btn.setAttribute('data-new', '');
        btn.setAttribute('aria-label', 'かんたん相談箱を開く（お返事があります）');
      }
    });
  }

  /* Turnstile：箱を使う時だけ読む */
  function turnstile() {
    if (tsId !== null || tsBusy) return;
    function render() {
      tsBusy = false;
      tsId = window.turnstile.render(ui.ts, {
        sitekey: SITE,
        action: 'hp_question',
        size: ui.ts.clientWidth >= 300 ? 'flexible' : 'compact',
        callback: function (tok) { tsTok = tok; },
        'expired-callback': function () { tsTok = ''; },
        'error-callback': function () { tsTok = ''; }
      });
    }
    tsBusy = true;
    if (window.turnstile) { render(); return; }
    var s = d.createElement('script');
    s.src = TS_SRC; s.async = true;
    s.onload = render;
    s.onerror = function () { tsBusy = false; };
    d.head.appendChild(s);
  }
  function tsReset() { tsTok = ''; if (tsId !== null && window.turnstile) window.turnstile.reset(tsId); }

  function submit(e) {
    e.preventDefault();
    var q = ui.ta.value.trim();
    if (!q) { say(T.empty, 'ng'); ui.ta.focus(); return; }
    if (count(q) > MAX) { say('質問は ' + MAX + ' 字までにしてください。', 'ng'); return; }
    if (!tsTok) { say(T.wait); turnstile(); return; }
    ui.send.disabled = true;
    say(T.sending);
    post({ action: 'ask', question: q, turnstile: tsTok, hpq_extra: ui.hp.value, elapsed_ms: Math.round(performance.now() - t0) })
      .then(function (j) {
        if (j.ok && /^[0-9a-f]{64}$/.test(j.token || '')) {
          var a = load();
          a.push({ token: j.token, asked_at: j.asked_at || new Date().toISOString() });
          save(a);
          item({ question: q, status: 'WAITING', asked_at: j.asked_at || new Date().toISOString() });
          ui.ta.value = ''; left();
          say(T.ok, 'ok');
        } else {
          say(j.message || T.net, 'ng', j._status === 503);
        }
      }, function () { say(T.net, 'ng'); })
      .then(function () { ui.send.disabled = false; tsReset(); });
  }

  /* 右下の窓（CONTACT 以外） */
  function makePop() {
    pop = el('div', 'hpq-pop');
    pop.id = 'hpq-pop';
    pop.hidden = true;
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-labelledby', 'hpq-pop-title');
    var head = el('div', 'hpq-pop-head');
    var h = el('h2', '', 'かんたん相談箱');
    h.id = 'hpq-pop-title';
    var x = el('button', 'hpq-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', '閉じる');
    x.addEventListener('click', function () { close(true); });
    head.appendChild(h); head.appendChild(x);
    pop.appendChild(head);
    var body = el('div', 'hpq');
    pop.appendChild(body);
    d.body.appendChild(pop);
    build(body, true);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) close(true); });
  }
  function open() {
    pop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    btn.removeAttribute('data-new');
    t0 = performance.now();
    turnstile();
    ui.ta.focus();
  }
  function close(back) {
    pop.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (back) btn.focus();
  }

  H.init = function (o) {
    if (H.ready) return;
    btn = o.btn || null;
    if (o.box) {
      var body = o.box.querySelector('[data-hpq]') || o.box;
      build(body, false);
      t0 = performance.now();
      turnstile();
    } else {
      makePop();
    }
    H.ready = true;
    readAll();
  };
  H.toggle = function () { if (!pop) return; if (pop.hidden) open(); else close(true); };
  H.focus = function () { if (ui) setTimeout(function () { ui.ta.focus({ preventScroll: true }); }, 450); };
})();
