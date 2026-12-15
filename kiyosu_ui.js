/* はるとんブロック おみせの がめん・「まおうの しろ コインぼうけん」と「バグなおしチャレンジ」の みほん (c) はるとん
 * アイデア：はると（コイン・おみせ・もちものを おとす・おかねの いる おしろ・バグなおし・かくれんぼ・おしらせ） */
(function () {
  'use strict';
  var R = HBRuntime, A = HBApp, u = A.ui, $ = function (id) { return document.getElementById(id); };
  var ICON = { katana: '🗡', yari: '🔱', onigiri: '🍙', kishimen: '🍜', kabuto: '⛑', hata: '🚩' };

  /* ---------- おみせ ---------- */
  window.HBShop = function (rt) {
    var coinEl = u.el('div', { style: 'font-size:18px;font-weight:bold;color:#7A4A00' });
    var list = u.el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px' });
    function close() { u.closeDlg(); rt.shopOpen = false; }
    function draw() {
      coinEl.textContent = '💰 もっている コイン：' + rt.coins + ' まい';
      list.innerHTML = '';
      ['ぶき', 'たべもの', 'かざり'].forEach(function (kind) {
        Object.keys(R.ITEMS).forEach(function (id) {
          var it = R.ITEMS[id]; if (it.kind !== kind) return;
          var ok = rt.coins >= it.price, n = rt.bag[id] || 0;
          list.appendChild(u.el('div', { style: 'border:3px solid #2B3140;border-radius:10px;padding:8px;background:' + (ok ? '#FFF8E1' : '#EEEEEE') + ';display:flex;flex-direction:column;gap:4px' }, [
            u.el('div', { style: 'font-size:13px;color:#5B6470', textContent: kind }),
            u.el('div', { style: 'font-size:18px;font-weight:bold', textContent: (ICON[id] || '') + ' ' + it.name + (n ? '（' + n + 'こ もってる）' : '') }),
            u.el('div', { style: 'font-size:13px', textContent: it.note }),
            u.el('button', { className: ok ? 'ok' : '', textContent: '💰 ' + it.price + ' まいで かう', disabled: !ok,
              onclick: function () { if (rt.buy(id)) draw(); } })]));
        });
      });
    }
    u.openDlg([u.el('h2', { textContent: '🏮 おみせ　いらっしゃい！' }), coinEl, list,
      u.el('div', { style: 'font-size:13px;color:#5B6470', textContent: 'かった ものは「もっている」「たべる」「みにつける」の ブロックで つかえるよ。やられると はんぶん おとすかも…！' }),
      u.el('div', { className: 'acts' }, [u.el('button', { className: 'ok', textContent: 'おみせを でる', onclick: close })])], 560);
    draw();
    var mask = $('mask'), watch = setInterval(function () {   // そとを おして とじた ときも つづきが うごくように
      if (!mask.classList.contains('show') || !rt.running) { clearInterval(watch); rt.shopOpen = false; }
    }, 200);
  };

  /* ---------- みほんを つくる ための 小さな どうぐ ---------- */
  var idn = 0;
  function b(type, fields, inputs) { var o = { type: type, id: 'kz' + (++idn) }; if (fields) o.fields = fields; if (inputs) o.inputs = inputs; return o; }
  function num(x) { return { shadow: b('hb_num', { NUM: x }) }; }
  function txt(x) { return { shadow: b('hb_text', { TEXT: x }) }; }
  function chain(list) { for (var i = 0; i < list.length - 1; i++) list[i].next = { block: list[i + 1] }; return list[0]; }
  function body(list) { return { DO: { block: chain(list) } }; }
  function top(x, y, list) { var t = chain(list); t.x = x; t.y = y; return t; }
  function ifb(cond, list) { var o = b('hb_if', null, body(list)); o.inputs.C = { block: cond }; return o; }
  function forever(list) { return b('hb_forever', null, body(list)); }
  function key(k) { return b('hb_keydown', { KEY: k }); }
  function touch(w) { return b('hb_touchsprite', { WHO: w }); }
  function code(tops) { return { blocks: { languageVersion: 0, blocks: tops } }; }
  function say(t, s) { return b('hb_say', null, { T: txt(t), S: num(s) }); }
  function cmp(type, A2, B2) { return b(type, null, { A: { block: A2 }, B: { block: B2 } }); }
  function n2(x) { return b('hb_num', { NUM: x }); }
  function vr(name) { return b('hb_var', { VAR: name }); }
  function spr(p, kind, name, x, y, tops) { var s = R.newSprite(kind, name); s.x = x; s.y = y; s.rot = 'lr'; s.code = code(tops); p.sprites.push(s); return s; }
  function walk(dx, dy, n) {
    return forever([
      b('hb_repeat', null, { N: num(n), DO: { block: chain([b(dx ? 'hb_dx' : 'hb_dy', null, { N: num(dx || dy) }), b('hb_nextpose')]) } }),
      b('hb_turn'),
      b('hb_repeat', null, { N: num(n), DO: { block: chain([b(dx ? 'hb_dx' : 'hb_dy', null, { N: num(-(dx || dy)) }), b('hb_nextpose')]) } }),
      b('hb_turn')]);
  }
  function inCastleHide() { return top(20, 260, [b('hb_start'), b('hb_waituntil', null, { C: { block: cmp('hb_eq', vr('ばめん'), n2(1)) } }), b('hb_hide')]); }
  function koban(p, name, x, y, bug) {
    spr(p, 'koban', name, x, y, [
      top(20, 20, [b('hb_start'), forever([b('hb_nextpose'), b('hb_wait', null, { S: num(0.3) })])]),
      top(20, 140, [b('hb_start'), b('hb_waituntil', null, { C: { block: touch('ゆうしゃ') } }), b('hb_addcoin', null, { N: num(bug ? -1 : 1) }), b('hb_hide')])
    ].concat(bug === undefined ? [inCastleHide()] : []));
  }
  function move(extra) {   // やじるしで あるく（あるきだしたら かくれるのを やめる）
    return [
      ifb(key('right'), [b('hb_unhide'), b('hb_face', { DIR: 'right' }), b('hb_dx', null, { N: num(6) })]),
      ifb(key('left'), [b('hb_unhide'), b('hb_face', { DIR: 'left' }), b('hb_dx', null, { N: num(-6) })]),
      ifb(key('up'), [b('hb_unhide'), b('hb_dy', null, { N: num(6) })]),
      ifb(key('down'), [b('hb_dy', null, { N: num(-6) })])].concat(extra || []);
  }

  /* ---------- まおうの しろ コインぼうけん ---------- */
  function kiyosu() {
    idn = 0;
    var p = R.newProject(); p.world = { w: 1920, d: 960, bg: 'kiyosu', view: '3d' }; p.vars = ['ばめん'];
    var h = p.sprites[0]; h.x = -860; h.y = -300; h.rot = 'lr';
    function hurt(who) { return ifb(touch(who), [b('hb_addhp', null, { N: num(-1) }), b('hb_dx', null, { N: num(-70) }), b('hb_wait', null, { S: num(0.4) })]); }
    h.code = code([
      top(20, 20, [b('hb_start'), b('hb_setvar', { VAR: 'ばめん' }, { N: num(0) }), b('hb_camfollow'), b('hb_sethp', null, { N: num(5) }),
        say('コインを あつめて まおうの しろへ いこう！', 2),
        forever(move([
          ifb(touch('くさむら'), [ifb(key('down'), [b('hb_hideme')])]),
          ifb(touch('くさむら2'), [ifb(key('down'), [b('hb_hideme')])])]))]),
      top(420, 20, [b('hb_key', { KEY: 'space' }), b('hb_slash')]),
      top(420, 120, [b('hb_start'), forever([hurt('スライム'), hurt('おばけ'),
        ifb(cmp('hb_lt', b('hb_hp'), n2(3)), [ifb(b('hb_has', { ITEM: 'onigiri' }), [b('hb_eat', { ITEM: 'onigiri' })])]),
        ifb(b('hb_has', { ITEM: 'kabuto' }), [b('hb_wear', { ITEM: 'kabuto' })])])]),
      top(420, 420, [b('hb_start'), forever([
        ifb(touch('まおうの しろ'), [
          ifb(b('hb_pay', null, { N: num(10) }), [b('hb_setvar', { VAR: 'ばめん' }, { N: num(1) }), b('hb_setbg', { BG: 'shironaka' }), b('hb_goto', null, { X: num(-120), Y: num(-60) }), say('まおうの しろに はいれた！', 1.5)]),
          ifb(cmp('hb_eq', vr('ばめん'), n2(0)), [say('コインが 10まい いるよ', 1.5), b('hb_dx', null, { N: num(-110) })])])])]),
      top(420, 700, [b('hb_whendown'), say('やられた…', 1), b('hb_losehalf'), b('hb_sethp', null, { N: num(5) }), b('hb_unhide'), b('hb_goto', null, { X: num(-860), Y: num(-300) })]),
      top(420, 860, [b('hb_start'), forever([b('hb_wait', null, { S: num(15) }), b('hb_ad', null, { T: txt('おしらせ：どうぐやで やくそう セールちゅう！（れい）'), S: num(4) })])])
    ]);
    spr(p, 'yatai', 'どうぐや', -560, 120, [
      top(20, 20, [b('hb_start'), forever([ifb(touch('ゆうしゃ'), [say('↑キーで どうぐやに はいれるよ', 0.1), ifb(key('up'), [b('hb_shop')])])])]),
      inCastleHide()]);
    spr(p, 'kusa', 'くさむら', -150, -260, [inCastleHide()]);
    spr(p, 'kusa', 'くさむら2', 420, 220, [inCastleHide()]);
    function guard(kind, name, x, y, dx, dy, n) {
      var g = spr(p, kind, name, x, y, [
        top(20, 20, [b('hb_start'), b('hb_sethp', null, { N: num(3) }), walk(dx, dy, n)]),
        top(20, 140, [b('hb_whendown'), say('やられた〜', 1), b('hb_addcoin', null, { N: num(3) }), b('hb_hide')]),
        inCastleHide()]);
      g.dir = -90; return g;
    }
    guard('slime', 'スライム', -40, -120, 3, 0, 70);
    guard('obake', 'おばけ', 300, 0, 0, 4, 70);
    [[-760, 150], [-680, -280], [-420, -140], [-320, 300], [-200, 30], [-60, 360], [80, -330], [200, 150], [300, -300], [460, -100], [560, 330], [640, -240]]
      .forEach(function (q, i) { koban(p, 'コイン' + (i + 1), q[0], q[1]); });
    spr(p, 'shiro', 'まおうの しろ', 820, 300, [inCastleHide()]);
    var t = spr(p, 'dragon', 'ドラゴン', 200, -40, [top(20, 20, [b('hb_start'), b('hb_hide'), b('hb_face', { DIR: 'left' }),
      b('hb_waituntil', null, { C: { block: cmp('hb_eq', vr('ばめん'), n2(1)) } }), b('hb_goto', null, { X: num(60), Y: num(-40) }), b('hb_show'),
      b('hb_sound', { SND: 'gao' }), say('ガオー！ よくぞ ここまで きたな！', 2), say('ごほうびを やろう', 1.5), b('hb_gacha'), say('また あそびに こい！', 3)])]);
    t.dir = -90;
    return p;
  }

  /* ---------- バグなおしチャレンジ（わざと バグを 1つ しこんである） ---------- */
  function bugfix() {
    idn = 0;
    var p = R.newProject(); p.world = { w: 480, bg: 'kiyosu' };
    var h = p.sprites[0]; h.x = -180; h.y = -60; h.rot = 'lr';
    h.code = code([
      top(20, 20, [b('hb_start'), say('コインを 3まい あつめよう', 2), forever(move())]),
      top(400, 20, [b('hb_start'), b('hb_waituntil', null, { C: { block: cmp('hb_gt', b('hb_coins'), n2(2)) } }),
        b('hb_sound', { SND: 'kirarin' }), say('バグを なおせた！ クリア！', 2), b('hb_gacha')])]);
    koban(p, 'コイン1', -60, 80, false);
    koban(p, 'コイン2', 60, -110, true);   // ← ここが バグ（-1 に なっている）
    koban(p, 'コイン3', 170, 60, false);
    return p;
  }
  window.HBSampleKiyosu = kiyosu; window.HBSampleBug = bugfix;

  /* ---------- 「みほん」ボタン：3つから えらぶ ---------- */
  function openSample(make, msg) {
    u.closeDlg();
    A.guard(function () { A.setProject(make()); A.setName(''); A.autosave(); u.tell(msg); });
  }
  $('sample').textContent = 'みほん';
  $('sample').onclick = function () {
    function card(title, note, make, msg) {
      return u.el('button', { style: 'display:block;width:100%;text-align:left;padding:10px;margin:6px 0', onclick: function () { openSample(make, msg); } },
        [u.el('div', { style: 'font-size:17px;font-weight:bold', textContent: title }), u.el('div', { style: 'font-size:13px;font-weight:normal', textContent: note })]);
    }
    u.openDlg([u.el('h2', { textContent: 'どの みほんを ひらく？' }),
      card('🏰 まおうの しろ コインぼうけん（3D）', 'コインを あつめて どうぐやで かいもの。10まいで まおうの しろに はいれる。くさむらに かくれると たいりょくが へるよ', kiyosu,
        '▶ スタート！ やじるしで あるく・スペースで きる。どうぐやの まえで ↑キー。くさむらで ↓キーを おすと かくれる（たいりょくが へっていく）。コイン 10まいで まおうの しろに はいれるよ。やられると もちものの はんぶんを おとす！'),
      card('🐞 バグなおしチャレンジ', 'コインを とっても かずが ふえない…？ バグを みつけて なおすと ごほうびガチャ！', bugfix,
        'コインを 3まい あつめると クリアの はずが、どこかに バグが ある！ コイン1〜3 を じゅんばんに えらんで、ブロックを くらべてみよう。'),
      card('⚔ ぼうけんの みほん', 'ひろい せかいで スライムと いわの おうを たおす（まえからの みほん）', window.HBSample,
        'ぼうけんの みほんを ひらいたよ。▶ スタートを おして、やじるしキーで あるく・スペースキーで まほう！ 右の はしに ボスが いるよ。'),
      u.el('div', { className: 'acts' }, [u.el('button', { textContent: 'やめる', onclick: u.closeDlg })])], 460);
  };
}());
