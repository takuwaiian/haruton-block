/* はるとんブロック じぶんで かく（マス絵）・ぼうけんの みほん・カードの ボタン (c) はるとん */
(function () {
  'use strict';
  var R = HBRuntime, A = HBApp, u = A.ui, $ = function (id) { return document.getElementById(id); };
  var N = 16, CELL = 20, BLANK = new Array(N * N + 1).join('.');

  /* ---------- じぶんで かく ---------- */
  function editor() {
    var s = A.cur(), editing = R.KINDS[s.kind] && R.KINDS[s.kind].custom ? s.kind : null, old = editing ? HBCustoms[editing] : null;
    var px = [(old ? old.px[0] : BLANK).split(''), (old && old.px[1] ? old.px[1] : BLANK).split('')];
    var pose = 0, col = 2, mirror = false, down = false, undo = [];
    var cv = u.el('canvas', { width: N * CELL, height: N * CELL, style: 'border:3px solid #2B3140;border-radius:6px;cursor:crosshair;touch-action:none;background:#fff' }), c = cv.getContext('2d');
    function paint() {
      c.clearRect(0, 0, cv.width, cv.height);
      for (var i = 0; i < N * N; i++) {
        var x = (i % N) * CELL, y = Math.floor(i / N) * CELL, ch = px[pose][i];
        if (ch === '.') { c.fillStyle = ((i % N) + Math.floor(i / N)) % 2 ? '#F1F3F7' : '#FFFFFF'; }
        else c.fillStyle = HBPal[HBPalCh.indexOf(ch)];
        c.fillRect(x, y, CELL, CELL);
      }
      c.strokeStyle = 'rgba(0,0,0,.08)'; c.lineWidth = 1;
      for (var k = 1; k < N; k++) { c.beginPath(); c.moveTo(k * CELL, 0); c.lineTo(k * CELL, cv.height); c.moveTo(0, k * CELL); c.lineTo(cv.width, k * CELL); c.stroke(); }
      if (mirror) { c.strokeStyle = '#E0402E'; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(cv.width / 2, 0); c.lineTo(cv.width / 2, cv.height); c.stroke(); c.setLineDash([]); }
    }
    function put(e) {
      var r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N);
      if (x < 0 || y < 0 || x >= N || y >= N) return;
      var ch = col < 0 ? '.' : HBPalCh.charAt(col);
      px[pose][y * N + x] = ch; if (mirror) px[pose][y * N + (N - 1 - x)] = ch; paint();
    }
    cv.addEventListener('pointerdown', function (e) { down = true; undo.push([pose, px[pose].slice()]); if (undo.length > 30) undo.shift(); cv.setPointerCapture(e.pointerId); put(e); });
    cv.addEventListener('pointermove', function (e) { if (down) put(e); });
    cv.addEventListener('pointerup', function () { down = false; });

    var pal = u.el('div', { style: 'display:grid;grid-template-columns:repeat(4,34px);gap:6px;align-content:start' });
    function palUI() {
      pal.innerHTML = '';
      HBPal.forEach(function (p, i) {
        pal.appendChild(u.el('div', { title: 'いろ', style: 'width:34px;height:34px;border-radius:8px;cursor:pointer;background:' + p + ';border:' + (i === col ? '4px solid #E0402E' : '2px solid #5B6470'), onclick: function () { col = i; palUI(); } }));
      });
      pal.appendChild(u.el('div', { textContent: 'けす', style: 'width:34px;height:34px;border-radius:8px;cursor:pointer;font-size:11px;font-weight:bold;display:flex;align-items:center;justify-content:center;background:#fff;border:' + (col < 0 ? '4px solid #E0402E' : '2px dashed #5B6470'), onclick: function () { col = -1; palUI(); } }));
    }
    var b1 = u.el('button', { textContent: 'ポーズ 1', className: 'on' }), b2 = u.el('button', { textContent: 'ポーズ 2' });
    function setPose(n) { pose = n; b1.className = n ? '' : 'on'; b2.className = n ? 'on' : ''; paint(); }
    b1.onclick = function () { setPose(0); }; b2.onclick = function () { setPose(1); };
    var bm = u.el('button', { textContent: 'みぎ ひだり おなじに かく', onclick: function () { mirror = !mirror; bm.className = mirror ? 'on' : ''; paint(); } });
    var tools = u.el('div', { style: 'display:flex;flex-direction:column;gap:6px' }, [
      pal, bm,
      u.el('button', { textContent: '1つ もどす', onclick: function () { var z = undo.pop(); if (z) { px[z[0]] = z[1]; setPose(z[0]); } } }),
      u.el('button', { textContent: 'ポーズ 1 を うつす', onclick: function () { undo.push([1, px[1].slice()]); px[1] = px[0].slice(); setPose(1); } }),
      u.el('button', { textContent: 'ぜんぶ けす', onclick: function () { undo.push([pose, px[pose].slice()]); px[pose] = BLANK.split(''); paint(); } })]);
    var name = u.el('input', { type: 'text', maxLength: 10, value: old ? old.name : 'じぶんの キャラ' });
    function done() {
      if (px[0].join('') === BLANK) { hint.textContent = 'ポーズ 1 に なにか かいてね'; hint.style.color = '#C62828'; return; }
      var id = editing || 'my_' + Date.now().toString(36), list = [px[0].join('')];
      if (px[1].join('') !== BLANK) list.push(px[1].join(''));
      HBCustoms[id] = { name: name.value.trim() || 'じぶんの キャラ', px: list };
      var was = R.KINDS[s.kind] ? R.KINDS[s.kind].name : '';
      s.kind = id; s.pose = 0; if (s.name === was) s.name = HBCustoms[id].name;
      u.closeDlg(); A.refresh();
    }
    var hint = u.el('div', { style: 'font-size:13px;color:#5B6470', textContent: 'いろを えらんで、マスを なぞって かこう。ポーズ 2 も かくと「つぎの ポーズに する」で うごいて 見えるよ。' });
    u.openDlg([
      u.el('h2', { textContent: editing ? 'キャラを かきなおす' : 'じぶんの キャラを かこう' }),
      u.el('div', { style: 'display:flex;gap:8px;align-items:center' }, [b1, b2, u.el('span', { style: 'font-size:13px;margin-left:8px', textContent: 'なまえ' }), name]),
      u.el('div', { style: 'display:flex;gap:14px' }, [cv, tools]), hint,
      u.el('div', { className: 'acts' }, [u.el('button', { textContent: 'やめる', onclick: u.closeDlg }), u.el('button', { className: 'ok', textContent: 'できた', onclick: done })])], 600);
    palUI(); paint();
  }
  $('drawspr').onclick = editor;
  $('cards').onclick = function () { HBCards.album(); };

  /* ---------- ぼうけんの みほん（ひろい せかい・てき・ボス） ---------- */
  var idn = 0;
  function b(type, fields, inputs) { var o = { type: type, id: 'sm' + (++idn) }; if (fields) o.fields = fields; if (inputs) o.inputs = inputs; return o; }
  function num(x) { return { shadow: b('hb_num', { NUM: x }) }; }
  function txt(x) { return { shadow: b('hb_text', { TEXT: x }) }; }
  function chain(list) { for (var i = 0; i < list.length - 1; i++) list[i].next = { block: list[i + 1] }; return list[0]; }
  function body(list) { return { DO: { block: chain(list) } }; }
  function top(x, y, list) { var t = chain(list); t.x = x; t.y = y; return t; }
  function ifb(cond, list) { var o = b('hb_if', null, body(list)); o.inputs.C = { block: cond }; return o; }
  function key(k) { return b('hb_keydown', { KEY: k }); }
  function touch(w) { return b('hb_touchsprite', { WHO: w }); }
  function code(tops) { return { blocks: { languageVersion: 0, blocks: tops } }; }
  function walk(dx, dy, n) {
    return b('hb_forever', null, body([
      b('hb_repeat', null, { N: num(n), DO: { block: b(dx ? 'hb_dx' : 'hb_dy', null, { N: num(dx || dy) }) } }),
      b('hb_repeat', null, { N: num(n), DO: { block: b(dx ? 'hb_dx' : 'hb_dy', null, { N: num(-(dx || dy)) }) } })]));
  }
  function sample() {
    idn = 0;
    var p = R.newProject(); p.world = { w: 1920, bg: 'sougen' };
    var h = p.sprites[0]; h.x = -860; h.y = -40; h.rot = 'lr';
    function hurt(who) { return ifb(touch(who), [b('hb_addhp', null, { N: num(-1) }), b('hb_sound', { SND: 'bubu' }), b('hb_dx', null, { N: num(-60) }), b('hb_wait', null, { S: num(0.4) })]); }
    h.code = code([
      top(20, 20, [b('hb_start'), b('hb_camfollow'), b('hb_sethp', null, { N: num(5) }),
        b('hb_forever', null, body([
          ifb(key('right'), [b('hb_face', { DIR: 'right' }), b('hb_dx', null, { N: num(6) })]),
          ifb(key('left'), [b('hb_face', { DIR: 'left' }), b('hb_dx', null, { N: num(-6) })]),
          ifb(key('up'), [b('hb_dy', null, { N: num(6) })]),
          ifb(key('down'), [b('hb_dy', null, { N: num(-6) })])]))]),
      top(380, 20, [b('hb_key', { KEY: 'space' }), b('hb_magic', { TYPE: 'honoo' })]),
      top(380, 130, [b('hb_start'), b('hb_forever', null, body([hurt('スライム'), hurt('スライム2'), hurt('いわの おう')]))]),
      top(380, 520, [b('hb_whendown'), b('hb_say', null, { T: txt('やられた…'), S: num(2) }), b('hb_stopall')])]);
    function enemy(kind, name, x, y, hp, mv, extra) {
      var e = R.newSprite(kind, name); e.x = x; e.y = y; e.rot = 'lr'; e.dir = -90;
      e.code = code([top(20, 20, [b('hb_start'), b('hb_sethp', null, { N: num(hp) }), mv])].concat(extra || [])); p.sprites.push(e);
    }
    enemy('slime', 'スライム', -380, -60, 2, walk(2, 0, 50));
    enemy('slime', 'スライム2', 120, 60, 2, walk(0, 2, 40));
    enemy('golem', 'いわの おう', 800, 0, 8, walk(0, 3, 30), [
      top(20, 300, [b('hb_whenhit'), b('hb_nextpose'), b('hb_sound', { SND: 'gao' })]),
      top(20, 420, [b('hb_whendown'), b('hb_say', null, { T: txt('まいった…'), S: num(2) }), b('hb_hide')])]);
    return p;
  }
  window.HBSample = sample;
  $('sample').onclick = function () {
    A.guard(function () {
      A.setProject(sample()); A.setName(''); A.autosave();
      u.tell('ぼうけんの みほんを ひらいたよ。▶ スタートを おして、やじるしキーで あるく・スペースキーで まほう！ 右の はしに ボスが いるよ。');
    });
  };
}());
