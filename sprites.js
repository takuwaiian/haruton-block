/* はるとんブロック キャラの絵（すべて自作の図形。外部の画像は使っていない） (c) はるとん */
(function () {
  'use strict';
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function fs(c, fill, stroke, lw) { c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2.5; c.stroke(); } }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
  var D = {
    yuusha: function (c, pose) {
      c.lineCap = 'round'; c.lineJoin = 'round';
      // マント（うしろ＝むきの めじるし）
      c.beginPath(); c.moveTo(-12, -8); c.lineTo(-34, 30); c.lineTo(-6, 26); c.closePath(); fs(c, '#C62828', '#2B3140');
      // あし
      var lx = pose ? -8 : -16, rx = pose ? 0 : 6;
      rr(c, lx, 24, 11, 22, 3); fs(c, '#6D4C2F', '#2B3140');
      rr(c, rx, 24, 11, 22, 3); fs(c, '#6D4C2F', '#2B3140');
      // からだ
      rr(c, -16, -8, 32, 34, 7); fs(c, '#2F6FCF', '#2B3140');
      c.fillStyle = '#F2C230'; c.fillRect(-15, 12, 30, 5);
      // けん（ポーズで ふりあげる）
      c.save(); c.translate(-14, 4); c.rotate(pose ? 0.5 : -0.5);
      rr(c, -3, -44, 6, 36, 2); fs(c, '#DDE3EA', '#2B3140', 2);
      rr(c, -9, -10, 18, 5, 2); fs(c, '#F2C230', '#2B3140', 2);
      rr(c, -2.5, -5, 5, 10, 2); fs(c, '#6D4C2F', '#2B3140', 2);
      c.restore();
      // あたま
      circ(c, 2, -26, 17); fs(c, '#FFD9B0', '#2B3140');
      c.beginPath(); c.arc(2, -27, 18, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); fs(c, '#9AA7B5', '#2B3140');
      c.beginPath(); c.moveTo(2, -45); c.lineTo(-6, -56); c.lineTo(10, -52); c.closePath(); fs(c, '#F2C230', '#2B3140', 2);
      circ(c, 10, -22, 2.8); fs(c, '#2B3140');
      c.strokeStyle = '#2B3140'; c.lineWidth = 2.2; c.beginPath(); c.arc(9, -16, 5, 0.2, 1.4); c.stroke();
      // たて（まえ）
      c.beginPath(); c.moveTo(12, -4); c.lineTo(36, -4); c.lineTo(36, 12); c.quadraticCurveTo(34, 26, 24, 30); c.quadraticCurveTo(14, 26, 12, 12); c.closePath();
      fs(c, '#3FA34D', '#2B3140');
      c.strokeStyle = '#F2C230'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(24, 1); c.lineTo(24, 24); c.moveTo(16, 9); c.lineTo(32, 9); c.stroke();
    },
    dragon: function (c, pose) {
      c.lineCap = 'round'; c.lineJoin = 'round';
      // しっぽ
      c.beginPath(); c.moveTo(-22, 14); c.quadraticCurveTo(-52, 30, -58, 4); c.lineTo(-48, 10); c.quadraticCurveTo(-40, 14, -26, -2); c.closePath(); fs(c, '#C8402C', '#4A1810');
      c.beginPath(); c.moveTo(-58, 4); c.lineTo(-66, -8); c.lineTo(-50, -4); c.closePath(); fs(c, '#F2C230', '#4A1810', 2);
      // つばさ（ポーズで はばたく）
      c.beginPath();
      if (pose) { c.moveTo(-10, -6); c.lineTo(-44, 20); c.lineTo(-30, 18); c.lineTo(-24, 30); c.lineTo(-14, 16); c.lineTo(-4, 24); c.lineTo(6, -2); }
      else { c.moveTo(-10, -6); c.lineTo(-36, -44); c.lineTo(-22, -34); c.lineTo(-12, -46); c.lineTo(-4, -32); c.lineTo(8, -42); c.lineTo(6, -6); }
      c.closePath(); fs(c, '#F29E38', '#4A1810');
      // あし
      rr(c, -16, 20, 11, 16, 4); fs(c, '#A93323', '#4A1810'); rr(c, 4, 20, 11, 16, 4); fs(c, '#A93323', '#4A1810');
      // からだ・おなか
      c.beginPath(); c.ellipse(-2, 6, 27, 21, 0, 0, Math.PI * 2); fs(c, '#D6452B', '#4A1810');
      c.beginPath(); c.ellipse(4, 12, 15, 12, 0, 0, Math.PI * 2); fs(c, '#FFE2A8');
      // くび・あたま
      c.beginPath(); c.moveTo(12, -8); c.lineTo(22, -24); c.lineTo(38, -12); c.lineTo(24, 4); c.closePath(); fs(c, '#D6452B', '#4A1810');
      c.beginPath(); c.moveTo(22, -40); c.lineTo(20, -54); c.lineTo(30, -42); c.closePath(); fs(c, '#FFF3D6', '#4A1810', 2);
      c.beginPath(); c.moveTo(34, -40); c.lineTo(38, -54); c.lineTo(42, -38); c.closePath(); fs(c, '#FFF3D6', '#4A1810', 2);
      circ(c, 30, -26, 16); fs(c, '#D6452B', '#4A1810');
      rr(c, 36, -26, 24, 16, 7); fs(c, '#D6452B', '#4A1810');
      circ(c, 34, -30, 5); fs(c, '#fff', '#4A1810', 2); circ(c, 36, -30, 2.4); fs(c, '#2B3140');
      circ(c, 55, -21, 1.6); fs(c, '#4A1810');
      c.strokeStyle = '#4A1810'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(42, -13); c.lineTo(56, -13); c.stroke();
    },
    honoo: function (c, pose, col, inner) {
      c.lineJoin = 'round';
      c.beginPath(); c.moveTo(0, -32); c.bezierCurveTo(4, -14, 24, -8, 22, 12); c.bezierCurveTo(21, 26, 10, 32, 0, 32);
      c.bezierCurveTo(-10, 32, -21, 26, -22, 12); c.bezierCurveTo(-23, 0, -12, -4, -11, -16); c.bezierCurveTo(-5, -12, -3, -22, 0, -32); c.closePath();
      fs(c, col || '#F4511E', col ? '#3A1466' : '#7A1E00');
      c.beginPath(); c.moveTo(1, -6); c.bezierCurveTo(4, 4, 12, 8, 11, 17); c.bezierCurveTo(10, 25, 5, 28, 0, 28);
      c.bezierCurveTo(-6, 28, -11, 24, -11, 17); c.bezierCurveTo(-11, 9, -3, 6, 1, -6); c.closePath(); fs(c, inner || '#FFD43B');
    },
    murahonoo: function (c, pose) { D.honoo(c, pose, '#8E3BC4', '#E7C6FF'); },
    takara: function (c, pose) {
      c.lineJoin = 'round';
      if (pose) {
        c.beginPath(); c.moveTo(-30, -6); c.lineTo(-34, -30); c.lineTo(34, -30); c.lineTo(30, -6); c.closePath(); fs(c, '#8A5A2B', '#3A2410');
        c.beginPath(); c.ellipse(0, -6, 26, 9, 0, 0, Math.PI * 2); fs(c, '#FFD43B', '#7A5A00', 2);
        circ(c, -10, -12, 5); fs(c, '#FFE98A', '#7A5A00', 1.5); circ(c, 8, -13, 6); fs(c, '#FFE98A', '#7A5A00', 1.5);
      } else {
        c.beginPath(); c.moveTo(-34, -4); c.quadraticCurveTo(-34, -28, 0, -28); c.quadraticCurveTo(34, -28, 34, -4); c.closePath(); fs(c, '#A9713A', '#3A2410');
      }
      rr(c, -34, -6, 68, 32, 4); fs(c, '#A9713A', '#3A2410');
      c.fillStyle = '#F2C230'; c.fillRect(-33, -6, 66, 5); c.strokeStyle = '#3A2410'; c.lineWidth = 2; c.strokeRect(-33, -6, 66, 5);
      rr(c, -6, -4, 12, 14, 3); fs(c, '#F2C230', '#3A2410', 2); circ(c, 0, 3, 2.2); fs(c, '#3A2410');
    },
    robo: function (c, pose) {
      c.lineCap = 'round'; c.lineJoin = 'round';
      // あし（ポーズで ひらく／とじる）
      var lx = pose ? -9 : -19, rx = pose ? -1 : 9;
      rr(c, lx, 26, 10, 20, 3); fs(c, '#5B6577', '#2B3140');
      rr(c, rx, 26, 10, 20, 3); fs(c, '#5B6577', '#2B3140');
      // うで
      c.strokeStyle = '#2B3140'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(-20, 6); c.lineTo(-34, pose ? -8 : 18); c.moveTo(20, 6); c.lineTo(34, pose ? 18 : -8); c.stroke();
      // せなかの はこ（むきが わかる めじるし）
      rr(c, -29, 2, 10, 18, 3); fs(c, '#8E3BC4', '#2B3140');
      // からだ
      rr(c, -20, -4, 40, 32, 7); fs(c, '#F2B33D', '#2B3140');
      circ(c, 4, 12, 6); fs(c, '#fff', '#2B3140', 2);
      // アンテナ
      c.strokeStyle = '#2B3140'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -38); c.lineTo(0, -45); c.stroke();
      circ(c, 0, -46, 4.5); fs(c, '#D93025', '#2B3140', 2);
      // あたま
      rr(c, -26, -38, 52, 34, 9); fs(c, '#4FA3E0', '#2B3140');
      circ(c, -8, -22, 6); fs(c, '#fff', '#2B3140', 2); circ(c, 13, -22, 6); fs(c, '#fff', '#2B3140', 2);
      circ(c, -6, -22, 2.6); fs(c, '#2B3140'); circ(c, 15, -22, 2.6); fs(c, '#2B3140');
      c.strokeStyle = '#2B3140'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -11); c.lineTo(14, -11); c.stroke();
    },
    ringo: function (c, pose, col) {
      circ(c, 0, 5, 25); fs(c, col || '#D93025', '#5A120C');
      c.strokeStyle = '#5A3A1A'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -18); c.lineTo(3, -28); c.stroke();
      c.beginPath(); c.ellipse(13, -24, 10, 5, -0.5, 0, Math.PI * 2); fs(c, '#1E8E3E', '#0F4A20', 2);
      c.beginPath(); c.ellipse(-10, -4, 5, 8, 0.5, 0, Math.PI * 2); fs(c, 'rgba(255,255,255,.55)');
    },
    dokuringo: function (c, pose) { D.ringo(c, pose, '#8E3BC4'); },
    kago: function (c) {
      c.beginPath(); c.moveTo(-52, -18); c.lineTo(52, -18); c.lineTo(38, 26); c.lineTo(-38, 26); c.closePath(); fs(c, '#C98B4A', '#5A3A1A');
      c.strokeStyle = '#5A3A1A'; c.lineWidth = 2;
      for (var i = -30; i <= 30; i += 15) { c.beginPath(); c.moveTo(i * 1.3, -18); c.lineTo(i, 26); c.stroke(); }
      c.beginPath(); c.moveTo(-47, -3); c.lineTo(47, -3); c.moveTo(-42, 12); c.lineTo(42, 12); c.stroke();
      rr(c, -55, -27, 110, 11, 5); fs(c, '#E0A866', '#5A3A1A');
    },
    hoshi: function (c, pose) {
      c.save(); if (pose) c.rotate(0.35);
      c.beginPath();
      for (var i = 0; i < 10; i++) { var r = i % 2 ? 13 : 29, a = -Math.PI / 2 + i * Math.PI / 5; c[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); }
      c.closePath(); c.lineJoin = 'round'; fs(c, pose ? '#FFE27A' : '#F5C400', '#7A5A00');
      c.restore();
    },
    ball: function (c) {
      circ(c, 0, 0, 24); fs(c, '#fff', '#2B3140');
      c.save(); circ(c, 0, 0, 23); c.clip(); c.fillStyle = '#1A66D9'; c.fillRect(-25, -8, 50, 16); c.restore();
      circ(c, 0, 0, 24); c.strokeStyle = '#2B3140'; c.lineWidth = 2.5; c.stroke();
    },
    obake: function (c, pose) {
      c.beginPath(); c.moveTo(-32, 38); c.lineTo(-32, -8); c.arc(0, -8, 32, Math.PI, 0); c.lineTo(32, 38);
      c.lineTo(21, 28); c.lineTo(11, 38); c.lineTo(0, 28); c.lineTo(-11, 38); c.lineTo(-21, 28); c.closePath();
      c.lineJoin = 'round'; fs(c, '#F4F6FB', '#55607A');
      if (pose) { c.strokeStyle = '#2B3140'; c.lineWidth = 3; c.beginPath(); c.moveTo(-14, -8); c.lineTo(-4, -8); c.moveTo(8, -8); c.lineTo(18, -8); c.stroke(); }
      else { circ(c, -9, -8, 5); fs(c, '#2B3140'); circ(c, 13, -8, 5); fs(c, '#2B3140'); }
      c.beginPath(); c.ellipse(3, 8, 6, pose ? 3 : 8, 0, 0, Math.PI * 2); fs(c, '#D93025');
    }
  };
  // c: 2D コンテキスト。中心を (0,0) にして呼ぶ
  window.HBDrawers = D; window.HBCustoms = {};
  window.HBDraw = function (c, s) {
    var k = HBRuntime.KINDS[s.kind] || {}, f = s.size / 100, left = s.dir < 0;
    c.save(); c.scale(f, f);
    // ひだり むき（-90）は かがみうつし。ぐるっと まわる ときも 上下は さかさに しない
    if (left && (s.rot === 'lr' || s.dir === -90)) c.scale(-1, 1);
    else if (s.rot !== 'lr' && s.dir !== 90 && s.dir !== -90) c.rotate((s.dir - 90) * Math.PI / 180);
    if (k.filter) c.filter = k.filter;
    if (k.custom && window.HBPixDraw) HBPixDraw(c, HBCustoms[s.kind], s.pose || 0);
    else (D[k.base || s.kind] || D.yuusha)(c, s.pose || 0);
    c.restore();
  };
}());
