/* はるとんブロック ぼうけん用の絵（あたらしい キャラ・けしき・まほう・きらめき。すべて自作の図形） (c) はるとん */
(function () {
  'use strict';
  var D = window.HBDrawers, R = HBRuntime, LINE = '#2B3140';
  function fs(c, fill, stroke, lw) { c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2.5; c.stroke(); } }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  D.slime = function (c, pose) {
    c.lineJoin = 'round';
    var h = pose ? 34 : 44, w = pose ? 34 : 30;
    c.beginPath(); c.moveTo(-w, 24); c.quadraticCurveTo(-w - 4, 24 - h, 0, 24 - h - 4); c.quadraticCurveTo(w + 4, 24 - h, w, 24); c.closePath(); fs(c, '#4FC06A', LINE);
    c.beginPath(); c.ellipse(-12, 24 - h + 12, 6, 4, -0.5, 0, Math.PI * 2); fs(c, 'rgba(255,255,255,.6)');
    circ(c, 4, 6, 4); fs(c, LINE); circ(c, 18, 6, 4); fs(c, LINE);
    c.strokeStyle = LINE; c.lineWidth = 2.2; c.beginPath(); c.arc(11, 12, 5, 0.15, Math.PI - 0.15); c.stroke();
  };
  D.golem = function (c, pose) {
    c.lineJoin = 'round';
    var up = pose ? -12 : 0;
    rr(c, -30, 26, 22, 28, 5); fs(c, '#6F6A63', LINE); rr(c, 8, 26, 22, 28, 5); fs(c, '#6F6A63', LINE);
    rr(c, -52, -18 + up, 20, 44, 8); fs(c, '#8A847B', LINE); rr(c, 32, -18 - up, 20, 44, 8); fs(c, '#8A847B', LINE);
    rr(c, -36, -26, 72, 58, 12); fs(c, '#9C968C', LINE);
    c.beginPath(); c.moveTo(-10, -14); c.lineTo(0, 0); c.lineTo(-8, 12); c.strokeStyle = '#5B564F'; c.lineWidth = 2.5; c.stroke();
    circ(c, 12, 8, 9); fs(c, '#7FE0FF', LINE);
    rr(c, -24, -54, 52, 34, 9); fs(c, '#A9A398', LINE);
    c.beginPath(); c.moveTo(-18, -54); c.lineTo(-10, -66); c.lineTo(0, -54); c.lineTo(10, -68); c.lineTo(20, -54); c.closePath(); fs(c, '#F2C230', LINE, 2);
    rr(c, -2, -44, 9, 6, 2); fs(c, '#FF5A3C'); rr(c, 14, -44, 9, 6, 2); fs(c, '#FF5A3C');
    c.strokeStyle = LINE; c.lineWidth = 2.5; c.beginPath(); c.moveTo(2, -30); c.lineTo(22, -30); c.stroke();
  };
  D.mahou = function (c, pose) {
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-20, 48); c.lineTo(-12, -8); c.lineTo(14, -8); c.lineTo(22, 48); c.closePath(); fs(c, '#5B3FA8', LINE);
    c.fillStyle = '#F2C230'; c.fillRect(-13, 8, 28, 5);
    circ(c, 2, -22, 15); fs(c, '#FFD9B0', LINE);
    c.beginPath(); c.moveTo(-22, -30); c.lineTo(26, -30); c.lineTo(12, -36); c.lineTo(-2, -66); c.lineTo(-10, -36); c.closePath(); fs(c, '#5B3FA8', LINE);
    circ(c, 9, -20, 2.6); fs(c, LINE);
    c.strokeStyle = LINE; c.lineWidth = 2; c.beginPath(); c.arc(8, -15, 4, 0.2, 1.5); c.stroke();
    // つえ（ポーズで ふりあげる）
    c.save(); c.translate(24, 6); c.rotate(pose ? -0.7 : 0.15);
    c.strokeStyle = '#6D4C2F'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 40); c.lineTo(0, -34); c.stroke();
    circ(c, 0, -40, 8); fs(c, pose ? '#FFF27A' : '#7FE0FF', LINE, 2);
    c.restore();
  };

  /* ---------- じぶんで かいた キャラ（16×16 の マス絵） ---------- */
  var PAL = ['#222222', '#FFFFFF', '#D93025', '#F29E38', '#F2C230', '#3FA34D', '#1A66D9', '#7FD4F5', '#8E3BC4', '#F28BB2', '#8A5A33', '#FFD9B0', '#9AA7B5', '#5B6470', '#B6E08A'];
  var CH = '0123456789abcde';
  window.HBPal = PAL; window.HBPalCh = CH;
  window.HBPixDraw = function (c, cus, pose) {
    if (!cus) return; var px = cus.px[pose] || cus.px[0], i, ch, k;
    for (i = 0; i < 256; i++) {
      ch = px.charAt(i); if (ch === '.' || !ch) continue; k = CH.indexOf(ch); if (k < 0) continue;
      c.fillStyle = PAL[k]; c.fillRect(-40 + (i % 16) * 5, -40 + Math.floor(i / 16) * 5, 5.4, 5.4);
    }
  };

  /* ---------- けしき（がめんの うしろ）。cam＝みている ばしょの まんなか、ww＝せかいの はば ---------- */
  function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var BG = {
    sougen: { base: '#BFE6A8', boss: '#D9CDB4' },
    doukutsu: { base: '#4A4460', boss: '#5E3A46' },
    yozora: { base: '#16224F', boss: '#3A1F5C' },
    umi: { base: '#7CC8E8', boss: '#2F7FA8' },      // カードで つかえる
    kazan: { base: '#5A2A22', boss: '#7A1F12' }     // カードで つかえる
  };
  window.HBBack = function (c, bg, cam, ww) {
    var b = BG[bg]; if (!b) return;
    var W = R.W, H = R.H, left = cam - W / 2;          // がめんの 左はしの せかいの x
    c.fillStyle = b.base; c.fillRect(0, 0, W, H);
    var wide = ww > W, bossX = ww / 2 - 420;           // ボスの ま（ひろい せかいの 右はし）
    if (wide) { c.fillStyle = b.boss; c.fillRect(bossX - left, 0, W + 500, H); }
    var i0 = Math.floor((left + ww / 2) / 60) - 1, i, x, y, r;
    for (i = i0; i < i0 + 11; i++) {
      x = -ww / 2 + i * 60 + rnd(i) * 40 - left; y = 20 + rnd(i + 99) * (H - 40); r = rnd(i + 7);
      if (bg === 'sougen') {
        if (r < 0.45) { c.fillStyle = ['#FFFFFF', '#FFD54A', '#F28BB2'][i % 3 < 0 ? 0 : Math.abs(i) % 3]; circ(c, x, y, 3.5); c.fill(); c.fillStyle = '#F29E38'; circ(c, x, y, 1.4); c.fill(); }
        else if (r < 0.75) { c.fillStyle = '#8CCB78'; c.beginPath(); c.ellipse(x, y, 16, 9, 0, 0, Math.PI * 2); c.fill(); }
        else { c.fillStyle = '#A9A398'; c.beginPath(); c.ellipse(x, y, 9, 6, 0, 0, Math.PI * 2); c.fill(); }
      } else if (bg === 'doukutsu') {
        if (r < 0.6) { c.fillStyle = '#3A3550'; c.beginPath(); c.ellipse(x, y, 20, 12, 0, 0, Math.PI * 2); c.fill(); }
        else { c.fillStyle = '#7FE0FF'; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 5, y); c.lineTo(x, y + 9); c.lineTo(x - 5, y); c.closePath(); c.fill(); }
      } else if (bg === 'umi') {
        if (r < 0.55) { c.strokeStyle = '#FFFFFF'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9, Math.PI * 1.1, Math.PI * 1.9); c.arc(x + 18, y, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
        else if (r < 0.8) { c.fillStyle = '#FF8A65'; c.beginPath(); c.ellipse(x, y, 10, 6, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x - 17, y - 6); c.lineTo(x - 17, y + 6); c.closePath(); c.fill(); }
        else { c.fillStyle = '#F4E3B5'; circ(c, x, y, 4); c.fill(); }
      } else if (bg === 'kazan') {
        if (r < 0.5) { c.fillStyle = '#FF6A1A'; c.beginPath(); c.ellipse(x, y, 18, 7, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#FFC93A'; c.beginPath(); c.ellipse(x, y, 9, 3, 0, 0, Math.PI * 2); c.fill(); }
        else { c.fillStyle = '#3A1C17'; c.beginPath(); c.ellipse(x, y, 14, 9, 0, 0, Math.PI * 2); c.fill(); }
      } else {
        c.fillStyle = r < 0.3 ? '#FFE98A' : '#FFFFFF'; circ(c, x, y, 1 + r * 2); c.fill();
        c.fillStyle = '#FFFFFF'; circ(c, x + 30, (y * 1.7) % H, 1); c.fill();
      }
    }
    if (wide) {   // ボスの まの 入り口の はしら
      x = bossX - left;
      if (x > -30 && x < W + 30) {
        c.fillStyle = '#6F6A63'; c.fillRect(x - 9, 0, 18, 78); c.fillRect(x - 9, H - 78, 18, 78);
        c.fillStyle = '#F2C230'; c.fillRect(x - 13, 74, 26, 7); c.fillRect(x - 13, H - 81, 26, 7);
        c.fillStyle = '#C62828'; rr(c, x - 44, 6, 88, 24, 6); c.fill();
        c.fillStyle = '#fff'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ボスの ま', x, 19);
      }
    }
  };

  /* ---------- まほうの たま ---------- */
  window.HBShot = function (c, sh, x, y, n) {
    c.save(); c.translate(x, y); if (sh.vx < 0) c.scale(-1, 1);
    if (sh.type === 'koori') {
      c.beginPath(); c.moveTo(14, 0); c.lineTo(0, 8); c.lineTo(-12, 0); c.lineTo(0, -8); c.closePath(); fs(c, '#BFF0FF', '#2A7FB8', 2);
      c.fillStyle = '#fff'; c.fillRect(-2, -2, 5, 3);
    } else if (sh.type === 'kaminari') {
      c.beginPath(); c.moveTo(14, -2); c.lineTo(2, -8); c.lineTo(5, -1); c.lineTo(-13, -4); c.lineTo(-1, 6); c.lineTo(-4, 0); c.closePath(); fs(c, '#FFE84A', '#B7791F', 2);
    } else if (sh.type === 'kaze') {
      c.strokeStyle = '#3FBF9F'; c.lineWidth = 3; c.lineCap = 'round';
      for (var q = 0; q < 3; q++) { c.beginPath(); c.arc(-q * 7, 0, 6 + q * 2, -1.2 + n * 0.4, 2.2 + n * 0.4); c.stroke(); }
    } else if (sh.type === 'hoshi') {
      c.rotate(n * 0.3); c.beginPath();
      for (var p = 0; p < 10; p++) { var rr2 = p % 2 ? 5 : 12, aa = p * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); }
      c.closePath(); fs(c, '#FFE84A', '#C98A00', 2);
    } else {
      var f = n % 4 < 2 ? 1 : 0.8;
      c.beginPath(); c.moveTo(-22 * f, 0); c.quadraticCurveTo(-4, -12, 8, -8); c.quadraticCurveTo(15, 0, 8, 8); c.quadraticCurveTo(-4, 12, -22 * f, 0); fs(c, '#F2681E', '#8A2A0A', 2);
      circ(c, 5, 0, 4.5); fs(c, '#FFE27A');
    }
    c.restore();
  };

  /* ---------- きらめき（あたった・やっつけた・けん）。false を かえすと おわり ---------- */
  window.HBFx = function (c, f, x, y) {
    var n = f.n, i, a;
    if (f.type === 'hit') {
      if (n > 9) return false;
      c.strokeStyle = '#FFB300'; c.lineWidth = 3; c.lineCap = 'round';
      for (i = 0; i < 8; i++) { a = i * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * (6 + n * 2), y + Math.sin(a) * (6 + n * 2)); c.lineTo(x + Math.cos(a) * (12 + n * 3), y + Math.sin(a) * (12 + n * 3)); c.stroke(); }
      return true;
    }
    if (f.type === 'slash') {
      if (n > 6) return false;
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 7 - n; c.lineCap = 'round';
      c.beginPath(); if (f.left) c.arc(x + 14, y, 34, Math.PI * 0.7, Math.PI * 1.3); else c.arc(x - 14, y, 34, -Math.PI * 0.3, Math.PI * 0.3); c.stroke();
      c.strokeStyle = '#7FD4F5'; c.lineWidth = 2; c.stroke();
      return true;
    }
    if (f.type === 'down') {
      if (n > 45) return false;
      c.strokeStyle = 'rgba(255,213,74,' + Math.max(0, 1 - n / 30) + ')'; c.lineWidth = 5; circ(c, x, y, 10 + n * 3); c.stroke();
      c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeText('やっつけた！', x, y - 30 - n * 0.6);
      c.fillStyle = '#C62828'; c.fillText('やっつけた！', x, y - 30 - n * 0.6);
      return true;
    }
    return false;
  };
}());
