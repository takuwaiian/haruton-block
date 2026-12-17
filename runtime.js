/* はるとんブロック 実行部（画面に依存しない。node でもテストできる）
 * (c) はるとん。ブロックの並び（Blockly の保存形式 JSON）を読んで、ぶたいの上のキャラを動かす。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HBRuntime = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var W = 480, H = 360, FPS = 30;
  // キャラの種類：当たり判定の大きさ（100%のとき）とポーズ数
  var KINDS = {
    yuusha: { name: 'ゆうしゃ',   w: 72, h: 100, poses: 2 },
    dragon: { name: 'ドラゴン',   w: 120, h: 86, poses: 2 },
    honoo:  { name: 'ほのお',     w: 44, h: 62, poses: 1 },
    murahonoo: { name: 'むらさきの ほのお', w: 44, h: 62, poses: 1 },
    takara: { name: 'たからばこ', w: 68, h: 56, poses: 2 },
    robo:   { name: 'ロボ',       w: 84, h: 96, poses: 2 },
    ringo:  { name: 'りんご',     w: 56, h: 60, poses: 1 },
    dokuringo: { name: 'むらさきりんご', w: 56, h: 60, poses: 1 },
    kago:   { name: 'かご',       w: 110, h: 54, poses: 1 },
    hoshi:  { name: 'ほし',       w: 60, h: 60, poses: 2 },
    ball:   { name: 'ボール',     w: 50, h: 50, poses: 1 },
    obake:  { name: 'おばけ',     w: 70, h: 80, poses: 2 },
    slime:  { name: 'スライム',   w: 70, h: 52, poses: 2 },
    golem:  { name: 'いわの おう', w: 110, h: 110, poses: 2 },
    mahou:  { name: 'まほうつかい', w: 70, h: 100, poses: 2 },
    // ここから コインぼうけんの なかま（shiro は まおうの しろ。tono・ashigaru は まえの はんの なごり）
    koban:  { name: 'コイン',     w: 40, h: 44, poses: 2 },
    shiro:  { name: 'まおうの しろ', w: 170, h: 160, poses: 1 },
    tono:   { name: 'とのさま',   w: 76, h: 104, poses: 2 },
    ashigaru: { name: 'あしがる', w: 70, h: 100, poses: 2 },
    yatai:  { name: 'どうぐや',     w: 120, h: 104, poses: 1 },
    kusa:   { name: 'くさむら',   w: 110, h: 60, poses: 1 },
    // ここから下は カードで でてくる ひみつの すがた（もとの絵の 色ちがい）
    kin_dragon:  { name: 'きんの ドラゴン',   w: 120, h: 86, poses: 2, base: 'dragon', filter: 'hue-rotate(38deg) saturate(1.5) brightness(1.15)', secret: true },
    koori_dragon:{ name: 'こおりの ドラゴン', w: 120, h: 86, poses: 2, base: 'dragon', filter: 'hue-rotate(195deg) brightness(1.1)', secret: true },
    kage_yuusha: { name: 'かげの ゆうしゃ',   w: 72, h: 100, poses: 2, base: 'yuusha', filter: 'grayscale(1) brightness(0.45) contrast(1.4)', secret: true },
    niji_slime:  { name: 'にじの スライム',   w: 70, h: 52, poses: 2, base: 'slime', filter: 'hue-rotate(150deg) saturate(1.6)', secret: true },
    kin_robo:    { name: 'きんの ロボ',       w: 84, h: 96, poses: 2, base: 'robo', filter: 'sepia(1) saturate(3.2) hue-rotate(-12deg) brightness(1.1)', secret: true },
    yami_golem:  { name: 'やみの おう',       w: 110, h: 110, poses: 2, base: 'golem', filter: 'hue-rotate(230deg) saturate(1.8) brightness(0.8)', secret: true },
    hoshi_obake: { name: 'ほしぞら おばけ',   w: 70, h: 80, poses: 2, base: 'obake', filter: 'invert(1) hue-rotate(200deg)', secret: true }
  };
  var MAGICS = { honoo: 'ほのお', koori: 'こおり', kaminari: 'かみなり', kaze: 'かぜ', hoshi: 'ほし' };   // かぜ・ほしは カードで つかえるように なる
  var BASE_MAGICS = ['honoo', 'koori', 'kaminari'];
  var WORLDS = [480, 960, 1920];
  function worldW(p) { var w = p && p.world && p.world.w; return WORLDS.indexOf(w) >= 0 ? w : W; }
  // おくゆき（たての ひろさ）。ふつうは がめんの たかさ 360
  var DEPTHS = [360, 960, 1920];
  function worldD(p) { var d = p && p.world && p.world.d; return DEPTHS.indexOf(d) >= 0 ? d : H; }
  function camY(p, fallback) {
    var lim = (worldD(p) - H) / 2, t = null;
    p.sprites.forEach(function (s) { if (s.cam) t = s; });
    t = t || fallback; if (!t || !lim) return 0;
    return Math.max(-lim, Math.min(lim, t.y));
  }
  // みる ばしょ（カメラ）：おいかける キャラが いれば その キャラを まんなかに
  function camX(p, fallback) {
    var ww = worldW(p), lim = (ww - W) / 2, t = null;
    p.sprites.forEach(function (s) { if (s.cam) t = s; });
    t = t || fallback; if (!t || !lim) return 0;
    return Math.max(-lim, Math.min(lim, t.x));
  }
  var COLORS = { kuro: '#222222', aka: '#D93025', ao: '#1A66D9', midori: '#1E8E3E', kiiro: '#E8B500', murasaki: '#8E3BC4' };
  var COLOR_NAMES = { kuro: 'くろ', aka: 'あか', ao: 'あお', midori: 'みどり', kiiro: 'きいろ', murasaki: 'むらさき' };
  // おみせの しなもの（kind：ぶき／たべもの／かざり）
  var ITEMS = {
    katana:   { name: 'はがねの けん',     kind: 'ぶき',     price: 5,  note: 'けんで きると 2 へる' },
    yari:     { name: 'ほのおの やり', kind: 'ぶき',   price: 8,  note: 'けんが とおくまで とどく' },
    onigiri:  { name: 'やくそう',   kind: 'たべもの', price: 3,  note: 'たべると たいりょく +2' },
    kishimen: { name: 'まほうの スープ',   kind: 'たべもの', price: 6,  note: 'たべると たいりょく +5' },
    kabuto:   { name: 'ゆうしゃの かぶと',     kind: 'かざり',   price: 10, note: 'あたまに かぶる' },
    hata:     { name: 'ゆうしゃの はた', kind: 'かざり', price: 4,  note: 'せなかに たてる' }
  };
  var FOODS = { onigiri: 2, kishimen: 5 };
  var SOUNDS = { pipo: 0.35, pon: 0.2, kirarin: 0.6, bubu: 0.4, gao: 0.6, shakin: 0.35 };

  function newSprite(kind, name) {
    return { kind: kind, name: name, x: 0, y: 0, dir: 90, rot: 'all', size: 100, pose: 0, say: '', code: { blocks: { blocks: [] } } };
  }
  function newProject() {
    return { v: 1, sprites: [newSprite('yuusha', 'ゆうしゃ')], lines: [], vars: [] };
  }
  function box(s) {
    var k = KINDS[s.kind] || KINDS.robo, f = s.size / 100;
    return { l: s.x - k.w * f / 2, r: s.x + k.w * f / 2, b: s.y - k.h * f / 2, t: s.y + k.h * f / 2 };
  }
  // 線分と四角の当たり（線の太さぶん四角を広げる）
  function segHitsBox(x1, y1, x2, y2, b, pad) {
    var l = b.l - pad, r = b.r + pad, bt = b.b - pad, t = b.t + pad;
    var t0 = 0, t1 = 1, dx = x2 - x1, dy = y2 - y1;
    var p = [-dx, dx, -dy, dy], q = [x1 - l, r - x1, y1 - bt, t - y1];
    for (var i = 0; i < 4; i++) {
      if (p[i] === 0) { if (q[i] < 0) return false; }
      else {
        var u = q[i] / p[i];
        if (p[i] < 0) { if (u > t1) return false; if (u > t0) t0 = u; }
        else { if (u < t0) return false; if (u < t1) t1 = u; }
      }
    }
    return true;
  }

  function fence(s, ww, wd) { ww = ww || W; wd = wd || H; s.x = Math.max(-ww / 2, Math.min(ww / 2, s.x)); s.y = Math.max(-wd / 2, Math.min(wd / 2, s.y)); }
  function Runtime(project, hooks) {
    this.p = project; this.hooks = hooks || {};
    this.threads = []; this.running = false; this.time = 0; this.timer0 = 0; this.tickN = 0;
    this.keys = {}; this.vals = {}; this.shots = []; this.cd = {};
    this.coins = 0; this.bag = {}; this.ad = null; this.shopOpen = false; this.camYaw = 0;
  }
  // もちもの
  Runtime.prototype.has = function (id) { return (this.bag[id] || 0) > 0; };
  Runtime.prototype.give = function (id, n) { if (!ITEMS[id]) return; this.bag[id] = Math.max(0, (this.bag[id] || 0) + (n == null ? 1 : n)); if (!this.bag[id]) delete this.bag[id]; };
  Runtime.prototype.bagList = function () { var me = this, out = []; Object.keys(this.bag).forEach(function (k) { for (var i = 0; i < me.bag[k]; i++) out.push(k); }); return out; };
  Runtime.prototype.addCoins = function (n) { this.coins = Math.max(0, Math.round(this.coins + n)); };
  // かう：コインが たりれば はらって もちものに いれる
  Runtime.prototype.buy = function (id) {
    var it = ITEMS[id]; if (!it) return false;
    if (this.coins < it.price) { if (this.hooks.sound) this.hooks.sound('bubu'); return false; }
    this.coins -= it.price; this.give(id, 1); if (this.hooks.sound) this.hooks.sound('kirarin'); return true;
  };
  // やられたとき：もちものの はんぶん（はしたは きりあげ）と コインの はんぶんを おとす
  Runtime.prototype.loseHalf = function () {
    var list = this.bagList(), n = Math.ceil(list.length / 2), rnd = this.hooks.random || Math.random, lost = [];
    for (var i = 0; i < n; i++) { var j = Math.floor(rnd() * list.length), id = list.splice(j, 1)[0]; this.give(id, -1); lost.push(id); }
    var c = Math.ceil(this.coins / 2); this.coins -= c;
    if (this.hooks.lost) this.hooks.lost(lost, c);
    return lost;
  };
  Runtime.prototype.ww = function () { return worldW(this.p); };
  Runtime.prototype.wd = function () { return worldD(this.p); };
  Runtime.prototype.hats = function (type, key) {
    var out = [];
    this.p.sprites.forEach(function (s) {
      ((s.code.blocks && s.code.blocks.blocks) || []).forEach(function (b) {
        if (b.type !== type) return;
        if (key && (b.fields || {}).KEY !== key) return;
        out.push({ s: s, b: b });
      });
    });
    return out;
  };
  Runtime.prototype.start = function () {
    var me = this;
    this.stop();
    this.running = true; this.timer0 = this.time;
    this.coins = 0; this.bag = {}; this.ad = null; this.shopOpen = false; this.gachaDone = false;
    this.p.sprites.forEach(function (s) { delete s.hiding; delete s.deco; s.z = 0; s.vz = 0; });
    this.camYaw = 0;
    this.bg0 = { had: !!this.p.world, bg: this.p.world && this.p.world.bg };   // とめたら けしきを もとに もどす
    this.p.sprites.forEach(function (s) { s.say = ''; s.hidden = false; });
    this.hats('hb_start').forEach(function (h) { me.spawn(h); });
  };
  Runtime.prototype.spawn = function (h) {
    this.threads.push({ id: h.b.id, s: h.s, g: this.seq(h.b.next && h.b.next.block, h.s), wake: 0, done: false });
  };
  Runtime.prototype.stop = function () {
    this.threads = []; this.running = false; this.shots = []; this.cd = {}; this.ad = null; this.shopOpen = false;
    if (this.bg0) { if (this.bg0.had) this.p.world.bg = this.bg0.bg; else delete this.p.world; this.bg0 = null; }
    this.p.sprites.forEach(function (s) { s.say = ''; delete s.hiding; s.z = 0; s.vz = 0; });
  };
  // その キャラの きっかけブロックを うごかす（たいりょくが へった・0に なった）
  Runtime.prototype.fireFor = function (type, s) {
    var me = this, n = 0;
    this.hats(type).forEach(function (h) {
      if (h.s !== s) return; n++;
      if (me.threads.some(function (t) { return t.id === h.b.id && t.s === s && !t.done; })) return;
      me.spawn(h);
    });
    return n;
  };
  Runtime.prototype.damage = function (o, n) {
    if (o.hp == null || o.hidden || o.hp <= 0 || n <= 0) return;
    o.hp = Math.max(0, o.hp - n);
    if (this.hooks.fx) this.hooks.fx({ type: 'hit', x: o.x, y: o.y, o: o, n: n });
    this.fireFor('hb_whenhit', o);
    if (o.hp === 0) {
      if (!this.fireFor('hb_whendown', o)) o.hidden = true;   // きっかけが なければ じどうで きえる
      if (this.hooks.fx) this.hooks.fx({ type: 'down', x: o.x, y: o.y, o: o });
      if (this.hooks.down) this.hooks.down(o);
    }
  };
  Runtime.prototype.ready = function (s, sec) {   // れんしゃ しすぎないための ひとやすみ
    var i = this.p.sprites.indexOf(s);
    if (this.cd[i] > this.time + 1e-9) return false;
    this.cd[i] = this.time + sec; return true;
  };
  Runtime.prototype.moveShots = function () {
    var me = this, lim = this.ww() / 2 + 20;
    this.shots = this.shots.filter(function (sh) {
      sh.x += sh.vx; sh.y += sh.vy; sh.life--;
      if (sh.life <= 0 || Math.abs(sh.x) > lim || Math.abs(sh.y) > worldD(me.p) / 2 + 20) return false;
      for (var i = 0; i < me.p.sprites.length; i++) {
        var o = me.p.sprites[i]; if (o === sh.owner || o.hp == null || o.hp <= 0 || o.hidden || o.hiding) continue;
        var b = box(o);
        if (sh.x >= b.l - 8 && sh.x <= b.r + 8 && sh.y >= b.b - 8 && sh.y <= b.t + 8) { me.damage(o, 1); return false; }
      }
      return true;
    });
  };
  Runtime.prototype.keyDown = function (k) {
    if (!this.keys[k]) { this.keys[k] = true; this.fireKey(k); }
  };
  Runtime.prototype.keyUp = function (k) { delete this.keys[k]; };
  Runtime.prototype.fireKey = function (k) {
    var me = this;
    this.hats('hb_key', k).forEach(function (h) {
      if (me.threads.some(function (t) { return t.id === h.b.id && !t.done; })) return;
      me.spawn(h);
    });
  };
  Runtime.prototype.tick = function () {
    var me = this;
    this.time += 1 / FPS; this.tickN++;
    if (this.shots.length) this.moveShots();
    if (this.tickN % (FPS * 2) === 0) this.p.sprites.forEach(function (s) {   // かくれていると 2びょうごとに たいりょく -1
      if (s.hiding && !s.hidden && s.hp > 0) me.damage(s, 1);
    });
    if (this.ad && this.time >= this.ad.until) this.ad = null;
    this.p.sprites.forEach(function (s) {   // ジャンプ：うえに とんで おちてくる
      if (!s.z && !s.vz) return;
      s.vz = (s.vz || 0) - 1.2; s.z = (s.z || 0) + s.vz;
      if (s.z <= 0) { s.z = 0; s.vz = 0; }
    });
    if (this.tickN % 3 === 0) Object.keys(this.keys).forEach(function (k) { me.fireKey(k); });
    var list = this.threads.slice();
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (t.done || this.threads.indexOf(t) < 0) continue;
      if (t.wake > this.time + 1e-9) continue;
      if (t.until && !t.until()) continue;
      t.until = null;
      var r;
      try { r = t.g.next(); } catch (e) { t.done = true; if (this.hooks.error) this.hooks.error(e); continue; }
      if (r.done) { t.done = true; continue; }
      if (r.value && r.value.wait != null) t.wake = this.time + r.value.wait;
      if (r.value && r.value.until) t.until = r.value.until;
      if (r.value && r.value.stopAll) { this.threads = []; this.running = false; return; }
    }
    this.threads = this.threads.filter(function (t) { return !t.done; });
  };
  Runtime.prototype.timer = function () { return this.time - this.timer0; };
  function inp(b, name) { var i = (b.inputs || {})[name]; return i ? (i.block || i.shadow) : null; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  Runtime.prototype.val = function (b, s) {
    if (!b) return 0;
    var f = b.fields || {}, me = this;
    function a(n) { return me.val(inp(b, n), s); }
    switch (b.type) {
      case 'hb_num': return num(f.NUM);
      case 'hb_text': return f.TEXT == null ? '' : String(f.TEXT);
      case 'hb_ypos': return s.y;
      case 'hb_xpos': return s.x;
      case 'hb_hp': return s.hp || 0;
      case 'hb_keydown': return !!this.keys[f.KEY];
      case 'hb_timer': return this.timer();
      case 'hb_random': {
        var lo = Math.ceil(Math.min(num(a('A')), num(a('B')))), hi = Math.floor(Math.max(num(a('A')), num(a('B'))));
        return lo + Math.floor((this.hooks.random || Math.random)() * (hi - lo + 1));
      }
      case 'hb_lt': return num(a('A')) < num(a('B'));
      case 'hb_gt': return num(a('A')) > num(a('B'));
      case 'hb_eq': return num(a('A')) === num(a('B'));
      case 'hb_var': return this.vals[f.VAR] || 0;
      case 'hb_touchcolor': return this.touchColor(s, f.COLOR);
      case 'hb_touchsprite': return this.touchSprite(s, f.WHO);
      case 'hb_coins': return this.coins;
      case 'hb_has': return this.has(f.ITEM);
      case 'hb_pay': {   // はらえたら ほんとう（コインが へる）。たりなければ うそ
        var price = Math.max(0, Math.round(num(a('N'))));
        if (this.coins >= price) { this.coins -= price; if (this.hooks.sound) this.hooks.sound('pipo'); return true; }
        if (this.hooks.sound) this.hooks.sound('bubu'); return false;
      }
      case 'hb_hiding': return !!s.hiding;
      case 'hb_zpos': return Math.round(s.z || 0);
    }
    return 0;
  };
  Runtime.prototype.touchColor = function (s, color) {
    var b = box(s);
    return this.p.lines.some(function (ln) {
      if (ln.c !== color) return false;
      var pad = (ln.w || 6) / 2, p = ln.pts;
      if (p.length === 1) return segHitsBox(p[0][0], p[0][1], p[0][0], p[0][1], b, pad);
      for (var i = 1; i < p.length; i++) if (segHitsBox(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], b, pad)) return true;
      return false;
    });
  };
  Runtime.prototype.touchSprite = function (s, who) {
    var a = box(s);
    return this.p.sprites.some(function (o) {
      if (o === s || o.name !== who || o.hidden || o.hiding || s.hiding) return false;
      var b = box(o);
      if (Math.abs((s.z || 0) - (o.z || 0)) > 40) return false;   // たかく とんでいると さわらない
      return a.l < b.r && a.r > b.l && a.b < b.t && a.t > b.b;
    });
  };
  Runtime.prototype.seq = function* (b, s) {
    while (b) { yield* this.exec(b, s); b = b.next && b.next.block; }
  };
  Runtime.prototype.exec = function* (b, s) {
    var f = b.fields || {}, me = this;
    function a(n) { return me.val(inp(b, n), s); }
    function body() { var i = (b.inputs || {}).DO; return i && i.block; }
    switch (b.type) {
      case 'hb_move': { var st = num(a('N')), rad = (90 - s.dir) * Math.PI / 180; s.x += st * Math.cos(rad); s.y += st * Math.sin(rad); fence(s, this.ww(), this.wd()); break; }
      case 'hb_dx': s.x += num(a('N')); fence(s, this.ww(), this.wd()); break;
      case 'hb_dy': s.y += num(a('N')); fence(s, this.ww(), this.wd()); break;
      case 'hb_goto': s.x = num(a('X')); s.y = num(a('Y')); fence(s, this.ww(), this.wd()); break;
      case 'hb_bounce': {
        var bx = box(s), hw = this.ww() / 2;
        if (bx.r > hw) { s.x -= bx.r - hw; s.dir = -Math.abs(s.dir); }
        else if (bx.l < -hw) { s.x += -hw - bx.l; s.dir = Math.abs(s.dir); }
        break;
      }
      case 'hb_rot': s.rot = f.STYLE || 'lr'; break;
      case 'hb_face': s.dir = f.DIR === 'left' ? -90 : 90; break;
      case 'hb_turn': s.dir = s.dir < 0 ? 90 : -90; break;
      case 'hb_camfollow': this.p.sprites.forEach(function (o) { delete o.cam; }); s.cam = true; break;
      case 'hb_show': s.hidden = false; break;
      case 'hb_hide': s.hidden = true; break;
      case 'hb_sethp': s.hp = Math.max(0, Math.round(num(a('N')))); s.maxhp = s.hp; break;
      case 'hb_addhp': {
        var d = Math.round(num(a('N')));
        if (s.hp == null) { s.hp = 0; s.maxhp = 0; }
        if (d < 0) this.damage(s, -d); else { s.hp += d; if (s.hp > (s.maxhp || 0)) s.maxhp = s.hp; }
        break;
      }
      case 'hb_magic': {
        if (s.hidden || !this.ready(s, 0.3)) break;
        var mr = (90 - s.dir) * Math.PI / 180, kk = KINDS[s.kind] || KINDS.robo, off = kk.w * s.size / 200;
        this.shots.push({ type: MAGICS[f.TYPE] ? f.TYPE : 'honoo', owner: s, x: s.x + off * Math.cos(mr), y: s.y + off * Math.sin(mr),
                          vx: 9 * Math.cos(mr), vy: 9 * Math.sin(mr), life: 70 });
        if (this.hooks.sound) this.hooks.sound('pon');
        break;
      }
      case 'hb_slash': {
        if (s.hidden || !this.ready(s, 0.3)) break;
        var sb = box(s), reach = this.has('yari') ? 80 : 46, right = s.dir >= 0, power = this.has('katana') ? 2 : 1;
        var z = { l: right ? sb.r - 10 : sb.l - reach, r: right ? sb.r + reach : sb.l + 10, b: sb.b, t: sb.t };
        if (this.hooks.fx) this.hooks.fx({ type: 'slash', x: right ? sb.r + 18 : sb.l - 18, y: s.y, left: !right });
        if (this.hooks.sound) this.hooks.sound('shakin');
        this.p.sprites.forEach(function (o) {
          if (o === s) return; var ob = box(o);
          if (o.hiding) return;
          if (z.l < ob.r && z.r > ob.l && z.b < ob.t && z.t > ob.b) me.damage(o, power);
        });
        break;
      }
      case 'hb_say': s.say = String(a('T')); yield { wait: Math.max(0, num(a('S'))) }; s.say = ''; break;
      case 'hb_nextpose': s.pose = (s.pose + 1) % ((KINDS[s.kind] || KINDS.robo).poses); break;
      case 'hb_sound': if (this.hooks.sound) this.hooks.sound(f.SND); break;
      case 'hb_sounddone': if (this.hooks.sound) this.hooks.sound(f.SND); yield { wait: SOUNDS[f.SND] || 0.3 }; break;
      case 'hb_wait': yield { wait: Math.max(0, num(a('S'))) }; break;
      case 'hb_forever': while (true) { yield* this.seq(body(), s); yield {}; }
      case 'hb_repeat': { var n = Math.round(num(a('N'))); for (var i = 0; i < n; i++) { yield* this.seq(body(), s); yield {}; } break; }
      case 'hb_if': if (this.val(inp(b, 'C'), s) === true) yield* this.seq(body(), s); break;
      case 'hb_waituntil': { var c = inp(b, 'C'); if (!c) { while (true) yield {}; } yield { until: function () { return me.val(c, s) === true; } }; break; }
      case 'hb_stopall': yield { stopAll: true }; break;
      case 'hb_resettimer': this.timer0 = this.time; break;
      case 'hb_setvar': this.vals[f.VAR] = num(a('N')); break;
      case 'hb_addcoin': { var dc = num(a('N')); this.addCoins(dc); if (dc > 0 && this.hooks.fx) this.hooks.fx({ type: 'coin', x: s.x, y: s.y }); if (dc > 0 && this.hooks.sound) this.hooks.sound('pon'); break; }
      case 'hb_shop':   // おみせを ひらく（がめんが あれば しまるまで まつ）
        if (this.hooks.shop) { this.shopOpen = true; this.hooks.shop(this); yield { until: function () { return !me.shopOpen; } }; }
        break;
      case 'hb_buy': this.buy(f.ITEM); break;
      case 'hb_eat': {
        var food = FOODS[f.ITEM] ? f.ITEM : null;
        if (!food || !this.has(food)) { if (this.hooks.sound) this.hooks.sound('bubu'); break; }
        this.give(food, -1); if (s.hp == null) { s.hp = 0; s.maxhp = 0; }
        s.hp += FOODS[food];
        if (s.hp > (s.maxhp || 0)) s.maxhp = s.hp;
        if (this.hooks.sound) this.hooks.sound('kirarin'); break;
      }
      case 'hb_wear': if (this.has(f.ITEM)) s.deco = f.ITEM; else if (this.hooks.sound) this.hooks.sound('bubu'); break;
      case 'hb_losehalf': this.loseHalf(); break;
      case 'hb_hideme': s.hiding = true; break;
      case 'hb_unhide': s.hiding = false; break;
      case 'hb_ad': this.ad = { text: String(a('T')), until: this.time + Math.max(1, num(a('S'))) }; break;
      case 'hb_setbg': if (!this.p.world) this.p.world = { w: W }; this.p.world.bg = f.BG; break;
      case 'hb_jump': if (!s.z) { s.vz = Math.max(4, Math.min(30, num(a('N')) || 16)); s.z = 0.01; } break;
      case 'hb_camturn': this.camYaw = ((this.camYaw || 0) + num(a('N'))) % 360; break;
      case 'hb_view': if (!this.p.world) this.p.world = { w: W }; this.p.world.view = f.VIEW === '3d' ? '3d' : '2d'; if (this.hooks.view) this.hooks.view(); break;
      case 'hb_gacha': if (this.gachaDone) break; this.gachaDone = true; if (this.hooks.gacha) this.hooks.gacha(f.WHY || 'gacha'); if (this.hooks.sound) this.hooks.sound('kirarin'); break;
      case 'hb_addvar': this.vals[f.VAR] = (this.vals[f.VAR] || 0) + num(a('N')); break;
    }
  };
  return { Runtime: Runtime, KINDS: KINDS, COLORS: COLORS, COLOR_NAMES: COLOR_NAMES, SOUNDS: SOUNDS, W: W, H: H, FPS: FPS,
           newProject: newProject, newSprite: newSprite, box: box, fence: fence,
           MAGICS: MAGICS, ITEMS: ITEMS, FOODS: FOODS, BASE_MAGICS: BASE_MAGICS, WORLDS: WORLDS, worldW: worldW, camX: camX, DEPTHS: DEPTHS, worldD: worldD, camY: camY };
}));
