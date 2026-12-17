/* はるとんブロック 3Dの がめん（three.js をつかう。キャラは いまの 絵を「たちえ」として 3Dの せかいに たてる） (c) はるとん
 * ざひょう：ブロックの よこ（x）→ 3Dの X、たて（y）→ おくゆき（-Z）、ジャンプの たかさ（z）→ 3Dの Y */
(function () {
  'use strict';
  var R = HBRuntime, T = null, ready = false;
  var sun, renderer, scene, camera, gl, stage, groundMesh, groundTex, groundKey = '', props = null, propsKey = '';
  var spr = new Map(), userYaw = 0, userPitch = 0.52, dist = 340, look = null, shown = false;
  var SKY = { mura: '#AEE0FF', maou: '#1A1426', kiyosu: '#BFE3F5', shironaka: '#E9DDB5', sougen: '#BFE8FF', doukutsu: '#2A2638', yozora: '#0E1638', umi: '#9FD9F2', kazan: '#3A1A14', shiro: '#EEF3F8' };
  var GROUND = { mura: '#8CC76A', maou: '#3A3448', kiyosu: '#E2D5B5', shironaka: '#C8C27A', shiro: '#F7F8FA' };

  function api() {}
  window.HB3D = {
    ok: function () { return ready; },
    show: show, render: render, toScreen: toScreen,
    yaw: function () { return userYaw; },
    turn: function (d) { userYaw += d; },
    zoom: function (k) { dist = Math.max(160, Math.min(900, dist * k)); },
    fx: fx3d
  };
  function init() {
    if (ready || !window.THREE) return;
    T = window.THREE; stage = document.getElementById('stage');
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
    } catch (e) { console.warn('3D が つかえない', e); return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    gl = renderer.domElement; gl.id = 'gl3d';
    stage.parentNode.style.position = 'relative';
    stage.parentNode.insertBefore(gl, stage);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(50, 4 / 3, 5, 8000);
    scene.add(new T.HemisphereLight(0xffffff, 0x8a7a5a, 2.2));
    sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(-300, 600, 400); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); var sc = sun.shadow.camera; sc.left = -700; sc.right = 700; sc.top = 700; sc.bottom = -700; sc.near = 10; sc.far = 2000;
    sun.shadow.bias = -0.0008; scene.add(sun); scene.add(sun.target);
    look = new T.Vector3(0, 0, 0);
    ready = true;
    pointer();
  }
  window.addEventListener('hb-three', init);
  if (window.THREE) init();

  function show(on) {
    if (!ready) return;
    if (on !== shown) { shown = on; gl.style.display = on ? 'block' : 'none'; }
    if (!on) return;
    // ぶたいの キャンバスと おなじ ばしょ・おおきさに かさねる
    var w = stage.offsetWidth, h = stage.offsetHeight;
    if (gl._w !== w || gl._h !== h) { renderer.setSize(w - 4, h - 4, true); camera.aspect = (w - 4) / (h - 4); camera.updateProjectionMatrix(); gl._w = w; gl._h = h; }
    var rc = stage.getBoundingClientRect();
    gl.style.position = 'fixed'; gl.style.left = (rc.left + 2) + 'px'; gl.style.top = (rc.top + 2) + 'px';
    gl.style.zIndex = document.body.classList.contains('playmode') ? '41' : '1';
  }

  /* ---------- じめん（けしきの 絵と、かいた せんを はる） ---------- */
  function ground(p) {
    var ww = R.worldW(p), wd = R.worldD(p), bg = alias((p.world || {}).bg || 'shiro');
    var last = p.lines.length ? p.lines[p.lines.length - 1].pts.length : 0;
    var key = [ww, wd, bg, p.lines.length, last].join('|');
    if (key === groundKey) return;
    groundKey = key;
    var sc = Math.min(1, 2048 / Math.max(ww, wd)), cv = document.createElement('canvas');
    cv.width = Math.round(ww * sc); cv.height = Math.round(wd * sc);
    var c = cv.getContext('2d'); c.scale(sc, sc);
    if (GROUND[bg]) {
      c.fillStyle = GROUND[bg]; c.fillRect(0, 0, ww, wd);
      if (bg === 'mura') {   // くさはら と つちの みち・はな
        c.fillStyle = '#C9A877'; c.fillRect(0, wd / 2 - 45, ww, 90);
        c.fillStyle = 'rgba(120,90,50,.25)'; for (var m = 0; m < ww / 6; m++) { c.beginPath(); c.arc(rnd(m) * ww, wd / 2 - 40 + rnd(m + 3) * 80, 2 + rnd(m + 5) * 2, 0, 7); c.fill(); }
        for (var f = 0; f < ww * wd / 5000; f++) {
          var fxp = rnd(f + 11) * ww, fyp = rnd(f + 23) * wd; if (Math.abs(fyp - wd / 2) < 55) continue;
          c.fillStyle = ['#FFFFFF', '#FFD54A', '#F28BB2', '#6FB352'][f % 4]; c.beginPath(); c.arc(fxp, fyp, f % 4 === 3 ? 7 : 3, 0, 7); c.fill();
        }
      } else if (bg === 'maou') {   // くらい いしの ゆか
        for (var sx2 = 0; sx2 < ww; sx2 += 60) for (var sy2 = 0; sy2 < wd; sy2 += 60) {
          c.fillStyle = ((sx2 + sy2) / 60) % 2 ? '#3A3448' : '#443D55'; c.fillRect(sx2, sy2, 60, 60);
          c.strokeStyle = '#221E2C'; c.lineWidth = 3; c.strokeRect(sx2, sy2, 60, 60);
        }
        c.fillStyle = '#7A1F3D'; c.fillRect(ww / 2 - 60, 0, 120, wd);   // まんなかの あかい じゅうたん
        c.strokeStyle = '#F2C230'; c.lineWidth = 4; c.strokeRect(ww / 2 - 60, -4, 120, wd + 8);
      } else if (bg === 'kiyosu') {   // いしだたみの みち と こいし
        c.fillStyle = '#CFC2A0'; c.fillRect(0, wd / 2 - 40, ww, 80);
        c.strokeStyle = '#B8AA86'; c.lineWidth = 2;
        for (var x = 0; x < ww; x += 40) { c.beginPath(); c.moveTo(x, wd / 2 - 40); c.lineTo(x, wd / 2 + 40); c.stroke(); }
        c.fillStyle = 'rgba(140,120,90,.35)';
        for (var i = 0; i < ww * wd / 9000; i++) { c.beginPath(); c.arc(rnd(i) * ww, rnd(i + 50) * wd, 2 + rnd(i + 9) * 3, 0, 7); c.fill(); }
      } else if (bg === 'shironaka') {   // たたみ
        for (var tx = 0; tx < ww; tx += 90) for (var ty = 0; ty < wd; ty += 180) {
          c.fillStyle = ((tx / 90 + ty / 180) % 2) ? '#CFCB86' : '#C4BE76'; c.fillRect(tx, ty, 90, 180);
          c.strokeStyle = '#4E5B2A'; c.lineWidth = 4; c.strokeRect(tx, ty, 90, 180);
        }
      } else {   // しろ：うすい ます目
        c.strokeStyle = '#E1E6EE'; c.lineWidth = 1;
        for (var gx = 0; gx < ww; gx += 40) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, wd); c.stroke(); }
        for (var gy = 0; gy < wd; gy += 40) { c.beginPath(); c.moveTo(0, gy); c.lineTo(ww, gy); c.stroke(); }
      }
    } else if (window.HBBack) {   // ほかの けしきは 2Dの 絵を ならべて じめんに する
      for (var oy = 0; oy < wd; oy += R.H) for (var ox = 0; ox < ww; ox += R.W) {
        c.save(); c.translate(ox, oy); c.beginPath(); c.rect(0, 0, R.W, R.H); c.clip();
        HBBack(c, bg, -ww / 2 + ox + R.W / 2, ww); c.restore();
      }
    }
    c.lineCap = 'round'; c.lineJoin = 'round';
    p.lines.forEach(function (ln) {
      c.strokeStyle = c.fillStyle = R.COLORS[ln.c]; c.lineWidth = (ln.w || 6) * 1.4;
      c.beginPath(); c.moveTo(ln.pts[0][0] + ww / 2, wd / 2 - ln.pts[0][1]);
      for (var k = 1; k < ln.pts.length; k++) c.lineTo(ln.pts[k][0] + ww / 2, wd / 2 - ln.pts[k][1]);
      if (ln.pts.length === 1) c.lineTo(ln.pts[0][0] + ww / 2 + 0.01, wd / 2 - ln.pts[0][1]);
      c.stroke();
    });
    if (groundMesh) { scene.remove(groundMesh); groundMesh.geometry.dispose(); groundTex.dispose(); }
    groundTex = new T.CanvasTexture(cv); groundTex.colorSpace = T.SRGBColorSpace; groundTex.anisotropy = 4;
    groundMesh = new T.Mesh(new T.PlaneGeometry(ww, wd), new T.MeshLambertMaterial({ map: groundTex }));
    groundMesh.rotation.x = -Math.PI / 2; groundMesh.receiveShadow = true; scene.add(groundMesh);
    // せかいの そと：すこし くらい じめんと ふち
    var out = new T.Mesh(new T.PlaneGeometry(ww + 3000, wd + 3000), new T.MeshLambertMaterial({ color: shade(GROUND[bg] || SKY[bg] || '#DDDDDD', 0.75) }));
    out.rotation.x = -Math.PI / 2; out.position.y = -1; groundMesh.add(out); out.rotation.x = 0; out.position.z = -1;
    var edge = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(ww, 6, wd)), new T.LineBasicMaterial({ color: 0x556070 }));
    edge.position.y = 3; groundMesh.add(edge); edge.rotation.x = Math.PI / 2;
    scene.background = new T.Color(SKY[bg] || '#DDE6F0');
    scene.fog = new T.Fog(scene.background, 900, 2600);
  }
  function alias(bg) { return bg === 'kiyosu' ? 'mura' : bg === 'shironaka' ? 'maou' : bg; }   // むかしの なまえの けしきも ファンタジーで かく
  function shade(hex, k) { var c = new T.Color(hex); c.multiplyScalar(k); return c; }
  function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- けしきの たてもの（きよすの まち・おしろの なか） ---------- */
  function scenery(p) {
    var ww = R.worldW(p), wd = R.worldD(p), bg = alias((p.world || {}).bg), key = [ww, wd, bg].join('|');
    if (key === propsKey) return; propsKey = key;
    if (props) { scene.remove(props); props.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); }
    props = new T.Group(); scene.add(props);
    var back = -wd / 2 - 70;
    if (bg === 'mura') {
      var white = new T.MeshStandardMaterial({ color: 0xF5EEDC, roughness: 0.8 }), beam = new T.MeshStandardMaterial({ color: 0x6D4C41, roughness: 0.8 });
      var roofs = [0xC0392B, 0xE67E22, 0x2E86C1, 0x8E44AD];
      for (var mx = -ww / 2 + 70, mi = 0; mx < ww / 2; mx += 170, mi++) {
        var hs = new T.Group(), hw = 90 + rnd(mi) * 30;
        hs.add(cast(new T.Mesh(new T.BoxGeometry(hw, 70, 80), white), 0, 35, 0));
        [-hw / 2 + 2, hw / 2 - 2].forEach(function (bx) { hs.add(cast(new T.Mesh(new T.BoxGeometry(5, 70, 82), beam), bx, 35, 0)); });
        hs.add(cast(new T.Mesh(new T.BoxGeometry(hw + 4, 5, 82), beam), 0, 40, 0));
        var rf = cast(new T.Mesh(new T.CylinderGeometry(0.1, 60, 44, 4, 1), new T.MeshStandardMaterial({ color: roofs[mi % 4], roughness: 0.7 })), 0, 92, 0);
        rf.rotation.y = Math.PI / 4; rf.scale.set(hw / 80, 1, 1); hs.add(rf);
        hs.add(cast(new T.Mesh(new T.BoxGeometry(12, 26, 12), new T.MeshStandardMaterial({ color: 0x8D8D8D })), hw / 4, 104, -8));
        hs.add(cast(new T.Mesh(new T.BoxGeometry(22, 38, 3), beam), -hw / 5, 19, 41));
        hs.add(cast(new T.Mesh(new T.BoxGeometry(18, 16, 3), new T.MeshStandardMaterial({ color: 0xFFE9A8, emissive: 0x806020, emissiveIntensity: 0.4 })), hw / 5, 44, 41));
        hs.position.set(mx + rnd(mi) * 40, 0, back - rnd(mi + 3) * 50); props.add(hs);
        if (rnd(mi + 7) < 0.6) props.add(tree(mx + 95, back + 40 + rnd(mi) * 30, 0x4FA24A));
      }
      for (var tj = 0; tj < 14; tj++) props.add(tree((tj % 2 ? 1 : -1) * (ww / 2 + 60 + rnd(tj) * 80), -wd / 2 + (tj / 14) * wd, 0x3F8F45));
      var hill2 = new T.Mesh(new T.SphereGeometry(900, 24, 12), new T.MeshLambertMaterial({ color: 0x7FB86A })); hill2.scale.set(2.4, 0.4, 0.6); hill2.position.set(0, -60, back - 1300); props.add(hill2);
    } else if (bg === 'maou') {
      var st2 = new T.MeshStandardMaterial({ color: 0x4A4460, roughness: 0.95 }), fire = new T.MeshStandardMaterial({ color: 0xFF9A3C, emissive: 0xFF6A00, emissiveIntensity: 2 });
      var wb2 = cast(new T.Mesh(new T.BoxGeometry(ww + 60, 260, 20), st2), 0, 130, -wd / 2 - 20); props.add(wb2);
      for (var px2 = -ww / 2; px2 <= ww / 2; px2 += 160) {
        [-1, 1].forEach(function (side) {
          var z = side < 0 ? -wd / 2 + 30 : wd / 2 - 30; if (side > 0 && wd < 500) return;
          props.add(cast(new T.Mesh(new T.CylinderGeometry(16, 18, 200, 12), st2), px2, 100, z));
          props.add(cast(new T.Mesh(new T.ConeGeometry(8, 18, 8), fire), px2, 150, z + (side < 0 ? 22 : -22)));
          var lt = new T.PointLight(0xFF8A30, 1.2, 260, 1.5); lt.position.set(px2, 150, z + (side < 0 ? 30 : -30)); props.add(lt);
        });
      }
    } else if (bg === 'kiyosu') {
      var wall = new T.MeshLambertMaterial({ color: 0xFAF7EE }), roof = new T.MeshLambertMaterial({ color: 0x3E4A5C }), wood = new T.MeshLambertMaterial({ color: 0x5B3A21 });
      for (var x = -ww / 2 + 60, i = 0; x < ww / 2; x += 150, i++) {
        var h = new T.Group();
        var body = new T.Mesh(new T.BoxGeometry(110, 70, 80), wall); body.position.y = 35; h.add(body);
        var r = new T.Mesh(new T.ConeGeometry(88, 46, 4), roof); r.position.y = 93; r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.75); h.add(r);
        var door = new T.Mesh(new T.BoxGeometry(24, 40, 2), wood); door.position.set(0, 20, 41); h.add(door);
        h.position.set(x + rnd(i) * 30, 0, back - rnd(i + 3) * 40); props.add(h);
        if (rnd(i + 7) < 0.5) props.add(tree(x + 70, back + 40 + rnd(i) * 30, 0xF8BBD0));
      }
      for (var j = 0; j < 8; j++) props.add(tree(-ww / 2 - 80 + (j % 2) * ww + (j % 2 ? 80 : 0) * 2, -wd / 2 + (j / 8) * wd, 0x6FB36A));
      var hill = new T.Mesh(new T.SphereGeometry(900, 24, 12), new T.MeshLambertMaterial({ color: 0xA9C7A0 }));
      hill.scale.set(2.2, 0.35, 0.6); hill.position.set(0, -60, back - 1300); props.add(hill);
    } else if (bg === 'shironaka') {
      var fus = new T.MeshLambertMaterial({ color: 0xF3E9C9 }), frame = new T.MeshLambertMaterial({ color: 0x8D6E63 });
      var wallB = new T.Mesh(new T.BoxGeometry(ww + 40, 200, 10), fus); wallB.position.set(0, 100, -wd / 2 - 10); props.add(wallB);
      for (var fx = -ww / 2; fx <= ww / 2; fx += 90) { var pst = new T.Mesh(new T.BoxGeometry(8, 200, 14), frame); pst.position.set(fx, 100, -wd / 2 - 6); props.add(pst); }
      var beam = new T.Mesh(new T.BoxGeometry(ww + 40, 12, 16), frame); beam.position.set(0, 200, -wd / 2 - 6); props.add(beam);
    }
  }
  function cast(m, x, y, z) { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
  function tree(x, z, color) {
    var g = new T.Group();
    g.add(cast(new T.Mesh(new T.CylinderGeometry(6, 8, 40, 8), new T.MeshStandardMaterial({ color: 0x8D6E63, roughness: 0.9 })), 0, 20, 0));
    g.add(cast(new T.Mesh(new T.IcosahedronGeometry(34, 1), new T.MeshStandardMaterial({ color: color, roughness: 0.85, flatShading: true })), 0, 62, 0));
    g.add(cast(new T.Mesh(new T.IcosahedronGeometry(22, 1), new T.MeshStandardMaterial({ color: color, roughness: 0.85, flatShading: true })), 12, 84, 6));
    g.position.set(x, 0, z); return g;
  }

  /* ---------- わくわく えんしゅつ（あたると はねる・たおすと くるくる きえる・けんを ふる） ---------- */
  function fx3d(f) {
    var now = performance.now();
    if (f.type === 'slash') { spr.forEach(function (e, s) { if (s.cam) e.swing = now; }); return; }
    if (!f.o) return;
    var e = spr.get(f.o); if (!e) return;
    if (f.type === 'hit') e.hitT = now;
    if (f.type === 'down') e.dieT = now;
  }
  /* ---------- キャラ（たちえ） ---------- */
  var SZ = 256;
  function entry(s) {
    var e = spr.get(s);
    if (!e) {
      var cv = document.createElement('canvas'); cv.width = cv.height = SZ;
      var tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
      var mat = new T.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.04 });
      var sp = new T.Sprite(mat); scene.add(sp);
      var sh = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; scene.add(sh);
      e = { cv: cv, tex: tex, sp: sp, sh: sh, key: '' }; spr.set(s, e);
    }
    var mk = modelKind(s.kind), mkKey = mk ? mk.base + (mk.tint || '') : '';
    if (e.mkKey !== mkKey) {   // しゅるいが かわったら もけいを つくりなおす
      if (e.m) scene.remove(e.m.g);
      if (e.m) e.m.g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
      e.m = null; e.mkKey = mkKey;
      if (mk) { e.m = HBModels[mk.base](T); tint(e.m.g, mk.tint); e.m.g.userData.ent = e; scene.add(e.m.g); e.rot = null; }
    }
    return e;
  }
  // とくべつな いろちがいは もとの もけいに いろを まぜる
  var VAR = { shiro: ['maoujo'], kin_dragon: ['dragon', '#F2C230'], koori_dragon: ['dragon', '#7FD3FF'], kage_yuusha: ['yuusha', '#4A3F6B'], niji_slime: ['slime', '#FF7AD9'],
    yami_golem: ['golem', '#4A3F6B'], hoshi_obake: ['obake', '#FFE27A'] };
  function modelKind(kind) {
    if (!window.HBModels) return null;
    if (VAR[kind]) return { base: VAR[kind][0], tint: VAR[kind][1] };
    return HBModels[kind] ? { base: kind } : null;
  }
  function tint(g, color) {
    if (!color) return;
    var c = new T.Color(color);
    g.traverse(function (o) { if (o.isMesh && !o.material.map) { o.material = o.material.clone(); o.material.color.lerp(c, 0.55); } });
  }
  function render(p, rt, cur, running) {
    if (!ready) return;
    ground(p); scenery(p);
    // カメラ：おいかける キャラ（なければ えらんでいる キャラ）の うしろ ななめ上から
    var t = null; p.sprites.forEach(function (s) { if (s.cam) t = s; });
    t = t || p.sprites[cur] || { x: 0, y: 0, z: 0 };
    var yaw = (userYaw + (rt.camYaw || 0)) * Math.PI / 180;
    var goal = new T.Vector3(t.x, 40 + (t.z || 0) * 0.5, -t.y);
    look.lerp(goal, 0.15);
    var hd = dist * Math.cos(userPitch);
    camera.position.set(look.x + Math.sin(yaw) * hd, look.y + dist * Math.sin(userPitch), look.z + Math.cos(yaw) * hd);
    camera.lookAt(look);
    camera.updateMatrixWorld();
    var rightX = Math.cos(yaw);   // がめんの みぎが せかいの X の どちらむきか
    var alive = new Set();
    p.sprites.forEach(function (s) {
      var e = entry(s); alive.add(s);
      var now = performance.now(), dying = !!(e.dieT && now - e.dieT < 700);
      var vis = !!(!(s.hidden && running) || dying);
      var k = R.KINDS[s.kind] || {}, f = s.size / 100;
      if (e.m) {   // もけいで かく（かくれている あいだだけは うすい たちえ）
        var useM = vis && !s.hiding;
        e.m.g.visible = useM; e.sh.visible = false; e.sp.visible = vis && !useM;
        if (useM) {
          var want = Math.PI - s.dir * Math.PI / 180;
          if (e.rot == null) e.rot = want;
          var dlt = Math.atan2(Math.sin(want - e.rot), Math.cos(want - e.rot)); e.rot += dlt * 0.3;
          var moving = e.px != null && (Math.abs(e.px - s.x) + Math.abs(e.py - s.y) > 0.5);
          e.px = s.x; e.py = s.y;
          var hop = 0, sq = 1, spin = 0, sc = f;
          if (e.hitT && now - e.hitT < 350) { var a = (now - e.hitT) / 350; hop = Math.sin(a * Math.PI) * 18; sq = 1 - Math.sin(a * Math.PI) * 0.25; }
          if (dying) { var b = (now - e.dieT) / 700; spin = b * Math.PI * 4; hop = Math.sin(b * Math.PI) * 50; sc = f * (1 - b); }
          else if (!s.cam && moving) hop += Math.abs(Math.sin(now / 120)) * 6;   // まものは ぴょこぴょこ あるく
          e.m.g.position.set(s.x, (s.z || 0) + hop, -s.y); e.m.g.rotation.y = e.rot + spin;
          e.m.g.scale.set(sc / Math.sqrt(sq), sc * sq, sc / Math.sqrt(sq));
          var swinging = e.swing && now - e.swing < 260;
          e.m.anim(now / 1000, (s.pose || 0) > 0 || swinging, moving);
          return;
        }
      } else e.sp.visible = e.sh.visible = vis;
      if (!vis) return;
      var face = Math.sin(s.dir * Math.PI / 180) * rightX >= 0 ? 90 : -90;
      var ver = k.custom && window.HBCustoms[s.kind] ? HBCustoms[s.kind].px.join('').length + HBCustoms[s.kind].name : '';
      var key = [s.kind, s.pose, face, s.deco || '', s.hiding ? 1 : 0, ver].join('|');
      if (key !== e.key) {
        e.key = key; var c = e.cv.getContext('2d');
        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, SZ, SZ); c.translate(SZ / 2, SZ / 2);
        HBDraw(c, { kind: s.kind, pose: s.pose, size: 100, dir: face, rot: 'lr', deco: s.deco, hiding: s.hiding });
        e.tex.needsUpdate = true;
      }
      e.sp.material.opacity = s.hidden ? 0.35 : 1;
      e.sp.scale.set(SZ * f, SZ * f, 1);
      e.sp.position.set(s.x, (k.h || 80) * f / 2 + (s.z || 0), -s.y);
      var r = (k.w || 80) * f * 0.45 * Math.max(0.4, 1 - (s.z || 0) / 200);
      e.sh.scale.set(r, r * 0.55, 1); e.sh.position.set(s.x, 0.6, -s.y);
    });
    sun.position.set(look.x - 300, 600, look.z + 400); sun.target.position.copy(look);
    spr.forEach(function (e, s) { if (!alive.has(s)) { if (e.m) scene.remove(e.m.g); scene.remove(e.sp); scene.remove(e.sh); e.tex.dispose(); e.sp.material.dispose(); spr.delete(s); } });
    renderer.render(scene, camera);
  }
  // せかいの ばしょ → ぶたい（480×360）の うえの ばしょ。カメラの うしろなら null
  var v = null;
  function toScreen(x, y, h) {
    if (!ready) return null;
    v = v || new T.Vector3(); v.set(x, h || 0, -y).project(camera);
    if (v.z > 1 || v.z < -1) return null;
    return { x: (v.x + 1) / 2 * R.W, y: (1 - v.y) / 2 * R.H };
  }

  /* ---------- ゆびで そうさ：キャラを おすと えらんで うごかせる・なにもない ところは カメラを まわす ---------- */
  function pointer() {
    var ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3(), drag = null;
    function ndc(e) { var r = stage.getBoundingClientRect(); return new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }
    function on() { return window.HBApp && HBApp.is3d(); }
    var pts = new Map(), pinch = 0;
    function pdist() { var a = Array.from(pts.values()); return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
    stage.addEventListener('pointerdown', function (e) {
      if (!on()) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { pinch = pdist(); drag = null; e.stopImmediatePropagation(); return; }
      e.stopImmediatePropagation(); stage.focus(); stage.setPointerCapture(e.pointerId);
      ray.setFromCamera(ndc(e), camera);
      var p = HBApp.project(), list = [], idx = -1;
      p.sprites.forEach(function (s, i) {
        var en = spr.get(s); if (!en) return;
        var o = en.m && en.m.g.visible ? en.m.g : (en.sp.visible ? en.sp : null);
        if (o) { o.userData.i = i; list.push(o); }
      });
      var hits = ray.intersectObjects(list, true);
      if (hits.length) { var ob = hits[0].object; while (ob && ob.userData.i == null) ob = ob.parent; if (ob) idx = ob.userData.i; }
      var rt = HBApp.runtime();
      if (idx >= 0 && !rt.running) {
        if (idx !== HBApp.curIndex()) HBApp.select(idx);
        var s = p.sprites[idx];
        if (ray.ray.intersectPlane(plane, hit)) drag = { s: s, dx: s.x - hit.x, dy: s.y + hit.z };
      } else drag = { orbit: true, x: e.clientX, y: e.clientY, yaw: userYaw, pitch: userPitch };
    }, true);
    stage.addEventListener('pointermove', function (e) {
      if (!on()) return;
      if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && pinch) { var d2 = pdist(); dist = Math.max(160, Math.min(900, dist * pinch / d2)); pinch = d2; e.stopImmediatePropagation(); return; }
      if (!drag) return; e.stopImmediatePropagation();
      if (drag.orbit) {
        userYaw = drag.yaw - (e.clientX - drag.x) * 0.4;
        userPitch = Math.max(0.12, Math.min(1.35, drag.pitch + (e.clientY - drag.y) * 0.005));
      } else {
        ray.setFromCamera(ndc(e), camera);
        if (ray.ray.intersectPlane(plane, hit)) {
          var p = HBApp.project(); drag.s.x = Math.round(hit.x + drag.dx); drag.s.y = Math.round(-hit.z + drag.dy);
          R.fence(drag.s, R.worldW(p), R.worldD(p));
        }
      }
    }, true);
    function up(e) { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (!on()) return; if (drag && !drag.orbit) HBApp.autosave(); drag = null; e.stopImmediatePropagation(); }
    stage.addEventListener('pointerup', up, true); stage.addEventListener('pointercancel', up, true);
    stage.addEventListener('wheel', function (e) { if (!on()) return; e.preventDefault(); dist = Math.max(160, Math.min(900, dist * (e.deltaY > 0 ? 1.1 : 0.9))); }, { passive: false, capture: true });
  }
}());
