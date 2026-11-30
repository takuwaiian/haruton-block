/* はるとんブロック カード（なにが 出るか わからない ごほうび） (c) はるとん */
(function () {
  'use strict';
  var R = HBRuntime;
  // star: 1〜4（かずが 大きいほど めずらしい）。unlock: その すがたを キャラに つかえるように なる
  var CARDS = [
    { id: 'c_yuusha', kind: 'yuusha', star: 1 }, { id: 'c_slime', kind: 'slime', star: 1 },
    { id: 'c_robo', kind: 'robo', star: 1 }, { id: 'c_obake', kind: 'obake', star: 1 },
    { id: 'c_mahou', kind: 'mahou', star: 2 }, { id: 'c_dragon', kind: 'dragon', star: 2 }, { id: 'c_golem', kind: 'golem', star: 2 },
    { id: 'c_niji', kind: 'niji_slime', star: 3, unlock: true }, { id: 'c_kage', kind: 'kage_yuusha', star: 3, unlock: true },
    { id: 'c_koori', kind: 'koori_dragon', star: 3, unlock: true }, { id: 'c_hoshi', kind: 'hoshi_obake', star: 3, unlock: true },
    { id: 'c_kinrobo', kind: 'kin_robo', star: 4, unlock: true }, { id: 'c_kindra', kind: 'kin_dragon', star: 4, unlock: true },
    { id: 'c_yami', kind: 'yami_golem', star: 4, unlock: true }
  ].filter(function (c) { return R.KINDS[c.kind]; });
  var WEIGHT = { 1: 46, 2: 30, 3: 18, 4: 6 };
  var COL = { 1: '#8A96A8', 2: '#2E9E55', 3: '#1A66D9', 4: '#E0A100' };
  var RNAME = { 1: 'ふつう', 2: 'いいね', 3: 'レア', 4: 'げきレア' };

  function load() { try { return JSON.parse(localStorage.getItem('hb_cards') || '{}'); } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem('hb_cards', JSON.stringify(o)); } catch (e) {} }
  function stars(n) { var s = ''; for (var i = 0; i < n; i++) s += '★'; return s; }
  function pick(rand) {
    var r = (rand || Math.random)() * 100, star = r < WEIGHT[4] ? 4 : r < WEIGHT[4] + WEIGHT[3] ? 3 : r < WEIGHT[4] + WEIGHT[3] + WEIGHT[2] ? 2 : 1;
    var list = CARDS.filter(function (c) { return c.star === star; });
    return list[Math.floor((rand || Math.random)() * list.length)];
  }
  function css() {
    if (document.getElementById('hbcardcss')) return;
    var s = document.createElement('style'); s.id = 'hbcardcss';
    s.textContent = '.hbc{width:150px;height:200px;border-radius:14px;border:5px solid #2B3140;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;margin:6px auto;font-weight:bold;box-shadow:0 5px 0 rgba(0,0,0,.25);background:#fff}' +
      '.hbc.back{background:repeating-linear-gradient(45deg,#1F4E79 0 12px,#2B6CB0 12px 24px);color:#FFE27A;font-size:64px;cursor:pointer;animation:hbwig 1.1s ease-in-out infinite}' +
      '.hbc.shake{animation:hbshake .09s linear infinite}.hbc.pop{animation:hbpop .45s ease-out}' +
      '.hbc canvas{width:114px;height:84px}.hbc .st{font-size:20px;letter-spacing:2px}.hbc .nm{font-size:15px;color:#2B3140;text-align:center}' +
      '.hbalb{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;max-height:58vh;overflow:auto}' +
      '.hbalb .hbc{width:auto;height:132px;margin:0;border-width:3px;box-shadow:none}.hbalb .hbc canvas{width:76px;height:56px}.hbalb .hbc .st{font-size:13px}.hbalb .hbc .nm{font-size:12px}' +
      '.hbalb .hbc.no{background:#E3E7EE;color:#9AA4B5;font-size:34px;border-color:#9AA4B5}' +
      '@keyframes hbwig{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}' +
      '@keyframes hbshake{0%{transform:translate(-5px,2px) rotate(-3deg)}50%{transform:translate(5px,-2px) rotate(3deg)}100%{transform:translate(-5px,2px) rotate(-3deg)}}' +
      '@keyframes hbpop{0%{transform:scale(.2) rotate(-20deg)}70%{transform:scale(1.15)}100%{transform:scale(1)}}';
    document.head.appendChild(s);
  }
  function face(c, small) {
    var u = HBApp.ui, k = R.KINDS[c.kind], cv = u.thumb({ kind: c.kind });
    return u.el('div', { className: 'hbc', style: 'border-color:' + COL[c.star] }, [
      u.el('div', { className: 'st', style: 'color:' + COL[c.star], textContent: stars(c.star) }), cv,
      u.el('div', { className: 'nm', textContent: k.name })]);
  }

  var queue = [], last = {};
  function busy() { var m = document.getElementById('mask'); return m && m.classList.contains('show'); }
  setInterval(function () { if (queue.length && window.HBApp && !busy()) open(queue.shift()); }, 400);

  var WHY = { down: 'てきを やっつけた ごほうび！', save: 'ほぞんした ごほうび！' };
  function open(reason) {
    css(); var u = HBApp.ui, got = pick(), done = false;
    var title = u.el('h2', { textContent: (WHY[reason] || 'ごほうび！') + ' カードを めくろう' });
    var back = u.el('div', { className: 'hbc back', textContent: '？' });
    var hold = u.el('div', { style: 'min-height:216px' }, [back]);
    var msg = u.el('div', { style: 'text-align:center;font-size:16px;font-weight:bold;min-height:44px', textContent: '👆 カードを おしてね。なにが 出るかな…？' });
    var acts = u.el('div', { className: 'acts' }, []);
    back.onclick = function () {
      if (done) return; done = true; back.className = 'hbc back shake'; msg.textContent = 'ドキドキ……'; u.sound('pipo');
      setTimeout(function () {
        var all = load(), n = (all[got.id] || 0) + 1; all[got.id] = n; save(all);
        var f = face(got); f.classList.add('pop'); hold.innerHTML = ''; hold.appendChild(f);
        u.sound(got.star >= 3 ? 'kirarin' : 'pon');
        title.textContent = got.star >= 3 ? '✨ ' + RNAME[got.star] + 'カードが 出た！ ✨' : 'カードを ゲット！';
        msg.textContent = n > 1 ? 'これで ' + n + 'まいめ！' : (got.unlock ? 'あたらしい すがた！「キャラを ふやす」で つかえるよ' : 'はじめての カード！「カード」ボタンで いつでも 見られるよ');
        acts.appendChild(u.el('button', { className: 'ok', textContent: 'やったね', onclick: u.closeDlg }));
      }, got.star >= 3 ? 1500 : 900);
    };
    u.openDlg([title, hold, msg, acts], 380);
  }
  function album() {
    css(); var u = HBApp.ui, all = load(), have = 0, grid = u.el('div', { className: 'hbalb' });
    CARDS.forEach(function (c) {
      if (all[c.id]) { have++; var f = face(c); if (all[c.id] > 1) f.appendChild(u.el('div', { style: 'font-size:11px;color:#5B6470', textContent: '×' + all[c.id] })); grid.appendChild(f); }
      else grid.appendChild(u.el('div', { className: 'hbc no', textContent: '？' }));
    });
    u.openDlg([u.el('h2', { textContent: 'カード　' + have + ' / ' + CARDS.length + ' まい' }), grid,
      u.el('div', { style: 'font-size:13px;color:#5B6470', textContent: 'てきを やっつけたり、さくひんを ほぞんすると カードが もらえるよ。★が 多いほど めずらしい。' }),
      u.el('div', { className: 'acts' }, [u.el('button', { className: 'ok', textContent: 'とじる', onclick: u.closeDlg })])], 640);
  }

  window.HBCards = {
    CARDS: CARDS, WEIGHT: WEIGHT, pick: pick, album: album,
    has: function (kind) { var all = load(); return CARDS.some(function (c) { return c.kind === kind && all[c.id] > 0; }); },
    // reason: 'down'（やっつけた・1かいの スタートで 1まい）／'save'（ほぞん・10ぷんに 1まい）
    award: function (reason) {
      var now = Date.now();
      if (reason === 'save' && last.save && now - last.save < 10 * 60 * 1000) return;
      last[reason] = now; setTimeout(function () { queue.push(reason); }, reason === 'down' ? 1200 : 0);
    }
  };
}());
