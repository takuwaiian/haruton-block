/* はるとんブロック 3Dの もけい（three.js の かたちを くみあわせた 自作の もけい） (c) はるとん
 * どの もけいも：あしもとが y=0、しょうめんが +Z、たかさは キャラの しゅるいの h くらい。
 * make(T) → { g: グループ, anim: function (t, pose) } */
(function () {
  'use strict';
  var M = {};
  window.HBModels = M;
  var cache = {};
  function mat(T, color, o) {
    var k = color + JSON.stringify(o || {});
    if (!cache[k]) {
      var op = Object.assign({ color: color, roughness: 0.6, metalness: 0 }, o || {});
      if (op.metalness > 0.25) { op.metalness = 0.25; op.roughness = Math.min(op.roughness, 0.35); if (!op.emissive) { op.emissive = color; op.emissiveIntensity = 0.18; } }   // うつりこむ けしきが ないので きんぞくは あかるめに
      cache[k] = new T.MeshStandardMaterial(op);
    }
    return cache[k];
  }
  function mesh(T, geo, m, x, y, z) { var o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; return o; }
  function eye(T, g, x, y, z, r) {
    g.add(mesh(T, new T.SphereGeometry(r, 12, 10), mat(T, '#FFFFFF', { roughness: 0.3 }), x, y, z));
    g.add(mesh(T, new T.SphereGeometry(r * 0.55, 10, 8), mat(T, '#1B1F2A', { roughness: 0.2 }), x, y, z + r * 0.6));
  }

  /* ---------- ゆうしゃ ---------- */
  M.yuusha = function (T) {
    var g = new T.Group(), skin = mat(T, '#FFD9B0'), blue = mat(T, '#2F6FCF'), steel = mat(T, '#C9D2DC', { metalness: 0.7, roughness: 0.3 }),
      gold = mat(T, '#F2C230', { metalness: 0.6, roughness: 0.35 }), brown = mat(T, '#6D4C2F'), red = mat(T, '#C62828', { side: T.DoubleSide });
    var legL = new T.Group(), legR = new T.Group();
    [legL, legR].forEach(function (L, i) {
      L.position.set(i ? 8 : -8, 30, 0);
      L.add(mesh(T, new T.CapsuleGeometry(6, 18, 4, 10), blue, 0, -12, 0));
      L.add(mesh(T, new T.BoxGeometry(13, 8, 18), brown, 0, -26, 3));
      g.add(L);
    });
    g.add(mesh(T, new T.CapsuleGeometry(17, 18, 6, 14), blue, 0, 48, 0));
    var belt = mesh(T, new T.TorusGeometry(16, 3, 8, 20), brown, 0, 38, 0); belt.rotation.x = Math.PI / 2; g.add(belt);
    var cape = mesh(T, new T.PlaneGeometry(36, 46), red, 0, 46, -16); cape.rotation.x = 0.18; g.add(cape);
    g.add(mesh(T, new T.SphereGeometry(15, 20, 16), skin, 0, 80, 1));
    var helm = mesh(T, new T.SphereGeometry(16.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), steel, 0, 82, 0); g.add(helm);
    g.add(mesh(T, new T.ConeGeometry(3, 12, 8), gold, 0, 102, 0));
    eye(T, g, -5.5, 80, 13, 3.2); eye(T, g, 5.5, 80, 13, 3.2);
    var armR = new T.Group(); armR.position.set(20, 58, 0); g.add(armR);
    armR.add(mesh(T, new T.CapsuleGeometry(5, 16, 4, 8), blue, 0, -10, 0));
    var sword = new T.Group(); sword.position.set(0, -20, 6); armR.add(sword);
    sword.add(mesh(T, new T.BoxGeometry(4, 44, 2), steel, 0, 26, 0));
    sword.add(mesh(T, new T.BoxGeometry(16, 3, 5), gold, 0, 4, 0));
    sword.add(mesh(T, new T.CylinderGeometry(2, 2, 10, 8), brown, 0, -2, 0));
    sword.rotation.x = 0.5;
    var armL = new T.Group(); armL.position.set(-20, 58, 0); g.add(armL);
    armL.add(mesh(T, new T.CapsuleGeometry(5, 16, 4, 8), blue, 0, -10, 0));
    var sh = mesh(T, new T.CylinderGeometry(13, 13, 3, 20), mat(T, '#3FA34D'), -4, -12, 6); sh.rotation.z = Math.PI / 2; sh.rotation.y = Math.PI / 2.4; armL.add(sh);
    var cross = mesh(T, new T.BoxGeometry(2, 14, 4), gold, -2, -12, 8); armL.add(cross);
    return { g: g, anim: function (t, pose, moving) {
      var sw = moving ? Math.sin(t * 12) * 0.6 : 0;
      legL.rotation.x = sw; legR.rotation.x = -sw; armL.rotation.x = -sw * 0.6;
      armR.rotation.x = pose ? -1.4 : sw * 0.6;   // ポーズ2：けんを ふりあげる
    } };
  };

  /* ---------- スライム ---------- */
  M.slime = function (T) {
    var g = new T.Group(), pts = [];
    for (var i = 0; i <= 16; i++) { var a = i / 16; pts.push(new T.Vector2(Math.sin(a * Math.PI * 0.5 + 0.05) * 34 * (1 - a * a * 0.55) + 0.01, a * 52)); }
    pts.push(new T.Vector2(0.01, 58));
    var body = mesh(T, new T.LatheGeometry(pts, 28), mat(T, '#3D8BFF', { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92 }));
    g.add(body);
    var hl = mesh(T, new T.SphereGeometry(7, 12, 10), mat(T, '#FFFFFF', { transparent: true, opacity: 0.7 }), -12, 40, 16); hl.scale.set(1, 0.6, 0.4); g.add(hl);
    eye(T, g, -9, 26, 26, 5.5); eye(T, g, 9, 26, 26, 5.5);
    var mouth = mesh(T, new T.TorusGeometry(6, 1.6, 6, 14, Math.PI), mat(T, '#7A1020'), 0, 15, 29); mouth.rotation.z = Math.PI; g.add(mouth);
    return { g: g, anim: function (t, pose) {
      var sq = 1 + Math.sin(t * 5) * 0.06 + (pose ? -0.12 : 0);
      body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    } };
  };

  /* ---------- ドラゴン ---------- */
  M.dragon = function (T) {
    var g = new T.Group(), green = mat(T, '#3FA34D', { roughness: 0.45 }), belly = mat(T, '#F2C230'), horn = mat(T, '#F4EBD0'),
      wingM = mat(T, '#2E7D3A', { side: T.DoubleSide }), red = mat(T, '#C8402C');
    var body = mesh(T, new T.SphereGeometry(30, 22, 16), green, 0, 40, 0); body.scale.set(1, 0.85, 1.25); g.add(body);
    var bel = mesh(T, new T.SphereGeometry(22, 18, 14), belly, 0, 36, 16); bel.scale.set(1, 1, 0.6); g.add(bel);
    [[-16, 12], [16, 12], [-16, -16], [16, -16]].forEach(function (p) {
      g.add(mesh(T, new T.CapsuleGeometry(7, 14, 4, 8), green, p[0], 16, p[1]));
      g.add(mesh(T, new T.SphereGeometry(8, 10, 8), green, p[0], 4, p[1] + 3));
    });
    var neck = mesh(T, new T.CylinderGeometry(10, 15, 32, 14), green, 0, 66, 22); neck.rotation.x = 0.5; g.add(neck);
    var head = new T.Group(); head.position.set(0, 86, 34); g.add(head);
    head.add(mesh(T, new T.SphereGeometry(17, 18, 14), green));
    var snout = mesh(T, new T.BoxGeometry(22, 14, 22), green, 0, -4, 16); head.add(snout);
    head.add(mesh(T, new T.SphereGeometry(2.5, 8, 6), mat(T, '#1B1F2A'), -6, -2, 27));
    head.add(mesh(T, new T.SphereGeometry(2.5, 8, 6), mat(T, '#1B1F2A'), 6, -2, 27));
    eye(T, head, -8, 6, 12, 4.5); eye(T, head, 8, 6, 12, 4.5);
    [-1, 1].forEach(function (s) { var h = mesh(T, new T.ConeGeometry(3.5, 16, 8), horn, s * 9, 18, -4); h.rotation.z = -s * 0.35; h.rotation.x = -0.4; head.add(h); });
    var wings = [];
    [-1, 1].forEach(function (s) {
      var shp = new T.Shape(); shp.moveTo(0, 0); shp.lineTo(56, 22); shp.lineTo(48, -6); shp.lineTo(36, 4); shp.lineTo(26, -10); shp.lineTo(14, 0); shp.lineTo(0, -6);
      var w = new T.Group(); w.position.set(s * 18, 58, -6); g.add(w);
      var wm = mesh(T, new T.ShapeGeometry(shp), wingM); wm.scale.x = s; w.add(wm); wm.rotation.x = -0.25;
      wings.push([w, s]);
    });
    var tail = mesh(T, new T.ConeGeometry(11, 54, 12), green, 0, 30, -48); tail.rotation.x = -1.25; g.add(tail);
    var tip = mesh(T, new T.ConeGeometry(7, 12, 4), red, 0, 24, -76); tip.rotation.x = -1.6; g.add(tip);
    for (var i = 0; i < 4; i++) { var sp = mesh(T, new T.ConeGeometry(4, 10, 6), red, 0, 66 - i * 4, -6 - i * 12); g.add(sp); }
    return { g: g, anim: function (t, pose) {
      var f = Math.sin(t * (pose ? 10 : 4)) * (pose ? 0.6 : 0.25);
      wings.forEach(function (w) { w[0].rotation.y = -w[1] * (0.3 + f); w[0].rotation.z = w[1] * 0.15; });
      head.rotation.x = pose ? -0.25 : Math.sin(t * 2) * 0.05;
      body.position.y = 40 + Math.sin(t * 2) * 1.5;
    } };
  };

  /* ---------- いわの おう（ゴーレム） ---------- */
  M.golem = function (T) {
    var g = new T.Group(), rock = mat(T, '#8F8A82', { roughness: 0.95, flatShading: true }), dark = mat(T, '#6F6A63', { roughness: 0.95, flatShading: true }),
      glow = mat(T, '#FF5A3C', { emissive: '#FF3A10', emissiveIntensity: 1.2 }), crown = mat(T, '#F2C230', { metalness: 0.7, roughness: 0.3 });
    g.add(mesh(T, new T.DodecahedronGeometry(20, 0), dark, -18, 18, 0));
    g.add(mesh(T, new T.DodecahedronGeometry(20, 0), dark, 18, 18, 0));
    var torso = mesh(T, new T.DodecahedronGeometry(38, 1), rock, 0, 62, 0); torso.scale.set(1.15, 0.95, 0.85); g.add(torso);
    g.add(mesh(T, new T.SphereGeometry(8, 12, 10), mat(T, '#7FE0FF', { emissive: '#3FC0FF', emissiveIntensity: 0.8 }), 10, 64, 30));
    var arms = [];
    [-1, 1].forEach(function (s) {
      var a = new T.Group(); a.position.set(s * 46, 80, 0); g.add(a);
      a.add(mesh(T, new T.DodecahedronGeometry(14, 0), dark, 0, 0, 0));
      a.add(mesh(T, new T.DodecahedronGeometry(16, 0), rock, 0, -26, 4));
      a.add(mesh(T, new T.DodecahedronGeometry(15, 0), dark, 0, -50, 8));
      arms.push([a, s]);
    });
    var head = mesh(T, new T.DodecahedronGeometry(20, 0), rock, 0, 104, 0); g.add(head);
    g.add(mesh(T, new T.BoxGeometry(8, 4, 3), glow, -8, 106, 18)); g.add(mesh(T, new T.BoxGeometry(8, 4, 3), glow, 8, 106, 18));
    var cr = mesh(T, new T.CylinderGeometry(14, 16, 10, 6, 1, true), crown, 0, 124, 0); g.add(cr);
    return { g: g, anim: function (t, pose) {
      arms.forEach(function (a) { a[0].rotation.x = pose ? -1.3 : Math.sin(t * 2 + a[1]) * 0.15; });
    } };
  };

  /* ---------- おばけ ---------- */
  M.obake = function (T) {
    var g = new T.Group(), body = new T.Group(); g.add(body);
    var wm = mat(T, '#F4F6FF', { transparent: true, opacity: 0.88, roughness: 0.3 });
    body.add(mesh(T, new T.SphereGeometry(30, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2), wm, 0, 50, 0));
    var skirt = mesh(T, new T.CylinderGeometry(30, 36, 34, 22, 1, true), wm, 0, 33, 0); body.add(skirt);
    for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2, c = mesh(T, new T.ConeGeometry(8, 14, 8), wm, Math.sin(a) * 32, 10, Math.cos(a) * 32); c.rotation.x = Math.PI; body.add(c); }
    body.add(mesh(T, new T.SphereGeometry(5, 10, 8), mat(T, '#1B1F2A'), -11, 56, 26));
    body.add(mesh(T, new T.SphereGeometry(5, 10, 8), mat(T, '#1B1F2A'), 11, 56, 26));
    body.add(mesh(T, new T.SphereGeometry(5, 10, 8), mat(T, '#C62828'), 0, 44, 28));
    return { g: g, anim: function (t, pose) { body.position.y = 14 + Math.sin(t * 3) * 6; body.rotation.z = pose ? 0.15 : Math.sin(t * 2) * 0.06; } };
  };

  /* ---------- まほうつかい ---------- */
  M.mahou = function (T) {
    var g = new T.Group(), robe = mat(T, '#5B3FA8'), skin = mat(T, '#FFD9B0'), gold = mat(T, '#F2C230', { metalness: 0.6, roughness: 0.35 });
    g.add(mesh(T, new T.ConeGeometry(28, 64, 20), robe, 0, 32, 0));
    var obi = mesh(T, new T.TorusGeometry(15, 2.5, 8, 20), gold, 0, 46, 0); obi.rotation.x = Math.PI / 2; g.add(obi);
    g.add(mesh(T, new T.SphereGeometry(14, 18, 14), skin, 0, 72, 0));
    g.add(mesh(T, new T.SphereGeometry(13, 14, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(T, '#E8E8E8'), 0, 68, 3));   // ひげ
    eye(T, g, -5, 75, 11, 2.8); eye(T, g, 5, 75, 11, 2.8);
    g.add(mesh(T, new T.CylinderGeometry(26, 26, 3, 24), robe, 0, 84, 0));
    var hat = mesh(T, new T.ConeGeometry(16, 40, 18), robe, 0, 104, -2); hat.rotation.x = -0.15; g.add(hat);
    var staff = new T.Group(); staff.position.set(24, 0, 8); g.add(staff);
    staff.add(mesh(T, new T.CylinderGeometry(2.2, 2.2, 90, 8), mat(T, '#6D4C2F'), 0, 45, 0));
    var orb = mesh(T, new T.SphereGeometry(7, 14, 12), mat(T, '#7FE0FF', { emissive: '#3FA0FF', emissiveIntensity: 1 }), 0, 94, 0); staff.add(orb);
    return { g: g, anim: function (t, pose) { orb.material.emissiveIntensity = pose ? 2.2 : 0.8 + Math.sin(t * 4) * 0.3; staff.rotation.z = pose ? -0.3 : 0; } };
  };

  /* ---------- たからばこ ---------- */
  M.takara = function (T) {
    var g = new T.Group(), wood = mat(T, '#8A4B22'), gold = mat(T, '#F2C230', { metalness: 0.7, roughness: 0.3 });
    g.add(mesh(T, new T.BoxGeometry(64, 30, 40), wood, 0, 15, 0));
    var lid = new T.Group(); lid.position.set(0, 30, -20); g.add(lid);
    var top = mesh(T, new T.CylinderGeometry(20, 20, 64, 16, 1, false, 0, Math.PI), wood, 0, 0, 20); top.rotation.z = Math.PI / 2; top.rotation.y = Math.PI / 2; lid.add(top);
    [-24, 24].forEach(function (x) { g.add(mesh(T, new T.BoxGeometry(5, 31, 41), gold, x, 15, 0)); });
    g.add(mesh(T, new T.BoxGeometry(10, 10, 3), gold, 0, 26, 21));
    var shine = mesh(T, new T.SphereGeometry(10, 12, 10), mat(T, '#FFE27A', { emissive: '#FFC93A', emissiveIntensity: 1.2 }), 0, 30, 0); g.add(shine);
    return { g: g, anim: function (t, pose) { lid.rotation.x = pose ? -1.1 : 0; shine.visible = !!pose; } };
  };

  /* ---------- コイン ---------- */
  M.koban = function (T) {
    var g = new T.Group(), gold = mat(T, '#F2C230', { metalness: 0.85, roughness: 0.25, emissive: '#5A3A00', emissiveIntensity: 0.3 });
    var c = new T.Group(); c.position.y = 24; g.add(c);
    var disk = mesh(T, new T.CylinderGeometry(17, 17, 4, 28), gold); disk.rotation.x = Math.PI / 2; c.add(disk);
    var star = mesh(T, new T.TorusGeometry(11, 1.4, 6, 24), mat(T, '#C98A00', { metalness: 0.8, roughness: 0.3 }), 0, 0, 2.2); c.add(star);
    return { g: g, anim: function (t) { c.rotation.y = t * 3; c.position.y = 24 + Math.sin(t * 3) * 3; } };
  };

  /* ---------- どうぐや（おみせ） ---------- */
  M.yatai = function (T) {
    var g = new T.Group(), wood = mat(T, '#A1683A'), dark = mat(T, '#6D4C41');
    g.add(mesh(T, new T.BoxGeometry(110, 44, 46), wood, 0, 22, 0));
    g.add(mesh(T, new T.BoxGeometry(116, 5, 52), dark, 0, 46, 0));
    [[-50, -20], [50, -20], [-50, 20], [50, 20]].forEach(function (p) { g.add(mesh(T, new T.CylinderGeometry(3, 3, 64, 8), dark, p[0], 78, p[1])); });
    for (var i = 0; i < 8; i++) {
      var st = mesh(T, new T.BoxGeometry(15, 4, 62), mat(T, i % 2 ? '#FFFFFF' : '#C62828'), -52.5 + i * 15, 114, 4); st.rotation.x = -0.25; g.add(st);
    }
    var cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; var c = cv.getContext('2d');
    c.fillStyle = '#FFF3D6'; c.fillRect(0, 0, 256, 64); c.strokeStyle = '#6D4C41'; c.lineWidth = 8; c.strokeRect(4, 4, 248, 56);
    c.fillStyle = '#C62828'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('どうぐや', 128, 34);
    var tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    g.add(mesh(T, new T.PlaneGeometry(60, 15), new T.MeshStandardMaterial({ map: tex }), 0, 98, 21));
    [['#E53935', -30], ['#1E88E5', -12], ['#43A047', 8]].forEach(function (p) {
      g.add(mesh(T, new T.CylinderGeometry(4, 5, 12, 12), mat(T, p[0], { roughness: 0.15, transparent: true, opacity: 0.85 }), p[1], 54, 10));
      g.add(mesh(T, new T.CylinderGeometry(2, 2, 4, 8), dark, p[1], 62, 10));
    });
    var coin = mesh(T, new T.CylinderGeometry(6, 6, 2, 16), mat(T, '#F2C230', { metalness: 0.8, roughness: 0.3 }), 30, 50, 10); g.add(coin);
    return { g: g, anim: function () {} };
  };

  /* ---------- くさむら ---------- */
  M.kusa = function (T) {
    var g = new T.Group(), a = mat(T, '#3F9B4B', { roughness: 0.9, flatShading: true }), b = mat(T, '#2E7D32', { roughness: 0.9, flatShading: true });
    [[-34, 22, 26, a], [0, 30, 32, b], [34, 22, 26, a], [-14, 14, 20, b], [18, 14, 22, a]].forEach(function (p) { g.add(mesh(T, new T.IcosahedronGeometry(p[2], 1), p[3], p[0], p[1], (p[0] % 3))); });
    return { g: g, anim: function (t) { g.children.forEach(function (m, i) { m.rotation.y = Math.sin(t * 1.5 + i) * 0.05; }); } };
  };

  /* ---------- まおうの しろ ---------- */
  M.maoujo = function (T) {
    var g = new T.Group(), stone = mat(T, '#6B6478', { roughness: 0.9 }), dark = mat(T, '#3E3850', { roughness: 0.9 }), roof = mat(T, '#7A1F3D'),
      win = mat(T, '#FFC93A', { emissive: '#FFB300', emissiveIntensity: 1.2 });
    g.add(mesh(T, new T.BoxGeometry(150, 70, 70), stone, 0, 35, 0));
    for (var i = -3; i <= 3; i++) g.add(mesh(T, new T.BoxGeometry(12, 12, 72), stone, i * 21, 76, 0));
    g.add(mesh(T, new T.BoxGeometry(34, 44, 4), dark, 0, 22, 36));
    var arch = mesh(T, new T.CylinderGeometry(17, 17, 4, 16, 1, false, 0, Math.PI), dark, 0, 44, 36); arch.rotation.set(Math.PI / 2, 0, Math.PI / 2); g.add(arch);
    [-1, 1].forEach(function (s) {
      g.add(mesh(T, new T.CylinderGeometry(20, 22, 120, 16), stone, s * 80, 60, 0));
      g.add(mesh(T, new T.ConeGeometry(26, 46, 16), roof, s * 80, 143, 0));
      g.add(mesh(T, new T.BoxGeometry(6, 12, 2), win, s * 80, 90, 21));
    });
    g.add(mesh(T, new T.CylinderGeometry(26, 28, 70, 16), stone, 0, 105, -10));
    g.add(mesh(T, new T.ConeGeometry(32, 60, 16), roof, 0, 170, -10));
    g.add(mesh(T, new T.BoxGeometry(8, 14, 2), win, 0, 112, 17));
    var flag = mesh(T, new T.PlaneGeometry(20, 12), mat(T, '#8E3BC4', { side: T.DoubleSide }), 10, 210, -10); g.add(flag);
    g.add(mesh(T, new T.CylinderGeometry(1, 1, 30, 6), dark, 0, 208, -10));
    return { g: g, anim: function (t) { flag.rotation.y = Math.sin(t * 3) * 0.4; } };
  };
}());
