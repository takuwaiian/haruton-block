/* はるとんブロック 画面の本体 (c) はるとん */
(function () {
  'use strict';
  var R = HBRuntime, VER = '0.7';
  var $ = function (id) { return document.getElementById(id); };
  var project = R.newProject(), cur = 0, rt = null, ws = null, loading = false;
  var drawMode = false, penColor = 'kuro', fileName = '';
  var stage = $('stage'), ctx = stage.getContext('2d');
  var cam = 0, camV = 0, big = false, fxs = [], gotDown = false, lostMsg = null;
  function WW() { return R.worldW(project); }

  function el(tag, props, kids) {
    var e = document.createElement(tag);
    for (var k in (props || {})) { if (k === 'style') e.style.cssText = props[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), props[k]); else e[k] = props[k]; }
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }

  /* ---------- ダイアログ ---------- */
  function openDlg(kids, wide) { var d = $('dlg'); d.innerHTML = ''; d.style.maxWidth = wide ? wide + 'px' : ''; kids.forEach(function (k) { d.appendChild(k); }); $('mask').classList.add('show'); }
  function closeDlg() { $('mask').classList.remove('show'); }
  function ask(title, def) {
    return new Promise(function (res) {
      var input = el('input', { type: 'text', value: def || '', maxLength: 12 });
      function ok() { var v = input.value.trim(); closeDlg(); res(v || null); }
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) ok(); });
      openDlg([el('h2', { textContent: title }), input,
        el('div', { className: 'acts' }, [el('button', { textContent: 'やめる', onclick: function () { closeDlg(); res(null); } }), el('button', { className: 'ok', textContent: 'きめる', onclick: ok })])]);
      input.focus(); input.select();
    });
  }
  function confirmDlg(title, yes) {
    return new Promise(function (res) {
      openDlg([el('h2', { textContent: title }),
        el('div', { className: 'acts' }, [el('button', { textContent: 'やめる', onclick: function () { closeDlg(); res(false); } }), el('button', { className: 'ok', textContent: yes || 'はい', onclick: function () { closeDlg(); res(true); } })])]);
    });
  }
  function tell(title) { openDlg([el('h2', { textContent: title }), el('div', { className: 'acts' }, [el('button', { className: 'ok', textContent: 'わかった', onclick: closeDlg })])]); }

  /* ---------- 音 ---------- */
  var ac = null;
  function beep(freq, t0, dur, type) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ac.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(0.25, ac.currentTime + t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t0 + dur);
    o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + t0); o.stop(ac.currentTime + t0 + dur + 0.02);
  }
  function sound(name) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      if (name === 'pipo') { beep(880, 0, 0.15); beep(1320, 0.16, 0.18); }
      else if (name === 'pon') { beep(520, 0, 0.18, 'triangle'); }
      else if (name === 'kirarin') { [1047, 1319, 1568, 2093].forEach(function (f, i) { beep(f, i * 0.11, 0.22); }); }
      else if (name === 'bubu') { beep(150, 0, 0.16, 'square'); beep(150, 0.2, 0.18, 'square'); }
      else if (name === 'gao') { beep(130, 0, 0.26, 'sawtooth'); beep(95, 0.22, 0.36, 'sawtooth'); }
      else if (name === 'shakin') { beep(1760, 0, 0.08, 'triangle'); beep(2637, 0.06, 0.26, 'triangle'); }
    } catch (e) { /* 音が出せない環境でも止めない */ }
  }

  /* ---------- プロジェクト ---------- */
  function saveCode() { if (ws && project.sprites[cur]) project.sprites[cur].code = Blockly.serialization.workspaces.save(ws); }
  function loadCode() {
    loading = true;
    try {
      ws.clear();
      var c = project.sprites[cur].code;
      if (c && c.blocks) Blockly.serialization.workspaces.load(c, ws);
    } finally { loading = false; }
    if (ws.getToolbox() && ws.getToolbox().refreshSelection) ws.getToolbox().refreshSelection();
  }
  function setProject(p) {
    if (rt) rt.stop();
    project = p; project.lines = project.lines || []; project.vars = project.vars || [];
    cur = 0; fxs = [];
    rt = new R.Runtime(project, { sound: sound, error: function (e) { console.error(e); },
      fx: function (f) { f.n = 0; fxs.push(f); if (f.type === 'hit') sound('bubu'); if (window.HB3D && HB3D.fx) HB3D.fx(f); if (window.HBPlay) HBPlay.on(f, rt); },
      down: function (o) { if (o.cam) return; sound('kirarin');   // じぶん（がめんが おいかける キャラ）が やられた ときは カードなし
        if (!gotDown && window.HBCards) { gotDown = true; HBCards.award('down'); } },
      shop: function (r) { if (window.HBShop) HBShop(r); else r.shopOpen = false; },
      gacha: function (why) { if (window.HBCards) HBCards.award(why); },
      lost: function (items, coins) { lostMsg = { items: items, coins: coins, n: 0 }; } });
    regCustoms(); loadCode(); drawSprites(); showInfo(); runState(); worldUI();
  }
  // じぶんで かいた キャラを、キャラの しゅるいに くわえる
  function regCustoms() {
    Object.keys(R.KINDS).forEach(function (k) { if (R.KINDS[k].custom) delete R.KINDS[k]; });
    HBCustoms = project.customs = project.customs || {};
    Object.keys(project.customs).forEach(function (id) {
      var c = project.customs[id]; R.KINDS[id] = { name: c.name, w: 80, h: 80, poses: c.px.length, custom: true };
    });
  }
  function autosave() { try { localStorage.setItem('hb_auto', JSON.stringify(project)); } catch (e) {} }
  function uniqueName(base) {
    var names = project.sprites.map(function (s) { return s.name; }), n = base, i = 2;
    while (names.indexOf(n) >= 0) n = base + (i++);
    return n;
  }
  function select(i) { saveCode(); cur = i; loadCode(); drawSprites(); showInfo(); }

  /* ---------- 実行 ---------- */
  function runState() { $('go').classList.toggle('run', !!(rt && rt.running)); }
  function go() { if (window.HBPlay) HBPlay.reset(); saveCode(); gotDown = false; fxs = []; rt.start(); runState(); stage.focus(); }
  function stop() { rt.stop(); runState(); }
  var last = 0, acc = 0;
  function frame(ts) {
    var dt = Math.min(0.1, (ts - last) / 1000 || 0); last = ts; acc += dt;
    var was = rt.running, n = 0;
    while (acc >= 1 / R.FPS && n < 4) { rt.tick(); acc -= 1 / R.FPS; n++; }
    if (was !== rt.running) runState();
    if (rt.running) showInfo();
    render();
    requestAnimationFrame(frame);
  }

  /* ---------- ぶたいの絵 ---------- */
  function sx(x) { return R.W / 2 + x; }
  function sy(y) { return R.H / 2 - y; }
  function is3d() { return !!(window.HB3D && HB3D.ok() && project.world && project.world.view === '3d' && !drawMode); }
  // 3Dの ときは がめんの えは HB3D が かき、ここでは ふきだし・たいりょく・まほう・HUD だけを うえに かさねる
  function render3d() {
    ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, R.W, R.H);
    HB3D.render(project, rt, cur, rt.running);
    project.sprites.forEach(function (s, i) {
      if (s.hidden && rt.running) return;
      var k = R.KINDS[s.kind] || {}, f = s.size / 100, top = HB3D.toScreen(s.x, s.y, (s.z || 0) + (k.h || 80) * f + 6);
      if (!top) return;
      if (s.hp != null && s.maxhp > 0 && !s.hidden) bar3d(s, top);
      if (i === cur && !rt.running) { ctx.fillStyle = '#1A66D9'; ctx.beginPath(); ctx.moveTo(top.x - 7, top.y - 22); ctx.lineTo(top.x + 7, top.y - 22); ctx.lineTo(top.x, top.y - 12); ctx.closePath(); ctx.fill(); }
    });
    rt.shots.forEach(function (sh) { var q = HB3D.toScreen(sh.x, sh.y, 40); if (q) HBShot(ctx, sh, q.x, q.y, rt.tickN); });
    fxs = fxs.filter(function (f) { f.n++; var q = HB3D.toScreen(f.x, f.y, 40); return q ? HBFx(ctx, f, q.x, q.y) : f.n < 40; });
    project.sprites.forEach(function (s) {
      if (!s.say || s.hidden) return; var k = R.KINDS[s.kind] || {}, q = HB3D.toScreen(s.x, s.y, (s.z || 0) + (k.h || 80) * s.size / 100 + 10);
      if (q) bubbleAt(s.say, q.x, q.y);
    });
    project.vars.forEach(function (v, i) {
      var txt = v + '  ' + Math.round((rt.vals[v] || 0) * 100) / 100;
      ctx.font = 'bold 14px sans-serif'; var w = ctx.measureText(txt).width + 16;
      ctx.fillStyle = '#546E7A'; rrect(6, 6 + i * 28, w, 23, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(txt, 14, 18 + i * 28);
    });
    hud();
    if (window.HBPlay) HBPlay.draw(ctx, rt, project);
    if (!rt.running) {   // とまっている ときは「スタートを おしてね」
      ctx.save(); ctx.fillStyle = 'rgba(26,102,217,.92)'; ctx.beginPath(); ctx.roundRect(R.W / 2 - 150, R.H - 70, 300, 44, 12); ctx.fill();
      ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
      ctx.fillText('▶ スタート を おすと あそべるよ', R.W / 2, R.H - 48); ctx.restore();
    }
  }
  function bar3d(s, q) {
    var w = 48, x = q.x - w / 2, y = q.y - 8, r = Math.max(0, s.hp / s.maxhp);
    ctx.fillStyle = '#2B3140'; rrect(x - 2, y - 2, w + 4, 10, 4); ctx.fill();
    ctx.fillStyle = r > 0.5 ? '#3FBF5A' : r > 0.25 ? '#F2B01E' : '#E0402E'; if (r > 0) { rrect(x, y, w * r, 6, 3); ctx.fill(); }
  }
  function bubbleAt(t, cx, by) {
    ctx.font = 'bold 15px sans-serif';
    var w = Math.min(220, ctx.measureText(t).width + 20), h = 30, x = Math.max(4, Math.min(R.W - w - 4, cx - w / 2)), y = Math.max(4, by - h - 14);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2B3140'; ctx.lineWidth = 2; rrect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1c2333'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x + w / 2, y + h / 2 + 1, w - 12);
  }
  function render() {
    var three = is3d(); stage.classList.toggle('v3d', three); if (window.HB3D) HB3D.show(three); $('v3d').classList.toggle('on', three);
    if (three) { render3d(); return; }
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    cam = drag ? drag.cam : R.camX(project, project.sprites[cur]); camV = drag ? drag.camV : R.camY(project, project.sprites[cur]);
    ctx.clearRect(0, 0, R.W, R.H); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, R.W, R.H);
    HBBack(ctx, (project.world || {}).bg, cam, WW());
    ctx.save(); ctx.translate(-cam, camV);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    project.lines.forEach(function (ln) {
      ctx.strokeStyle = ctx.fillStyle = R.COLORS[ln.c]; ctx.lineWidth = ln.w || 6;
      ctx.beginPath(); ctx.moveTo(sx(ln.pts[0][0]), sy(ln.pts[0][1]));
      for (var i = 1; i < ln.pts.length; i++) ctx.lineTo(sx(ln.pts[i][0]), sy(ln.pts[i][1]));
      if (ln.pts.length === 1) ctx.lineTo(sx(ln.pts[0][0]) + 0.01, sy(ln.pts[0][1]));
      ctx.stroke();
    });
    project.sprites.forEach(function (s, i) {
      if (s.hidden && rt.running) return;
      ctx.save(); ctx.translate(sx(s.x), sy(s.y)); if (s.hidden) ctx.globalAlpha = 0.3; HBDraw(ctx, s); ctx.restore();
      if (s.hp != null && s.maxhp > 0 && !s.hidden) hpBar(s);
      if (i === cur && !rt.running && !drawMode) {
        var b = R.box(s); ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#1A66D9'; ctx.lineWidth = 1.5;
        ctx.strokeRect(sx(b.l) - 3, sy(b.t) - 3, b.r - b.l + 6, b.t - b.b + 6); ctx.restore();
      }
    });
    rt.shots.forEach(function (sh) { HBShot(ctx, sh, sx(sh.x), sy(sh.y), rt.tickN); });
    fxs = fxs.filter(function (f) { f.n++; return HBFx(ctx, f, sx(f.x), sy(f.y)); });
    project.sprites.forEach(function (s) { if (s.say && !s.hidden) bubble(s); });
    ctx.restore();
    if (WW() > R.W) miniMap();
    project.vars.forEach(function (v, i) {
      var txt = v + '  ' + Math.round((rt.vals[v] || 0) * 100) / 100;
      ctx.font = 'bold 14px sans-serif'; var w = ctx.measureText(txt).width + 16;
      ctx.fillStyle = '#546E7A'; rrect(6, 6 + i * 28, w, 23, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(txt, 14, 18 + i * 28);
    });
    hud();
  }
  // コイン・もちもの・おしらせ（コインの ブロックを つかった ときだけ だす）
  var ICON = { katana: '🗡', yari: '🔱', onigiri: '🍙', kishimen: '🍜', kabuto: '⛑', hata: '🚩' };
  function usesCoin() {
    return project.sprites.some(function (s) { return JSON.stringify(s.code || {}).indexOf('"hb_addcoin"') >= 0 || JSON.stringify(s.code || {}).indexOf('"hb_shop"') >= 0; });
  }
  function hud() {
    if (rt.running && usesCoin() || rt.coins || Object.keys(rt.bag).length) {
      var items = rt.bagList().map(function (k) { return ICON[k] || '・'; }).join('');
      var txt = '💰 ' + rt.coins + (items ? '  ' + items : '');
      ctx.font = 'bold 15px sans-serif'; var w = ctx.measureText(txt).width + 18;
      ctx.fillStyle = 'rgba(122,74,0,.88)'; rrect(R.W - w - 6, 6, w, 26, 7); ctx.fill();
      ctx.fillStyle = '#FFE27A'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(txt, R.W - w + 3, 19);
    }
    if (rt.ad) {
      var t = rt.ad.text; ctx.font = 'bold 15px sans-serif';
      ctx.fillStyle = '#FFF8E1'; ctx.fillRect(0, R.H - 34, R.W, 34); ctx.fillStyle = '#C62828'; ctx.fillRect(0, R.H - 34, R.W, 3);
      ctx.fillStyle = '#C62828'; rrect(8, R.H - 27, 56, 21, 5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('おしらせ', 36, R.H - 16);
      ctx.fillStyle = '#2B3140'; ctx.textAlign = 'left'; ctx.font = 'bold 15px sans-serif'; ctx.fillText(t, 72, R.H - 16);
    }
    if (lostMsg) {
      lostMsg.n++; if (lostMsg.n > 90) { lostMsg = null; return; }
      var m = lostMsg.items.length ? lostMsg.items.map(function (k) { return ICON[k] || ''; }).join('') + ' と ' : '';
      var line = 'やられて ' + m + 'コイン ' + lostMsg.coins + 'まいを おとした…';
      ctx.font = 'bold 17px sans-serif'; var lw = ctx.measureText(line).width + 24;
      ctx.fillStyle = 'rgba(40,20,20,.85)'; rrect(R.W / 2 - lw / 2, 60, lw, 34, 8); ctx.fill();
      ctx.fillStyle = '#FFCDD2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(line, R.W / 2, 77);
    }
  }
  function hpBar(s) {
    var b = R.box(s), w = Math.max(40, Math.min(90, b.r - b.l)), x = sx(s.x) - w / 2, y = sy(b.t) - 12, r = Math.max(0, s.hp / s.maxhp);
    ctx.fillStyle = '#2B3140'; rrect(x - 2, y - 2, w + 4, 10, 4); ctx.fill();
    ctx.fillStyle = r > 0.5 ? '#3FBF5A' : r > 0.25 ? '#F2B01E' : '#E0402E'; if (r > 0) { rrect(x, y, w * r, 6, 3); ctx.fill(); }
  }
  // ひろい せかいの どこを みているか（ぶたいの 下の ほそい ちず）
  function miniMap() {
    var w = 200, x = (R.W - w) / 2, y = R.H - 12, ww = WW();
    ctx.fillStyle = 'rgba(30,40,60,.55)'; rrect(x - 3, y - 3, w + 6, 10, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x + (cam + ww / 2 - R.W / 2) / ww * w, y - 1, R.W / ww * w, 6);
    project.sprites.forEach(function (s, i) { if (s.hidden) return; ctx.fillStyle = i === cur ? '#FFD54A' : (s.hp != null ? '#FF7A6B' : '#fff'); ctx.fillRect(x + (s.x + ww / 2) / ww * w - 1.5, y, 3, 4); });
  }
  function rrect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function bubble(s) {
    var b = R.box(s); ctx.font = 'bold 15px sans-serif';
    var w = Math.min(220, ctx.measureText(s.say).width + 20), h = 30;
    var x = Math.max(cam + 4, Math.min(cam + R.W - w - 4, sx(s.x) - w / 2)), y = Math.max(4, sy(b.t) - h - 8);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2B3140'; ctx.lineWidth = 2; rrect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1c2333'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s.say, x + w / 2, y + h / 2 + 1, w - 12);
  }

  /* ---------- ぶたいの操作（キャラを動かす／線をかく） ---------- */
  function pt(e) { var r = stage.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * R.W / r.width - R.W / 2 + cam), Math.round(R.H / 2 - (e.clientY - r.top) * R.H / r.height + camV)]; }
  var drag = null, line = null;
  stage.addEventListener('pointerdown', function (e) {
    stage.focus(); var p = pt(e); stage.setPointerCapture(e.pointerId);
    if (drawMode) { line = { c: penColor, w: 6, pts: [p] }; project.lines.push(line); return; }
    for (var i = project.sprites.length - 1; i >= 0; i--) {
      var s = project.sprites[i], b = R.box(s);
      if (p[0] >= b.l && p[0] <= b.r && p[1] >= b.b && p[1] <= b.t) { if (i !== cur) select(i); drag = { s: s, dx: s.x - p[0], dy: s.y - p[1], cam: cam, camV: camV }; return; }
    }
  });
  stage.addEventListener('pointermove', function (e) {
    var p = pt(e);
    if (line) { var q = line.pts[line.pts.length - 1]; if (Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) >= 3) line.pts.push(p); }
    else if (drag) { drag.s.x = p[0] + drag.dx; drag.s.y = p[1] + drag.dy; R.fence(drag.s, WW(), R.worldD(project)); showInfo(); }
  });
  function up() { if (line || drag) autosave(); line = null; drag = null; }
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

  var KEYMAP = { ArrowRight: 'right', ArrowLeft: 'left', ArrowUp: 'up', ArrowDown: 'down', ' ': 'space' };
  stage.addEventListener('keydown', function (e) { var k = KEYMAP[e.key]; if (k) { e.preventDefault(); rt.keyDown(k); } });
  stage.addEventListener('keyup', function (e) { var k = KEYMAP[e.key]; if (k) rt.keyUp(k); });
  stage.addEventListener('blur', function () { Object.keys(rt.keys).forEach(function (k) { rt.keyUp(k); }); });
  Array.prototype.forEach.call(document.querySelectorAll('#keys button'), function (b) {
    var k = b.dataset.k;
    // 指で押しっぱなし＝キーを押しっぱなし。ほかの指で 別の キーも 同時に 押せる
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {}
      b.classList.add('down'); rt.keyDown(k);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove('down'); rt.keyUp(k); }); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  /* ---------- キャラの一覧 ---------- */
  function thumb(s) {
    var c = el('canvas', { width: 76, height: 56 }), x = c.getContext('2d'), k = R.KINDS[s.kind];
    var f = Math.min(70 / k.w, 50 / k.h, 1);
    x.translate(38, 28); x.scale(f, f); HBDraw(x, { kind: s.kind, size: 100, dir: 90, rot: 'lr', pose: 0 });
    return c;
  }
  function drawSprites() {
    var box = $('sprites'); box.innerHTML = '';
    project.sprites.forEach(function (s, i) {
      box.appendChild(el('div', { className: 'spr' + (i === cur ? ' cur' : ''), onclick: function () { select(i); } }, [thumb(s), s.name]));
    });
  }
  function showInfo() {
    var s = project.sprites[cur]; if (!s) return;
    if (document.activeElement !== $('size')) $('size').value = s.size;
    $('facel').className = s.dir < 0 ? 'on' : ''; $('facer').className = s.dir < 0 ? '' : 'on';
    $('pos').textContent = 'よこ（x）' + Math.round(s.x) + '　たて（y）' + Math.round(s.y);
  }
  $('size').addEventListener('change', function () { var v = Math.max(5, Math.min(300, Number($('size').value) || 100)); project.sprites[cur].size = v; $('size').value = v; autosave(); });
  function setFace(d) { var s = project.sprites[cur]; if (!s) return; s.dir = d; drawSprites(); showInfo(); autosave(); }
  $('facel').onclick = function () { setFace(-90); };
  $('facer').onclick = function () { setFace(90); };
  function chooseKind(title, pick) {
    var grid = el('div', { className: 'grid' });
    grid.style.cssText = 'max-height:56vh;overflow:auto;grid-template-columns:repeat(5,1fr)';
    Object.keys(R.KINDS).forEach(function (k) {
      if (R.KINDS[k].secret && !(window.HBCards && HBCards.has(k))) return;
      var fake = { kind: k, name: R.KINDS[k].name };
      grid.appendChild(el('div', { className: 'spr', style: 'width:auto', onclick: function () { closeDlg(); pick(k); } }, [thumb(fake), fake.name]));
    });
    openDlg([el('h2', { textContent: title }), grid, el('div', { className: 'acts' }, [el('button', { textContent: 'やめる', onclick: closeDlg })])], 620);
  }
  $('addspr').onclick = function () {
    chooseKind('どの キャラを ふやす？', function (k) {
      saveCode(); var s = R.newSprite(k, uniqueName(R.KINDS[k].name)); project.sprites.push(s); cur = project.sprites.length - 1; loadCode(); drawSprites(); showInfo(); autosave();
    });
  };
  // すがただけを かえる（なまえと ブロックは そのまま）
  $('kindspr').onclick = function () {
    chooseKind('どの すがたに かえる？', function (k) { var s = project.sprites[cur], was = R.KINDS[s.kind] ? R.KINDS[s.kind].name : ''; if (s.name === was && k !== s.kind) { s.name = ''; s.name = uniqueName(R.KINDS[k].name); } s.kind = k; s.pose = 0; drawSprites(); autosave(); });
  };
  $('copyspr').onclick = function () {
    saveCode(); var s = JSON.parse(JSON.stringify(project.sprites[cur])); s.name = uniqueName(R.KINDS[s.kind].name); s.x += 30; s.y -= 20; s.say = '';
    project.sprites.push(s); cur = project.sprites.length - 1; loadCode(); drawSprites(); showInfo(); autosave();
  };
  $('delspr').onclick = function () {
    if (project.sprites.length < 2) { tell('キャラは 1つは のこしてね'); return; }
    confirmDlg('「' + project.sprites[cur].name + '」を けす？', 'けす').then(function (y) {
      if (!y) return; rt.stop(); project.sprites.splice(cur, 1); cur = 0; loadCode(); drawSprites(); showInfo(); runState(); autosave();
    });
  };

  /* ---------- はいけいの線 ---------- */
  Object.keys(R.COLORS).forEach(function (k) {
    $('pal').appendChild(el('i', { title: R.COLOR_NAMES[k], style: 'background:' + R.COLORS[k] + ';margin-right:6px', className: k === penColor ? 'cur' : '',
      onclick: function (e) { penColor = k; Array.prototype.forEach.call($('pal').children, function (c) { c.className = ''; }); e.target.className = 'cur'; } }));
  });
  $('draw').onclick = function () { drawMode = !drawMode; $('draw').classList.toggle('on', drawMode); $('drawbar').classList.toggle('show', drawMode); $('drawhint').classList.toggle('show', drawMode); stage.classList.toggle('draw', drawMode); };
  $('undo').onclick = function () { project.lines.pop(); autosave(); };
  $('clear').onclick = function () { if (!project.lines.length) return; confirmDlg('せんを ぜんぶ けす？', 'けす').then(function (y) { if (y) { project.lines = []; rt.p = project; autosave(); } }); };

  /* ---------- ほぞん・ひらく ---------- */
  function store() { try { return JSON.parse(localStorage.getItem('hb_saves') || '{}'); } catch (e) { return {}; } }
  function setName(n) { fileName = n || ''; try { localStorage.setItem('hb_name', fileName); } catch (e) {} $('fname').textContent = fileName ? '「' + fileName + '」' : ''; }
  $('save').onclick = function () {
    ask('なまえを つけて ほぞん', fileName || 'さくひん1').then(function (n) {
      if (!n) return; saveCode(); var all = store();
      function put() { all[n] = project; try { localStorage.setItem('hb_saves', JSON.stringify(all)); setName(n); tell('「' + n + '」を ほぞんしたよ'); if (window.HBCards) HBCards.award('save'); } catch (e) { tell('ほぞん できなかった。「ファイルに だす」を つかってね'); } }
      if (all[n] && n !== fileName) confirmDlg('「' + n + '」は もう あるよ。うわがき する？', 'うわがき').then(function (y) { if (y) put(); }); else put();
    });
  };
  function blank() { return !project.lines.length && !project.vars.length && project.sprites.length === 1 && project.sprites.every(function (s) { return !(s.code && s.code.blocks && s.code.blocks.blocks && s.code.blocks.blocks.length); }); }
  function dirty() { saveCode(); var a = store(); if (fileName && a[fileName] && JSON.stringify(a[fileName]) === JSON.stringify(project)) return false; return !blank(); }
  function guard(run) { if (!dirty()) { run(); return; } confirmDlg('いまの さくひんは ほぞんして いないよ。ひらくと きえる。ひらく？', 'ひらく').then(function (y) { if (y) run(); }); }
  $('open').onclick = function () {
    var all = store(), list = el('div', { className: 'list' }), names = Object.keys(all);
    if (!names.length) list.appendChild(el('div', { className: 'hint', textContent: 'まだ ほぞんした さくひんは ないよ' }));
    names.forEach(function (n) {
      var row = el('div', { className: 'it' }, [
        el('button', { textContent: n, onclick: function () { closeDlg(); guard(function () { setProject(JSON.parse(JSON.stringify(store()[n] || all[n]))); setName(n); autosave(); }); } }),
        el('button', { textContent: 'けす', onclick: function () { confirmDlg('「' + n + '」を けす？', 'けす').then(function (y) { if (y) { var a = store(); delete a[n]; localStorage.setItem('hb_saves', JSON.stringify(a)); if (n === fileName) setName(''); if (row.parentNode) row.parentNode.removeChild(row); } }); } })]);
      list.appendChild(row);
    });
    var file = el('input', { type: 'file', accept: '.json,.hbk', style: 'display:none', onchange: function () {
      var f = file.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () { try { var p = JSON.parse(rd.result); if (!p.sprites || !p.sprites.length) throw 0; closeDlg(); guard(function () { setProject(p); setName(f.name.replace(/\.(json|hbk)$/, '')); autosave(); }); } catch (e) { tell('この ファイルは ひらけなかった'); } };
      rd.readAsText(f);
    } });
    openDlg([el('h2', { textContent: 'どれを ひらく？' }), list, file,
      el('div', { className: 'acts' }, [
        el('button', { textContent: 'ファイルから ひらく', onclick: function () { file.click(); } }),
        el('button', { textContent: 'ファイルに だす', onclick: function () {
          saveCode(); var a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(project)], { type: 'application/json' })), download: (fileName || 'さくひん') + '.hbk' });
          document.body.appendChild(a); a.click(); a.remove(); } }),
        el('button', { textContent: 'とじる', onclick: closeDlg })])]);
  };
  $('new').onclick = function () { confirmDlg('いまの さくひんを けして、あたらしく はじめる？', 'はじめる').then(function (y) { if (y) { setProject(R.newProject()); setName(''); autosave(); } }); };
  $('go').onclick = go; $('stop').onclick = stop;
  $('mask').addEventListener('pointerdown', function (e) { if (e.target === $('mask')) closeDlg(); });

  /* ---------- Blockly ---------- */
  window.HBApp = {
    spriteNames: function () { return project.sprites.map(function (s) { return s.name; }); },
    varNames: function () { return project.vars.slice(); },
    project: function () { saveCode(); return project; },
    setProject: setProject, select: select, is3d: function () { return is3d(); }, curIndex: function () { return cur; }, runtime: function () { return rt; }, go: go, stop: stop, workspace: function () { return ws; },
    refreshUnlocks: function () { worldUI(); },   // カードで けしきを てに いれたら すぐ ボタンを ふやす
    ui: { el: el, openDlg: openDlg, closeDlg: closeDlg, tell: tell, ask: ask, confirmDlg: confirmDlg, thumb: thumb, sound: sound },
    guard: guard, setName: setName, autosave: autosave, uniqueName: uniqueName, cur: function () { return project.sprites[cur]; },
    refresh: function () { regCustoms(); drawSprites(); showInfo(); autosave(); },
    addSprite: function (kind) { saveCode(); var s = R.newSprite(kind, uniqueName(R.KINDS[kind].name)); project.sprites.push(s); cur = project.sprites.length - 1; loadCode(); drawSprites(); showInfo(); autosave(); }
  };

  /* ---------- ぶたいの 大きさ・せかいの ひろさ・けしき ---------- */
  function layout() {
    var iw = window.innerWidth, ih = window.innerHeight, sw;
    if (big) sw = Math.min(iw - 380, (ih - 290) * 4 / 3);
    else sw = Math.min(640, iw * 0.42, (ih - 375) * 4 / 3);
    sw = Math.max(480, Math.round(sw));
    stage.style.width = sw + 'px'; stage.style.height = Math.round(sw * 3 / 4) + 'px'; $('side').style.width = (sw + 44) + 'px';
    if (ws) Blockly.svgResize(ws);
  }
  var WNAME = { 480: 'ふつう', 960: 'ひろい', 1920: 'とても ひろい' }, BGS = [['shiro', 'しろ'], ['sougen', 'そうげん'], ['doukutsu', 'どうくつ'], ['yozora', 'よぞら'], ['kiyosu', 'はじまりの むら'], ['shironaka', 'まおうの しろ'], ['umi', 'うみ', 1], ['kazan', 'かざん', 1]];   // 1＝カードで てに いれたら つかえる
  function worldUI() {
    var wb = $('worldbtns'), bb = $('bgbtns'); if (!wb) return; wb.innerHTML = ''; bb.innerHTML = '';
    var w = project.world || {};
    R.WORLDS.forEach(function (n) {
      wb.appendChild(el('button', { textContent: WNAME[n], className: WW() === n ? 'on' : '', onclick: function () {
        project.world = project.world || {}; project.world.w = n; project.sprites.forEach(function (s) { R.fence(s, n, R.worldD(project)); }); worldUI(); showInfo(); autosave(); } }));
    });
    var DN = { 360: 'ふつう', 960: 'ふかい', 1920: 'とても ふかい' };
    wb.appendChild(el('span', { className: 'lab', textContent: 'おくゆき', style: 'margin-left:6px' }));
    R.DEPTHS.forEach(function (n) {
      wb.appendChild(el('button', { textContent: DN[n], className: R.worldD(project) === n ? 'on' : '', onclick: function () {
        project.world = project.world || {}; project.world.d = n; project.sprites.forEach(function (s) { R.fence(s, WW(), n); }); worldUI(); showInfo(); autosave(); } }));
    });
    BGS.forEach(function (b) {
      if (b[2] && !(window.HBCards && HBCards.hasItem('w_' + b[0])) && w.bg !== b[0]) return;
      bb.appendChild(el('button', { textContent: b[1], className: (w.bg || 'shiro') === b[0] ? 'on' : '', onclick: function () {
        project.world = project.world || {}; project.world.bg = b[0]; worldUI(); autosave(); } }));
    });
  }
  $('v3d').onclick = function () {
    if (!(window.HB3D && HB3D.ok())) { tell('3D は インターネットの ページ（https://〜）で ひらいた ときに つかえるよ'); return; }
    project.world = project.world || {}; project.world.view = project.world.view === '3d' ? '2d' : '3d'; autosave(); stage.focus();
  };
  $('big').onclick = function () { big = !big; $('big').classList.toggle('on', big); $('big').textContent = big ? '⤡ もどす' : '⤢ おおきく'; layout(); };
  ws = Blockly.inject('ws', {
    toolbox: HBToolbox, theme: HBTheme, renderer: 'thrasos', media: 'vendor/package/media/', trashcan: true,
    sounds: false, // ダブルクリック（file://）では効果音を読み込めないので、はじめから読まない
    zoom: { controls: true, wheel: false, startScale: 0.95, maxScale: 1.6, minScale: 0.5, scaleSpeed: 1.15 },
    move: { scrollbars: true, drag: true, wheel: true },
    grid: { spacing: 26, length: 2, colour: '#D0D5DE', snap: false }
  });
  ws.registerToolboxCategoryCallback('HB_VARS', HBVarFlyout);
  ws.registerButtonCallback('hbNewVar', function () {
    ask('へんすうの なまえ', project.vars.length ? '' : 'てんすう').then(function (n) {
      if (!n) return;
      if (project.vars.indexOf(n) >= 0) { tell('その なまえは もう あるよ'); return; }
      project.vars.push(n); autosave(); if (ws.getToolbox().refreshSelection) ws.getToolbox().refreshSelection();
    });
  });
  ws.addChangeListener(function (e) { if (loading || e.isUiEvent) return; saveCode(); autosave(); });
  // 棚を ひらいたとき、おいてある ブロックが 棚の下に かくれないよう、おきばを 右へ ずらす
  function clearOfShelf() {
    var f = ws.getFlyout(), tb = ws.getToolbox();
    if (!f || !f.isVisible() || !tb || !tb.HtmlDiv) return;
    var edge = tb.HtmlDiv.getBoundingClientRect().right + f.getWidth() + 16, min = Infinity;
    ws.getTopBlocks(false).forEach(function (b) {
      var r = b.getSvgRoot().getBoundingClientRect();
      if (r.width && r.left < min) min = r.left;
    });
    if (min < edge) ws.scroll(ws.scrollX + (edge - min), ws.scrollY);
  }
  ws.addChangeListener(function (e) {
    if (e.type === 'toolbox_item_select' && e.newItem) setTimeout(clearOfShelf, 0);
  });
  window.addEventListener('resize', layout);
  $('ver').textContent = 'ver ' + VER;

  var init = null;
  try { init = JSON.parse(localStorage.getItem('hb_auto') || 'null'); } catch (e) {}
  var ok0 = init && init.sprites && init.sprites.length, nm0 = '';
  try { nm0 = localStorage.getItem('hb_name') || ''; } catch (e) {}
  setProject(ok0 ? init : R.newProject());
  setName(ok0 ? nm0 : '');
  layout();
  requestAnimationFrame(frame);
}());
