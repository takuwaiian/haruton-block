/* はるとんブロック 3Dの がめん（three.js をつかう。キャラは いまの 絵を「たちえ」として 3Dの せかいに たてる） (c) はるとん
 * ざひょう：ブロックの よこ（x）→ 3Dの X、たて（y）→ おくゆき（-Z）、ジャンプの たかさ（z）→ 3Dの Y */
(function () {
  'use strict';
  var R = HBRuntime, T = null, ready = false;
  var renderer, scene, camera, gl, stage, groundMesh, groundTex, groundKey = '', props = null, propsKey = '';
  var spr = new Map(), userYaw = 0, userPitch = 0.52, dist = 340, look = null, shown = false;
  var SKY = { kiyosu: '#BFE3F5', shironaka: '#E9DDB5', sougen: '#BFE8FF', doukutsu: '#2A2638', yozora: '#0E1638', umi: '#9FD9F2', kazan: '#3A1A14', shiro: '#EEF3F8' };
  var GROUND = { kiyosu: '#E2D5B5', shironaka: '#C8C27A', shiro: '#F7F8FA' };

  function api() {}
  window.HB3D = {
    ok: function () { return ready; },
    show: show, render: render, toScreen: toScreen,
    yaw: function () { return userYaw; }
  };
  function init() {
    if (ready || !window.THREE) return;
    T = window.THREE; stage = document.getElementById('stage');
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
    } catch (e) { console.warn('3D が つかえない', e); return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    gl = renderer.domElement; gl.id = 'gl3d';
    stage.parentNode.style.position = 'relative';
    stage.parentNode.insertBefore(gl, stage);
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(50, 4 / 3, 5, 8000);
    scene.add(new T.HemisphereLight(0xffffff, 0x8a7a5a, 2.2));
    var sun = new T.DirectionalLight(0xffffff, 1.4); sun.position.set(-300, 600, 400); scene.add(sun);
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
    gl.style.left = (stage.offsetLeft + 2) + 'px'; gl.style.top = (stage.offsetTop + 2) + 'px';
  }

  /* ---------- じめん（けしきの 絵と、かいた せんを はる） ---------- */
  function ground(p) {
    var ww = R.worldW(p), wd = R.worldD(p), bg = (p.world || {}).bg || 'shiro';
    var last = p.lines.length ? p.lines[p.lines.length - 1].pts.length : 0;
    var key = [ww, wd, bg, p.lines.length, last].join('|');
    if (key === groundKey) return;
    groundKey = key;
    var sc = Math.min(1, 2048 / Math.max(ww, wd)), cv = document.createElement('canvas');
    cv.width = Math.round(ww * sc); cv.height = Math.round(wd * sc);
    var c = cv.getContext('2d'); c.scale(sc, sc);
    if (GROUND[bg]) {
      c.fillStyle = GROUND[bg]; c.fillRect(0, 0, ww, wd);
      if (bg === 'kiyosu') {   // いしだたみの みち と こいし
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
    groundMesh.rotation.x = -Math.PI / 2; scene.add(groundMesh);
    // せかいの そと：すこし くらい じめんと ふち
    var out = new T.Mesh(new T.PlaneGeometry(ww + 3000, wd + 3000), new T.MeshLambertMaterial({ color: shade(GROUND[bg] || SKY[bg] || '#DDDDDD', 0.75) }));
    out.rotation.x = -Math.PI / 2; out.position.y = -1; groundMesh.add(out); out.rotation.x = 0; out.position.z = -1;
    var edge = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(ww, 6, wd)), new T.LineBasicMaterial({ color: 0x556070 }));
    edge.position.y = 3; groundMesh.add(edge); edge.rotation.x = Math.PI / 2;
    scene.background = new T.Color(SKY[bg] || '#DDE6F0');
    scene.fog = new T.Fog(scene.background, 900, 2600);
  }
  function shade(hex, k) { var c = new T.Color(hex); c.multiplyScalar(k); return c; }
  function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- けしきの たてもの（きよすの まち・おしろの なか） ---------- */
  function scenery(p) {
    var ww = R.worldW(p), wd = R.worldD(p), bg = (p.world || {}).bg, key = [ww, wd, bg].join('|');
    if (key === propsKey) return; propsKey = key;
    if (props) { scene.remove(props); props.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); }
    props = new T.Group(); scene.add(props);
    var back = -wd / 2 - 70;
    if (bg === 'kiyosu') {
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
  function tree(x, z, color) {
    var g = new T.Group();
    var trunk = new T.Mesh(new T.CylinderGeometry(6, 8, 40, 8), new T.MeshLambertMaterial({ color: 0x8D6E63 })); trunk.position.y = 20; g.add(trunk);
    var top = new T.Mesh(new T.SphereGeometry(34, 12, 10), new T.MeshLambertMaterial({ color: color })); top.position.y = 62; g.add(top);
    g.position.set(x, 0, z); return g;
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
    return e;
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
      var vis = !(s.hidden && running);
      e.sp.visible = e.sh.visible = vis; if (!vis) return;
      var k = R.KINDS[s.kind] || {}, f = s.size / 100;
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
    spr.forEach(function (e, s) { if (!alive.has(s)) { scene.remove(e.sp); scene.remove(e.sh); e.tex.dispose(); e.sp.material.dispose(); spr.delete(s); } });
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
    stage.addEventListener('pointerdown', function (e) {
      if (!on()) return;
      e.stopImmediatePropagation(); stage.focus(); stage.setPointerCapture(e.pointerId);
      ray.setFromCamera(ndc(e), camera);
      var p = HBApp.project(), list = [], idx = -1;
      p.sprites.forEach(function (s, i) { var en = spr.get(s); if (en && en.sp.visible) { en.sp.userData.i = i; list.push(en.sp); } });
      var hits = ray.intersectObjects(list, false);
      for (var j = 0; j < hits.length; j++) {   // すきとおった ところは とばす（おおざっぱに まんなか よりを えらぶ）
        idx = hits[j].object.userData.i; break;
      }
      var rt = HBApp.runtime();
      if (idx >= 0 && !rt.running) {
        if (idx !== HBApp.curIndex()) HBApp.select(idx);
        var s = p.sprites[idx];
        if (ray.ray.intersectPlane(plane, hit)) drag = { s: s, dx: s.x - hit.x, dy: s.y + hit.z };
      } else drag = { orbit: true, x: e.clientX, y: e.clientY, yaw: userYaw, pitch: userPitch };
    }, true);
    stage.addEventListener('pointermove', function (e) {
      if (!on() || !drag) return; e.stopImmediatePropagation();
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
    function up(e) { if (!on()) return; if (drag && !drag.orbit) HBApp.autosave(); drag = null; e.stopImmediatePropagation(); }
    stage.addEventListener('pointerup', up, true); stage.addEventListener('pointercancel', up, true);
    stage.addEventListener('wheel', function (e) { if (!on()) return; e.preventDefault(); dist = Math.max(160, Math.min(900, dist * (e.deltaY > 0 ? 1.1 : 0.9))); }, { passive: false, capture: true });
  }
}());
