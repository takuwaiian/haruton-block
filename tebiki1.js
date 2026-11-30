/* はるとんブロック 1週めの てびき（画面の上に 手順を 出し、おす所を 光らせる） (c) はるとん
   もとの画面（index.html・app.js）は かえない。tebiki_1shume.html から だけ 読みこむ。 */
(function () {
  'use strict';
  var W = HBApp.workspace();
  var $ = function (id) { return document.getElementById(id); };
  var RED = '#C0392B', GREEN = '#1E8E3E', BLUE = '#1A66D9';

  /* ---------- 見た目 ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#tb{flex:none;display:flex;align-items:center;gap:14px;padding:8px 14px;background:#FFF6D6;border-bottom:3px solid #F2B600;min-height:96px}',
    '#tbn{flex:none;width:74px;height:74px;border-radius:50%;background:#F2B600;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:bold;line-height:1.05;box-shadow:0 3px 0 #B98900}',
    '#tbn b{font-size:34px}#tbn span{font-size:12px}',
    '#tbt{flex:1;min-width:0;font-size:25px;font-weight:bold;line-height:1.45;color:#1c2333}',
    '#tbs{display:block;font-size:16px;color:#5a4a00;font-weight:bold;margin-top:2px}',
    '#tb .c{display:inline-block;color:#fff;border-radius:8px;padding:0 10px;margin:0 3px;white-space:nowrap}',
    '#tb .k{display:inline-block;background:#fff;border:2px solid #1c2333;border-radius:8px;padding:0 10px;margin:0 3px;white-space:nowrap}',
    '#tbm{flex:none;background:#fff;border:2px dashed #B98900;border-radius:12px;padding:6px 12px 8px;text-align:center}',
    '#tbm small{display:block;font-size:12px;font-weight:bold;color:#7a6200;margin-bottom:3px}',
    '#tbm i{display:block;font-style:normal;color:#fff;font-weight:bold;font-size:14px;padding:5px 12px;text-align:left;white-space:nowrap}',
    '#tbm i.a{background:' + RED + ';border-radius:14px 14px 4px 4px}#tbm i.b{background:' + GREEN + ';border-radius:4px;margin-top:2px}',
    '#tbm i.b u{text-decoration:none;background:#fff;color:#1c2333;border-radius:9px;padding:0 7px;margin-right:4px}',
    '#tbb{flex:none;display:flex;flex-direction:column;gap:6px}#tbb button{font-size:13px;padding:5px 10px}',
    '#ring{position:fixed;z-index:100000;pointer-events:none;border:6px solid #FFC400;border-radius:14px;box-shadow:0 0 0 4px rgba(255,196,0,.35),0 0 22px 6px rgba(255,196,0,.8);animation:rg 0.9s ease-in-out infinite;display:none}',
    '#rlab{position:fixed;z-index:100001;pointer-events:none;background:#E53935;color:#fff;font-weight:bold;font-size:20px;border-radius:999px;padding:4px 16px;white-space:nowrap;box-shadow:0 3px 8px rgba(0,0,0,.35);animation:bn 0.7s ease-in-out infinite;display:none}',
    '@keyframes rg{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}',
    '@keyframes bn{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}',
    '#pop{position:fixed;left:50%;top:42%;z-index:100002;transform:translate(-50%,-50%) scale(.3);opacity:0;pointer-events:none;background:#fff;border:6px solid #F2B600;border-radius:28px;padding:18px 44px;font-size:44px;font-weight:bold;color:#E65100;box-shadow:0 10px 40px rgba(0,0,0,.35);transition:transform .25s cubic-bezier(.2,1.6,.4,1),opacity .2s;text-align:center;white-space:nowrap}',
    '#pop.show{transform:translate(-50%,-50%) scale(1);opacity:1}',
    '#pop small{display:block;font-size:20px;color:#1c2333;margin-top:4px}',
    '#pop.big{font-size:60px;padding:28px 60px;border-color:#E53935}'
  ].join('\n');
  document.head.appendChild(css);

  var bar = document.createElement('div'); bar.id = 'tb';
  bar.innerHTML = '<div id="tbn"><b></b><span></span></div><div id="tbt"></div>' +
    '<div id="tbm"><small>かんせいの かたち</small><i class="a">▶ スタートが おされたら</i><i class="b"><u>10</u>ほ すすむ</i></div>' +
    '<div id="tbb"><button id="tbskip">つぎへ ▶</button><button id="tbback">◀ もどる</button></div>';
  document.body.insertBefore(bar, document.querySelector('main'));
  var ring = document.createElement('div'); ring.id = 'ring';
  var rlab = document.createElement('div'); rlab.id = 'rlab';
  var pop = document.createElement('div'); pop.id = 'pop';
  document.body.appendChild(ring); document.body.appendChild(rlab); document.body.appendChild(pop);
  window.dispatchEvent(new Event('resize'));

  /* ---------- 画面の ようすを しらべる ---------- */
  function tops(type) { return W.getTopBlocks(false).filter(function (b) { return b.type === type; }); }
  function all(type) { return W.getAllBlocks(false).filter(function (b) { return b.type === type; }); }
  function startBlock() { return tops('hb_start')[0] || null; }
  function joinedMove() { var s = startBlock(), n = s && s.getNextBlock(); return n && n.type === 'hb_move' ? n : null; }
  function numOf(mv) { var t = mv && mv.getInputTargetBlock('N'); return t ? Number(t.getFieldValue('NUM')) : NaN; }
  function shelf() { var it = W.getToolbox().getSelectedItem(); var f = W.getFlyout(); return it && f && f.isVisible() ? it.getName() : ''; }
  function catRow(name) {
    var ls = document.querySelectorAll('.blocklyToolboxCategoryLabel, .blocklyTreeLabel');
    for (var i = 0; i < ls.length; i++) if (ls[i].textContent === name) return ls[i].closest('.blocklyToolboxCategory') || ls[i];
    return null;
  }
  function shelfBlock(type) {
    var f = W.getFlyout(); if (!f || !f.isVisible()) return null;
    var b = f.getWorkspace().getTopBlocks(false).filter(function (x) { return x.type === type; })[0];
    return b ? b.getSvgRoot() : null;
  }
  function dlgOpen() { return $('mask').classList.contains('show'); }
  function dlgOk() { return document.querySelector('#dlg .ok'); }
  var goCount = 0, goAfterNum = false, hadName = false;
  $('go').addEventListener('click', function () { goCount++; if (numOf(joinedMove()) !== 10) goAfterNum = true; });
  function chip(t, col) { return '<span class="c" style="background:' + col + '">' + t + '</span>'; }
  function key(t) { return '<span class="k">' + t + '</span>'; }

  /* ---------- 手順 ---------- */
  // 各手順：show() は {t:本文, s:小さい一言, el:光らせる所, lab:ふきだし} を かえす。done() が true で つぎへ。
  var STEPS = [
    { id: 'new',
      show: function () {
        if (dlgOpen()) return { t: key('はじめる') + ' を おそう', el: dlgOk(), lab: 'ここ！' };
        return { t: 'まえの ブロックが のこっているよ。上の ' + key('あたらしく') + ' を おそう', el: $('new'), lab: 'ここを おす！' };
      },
      done: function () { return W.getAllBlocks(false).length === 0 && !dlgOpen(); } },
    { id: 'ev',
      show: function () { return { t: 'ひだりの ' + chip('きっかけ', RED) + ' を おそう', s: 'マウスを あわせて、ひだりの ボタンを カチッ', el: catRow('きっかけ'), lab: 'ここを おす！' }; },
      done: function () { return shelf() === 'きっかけ' || !!startBlock(); } },
    { id: 'start',
      show: function () {
        if (W.isDragging()) return { t: 'そのまま 右の ひろい ところで、ゆびを はなそう', s: 'マウスの ボタンを はなすと おけるよ' };
        if (shelf() !== 'きっかけ') return { t: 'もういちど ' + chip('きっかけ', RED) + ' を おそう', el: catRow('きっかけ'), lab: 'ここを おす！' };
        return { t: chip('▶ スタートが おされたら', RED) + ' を つかんで、右へ はこぼう', s: 'ボタンを おしたまま うごかす → ひろい ところで はなす', el: shelfBlock('hb_start'), lab: 'これを つかむ！' };
      },
      done: function () { return !!startBlock() && !W.isDragging(); } },
    { id: 'mo',
      show: function () { return { t: 'つぎは ' + chip('うごく', GREEN) + ' を おそう', el: catRow('うごく'), lab: 'ここを おす！' }; },
      done: function () { return shelf() === 'うごく' || all('hb_move').length > 0; } },
    { id: 'move',
      show: function () {
        var s = startBlock();
        if (!s) return { t: '赤い ブロックが なくなったよ。' + key('◀ もどる') + ' を おそう', el: $('tbback'), lab: 'ここ！' };
        if (W.isDragging()) return { t: '赤い ブロックの すぐ 下で、はなそう', s: 'ちかづけると カチッと くっつくよ', el: s.getSvgRoot(), lab: 'この 下に！' };
        var mv = all('hb_move')[0];
        if (mv) return { t: 'おしい！ ' + chip('10 ほ すすむ', GREEN) + ' を つかんで、赤い ブロックの 下に くっつけよう', el: mv.getSvgRoot(), lab: 'これを つかむ！' };
        if (shelf() !== 'うごく') return { t: 'もういちど ' + chip('うごく', GREEN) + ' を おそう', el: catRow('うごく'), lab: 'ここを おす！' };
        return { t: chip('10 ほ すすむ', GREEN) + ' を つかんで、赤い ブロックの 下に くっつけよう', s: 'いちばん 上の みどりの ブロックだよ', el: shelfBlock('hb_move'), lab: 'これを つかむ！' };
      },
      done: function () { return !!joinedMove() && !W.isDragging(); } },
    { id: 'go', pop: 'うごいた！', before: function () { goCount = 0; },
      show: function () { return { t: 'できた！ 上の ' + chip('▶ スタート', BLUE) + ' を おそう', s: 'ゆうしゃが うごくか、見ていてね', el: $('go'), lab: 'ここを おす！' }; },
      done: function () { return goCount >= 1; } },
    { id: 'go3', pop: 'クエスト クリア！', big: true,
      show: function () { return { t: 'あと ' + Math.max(1, 3 - goCount) + 'かい、' + chip('▶ スタート', BLUE) + ' を おしてみよう', s: 'おすたびに、ゆうしゃが すこしずつ すすむよ', el: $('go'), lab: 'もういちど！' }; },
      done: function () { return goCount >= 3; } },
    { id: 'num', pop: 'はやい！', before: function () { goAfterNum = false; },
      show: function () {
        var mv = joinedMove(), n = numOf(mv);
        if (mv && n !== 10) return { t: 'すうじが ' + n + ' に なったね。' + chip('▶ スタート', BLUE) + ' を おそう', el: $('go'), lab: 'ここを おす！' };
        var nb = mv && mv.getInputTargetBlock('N');
        return { t: 'チャレンジ！ 白い ' + key('10') + ' を おして、' + key('50') + ' に かえよう', s: 'すうじを うったら Enter（エンター）キー。やらなくても OK → 「つぎへ」', el: nb ? nb.getSvgRoot() : null, lab: 'この すうじ！' };
      },
      done: function () { return goAfterNum; } },
    { id: 'save', pop: 'ほぞん できた！', before: function () { hadName = !!$('fname').textContent; },
      show: function () {
        if (dlgOpen() && !document.querySelector('#dlg input')) return { t: 'ほぞん できたよ。' + key('わかった') + ' を おそう', el: dlgOk(), lab: 'ここ！' };
        if (dlgOpen()) return { t: 'なまえを うって、' + key('きめる') + ' を おそう', s: '「1週め」が むずかしければ「1」でも OK。パパに たのんでも いいよ', el: dlgOk(), lab: 'さいごに ここ！' };
        return { t: 'さいごに、上の ' + key('ほぞん') + ' を おそう', s: 'つくった ものを とっておけるよ', el: $('save'), lab: 'ここを おす！' };
      },
      done: function () { return !dlgOpen() && !!$('fname').textContent && (!hadName || saved); } },
    { id: 'end',
      show: function () { return { t: 'おしまい！ パパに 「みて！」と いおう', s: 'ゆうしゃが はしまで いったら、ゆうしゃを つかんで ひだりへ もどせるよ' }; },
      done: function () { return false; } }
  ];
  var saved = false;
  $('save').addEventListener('click', function () { saved = true; });

  var idx = 0, shownAt = 0, busy = false;
  if (W.getAllBlocks(false).length === 0) idx = 1;          // 空なら「あたらしく」は とばす
  function enter(i) { idx = Math.max(0, Math.min(STEPS.length - 1, i)); shownAt = Date.now(); if (STEPS[idx].before) STEPS[idx].before(); draw(); }
  function popup(text, big) {
    pop.className = big ? 'big' : ''; pop.innerHTML = '⭐ ' + text + ' ⭐' + (big ? '<small>やったね！</small>' : '');
    void pop.offsetWidth; pop.classList.add('show');
    setTimeout(function () { pop.classList.remove('show'); }, big ? 2200 : 1100);
  }
  function place(el, lab) {
    var r = el && el.getBoundingClientRect();
    if (!r || !r.width) { ring.style.display = 'none'; rlab.style.display = 'none'; return; }
    var p = 6;
    ring.style.display = 'block';
    ring.style.left = (r.left - p - 6) + 'px'; ring.style.top = (r.top - p - 6) + 'px';
    ring.style.width = (r.width + p * 2 + 12) + 'px'; ring.style.height = (r.height + p * 2 + 12) + 'px';
    rlab.textContent = '👆 ' + lab; rlab.style.display = 'block';
    var lw = rlab.offsetWidth, x = Math.max(6, Math.min(window.innerWidth - lw - 6, r.left + r.width / 2 - lw / 2));
    var y = r.bottom + p + 14; if (y + 40 > window.innerHeight) y = r.top - p - 52;
    rlab.style.left = x + 'px'; rlab.style.top = y + 'px';
  }
  var lastHtml = '';
  function draw() {
    var st = STEPS[idx], v = st.show(), last = STEPS.length - 1;
    bar.querySelector('#tbn b').textContent = idx === 0 ? '0' : (idx === last ? '🎉' : idx);
    bar.querySelector('#tbn span').textContent = idx === last ? '' : 'ぜんぶで ' + (last - 1);
    var html = v.t + (v.s ? '<span id="tbs">' + v.s + '</span>' : '');
    if (html !== lastHtml) { $('tbt').innerHTML = html; lastHtml = html; }
    if (dlgOpen() && !(v.el && v.el.closest && v.el.closest('#dlg'))) place(null); else place(v.el, v.lab || 'ここ！');
  }
  function tick() {
    if (busy) return;
    var st = STEPS[idx];
    if (st.done()) {
      var quick = Date.now() - shownAt < 500;          // もう できていた手順は、だまって とばす
      if (quick) { enter(idx + 1); return; }
      busy = true; place(null);
      popup(st.pop || 'できた！', st.big);
      setTimeout(function () { busy = false; enter(idx + 1); }, st.big ? 2300 : 1000);
      return;
    }
    draw();
  }
  $('tbskip').onclick = function () { if (idx < STEPS.length - 1) enter(idx + 1); };
  $('tbback').onclick = function () { if (idx > 0) enter(idx - 1); };
  enter(idx);
  setInterval(tick, 150);
}());
