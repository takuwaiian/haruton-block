/* はるとんブロック 「あそぶ がめん」（iPad で ぜんがめん・おおきな ボタン）と、ぼうけんの メッセージまど (c) はるとん */
(function () {
  'use strict';
  var R = HBRuntime, A = window.HBApp, stage = document.getElementById('stage');
  var ENEMY = { slime: 1, obake: 1, dragon: 1, golem: 1, mahou: 1, ashigaru: 1, niji_slime: 1, kin_dragon: 1, koori_dragon: 1, yami_golem: 1, hoshi_obake: 1 };

  /* ---------- メッセージまど（くろい まど・しろい わく。1もじずつ でる） ---------- */
  var msgs = [], pops = [], met = new Set(), downs = 0, shake = 0, red = 0, lvl = 1;
  function say(t, snd) { if (msgs.length > 3) msgs.shift(); msgs.push({ t: t, n: 0 }); if (snd && A.ui.sound) A.ui.sound(snd); }
  function me(p) { var h = null; p.sprites.forEach(function (s) { if (s.cam) h = s; }); return h || p.sprites[0]; }
  window.HBPlay = {
    reset: function () { msgs = []; pops = []; met = new Set(); downs = 0; shake = 0; red = 0; lvl = 1; setTimeout(function () { say('ぼうけんの はじまりだ！'); }, 2200); },
    on: function (f, rt) {
      var o = f.o;
      if (f.type === 'hit' && o) {
        pops.push({ x: o.x, y: o.y, t: '-' + (f.n || 1), c: o.cam ? '#FF5A5A' : '#FFFFFF', n: 0 });
        if (o.cam) { shake = 12; red = 10; say(o.name + 'は ' + (f.n || 1) + 'の ダメージを うけた！'); }
        else { shake = 5; say(o.name + 'に ' + (f.n || 1) + 'の ダメージ！'); }
      }
      if (f.type === 'down' && o) {
        if (o.cam) { say(o.name + 'は たおれてしまった…'); return; }
        downs++; say(o.name + 'を たおした！');
        if (downs % 2 === 0) { lvl++; setTimeout(function () { say('レベルが あがった！ レベル ' + lvl + ' に なった！', 'kirarin'); }, 700); }
      }
      if (f.type === 'coin') pops.push({ x: f.x, y: f.y, t: '+1', c: '#FFD54A', n: 0 });
    },
    draw: function (c, rt, p) {
      if (!rt.running) return;
      var h = me(p);
      // ちかくに まものが きたら「あらわれた！」
      p.sprites.forEach(function (s) {
        if (!ENEMY[s.kind] || s.hidden || met.has(s) || s === h) return;
        if (Math.hypot(s.x - h.x, s.y - h.y) < 260) { met.add(s); say(s.name + 'が あらわれた！', s.kind.indexOf('dragon') >= 0 ? 'gao' : null); }
      });
      // ゆれる・あかく ひかる
      if (shake > 0) { stage.style.transform = 'translate(' + (Math.random() * 2 - 1) * shake + 'px,' + (Math.random() * 2 - 1) * shake + 'px)'; shake--; if (!shake) stage.style.transform = ''; }
      if (red > 0) { c.fillStyle = 'rgba(255,40,40,' + red * 0.03 + ')'; c.fillRect(0, 0, R.W, R.H); red--; }
      // とびだす すうじ
      pops = pops.filter(function (q) {
        q.n++; var s = window.HB3D && HB3D.ok() ? HB3D.toScreen(q.x, q.y, 110 + q.n * 1.5) : null; if (!s) return q.n < 40;
        c.save(); c.globalAlpha = Math.max(0, 1 - q.n / 40); c.font = 'bold ' + (q.n < 6 ? 18 + q.n * 2 : 30) + 'px sans-serif'; c.textAlign = 'center';
        c.lineWidth = 5; c.strokeStyle = '#2B3140'; c.strokeText(q.t, s.x, s.y); c.fillStyle = q.c; c.fillText(q.t, s.x, s.y); c.restore();
        return q.n < 40;
      });
      // メッセージまど（いちばん あたらしい 2ぎょう）
      msgs = msgs.filter(function (m) { m.n++; return m.n < 150; });
      if (!msgs.length) return;
      var show = msgs.slice(-2), x = 14, w = R.W - 28, hh = 22 + show.length * 24, y = document.body.classList.contains('playmode') ? 44 : R.H - hh - 12;
      c.save();
      c.fillStyle = 'rgba(10,10,30,.88)'; c.beginPath(); c.roundRect(x, y, w, hh, 10); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.roundRect(x + 4, y + 4, w - 8, hh - 8, 7); c.stroke();
      c.font = 'bold 16px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
      show.forEach(function (m, i) { c.fillText((i === show.length - 1 ? '▶ ' : '　') + m.t.slice(0, Math.ceil(m.n * 1.5)), x + 16, y + 23 + i * 24); });
      c.restore();
    }
  };

  /* ---------- あそぶ がめん（ぜんがめん・おおきな ボタン） ---------- */
  var css = document.createElement('style');
  css.textContent =
    'body.playmode{overflow:hidden}' +
    'body.playmode #stage{position:fixed!important;z-index:42!important;margin:0}' +
    'body.playmode::before{content:"";position:fixed;inset:0;z-index:39;background:#10131c}' +
    'body.playmode #ws,body.playmode .blocklyToolbox,body.playmode .blocklyToolboxDiv,body.playmode .blocklyWidgetDiv,body.playmode .blocklyDropDownDiv{display:none!important}' +
    '#playui{display:none;position:fixed;inset:0;z-index:44;pointer-events:none;-webkit-user-select:none;user-select:none}' +
    'body.playmode #playui{display:block}' +
    '#playui button{pointer-events:auto;position:fixed;z-index:43;border:3px solid rgba(255,255,255,.85);background:rgba(20,30,60,.55);color:#fff;font-weight:bold;border-radius:18px;touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none}' +
    '#playui .atk{white-space:pre}#playui button.down{background:rgba(255,213,74,.75);color:#2B3140}' +
    '#playui .pad{width:84px;height:84px;font-size:36px}' +
    '#playui .atk{width:130px;height:130px;border-radius:50%;font-size:20px;line-height:1.3;background:rgba(200,50,50,.7)}' +
    '#playui .sm{width:62px;height:62px;font-size:26px}' +
    '#playui .exit{top:12px;right:12px;height:52px;padding:0 18px;font-size:18px;border-radius:14px}' +
    '#playbtn{background:#F2B01E!important;color:#2B3140!important;font-weight:bold}';
  document.head.appendChild(css);
  var ui = document.createElement('div'); ui.id = 'playui'; document.body.appendChild(ui);
  function btn(cls, label, pos, key, tap) {
    var b = document.createElement('button'); b.className = cls; b.textContent = label;
    Object.keys(pos).forEach(function (k) { b.style[k] = pos[k] + 'px'; });
    if (key) {
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('down'); A.runtime().keyDown(key); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove('down'); A.runtime().keyUp(key); }); });
    } else b.addEventListener('pointerdown', function (e) { e.preventDefault(); tap(); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    ui.appendChild(b); return b;
  }
  btn('pad', '↑', { left: 112, bottom: 120 }, 'up'); btn('pad', '↓', { left: 112, bottom: 20 }, 'down');
  btn('pad', '←', { left: 20, bottom: 70 }, 'left'); btn('pad', '→', { left: 204, bottom: 70 }, 'right');
  btn('atk', '⚔\nこうげき', { right: 30, bottom: 40 }, 'space');
  btn('sm', '⟲', { right: 186, bottom: 130 }, null, function () { if (window.HB3D) HB3D.turn(-30); });
  btn('sm', '⟳', { right: 186, bottom: 50 }, null, function () { if (window.HB3D) HB3D.turn(30); });
  btn('sm', '＋', { right: 30, bottom: 190 }, null, function () { if (window.HB3D) HB3D.zoom(0.8); });
  btn('sm', '－', { right: 100, bottom: 190 }, null, function () { if (window.HB3D) HB3D.zoom(1.25); });
  btn('exit', '✕ もどる', {}, null, function () { leave(); });

  var saved = null;
  function fit() {   // ぶたいを がめん いっぱいに（4:3 のまま）
    var W = window.innerWidth, H = window.innerHeight, w = Math.min(W, H * 4 / 3), h = w * 3 / 4;
    stage.style.width = w + 'px'; stage.style.height = h + 'px';
    stage.style.left = (W - w) / 2 + 'px'; stage.style.top = (H - h) / 2 + 'px';
  }
  function enter() {
    if (document.body.classList.contains('playmode')) return;
    saved = { w: stage.style.width, h: stage.style.height };
    document.body.classList.add('playmode'); fit(); window.scrollTo(0, 0);
    if (!A.runtime().running) A.go();
    stage.focus();
  }
  function leave() {
    if (!document.body.classList.contains('playmode')) return;
    document.body.classList.remove('playmode');
    stage.style.left = stage.style.top = stage.style.transform = '';
    if (saved) { stage.style.width = saved.w; stage.style.height = saved.h; }
    window.dispatchEvent(new Event('resize'));
  }
  window.addEventListener('resize', function () { if (document.body.classList.contains('playmode')) fit(); });
  window.HBPlay.enter = enter; window.HBPlay.leave = leave;

  // ヘッダーの スタートの となりに「🎮 あそぶ」
  var go = document.getElementById('go'), pb = document.createElement('button');
  pb.id = 'playbtn'; pb.textContent = '🎮 あそぶ'; pb.onclick = enter; go.parentNode.insertBefore(pb, go.nextSibling);
  // iPad などで 3D の ときに スタートしたら、そのまま あそぶ がめんへ
  go.addEventListener('click', function () { if ((navigator.maxTouchPoints || 0) > 0 && A.is3d()) enter(); });
  document.getElementById('stop').addEventListener('click', leave);
}());
