/* はるとんブロック 「きよすじょう」の 絵（こばん・おしろ・とのさま・あしがる・おみせ・くさむら・けしき・かざり）
 * すべて自作の図形。清須市・清洲城を イメージした オリジナルの 絵で、じつざいの 人物の にがおえでは ない。 (c) はるとん */
(function () {
  'use strict';
  var D = window.HBDrawers, R = HBRuntime, LINE = '#2B3140';
  function fs(c, fill, stroke, lw) { c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2.5; c.stroke(); } }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function roof(c, x, y, w, h, col) {   // そりの ある やね
    c.beginPath(); c.moveTo(x - w / 2 - 8, y + h); c.quadraticCurveTo(x - w / 4, y + h - 4, x - w / 2 + 10, y);
    c.lineTo(x + w / 2 - 10, y); c.quadraticCurveTo(x + w / 4, y + h - 4, x + w / 2 + 8, y + h); c.closePath(); fs(c, col || '#3E4A5C', LINE, 2);
  }

  /* ---------- キャラ ---------- */
  D.koban = function (c, pose) {   // こばん（コイン）。ポーズ2は すこし ななめで きらり
    var sx = pose ? 0.55 : 1;
    c.save(); c.scale(sx, 1);
    c.beginPath(); c.ellipse(0, 0, 17, 21, 0, 0, Math.PI * 2); fs(c, '#F2C230', '#8A5A00', 3);
    c.beginPath(); c.ellipse(0, 0, 12, 16, 0, 0, Math.PI * 2); c.strokeStyle = '#C98A00'; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = '#B7791F'; c.lineWidth = 1.5;
    for (var i = -10; i <= 10; i += 5) { c.beginPath(); c.moveTo(-8, i); c.lineTo(8, i); c.stroke(); }
    c.restore();
    if (pose) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(10, -18); c.lineTo(13, -12); c.lineTo(19, -10); c.lineTo(13, -8); c.lineTo(10, -2); c.lineTo(8, -8); c.lineTo(2, -10); c.lineTo(8, -12); c.closePath(); c.fill(); }
  };
  D.shiro = function (c) {   // おしろ（いしがき＋3かいの てんしゅ）
    c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-80, 78); c.lineTo(-66, 30); c.lineTo(66, 30); c.lineTo(80, 78); c.closePath(); fs(c, '#9C968C', LINE);
    c.strokeStyle = '#7A746B'; c.lineWidth = 1.5;
    for (var y = 40; y < 78; y += 12) { c.beginPath(); c.moveTo(-74 + (y - 30) * 0.2, y); c.lineTo(74 - (y - 30) * 0.2, y); c.stroke(); }
    rr(c, -52, 0, 104, 30, 2); fs(c, '#FAF7EE', LINE); roof(c, 0, -12, 124, 16);
    rr(c, -38, -34, 76, 24, 2); fs(c, '#FAF7EE', LINE); roof(c, 0, -46, 96, 14);
    rr(c, -24, -64, 48, 20, 2); fs(c, '#FAF7EE', LINE); roof(c, 0, -78, 66, 14);
    c.fillStyle = '#2B3140'; [-30, -10, 10, 30].forEach(function (x) { c.fillRect(x - 4, 8, 8, 10); });
    [-18, 0, 18].forEach(function (x) { c.fillRect(x - 3, -28, 6, 9); });
    c.fillStyle = '#F2C230'; c.beginPath(); c.moveTo(-36, -80); c.quadraticCurveTo(-30, -92, -24, -84); c.lineTo(-28, -78); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(36, -80); c.quadraticCurveTo(30, -92, 24, -84); c.lineTo(28, -78); c.closePath(); c.fill();
    rr(c, -12, 50, 24, 28, 3); fs(c, '#5B3A21', LINE, 2);
  };
  D.tono = function (c, pose) {   // とのさま（かぶとに はおり）
    c.lineJoin = 'round'; c.lineCap = 'round';
    var arm = pose ? -26 : -6;
    c.beginPath(); c.moveTo(-30, 50); c.lineTo(-24, 0); c.lineTo(24, 0); c.lineTo(30, 50); c.closePath(); fs(c, '#B71C1C', LINE);
    c.beginPath(); c.moveTo(-4, 0); c.lineTo(0, 50); c.lineTo(4, 0); c.closePath(); fs(c, '#F2C230');
    c.strokeStyle = LINE; c.lineWidth = 7; c.beginPath(); c.moveTo(22, 8); c.lineTo(38, arm); c.stroke();
    c.strokeStyle = '#E8C79C'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#F2C230'; c.beginPath(); c.moveTo(38, arm - 2); c.lineTo(52, arm - 14); c.lineTo(46, arm + 2); c.closePath(); c.fill();   // ぐんばい
    circ(c, 0, -18, 17); fs(c, '#FFD9B0', LINE);
    c.beginPath(); c.moveTo(-22, -24); c.quadraticCurveTo(0, -46, 22, -24); c.closePath(); fs(c, '#2B3140', LINE, 2);
    c.beginPath(); c.moveTo(-14, -36); c.lineTo(-24, -58); c.lineTo(-6, -40); c.moveTo(14, -36); c.lineTo(24, -58); c.lineTo(6, -40); c.strokeStyle = '#F2C230'; c.lineWidth = 4; c.stroke();
    circ(c, -6, -18, 2.4); fs(c, LINE); circ(c, 7, -18, 2.4); fs(c, LINE);
    c.strokeStyle = LINE; c.lineWidth = 2; c.beginPath(); c.moveTo(-5, -9); c.quadraticCurveTo(1, pose ? -4 : -7, 7, -9); c.stroke();
    c.beginPath(); c.moveTo(-10, -12); c.lineTo(-3, -11); c.moveTo(4, -11); c.lineTo(11, -12); c.stroke();
  };
  D.ashigaru = function (c, pose) {   // あしがる（じんがさ と やり。ポーズで あしが うごく）
    c.lineJoin = 'round'; c.lineCap = 'round';
    var s = pose ? 8 : -8;
    c.strokeStyle = LINE; c.lineWidth = 6; c.beginPath(); c.moveTo(-8, 24); c.lineTo(-10 + s, 50); c.moveTo(8, 24); c.lineTo(10 - s, 50); c.stroke();
    rr(c, -20, -6, 40, 34, 6); fs(c, '#4E6E8E', LINE);
    c.strokeStyle = '#8D6E63'; c.lineWidth = 3; c.beginPath(); c.moveTo(26, 46); c.lineTo(26, -54); c.stroke();
    c.fillStyle = '#CFD8DC'; c.beginPath(); c.moveTo(26, -68); c.lineTo(31, -54); c.lineTo(21, -54); c.closePath(); c.fill();
    circ(c, 0, -20, 14); fs(c, '#FFD9B0', LINE);
    c.beginPath(); c.moveTo(-26, -24); c.lineTo(0, -44); c.lineTo(26, -24); c.closePath(); fs(c, '#3E4A5C', LINE, 2);
    circ(c, 5, -18, 2.4); fs(c, LINE);
    c.strokeStyle = LINE; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -25); c.lineTo(9, -23); c.stroke();   // きびしい まゆ
  };
  D.yatai = function (c) {   // おみせ（やたい）
    c.lineJoin = 'round';
    rr(c, -52, 0, 104, 44, 4); fs(c, '#A1683A', LINE);
    c.fillStyle = '#8A5530'; c.fillRect(-52, 14, 104, 4);
    c.strokeStyle = '#6D4C41'; c.lineWidth = 5; c.beginPath(); c.moveTo(-46, 0); c.lineTo(-46, -40); c.moveTo(46, 0); c.lineTo(46, -40); c.stroke();
    c.beginPath(); c.moveTo(-60, -40); c.lineTo(60, -40); c.lineTo(52, -54); c.lineTo(-52, -54); c.closePath(); fs(c, '#C62828', LINE, 2);
    for (var i = -48; i < 52; i += 16) { c.fillStyle = '#fff'; c.fillRect(i, -54, 8, 14); }
    rr(c, -30, -34, 60, 22, 4); fs(c, '#FFF3D6', LINE, 2);
    c.fillStyle = '#C62828'; c.font = 'bold 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('おみせ', 0, -23);
    circ(c, -26, 30, 8); fs(c, '#F2C230', '#8A5A00', 2); circ(c, 26, 30, 8); fs(c, '#fff', LINE, 2);
  };
  D.kusa = function (c) {   // くさむら（かくれる ばしょ）
    c.lineJoin = 'round';
    [[-34, 10, 26], [0, 2, 32], [34, 10, 26]].forEach(function (b) { circ(c, b[0], b[1], b[2]); fs(c, '#3F9B4B', LINE, 2); });
    c.fillStyle = '#2E7D32'; c.fillRect(-56, 18, 112, 12);
    c.strokeStyle = '#7CCB72'; c.lineWidth = 2;
    [-40, -14, 12, 38].forEach(function (x) { c.beginPath(); c.moveTo(x, 6); c.lineTo(x + 4, -6); c.stroke(); });
  };

  /* ---------- かざり（みにつけた もの）と かくれている ときの すがた ---------- */
  function deco(c, s) {
    var k = R.KINDS[s.kind] || {}, f = s.size / 100, top = -(k.h || 80) / 2;
    c.save(); c.scale(f, f);
    if (s.dir < 0) c.scale(-1, 1);
    if (s.deco === 'kabuto') {
      c.beginPath(); c.moveTo(-24, top + 14); c.quadraticCurveTo(0, top - 14, 24, top + 14); c.closePath(); fs(c, '#2B3140', '#F2C230', 2);
      c.strokeStyle = '#F2C230'; c.lineWidth = 4; c.beginPath(); c.moveTo(-8, top + 2); c.lineTo(-20, top - 20); c.moveTo(8, top + 2); c.lineTo(20, top - 20); c.stroke();
    } else if (s.deco === 'hata') {
      var x = -(k.w || 70) / 2 + 4;
      c.strokeStyle = '#6D4C41'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 30); c.lineTo(x, top - 30); c.stroke();
      c.fillStyle = '#F2C230'; c.fillRect(x - 20, top - 28, 18, 44); c.strokeStyle = LINE; c.lineWidth = 1.5; c.strokeRect(x - 20, top - 28, 18, 44);
      c.fillStyle = '#C62828'; circ(c, x - 11, top - 12, 5); c.fill();
    }
    c.restore();
  }
  var draw0 = window.HBDraw;
  window.HBDraw = function (c, s) {
    if (s.hiding) { c.save(); c.globalAlpha *= 0.35; draw0(c, s); c.restore(); }
    else draw0(c, s);
    if (s.deco && !s.hiding) deco(c, s);
    if (s.hiding) {
      c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 4; c.strokeStyle = '#fff'; c.strokeText('かくれている…', 0, -60); c.fillStyle = '#2E7D32'; c.fillText('かくれている…', 0, -60);
    }
  };

  /* ---------- けしき ---------- */
  function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var back0 = window.HBBack;
  window.HBBack = function (c, bg, cam, ww) {
    if (bg !== 'kiyosu' && bg !== 'shironaka') return back0(c, bg, cam, ww);
    var W = R.W, H = R.H, left = cam - W / 2, i, x, y, r;
    if (bg === 'kiyosu') {   // きよすの まち：そら・とおくの やま・かわらやねの いえ・さくら
      c.fillStyle = '#CFEAF7'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#A9C7A0'; c.beginPath(); c.moveTo(0, 120);
      for (x = 0; x <= W; x += 40) c.lineTo(x, 110 + 14 * Math.sin((x + left * 0.3) / 70)); c.lineTo(W, 150); c.lineTo(0, 150); c.closePath(); c.fill();
      c.fillStyle = '#E9DFC6'; c.fillRect(0, 150, W, H - 150);
      var i0 = Math.floor((left + ww / 2) / 120) - 1;
      for (i = i0; i < i0 + 6; i++) {
        x = -ww / 2 + i * 120 + rnd(i) * 30 - left; r = rnd(i + 5);
        c.fillStyle = '#FAF7EE'; c.fillRect(x - 34, 112, 68, 40); c.strokeStyle = LINE; c.lineWidth = 1.5; c.strokeRect(x - 34, 112, 68, 40);
        c.fillStyle = '#5B3A21'; c.fillRect(x - 8, 128, 16, 24);
        c.fillStyle = '#3E4A5C'; c.beginPath(); c.moveTo(x - 44, 114); c.lineTo(x - 24, 92); c.lineTo(x + 24, 92); c.lineTo(x + 44, 114); c.closePath(); c.fill();
        if (r < 0.5) { y = 200 + rnd(i + 9) * 120; c.fillStyle = '#F8BBD0'; [[-10, 0], [8, -4], [0, -14], [14, 8], [-14, 10]].forEach(function (q) { circ(c, x + 50 + q[0], y + q[1], 9); c.fill(); }); c.fillStyle = '#8D6E63'; c.fillRect(x + 48, y + 8, 5, 22); }
      }
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, 230, W, 3);
    } else {   // おしろの なか：たたみ と ふすま
      c.fillStyle = '#F3E9C9'; c.fillRect(0, 0, W, 150);
      var j0 = Math.floor((left + ww / 2) / 80) - 1;
      for (i = j0; i < j0 + 8; i++) {
        x = -ww / 2 + i * 80 - left;
        c.fillStyle = i % 2 ? '#E8D7A6' : '#EFE2BB'; c.fillRect(x, 20, 78, 120);
        c.strokeStyle = '#8D6E63'; c.lineWidth = 2; c.strokeRect(x, 20, 78, 120);
        c.fillStyle = '#C9A227'; circ(c, x + 66, 80, 3); c.fill();
      }
      c.fillStyle = '#C8C27A'; c.fillRect(0, 150, W, H - 150);
      for (i = j0; i < j0 + 8; i++) { x = -ww / 2 + i * 80 - left; c.strokeStyle = '#7C7A3E'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 150); c.lineTo(x, H); c.moveTo(x, 255); c.lineTo(x + 80, 255); c.stroke(); }
    }
  };

  /* ---------- コインを とった ときの きらめき ---------- */
  var fx0 = window.HBFx;
  window.HBFx = function (c, f, x, y) {
    if (f.type !== 'coin') return fx0(c, f, x, y);
    if (f.n > 24) return false;
    c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 4; c.strokeStyle = '#fff'; c.strokeText('＋コイン', x, y - 30 - f.n); c.fillStyle = '#B7791F'; c.fillText('＋コイン', x, y - 30 - f.n);
    return true;
  };
}());
